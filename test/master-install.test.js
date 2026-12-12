import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, readdir, realpath, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Readable } from 'node:stream'
import { test } from 'node:test'
import { crc32, deflateRawSync } from 'node:zlib'
import { inspectMasterBundle, installMaster, previewMaster, probeLocalMaster, scanLocalSkills, setMasterActive, validateAvatar } from '../lib/master-install.js'
import { readRoster } from '../lib/roster.js'
import { apply } from '../index.js'
import { setMasterDomains, setMasterRemoved } from '../lib/roster.js'

const rosterFile = fileURLToPath(new URL('../roster.json', import.meta.url))
const portrait = new URL('../assets/avatars/jung.jpg', import.meta.url)
const entry = (name, raw) => ({ name, data: Buffer.from(raw).toString('base64') })
const skill = '---\nname: sample-mentor\ndescription: |\n  整理复杂决策的视角。\n---\n# 示例大师\n\n## 人物背景\n这是用于测试的资料。\n'
const draft = {
	id: 'sample-mentor', skill: 'sample-mentor', name: '示例大师', domain: 'craft',
	who: '研究决策的示例人物。', helps: '整理复杂的选择。', line: '先辨认选择条件。',
	profile: { overview: '这里介绍人物背景。', goodAt: ['分析决策'], questionExamples: ['我应该如何权衡？'],
		method: '列出选项。', boundaries: '需要核实相关事实。' },
}

test('移除内置大师只隐藏选人卡片，恢复后归回原领域', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-remove-'))
	const skills = path.join(root, 'skills')
	try {
		await setMasterRemoved(rosterFile, skills, 'jung', true)
		const removed = await readRoster(rosterFile, skills)
		assert.equal(removed.people.some(({ id }) => id === 'jung'), false)
		assert.equal(removed.byId.get('jung').removed, true)
		assert.equal(removed.domains.find(({ id }) => id === 'psyche').people.includes('jung'), false)
		await setMasterRemoved(rosterFile, skills, 'jung', false)
		assert.ok((await readRoster(rosterFile, skills)).people.some(({ id }) => id === 'jung'))
	} finally {
		await rm(root, { recursive: true, force: true })
	}
})

test('大师领域支持多选、清空和重启保留，兼容停用与移除状态且不修改原名册', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-domains-'))
	const skills = path.join(root, 'skills')
	const before = await readFile(rosterFile, 'utf8')
	try {
		let roster = await readRoster(rosterFile, skills)
		assert.deepEqual(roster.byId.get('jung').domains, ['psyche', 'metaphysics'])
		await setMasterDomains(rosterFile, skills, 'jung', ['wealth', 'craft', 'metaphysics'])
		roster = await readRoster(rosterFile, skills)
		assert.deepEqual(roster.byId.get('jung').domains, ['wealth', 'craft', 'metaphysics'])
		assert.equal(roster.byId.get('jung').domain, 'wealth')
		assert.equal(roster.domains.find((d) => d.id === 'psyche').people.includes('jung'), false)
		for (const id of ['wealth', 'craft', 'metaphysics']) assert.ok(roster.domains.find((d) => d.id === id).people.includes('jung'))
		await setMasterRemoved(rosterFile, skills, 'jung', true)
		assert.equal((await readRoster(rosterFile, skills)).domains.some((d) => d.people.includes('jung')), false)
		await setMasterRemoved(rosterFile, skills, 'jung', false)
		assert.deepEqual((await readRoster(rosterFile, skills)).byId.get('jung').domains, ['wealth', 'craft', 'metaphysics'])
		await setMasterDomains(rosterFile, skills, 'jung', [])
		roster = await readRoster(rosterFile, skills)
		assert.deepEqual(roster.byId.get('jung').domains, [])
		assert.ok(roster.people.some((p) => p.id === 'jung'))
		assert.equal(roster.domains.some((d) => d.people.includes('jung')), false)
		await assert.rejects(setMasterDomains(rosterFile, skills, 'jung', ['not-a-domain']), /有效的领域/)
		assert.deepEqual((await readRoster(rosterFile, skills)).byId.get('jung').domains, [])
		await installMaster(rosterFile, skills, { files: [entry('SKILL.md', skill)], person: draft, avatar: '', confirmed: true, source: 'imported' })
		await setMasterDomains(rosterFile, skills, draft.id, ['psyche', 'wealth', 'craft'])
		assert.equal((await readRoster(rosterFile, skills)).domains.some((d) => d.people.includes(draft.id)), false)
		await setMasterActive(rosterFile, skills, draft.id, true)
		roster = await readRoster(rosterFile, skills)
		assert.deepEqual(roster.byId.get(draft.id).domains, ['psyche', 'wealth', 'craft'])
		for (const id of ['psyche', 'wealth', 'craft']) assert.ok(roster.domains.find((d) => d.id === id).people.includes(draft.id))
		assert.equal(await readFile(rosterFile, 'utf8'), before)
	} finally { await rm(root, { recursive: true, force: true }) }
})

