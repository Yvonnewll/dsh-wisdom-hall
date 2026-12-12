import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { Readable } from 'node:stream'
import { test } from 'node:test'
import { zstdCompressSync } from 'node:zlib'

import { apply } from '../index.js'
import { resolveConfig } from '../lib/config.js'
import { scanDshSessions } from '../lib/dsh-sessions.js'
import { initializeTopicsStorage, resolveTopicsMigration } from '../lib/topics-migration.js'
import { appendMasterMemory, loadMetaStore, scanArchivedTranscripts, syncAndMergeSessions, writeDistilledNote } from '../lib/vault.js'

const person = { id: 'test-master', name: '测试大师', domain: 'thinking' }
const lookup = { resolve: ({ id, name }) => id === person.id || name === person.name ? person : null }

test('系统回复风格通过 API 持久保存，切换目录和重启均保留，拒绝无效值', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-settings-'))
	try {
		const options = { topicsRoot: path.join(root, 'topics'), transcriptsDir: path.join(root, 'records'), metaStorePath: path.join(root, 'meta.json') }
		let handler
		const ctx = { get: () => undefined, effect: (register) => register(), webServer: { register: (entry) => { handler = entry.handler } } }
		const call = async (route, body, overrides = {}) => {
			const request = Readable.from(body ? [Buffer.from(JSON.stringify(body))] : [])
			Object.assign(request, { method: body ? 'POST' : 'GET', url: '/api/dsh-wisdom-hall' + route, headers: { host: '127.0.0.1', 'content-type': 'application/json' }, socket: { remoteAddress: '127.0.0.1' } }, overrides)
			const response = { writeHead(status) { this.status = status }, end(payload) { this.body = JSON.parse(payload) } }
			await handler(request, response)
			return response
		}
		apply(ctx, options)
		assert.equal((await call('/settings')).body.replyStyle, 'balanced')
		for (const replyStyle of ['concise', 'balanced', 'detailed']) {
			const result = await call('/settings', { replyStyle })
			assert.equal(result.status, 200)
			assert.equal(result.body.replyStyle, replyStyle)
		}
		const selected = path.join(root, 'chosen-records')
		assert.equal((await call('/storage', { transcriptsDir: selected })).status, 200)
		apply(ctx, options)
		let settings = (await call('/settings')).body
		assert.equal(settings.replyStyle, 'detailed')
		assert.equal(settings.transcriptsDir, selected)
		assert.equal((await call('/settings', { replyStyle: 'invalid' })).status, 400)
		assert.equal((await call('/settings')).body.replyStyle, 'detailed')
		// Exercise the registered native-picker route without opening a modal during tests.
		const native = await call('/master-pick', {}, { headers: { host: '127.0.0.1', 'content-type': 'text/plain' } })
		assert.equal(native.status, 415)
		assert.equal(native.body.error.code, 'bad-content-type')
		assert.equal((await call('/master-pick', {}, { socket: { remoteAddress: '192.0.2.1' } })).status, 403)
		assert.ok((await call('/health')).body.capabilities.includes('master-pick'))
	} finally { await rm(root, { recursive: true, force: true }) }
})

test('回答风格指令不会混入历史用户问题或归档正文', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-style-transcript-'))
	try {
		const folder = path.join(root, 'workspace', 'styled-session')
		await mkdir(folder, { recursive: true })
		const events = [
			{ type: 'session', id: 'styled-session', createdAt: 1000 },
			{ type: 'session/title', data: { title: '智囊团 · 测试大师 · 原始议题' } },
			{ type: 'user/message', seq: 1, data: { source: { kind: 'user' }, content: [{ type: 'text', text: '/test-perspective\n开场设定' }] } },
			{ type: 'assistant/message', seq: 2, data: { turn: 1, message: { content: [{ type: 'text', text: '第一轮回答' }] } } },
			{ type: 'user/message', seq: 3, data: { source: { kind: 'user' }, content: [{ type: 'text', text: '【智囊团回复偏好 · detailed】\n设置说明\n【回复偏好结束】\n\n请进一步解释' }] } },
		]
		await writeFile(path.join(folder, 'session.v4.jsonl.zstd'), zstdCompressSync(Buffer.from(events.map((event) => JSON.stringify(event)).join('\n') + '\n')))
		const sessions = await scanDshSessions(root, { resolve: () => person })
		assert.equal(sessions[0].messages.at(-1).text, '请进一步解释')
		const config = resolveConfig({ topicsRoot: path.join(root, 'topics'), transcriptsDir: path.join(root, 'records') })
		const archived = await syncAndMergeSessions(config, sessions, lookup, { sessions: {} })
		const markdown = await readFile(archived.sessions[0].archiveAbsPath, 'utf8')
		assert.match(markdown, /请进一步解释/)
		assert.doesNotMatch(markdown, /设置说明/)
	} finally { await rm(root, { recursive: true, force: true }) }
})