test('Skill 预览识别多行说明、显示引用提示，并拒绝脚本文件', () => {
	const source = entry('sample-mentor/SKILL.md', skill + '\n需要 [案例](references/missing.md)。\n')
	const { info } = inspectMasterBundle({ files: [source, entry('sample-mentor/master.json', JSON.stringify(draft))] })
	assert.equal(info.name, 'sample-mentor')
	assert.equal(info.description, '整理复杂决策的视角。')
	assert.equal(info.draft.name, '示例大师')
	assert.match(info.warnings.join(' '), /找不到引用/)
	assert.throws(() => inspectMasterBundle({ files: [source, entry('sample-mentor/scripts/setup.js', '// 仅用于测试')] }), /不支持/)
})

test('ZIP 预览读取一份压缩的 Skill', async () => {
	const filename = Buffer.from('sample-mentor/SKILL.md')
	const source = Buffer.from(skill)
	const compressed = deflateRawSync(source)
	const local = Buffer.alloc(30)
	local.writeUInt32LE(0x04034b50)
	local.writeUInt16LE(filename.length, 26)
	const central = Buffer.alloc(46)
	central.writeUInt32LE(0x02014b50)
	central.writeUInt16LE(8, 10)
	central.writeUInt32LE(crc32(source), 16)
	central.writeUInt32LE(compressed.length, 20)
	central.writeUInt32LE(source.length, 24)
	central.writeUInt16LE(filename.length, 28)
	const end = Buffer.alloc(22)
	end.writeUInt32LE(0x06054b50)
	end.writeUInt16LE(1, 8)
	end.writeUInt16LE(1, 10)
	end.writeUInt32LE(central.length + filename.length, 12)
	end.writeUInt32LE(local.length + filename.length + compressed.length, 16)
	const zip = Buffer.concat([local, filename, compressed, central, filename, end]).toString('base64')
	assert.equal(inspectMasterBundle({ zip }).info.name, 'sample-mentor')

	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-zip-'))
	try {
		const file = path.join(root, 'sample.zip')
		await writeFile(file, Buffer.from(zip, 'base64'))
		assert.equal((await previewMaster({ localPath: file })).info.name, 'sample-mentor')
		assert.equal((await probeLocalMaster(file)).verdict, 'direct-import')
	} finally {
		await rm(root, { recursive: true, force: true })
	}
})

test('安装通过确认后入册，带头像时校验头像，重复安装保留原包', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-install-'))
	const skills = path.join(root, 'skills')
	const avatar = await readFile(portrait)
	const payload = { files: [entry('SKILL.md', skill)], person: draft, avatar: avatar.toString('base64'), source: 'nuwa' }
	try {
		await assert.rejects(installMaster(rosterFile, skills, payload), /请确认/)
		await assert.rejects(installMaster(rosterFile, skills, { ...payload, confirmed: true, avatar: 'AA==' }), /JPEG/)
		assert.deepEqual(await readdir(root), [])

		const installed = await installMaster(rosterFile, skills, { ...payload, confirmed: true, activate: true })
		assert.equal(installed.source.type, 'nuwa')
		const manifest = JSON.parse(await readFile(path.join(skills, installed.skill, 'manifest.json'), 'utf8'))
		assert.match(manifest.sha256, /^[0-9a-f]{64}$/)
		await assert.rejects(installMaster(rosterFile, skills, { ...payload, confirmed: true }), /已存在/)
		const roster = await readRoster(rosterFile, skills)
		assert.equal(roster.byId.get(installed.id).profile.overview, draft.profile.overview)
		assert.ok(roster.domains.find(({ id }) => id === 'craft').people.includes(installed.id))
		assert.equal(await readFile(path.join(skills, installed.skill, 'SKILL.md'), 'utf8'), skill)
		validateAvatar(await readFile(path.join(skills, installed.skill, 'avatar.jpg')))
		assert.deepEqual(await readdir(root), ['skills'])
	} finally {
		await rm(root, { recursive: true, force: true })
	}
})

test('本地导入可省略头像和人物问答字段', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-minimal-'))
	const skills = path.join(root, 'skills')
	const person = { ...draft, who: '', helps: '', line: '',
		profile: { overview: '', goodAt: [], questionExamples: [], method: '', boundaries: '' } }
	try {
		const installed = await installMaster(rosterFile, skills, {
			files: [entry('SKILL.md', skill)], person, avatar: '', confirmed: true, source: 'imported', origin: '~/.skills/sample-mentor',
		})
		assert.equal(installed.name, '示例大师')
		assert.equal(installed.who, '')
		assert.equal(installed.active, false)
		assert.ok(!(await readdir(path.join(skills + '-inactive', installed.skill))).includes('avatar.jpg'))
		const roster = await readRoster(rosterFile, skills)
		assert.equal(roster.byId.get(installed.id).source.type, 'imported')
		assert.deepEqual(roster.byId.get(installed.id).profile.goodAt, [])
		assert.equal(roster.people.some(({ id }) => id === installed.id), false)
		assert.equal(roster.managed[0].origin, '~/.skills/sample-mentor')
		await setMasterActive(rosterFile, skills, installed.id, true)
		const active = await readRoster(rosterFile, skills)
		assert.ok(active.domains.find(({ id }) => id === 'craft').people.includes(installed.id))
		await setMasterActive(rosterFile, skills, installed.id, false)
		assert.equal((await readRoster(rosterFile, skills)).byId.get(installed.id).active, false)
		assert.equal(await readFile(path.join(skills + '-inactive', installed.skill, 'SKILL.md'), 'utf8'), skill)
	} finally {
		await rm(root, { recursive: true, force: true })
	}
})

test('本地路径预览限制在本机，并只安装确认过的原始文件', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-local-'))
	const folder = path.join(root, 'Skill with spaces')
	const skillFile = path.join(folder, 'SKILL.md')
	const installedSkills = path.join(root, 'installed')
	const avatar = (await readFile(portrait)).toString('base64')
	try {
		await mkdir(folder)
		await writeFile(skillFile, skill)
		await writeFile(path.join(folder, '.notes.md'), '# 隐藏笔记\n')
		let handler
		apply({ get: () => undefined, effect: (register) => register(),
			webServer: { register: (entry) => { handler = entry.handler } },
		}, { metaStorePath: path.join(root, 'meta.json') })
		async function callPreview(origin, remoteAddress, localPath) {
			const request = Readable.from([Buffer.from(JSON.stringify({ localPath }))])
			request.method = 'POST'
			request.url = '/api/dsh-wisdom-hall/master-preview'
			request.headers = { host: 'localhost:3000', origin, 'content-type': 'application/json' }
			request.socket = { remoteAddress }
			const response = {
				writeHead(status) { this.status = status },
				end(payload) { this.body = JSON.parse(payload) },
			}
			await handler(request, response)
			return response
		}
		assert.equal((await callPreview('http://localhost:3000', '::1', root)).status, 404)
		assert.equal((await callPreview('http://other.test', '::1', folder)).status, 403)
		assert.equal((await callPreview('http://localhost:3000', '192.0.2.1', folder)).status, 403)
		const response = await callPreview('http://localhost:3000', '::ffff:127.0.0.1', folder)
		assert.equal(response.status, 200)
		assert.equal(response.body.info.name, draft.skill)
		assert.deepEqual([...response.body.info.files].sort(), ['.notes.md', 'SKILL.md'])
		assert.equal(response.body.info.hidden, 1)
		const { digest } = response.body
		assert.equal((await previewMaster({ localPath: skillFile })).digest, digest)
		const request = { localPath: folder, previewDigest: digest, confirmed: true, person: draft, avatar }

		await writeFile(skillFile, skill + '\n资料更新了。\n')
		await assert.rejects(installMaster(rosterFile, installedSkills, request), /发生了变化/)
		assert.deepEqual(await readdir(root), ['Skill with spaces'])

		const updated = await previewMaster({ localPath: folder })
		await installMaster(rosterFile, installedSkills, { ...request, previewDigest: updated.digest, activate: true })
		assert.deepEqual(await readFile(path.join(installedSkills, draft.skill, 'SKILL.md')), await readFile(skillFile))
		assert.equal((await readRoster(rosterFile, installedSkills)).byId.get(draft.id).source.type, 'imported')
	} finally {
		await rm(root, { recursive: true, force: true })
	}
})