test('默认资料路径按当前账号生成，未确认迁移前保留旧位置', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-topics-'))
	try {
		assert.equal(resolveConfig().topicsRoot, path.join(os.homedir(), '.dsh', 'dsh-wisdom-hall', 'topics'))
		const documents = path.join(root, 'Documents')
		const legacy = path.join(documents, '旧资料库', 'topics')
		const legacyResearch = path.join(legacy, '智囊团', 'research')
		const destination = path.join(root, 'portable', 'topics')
		const targetResearch = path.join(destination, '智囊团', 'research')
		const options = { metaStorePath: path.join(root, 'meta.json') }
		await mkdir(legacyResearch, { recursive: true })
		await mkdir(targetResearch, { recursive: true })
		await writeFile(path.join(legacyResearch, '现有.md'), '旧数据')
		await writeFile(path.join(legacyResearch, '新增.md'), '可复制')
		await writeFile(path.join(targetResearch, '现有.md'), '新数据')

		const config = resolveConfig(options)
		config.defaultTopicsRoot = destination
		await initializeTopicsStorage(config, {}, documents)
		assert.equal(config.topicsRoot, legacy)
		assert.deepEqual(config.topicsMigration?.candidates, [legacy])
		await assert.rejects(resolveTopicsMigration(config, 'copy', documents), /选择无效/)

		const result = await resolveTopicsMigration(config, 'copy', legacy)
		assert.deepEqual(result, { copied: 1, skipped: 1, topicsRoot: destination })
		assert.equal(await readFile(path.join(legacyResearch, '现有.md'), 'utf8'), '旧数据')
		assert.equal(await readFile(path.join(targetResearch, '现有.md'), 'utf8'), '新数据')
		assert.equal(await readFile(path.join(targetResearch, '新增.md'), 'utf8'), '可复制')
		assert.equal(config.topicsMigration, null)
		const restarted = resolveConfig(options)
		const { settings } = await loadMetaStore(options.metaStorePath)
		await initializeTopicsStorage(restarted, settings, documents)
		assert.equal(restarted.topicsRoot, destination)
		assert.ok(restarted.legacyTranscriptsDirs.includes(path.join(legacy, '智囊团', 'transcripts')))
		const explicit = resolveConfig({ ...options, topicsRoot: legacy })
		await initializeTopicsStorage(explicit, settings, documents)
		assert.equal(explicit.topicsRoot, legacy)
	} finally {
		await rm(root, { recursive: true, force: true })
	}
})

function sampleSession(sourceMtimeMs = 100) {
	return {
		sessionId: 'session-test-123',
		masterId: person.id,
		masterName: person.name,
		domainId: person.domain,
		agentPreset: 'aio-codex',
		title: '如何选择',
		createdAt: '2026-12-11',
		updatedAt: '2026-12-11',
		createdAtMs: 1796947200000,
		updatedAtMs: 1796947200000,
		sourceMtimeMs,
		turns: 1,
		messageCount: 2,
		messages: [
			{ id: 'u1', role: 'user', text: '我的问题', isOpening: false, time: 1796947200000 },
			{ id: 'a1', role: 'assistant', text: '大师的回答', isOpening: false, time: 1796947201000 },
		],
	}
}

test('对话保存目录独立于 Obsidian，切换目录后旧记录仍可读取', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-storage-'))
	try {
		const config = resolveConfig({
			topicsRoot: path.join(root, 'vault'),
			transcriptsDir: path.join(root, 'local-records'),
			metaStorePath: path.join(root, 'meta.json'),
		})
		const first = await syncAndMergeSessions(config, [sampleSession()], lookup, { sessions: {} })
		assert.equal(first.storageError, '')
		assert.equal(first.syncedCount, 1)
		const firstFile = first.sessions[0].archiveAbsPath
		assert.ok(firstFile.startsWith(config.transcriptsDir + path.sep))
		assert.match(await readFile(firstFile, 'utf8'), /agent_preset: aio-codex/)

		const renamed = sampleSession(101)
		renamed.title = '新标题'
		const second = await syncAndMergeSessions(config, [renamed], lookup, { sessions: {} })
		assert.equal(second.sessions[0].archiveAbsPath, firstFile)

		const oldDir = config.transcriptsDir
		config.transcriptsDir = path.join(root, 'another-folder')
		config.legacyTranscriptsDirs = [oldDir]
		const moved = await syncAndMergeSessions(config, [sampleSession(102)], lookup, { sessions: {} })
		assert.ok(moved.sessions[0].archiveAbsPath.startsWith(config.transcriptsDir + path.sep))
		assert.equal((await scanArchivedTranscripts(config, lookup)).length, 1)
	} finally {
		await rm(root, { recursive: true, force: true })
	}
})