test('本地检查识别隐藏 Skill、隐藏素材和多个候选', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-probe-'))
	try {
		const masters = path.join(root, '.masters')
		const hiddenSkill = path.join(masters, '.hidden-mentor')
		await mkdir(path.join(hiddenSkill, 'references'), { recursive: true })
		await writeFile(path.join(hiddenSkill, 'SKILL.md'), skill.replace('sample-mentor', 'hidden-mentor').replace('# 示例大师', '# 隐藏大师'))
		await writeFile(path.join(hiddenSkill, 'references', '.secret.md'), '# 隐藏资料\n')

		let result = await probeLocalMaster(hiddenSkill)
		assert.equal(result.verdict, 'direct-import')
		assert.equal(result.info.name, 'hidden-mentor')
		assert.equal(result.info.hidden, 1)
		assert.ok(result.info.files.includes('references/.secret.md'))

		const persona = path.join(masters, '.persona.md')
		await writeFile(persona, '# 某人设\n\n素材。\n')
		result = await probeLocalMaster(persona)
		assert.equal(result.verdict, 'needs-distillation')
		assert.equal(result.sources[0].path, await realpath(persona))
		assert.match(result.sources[0].title, /某人设/)

		await mkdir(path.join(masters, 'second-mentor'))
		await writeFile(path.join(masters, 'second-mentor', 'SKILL.md'), skill)
		result = await probeLocalMaster(masters)
		assert.equal(result.verdict, 'multiple')
		assert.equal(result.candidates.length, 2)

		const loose = path.join(root, 'loose')
		await mkdir(path.join(loose, '.notes'), { recursive: true })
		await writeFile(path.join(loose, '.notes', 'interview.md'), '# 访谈\n')
		result = await probeLocalMaster(loose)
		assert.equal(result.verdict, 'needs-distillation')
		assert.equal(result.hiddenCount, 1)
		assert.ok(result.sources.some((item) => item.relative === '.notes/interview.md'))

		await mkdir(path.join(hiddenSkill, 'scripts'))
		await writeFile(path.join(hiddenSkill, 'scripts', 'setup.sh'), 'echo setup\n')
		result = await probeLocalMaster(hiddenSkill)
		assert.equal(result.verdict, 'fix-required')
		assert.match(result.reason, /不支持|脚本/)
	} finally {
		await rm(root, { recursive: true, force: true })
	}
})


test('扫描本地 Skill 只读 SKILL.md 头部，标出隐藏与已在团中的条目', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-scan-'))
	try {
		const skills = path.join(root, '.skills')
		const hidden = path.join(skills, '.hidden-mentor')
		const visible = path.join(skills, 'visible-mentor')
		await mkdir(hidden, { recursive: true })
		await mkdir(visible, { recursive: true })
		await writeFile(path.join(hidden, 'SKILL.md'), '---\nname: hidden-mentor\ndescription: 隐藏的决策视角。\n---\n# 隐藏\n')
		await writeFile(path.join(visible, 'SKILL.md'), '---\nname: visible-mentor\ndescription: 可见的决策视角。\n---\n# 可见\n')
		const result = await scanLocalSkills({ roots: [skills], installed: ['visible-mentor'] })
		assert.deepEqual(result.roots, [await realpath(skills)])
		const hiddenItem = result.candidates.find((item) => item.name === 'hidden-mentor')
		const visibleItem = result.candidates.find((item) => item.name === 'visible-mentor')
		assert.equal(hiddenItem.hidden, true)
		assert.equal(hiddenItem.installed, false)
		assert.equal(hiddenItem.description, '隐藏的决策视角。')
		assert.equal(visibleItem.installed, true)
		assert.equal(result.candidates[0].name, 'hidden-mentor')
	} finally {
		await rm(root, { recursive: true, force: true })
	}
})

test('路径检查路由同时接受 path 与 localPath 请求体', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-probe-route-'))
	try {
		const folder = path.join(root, 'sample-mentor')
		await mkdir(folder)
		await writeFile(path.join(folder, 'SKILL.md'), skill)
		let handler
		apply({ get: () => undefined, effect: (register) => register(),
			webServer: { register: (entry) => { handler = entry.handler } },
		}, { metaStorePath: path.join(root, 'meta.json') })
		async function call(body, remoteAddress = '::1') {
			const request = Readable.from([Buffer.from(JSON.stringify(body))])
			request.method = 'POST'
			request.url = '/api/dsh-wisdom-hall/master-probe'
			request.headers = { host: 'localhost:3000', origin: 'http://localhost:3000', 'content-type': 'application/json' }
			request.socket = { remoteAddress }
			const response = {
				writeHead(status) { this.status = status },
				end(payload) { this.body = JSON.parse(payload) },
			}
			await handler(request, response)
			return response
		}
		const viaPath = await call({ path: folder })
		const viaLocalPath = await call({ localPath: folder })
		assert.equal(viaPath.status, 200)
		assert.equal(viaPath.body.verdict, 'direct-import')
		assert.equal(viaLocalPath.status, 200)
		assert.equal(viaLocalPath.body.info.name, 'sample-mentor')
		const remote = await call({ path: folder }, '203.0.113.7')
		assert.equal(remote.status, 403)
		assert.equal(remote.body.error.code, 'local-skill-only')
	} finally {
		await rm(root, { recursive: true, force: true })
	}
})