test('记录目录不可写时仍返回会话，笔记与记忆卡只在明确调用时写入', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-actions-'))
	try {
		const config = resolveConfig({ topicsRoot: path.join(root, 'vault'), transcriptsDir: path.join(root, 'records') })
		await writeFile(config.transcriptsDir, 'not a directory')
		const state = await syncAndMergeSessions(config, [sampleSession()], lookup, { sessions: {} })
		assert.equal(state.sessions.length, 1)
		assert.match(state.storageError, /保存失败/)

		const note = await writeDistilledNote(config, person, 'session-test-123', '判断要点', '先核实事实，再做决定。')
		assert.ok(note.absPath.startsWith(config.researchDir + path.sep))
		assert.match(await readFile(note.absPath, 'utf8'), /先核实事实/)
		const memory = await appendMasterMemory(config, person, '下次记得核实预算。')
		assert.match(memory.content, /下次记得核实预算/)
	} finally {
		await rm(root, { recursive: true, force: true })
	}
})

test('记忆卡追加完整长对话，保留旧记忆并明确拒绝超限内容', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-full-memory-'))
	try {
		const config = resolveConfig({ topicsRoot: path.join(root, 'topics') })
		await appendMasterMemory(config, person, '原有决定')
		const content = '第一轮问题与回答\n' + '长对话细节。'.repeat(1000) + '\n最后一轮的决定'
		const saved = await appendMasterMemory(config, person, content)
		assert.ok(saved.content.includes(content))
		const file = await readFile(saved.absPath, 'utf8')
		assert.match(file, /原有决定/)
		assert.ok(file.includes(content))
		await assert.rejects(appendMasterMemory(config, person, '字'.repeat(100001)), /100000/)
		assert.equal(await readFile(saved.absPath, 'utf8'), file)
	} finally { await rm(root, { recursive: true, force: true }) }
})

test('保存位置 API 校验路径并在重启后保留选择', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-api-'))
	try {
		const options = {
			topicsRoot: path.join(root, 'vault'),
			transcriptsDir: path.join(root, 'initial'),
			metaStorePath: path.join(root, 'meta.json'),
			dshSessionsDir: path.join(root, 'dsh-sessions'),
		}
		let handler
		const ctx = {
			get: () => undefined,
			effect: (register) => register(),
			webServer: { register: (entry) => { handler = entry.handler; return () => {} } },
		}
		const call = async (method, route, body) => {
			const request = Readable.from(body ? [Buffer.from(JSON.stringify(body))] : [])
			request.method = method
			request.url = `/api/dsh-wisdom-hall${route}`
			request.headers = { host: '127.0.0.1' }
			const response = { status: 0, body: '', writeHead(status) { this.status = status }, end(payload) { this.body = payload || '' } }
			await handler(request, response)
			return { status: response.status, body: JSON.parse(response.body) }
		}
		apply(ctx, options)
		assert.equal((await call('POST', '/storage', { transcriptsDir: 'relative/path' })).status, 400)
		const selected = path.join(root, 'chosen')
		assert.equal((await call('POST', '/storage', { transcriptsDir: selected })).status, 200)
		apply(ctx, options)
		assert.equal((await call('GET', '/storage')).body.transcriptsDir, selected)
	} finally {
		await rm(root, { recursive: true, force: true })
	}
})

test('大师案头软删除同步到问策录与前情，并可恢复归档', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-delete-'))
	try {
		const options = {
			topicsRoot: path.join(root, 'vault'), transcriptsDir: path.join(root, 'records'),
			metaStorePath: path.join(root, 'meta.json'), dshSessionsDir: path.join(root, 'sessions'),
		}
		const source = Object.assign(sampleSession(), { masterId: 'jung', masterName: '荣格', domainId: 'psyche' })
		const { sessions: [archived] } = await syncAndMergeSessions(resolveConfig(options), [source], lookup, { sessions: {} })
		let handler
		apply({
			get: () => undefined, effect: (register) => register(),
			webServer: { register: (entry) => { handler = entry.handler; return () => {} } },
		}, options)
		async function call(route, body) {
			const request = Readable.from(body ? [Buffer.from(JSON.stringify(body))] : [])
			request.method = body ? 'POST' : 'GET'
			request.url = '/api/dsh-wisdom-hall' + route
			request.headers = { host: '127.0.0.1' }
			const response = { writeHead(status) { this.status = status }, end(payload) { this.body = JSON.parse(payload) } }
			await handler(request, response)
			assert.equal(response.status, 200)
			return response.body
		}
		const sessionId = source.sessionId
		const context = { masterId: 'jung', sessionIds: [sessionId] }
		assert.equal((await call('/master?id=jung')).sessions.length, 1)
		assert.match((await call('/context-pack', context)).prompt, /大师的回答/)
		await call('/session-delete', { sessionId, deleted: true })
		assert.deepEqual((await call('/master?id=jung')).sessions, [])
		assert.equal((await call('/overview')).deletedSessions[0].sessionId, sessionId)
		assert.doesNotMatch((await call('/context-pack', context)).prompt, /大师的回答/)
		assert.match(await readFile(archived.archiveAbsPath, 'utf8'), /大师的回答/)
		await call('/session-delete', { sessionId, deleted: false })
		assert.equal((await call('/master?id=jung')).sessions[0].sessionId, sessionId)
	} finally {
		await rm(root, { recursive: true, force: true })
	}
})
