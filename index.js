/**
 * 智囊团 Host：
 * - 头像 / 主题门牌 / 动态名册
 * - DSH 历史会话解析与可选本地目录的对话归档
 * - Obsidian 沉淀笔记扫描与全文阅读（兼容 智囊团 / 问津 及各主题 research/）
 * - 大师长期记忆卡读写（topics/智囊团/memories/<大师名>.md）
 * - 跨会话上下文包组装
 */
import { constants, readFileSync } from 'node:fs'
import { access, mkdir, readFile, stat } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { REPLY_STYLES, resolveConfig } from './lib/config.js'
import { createOnboardingKit } from './lib/onboarding-matcher.js'
import {
	applySettingsPatch,
	defaultOnboarding,
	normalizeAgentPreset,
	normalizeOnboarding,
	normalizeWebSearch,
	publicSettings,
	resolveStoredThemeMode,
	validateSettingsPatch,
} from './lib/settings.js'
import { initializeTopicsStorage, resolveTopicsMigration } from './lib/topics-migration.js'
import { pickMasterSource } from './lib/master-picker.js'
import { scanDshSessions } from './lib/dsh-sessions.js'
import { ID_PATTERN, buildRosterLookup, inactiveMastersDir, loadAllPeople, setMasterDomains, setMasterRemoved } from './lib/roster.js'
import { installMaster, previewMaster, probeLocalMaster, scanLocalSkills, setMasterActive } from './lib/master-install.js'
import { checkForUpdate } from './lib/update-check.js'
import {
	FIXED_PACKAGE_NAME,
	applyPluginUpdate,
	assertSafeUpdateRequest,
	buildManualCommands,
	createUpdateLock,
	readInstallContext,
} from './lib/update-apply.js'
import {
	buildContextPack,
	appendMasterMemory,
	loadMetaStore,
	readMasterMemory,
	readVaultNote,
	saveMetaStore,
	scanDistilledNotes,
	syncAndMergeSessions,
	writeMasterMemory,
	writeDistilledNote,
} from './lib/vault.js'

export const inject = ['webServer']

const ROUTE_PREFIX = '/api/dsh-wisdom-hall'
const MAX_BODY_BYTES = 512 * 1024
const PLUGIN_ROOT = path.dirname(fileURLToPath(import.meta.url))
const ASSET_ROOT = path.join(PLUGIN_ROOT, 'assets')
const AVATAR_DIR = path.join(ASSET_ROOT, 'avatars')
const THUMBNAIL_DIR = path.join(ASSET_ROOT, 'avatar-thumbnails')
const DOOR_DIR = path.join(ASSET_ROOT, 'doors')
const DOOR_LIGHT_DIR = path.join(ASSET_ROOT, 'doors-light')
const FEEDBACK_QR_FILE = path.join(ASSET_ROOT, 'feedback-qr.jpg')
const SKILLS_DIR = path.join(PLUGIN_ROOT, 'skills')
const MASTERS_DIR = path.join(SKILLS_DIR, 'wisdom-hall', 'masters')
const ROSTER_FILE = path.join(PLUGIN_ROOT, 'roster.json')
const UPDATE_CACHE_TTL_MS = 30 * 60 * 1000
const PLUGIN_PKG = (() => {
	try { return JSON.parse(readFileSync(path.join(PLUGIN_ROOT, 'package.json'), 'utf8')) }
	catch { return { name: 'dsh-wisdom-hall', version: '' } }
})()
const PLUGIN_NAME = typeof PLUGIN_PKG.name === 'string' && PLUGIN_PKG.name ? PLUGIN_PKG.name : 'dsh-wisdom-hall'
const PLUGIN_VERSION = typeof PLUGIN_PKG.version === 'string' ? PLUGIN_PKG.version : ''

export function apply(ctx, rawConfig) {
	const config = resolveConfig(rawConfig)
	config.themeMode = 'dark'
	config.onboarding = defaultOnboarding()
	config.settingsReady = true
	config.settingsError = null
	const settingsReady = loadMetaStore(config.metaStorePath).then(async (meta) => {
		if (REPLY_STYLES.includes(meta.settings?.replyStyle)) config.replyStyle = meta.settings.replyStyle
		config.themeMode = resolveStoredThemeMode(meta.settings)
		config.agentPreset = normalizeAgentPreset(meta.settings?.agentPreset)
		config.webSearchEnabled = normalizeWebSearch(meta.settings?.webSearchEnabled)
		config.onboarding = normalizeOnboarding(meta.settings?.onboarding)
		const saved = validStoredDirectory(meta.settings?.transcriptsDir)
		if (saved) {
			config.legacyTranscriptsDirs = uniqueDirectories([
				config.transcriptsDir,
				...(Array.isArray(meta.settings?.previousTranscriptsDirs) ? meta.settings.previousTranscriptsDirs : []),
				...config.legacyTranscriptsDirs,
			], saved)
			config.transcriptsDir = saved
		}
		await initializeTopicsStorage(config, meta.settings)
		config.settingsReady = true
		config.settingsError = null
	}).catch((error) => {
		console.warn('[dsh-wisdom-hall] storage settings unavailable', error)
		config.settingsReady = false
		config.settingsError = {
			code: error?.code || 'meta-unreadable',
			message: error instanceof Error ? error.message : String(error),
		}
	})
	const fence = createFence(ctx)
	const archivedRevisions = new Map()
	const updateCache = { at: 0, data: null }
	const updateLock = createUpdateLock()
	const updateJob = { status: 'idle', result: null, startedAt: null }
	let chain = Promise.resolve()
	const locked = (fn) => {
		const run = chain.then(fn, fn)
		chain = run.then(
			() => undefined,
			() => undefined,
		)
		return run
	}

	ctx.effect(
		() =>
			ctx.webServer.register({
				kind: 'prefix',
				path: ROUTE_PREFIX,
				handler: (request, response) => handleRequest(request, response, { config, locked, settingsReady, archivedRevisions, updateCache, updateLock, updateJob }, fence),
			}),
		'dsh-wisdom-hall: /api/dsh-wisdom-hall/*',
	)
}

async function handleRequest(request, response, env, fence) {
	const rejection = fence(request)
	if (rejection !== undefined) {
		sendJson(response, rejection, { ok: false, error: { code: rejection === 401 ? 'unauthorized' : 'forbidden' } })
		return
	}

	const method = String(request.method ?? 'GET').toUpperCase()
	const url = new URL(request.url ?? '/', 'http://local.dsh')
	const route = url.pathname.startsWith(ROUTE_PREFIX)
		? url.pathname.slice(ROUTE_PREFIX.length) || '/'
		: url.pathname

	if (method === 'OPTIONS') {
		response.writeHead(204, {
			'access-control-allow-methods': 'GET, POST, OPTIONS',
			'access-control-allow-headers': 'content-type',
			'cache-control': 'no-store',
		})
		response.end()
		return
	}

	try {
		await env.settingsReady
		if ((method === 'GET' || method === 'HEAD') && route === '/avatar') {
			const id = url.searchParams.get('id')
			const skill = url.searchParams.get('custom')
			const targetDir = url.searchParams.get('size') === '256' ? THUMBNAIL_DIR : AVATAR_DIR
			if (skill && ID_PATTERN.test(skill)) {
				const bundledAvatar = ID_PATTERN.test(String(id ?? '')) ? path.join(targetDir, `${id}.jpg`) : ''
				if (bundledAvatar && bundledAvatar.startsWith(targetDir + path.sep)) {
					try {
						await access(bundledAvatar, constants.R_OK)
						await sendImage(response, targetDir, id, method === 'HEAD', 'missing-avatar')
						return
					} catch {}
				}
				const { byId } = await loadAllPeople(ROSTER_FILE, env.config.customSkillsDir)
				const person = byId.get(id)
				if (person?.skill === skill && ['imported', 'nuwa'].includes(person.source?.type)) {
					const root = person.active === false ? inactiveMastersDir(env.config.customSkillsDir) : env.config.customSkillsDir
					await sendImage(response, path.join(root, skill), 'avatar', method === 'HEAD', 'missing-avatar')
					return
				}
			}
			await sendImage(response, targetDir, id, method === 'HEAD', 'missing-avatar')
			return
		}
		if ((method === 'GET' || method === 'HEAD') && route === '/door') {
			const id = url.searchParams.get('id')
			const isLight = url.searchParams.get('theme') === 'light'
			if (isLight) {
				await sendDoorLight(response, id, method === 'HEAD')
				return
			}
			await sendDoorImage(response, DOOR_DIR, id, method === 'HEAD', 'missing-door')
			return
		}
		if ((method === 'GET' || method === 'HEAD') && route === '/feedback-qr') {
			await sendAsset(response, FEEDBACK_QR_FILE, 'image/jpeg', method === 'HEAD', 'missing-feedback-qr', 'no-store')
			return
		}
		if ((method === 'GET' || method === 'HEAD') && route === '/health') {
			sendJson(response, 200, { ok: true, version: PLUGIN_VERSION, topicsRoot: env.config.topicsRoot, hallDir: env.config.hallDir, transcriptsDir: env.config.transcriptsDir, capabilities: ['settings', 'master-pick', 'storage-pick', 'master-domains', 'update-check', 'update-apply'] })
			return
		}
		if ((method === 'GET' || method === 'HEAD') && route === '/settings') {
			if (env.config.settingsReady === false) {
				sendError(response, 503, env.config.settingsError?.code || 'meta-unreadable', env.config.settingsError?.message || '本地设置暂不可用')
				return
			}
			sendJson(response, 200, publicSettings({
				version: PLUGIN_VERSION,
				replyStyle: env.config.replyStyle,
				transcriptsDir: env.config.transcriptsDir,
				themeMode: env.config.themeMode,
				agentPreset: env.config.agentPreset,
				webSearchEnabled: env.config.webSearchEnabled,
				onboarding: env.config.onboarding,
			}))
			return
		}
		if ((method === 'GET' || method === 'HEAD') && route === '/update-check') {
			const force = url.searchParams.get('force') === '1'
			if (!force && env.updateCache?.data && Date.now() - env.updateCache.at < UPDATE_CACHE_TTL_MS) {
				sendJson(response, 200, env.updateCache.data)
				return
			}
			const result = await checkForUpdate({ currentVersion: PLUGIN_VERSION, packageName: PLUGIN_NAME })
			const install = await readInstallContext({ pluginRoot: PLUGIN_ROOT })
			const enriched = {
				...result,
				packageName: FIXED_PACKAGE_NAME,
				installKind: install.installKind,
				canAutoUpdate: install.canAutoUpdate,
				profile: install.profile,
				manualCommands: buildManualCommands({
					profile: install.profile,
					targetVersion: result.latestVersion || '',
					installKind: install.installKind,
				}),
			}
			if (env.updateCache && !result.offline) {
				env.updateCache.at = Date.now()
				env.updateCache.data = enriched
			}
			sendJson(response, 200, enriched)
			return
		}
		if ((method === 'GET' || method === 'HEAD') && route === '/update-apply') {
			const install = await readInstallContext({ pluginRoot: PLUGIN_ROOT })
			sendJson(response, 200, {
				ok: true,
				status: env.updateJob?.status || 'idle',
				busy: Boolean(env.updateLock?.isBusy?.()),
				result: env.updateJob?.result || null,
				startedAt: env.updateJob?.startedAt || null,
				packageName: FIXED_PACKAGE_NAME,
				currentVersion: PLUGIN_VERSION,
				installKind: install.installKind,
				canAutoUpdate: install.canAutoUpdate,
				profile: install.profile,
				manualCommands: buildManualCommands({
					profile: install.profile,
					targetVersion: '',
					installKind: install.installKind,
				}),
				preservedUserData: true,
			})
			return
		}
		if ((method === 'GET' || method === 'HEAD') && route === '/storage') {
			sendJson(response, 200, { ok: true, transcriptsDir: env.config.transcriptsDir, notesDir: env.config.researchDir, memoriesDir: env.config.memoriesDir, topicsMigration: env.config.topicsMigration })
			return
		}
		if ((method === 'GET' || method === 'HEAD') && route === '/roster') {
			const { domains, people, helpers, managed } = await loadAllPeople(ROSTER_FILE, env.config.customSkillsDir)
			sendJson(response, 200, {
				ok: true,
				skillsDir: SKILLS_DIR,
				customSkillsDir: env.config.customSkillsDir,
				rosterFile: ROSTER_FILE,
				topicsRoot: env.config.topicsRoot,
				hallDir: env.config.hallDir,
				transcriptsDir: env.config.transcriptsDir,
				memoriesDir: env.config.memoriesDir,
				topicsMigration: env.config.topicsMigration,
				domains,
				people,
				helpers,
				managed,
			})
			return
		}
		if ((method === 'GET' || method === 'HEAD') && route === '/overview') {
			if (env.config.settingsReady === false) {
				sendError(response, 503, env.config.settingsError?.code || 'meta-unreadable', env.config.settingsError?.message || '本地设置暂不可用')
				return
			}
			const forceSync = url.searchParams.get('sync') === '1'
			const payload = await env.locked(() => buildOverview(env.config, { forceSync }))
			sendJson(response, 200, payload)
			return
		}
		if ((method === 'GET' || method === 'HEAD') && route === '/master') {
			const masterId = String(url.searchParams.get('id') ?? '').trim()
			if (!ID_PATTERN.test(masterId)) {
				sendError(response, 400, 'bad-id', '人物编号不合法')
				return
			}
			const payload = await env.locked(() => buildMasterDesk(env.config, masterId))
			if (!payload) {
				sendError(response, 404, 'not-found', '找不到这位人物')
				return
			}
			sendJson(response, 200, payload)
			return
		}
		if ((method === 'GET' || method === 'HEAD') && route === '/transcript') {
			const sessionId = String(url.searchParams.get('id') ?? '').trim()
			if (!sessionId) {
				sendError(response, 400, 'bad-id', '缺少会话编号')
				return
			}
			const liveOnly = url.searchParams.get('live') === '1'
			const payload = liveOnly
				? await getLiveTranscript(env.config, sessionId)
				: await env.locked(() => getTranscriptDetail(env.config, sessionId))
			if (!payload) {
				sendError(response, 404, 'not-found', '找不到这场对话记录')
				return
			}
			sendJson(response, 200, { ok: true, transcript: payload })
			if (liveOnly) scheduleArchive(env, payload)
			return
		}
		if ((method === 'GET' || method === 'HEAD') && route === '/note') {
			const relPath = String(url.searchParams.get('path') ?? '').trim()
			const note = await readVaultNote(env.config, relPath)
			if (!note) {
				sendError(response, 404, 'not-found', '找不到这篇笔记')
				return
			}
			sendJson(response, 200, { ok: true, note })
			return
		}

		if (method === 'POST') {
			const masterUpload = route === '/master-preview' || route === '/master-install' || route === '/master-probe' || route === '/master-scan'
			if (masterUpload && !/^application\/json(?:;|$)/i.test(request.headers?.['content-type'] || '')) {
				sendError(response, 415, 'bad-content-type', '请从添加大师页面上传 Skill。')
				return
			}
			const body = await readJson(request, masterUpload ? 12 * 1024 * 1024 : undefined)
			if (route === '/update-apply') {
				if (!isLocalSkillRequest(request) || !/^application\/json(?:;|$)/i.test(request.headers?.['content-type'] || '')) {
					sendError(response, 403, 'local-only', '一键更新只能在运行 Harness 的本机发起。')
					return
				}
				if (env.updateLock?.isBusy?.() || env.updateJob?.status === 'running') {
					sendJson(response, 409, {
						ok: false,
						status: 'busy',
						error: { code: 'UPDATE_BUSY', message: '已有更新任务在进行中，请稍候。' },
						result: env.updateJob?.result || null,
						manualCommands: (env.updateJob?.result?.manualCommands) || buildManualCommands({ profile: '', targetVersion: '', installKind: 'unknown' }),
					})
					return
				}
				let requestSpec
				try {
					requestSpec = assertSafeUpdateRequest({
						packageName: body.packageName || FIXED_PACKAGE_NAME,
						targetVersion: body.targetVersion || body.latestVersion || '',
					})
				} catch (error) {
					sendError(response, 400, error.code || 'bad-request', error.message)
					return
				}
				env.updateJob.status = 'running'
				env.updateJob.startedAt = new Date().toISOString()
				env.updateJob.result = null
				let result
				try {
					result = await applyPluginUpdate({
						packageName: requestSpec.packageName,
						targetVersion: requestSpec.targetVersion,
						pluginRoot: PLUGIN_ROOT,
						lock: env.updateLock,
					})
				} catch (error) {
					const install = await readInstallContext({ pluginRoot: PLUGIN_ROOT })
					const manualCommands = buildManualCommands({
						profile: install.profile,
						targetVersion: requestSpec.targetVersion,
						installKind: install.installKind,
					})
					result = {
						ok: false,
						status: 'failed',
						packageName: requestSpec.packageName,
						targetVersion: requestSpec.targetVersion,
						failure: {
							code: error.code || 'UPDATE_FAILED',
							reason: error.code === 'UPDATE_BUSY'
								? '已有更新任务在进行中，请稍候再试。'
								: (error.message || '更新失败'),
							retryable: error.code === 'UPDATE_BUSY',
						},
						manualCommands,
						preservedUserData: true,
						userDataDir: install.userDataDir,
					}
				}
				env.updateJob.status = result.ok ? 'succeeded' : 'failed'
				env.updateJob.result = result
				sendJson(response, result.ok ? 200 : (result.failure?.code === 'UPDATE_BUSY' ? 409 : 500), {
					ok: result.ok,
					status: result.status,
					...result,
				})
				return
			}
			if (route === '/settings') {
				if (env.config.settingsReady === false) {
					sendError(response, 503, env.config.settingsError?.code || 'meta-unreadable', env.config.settingsError?.message || '本地设置暂不可用')
					return
				}
				const validated = validateSettingsPatch(body)
				if (!validated.ok) {
					sendError(response, 400, validated.errorCode, validated.errorMessage)
					return
				}
				const snapshot = await env.locked(async () => {
					const meta = await loadMetaStore(env.config.metaStorePath)
					let people
					if (validated.patch.onboarding?.onboardingCompleted === true) {
						const loaded = await loadAllPeople(ROSTER_FILE, env.config.customSkillsDir)
						people = loaded.people
					}
					const now = new Date().toISOString()
					applySettingsPatch(meta, validated.patch, { now, people, createOnboardingKit })
					await saveMetaStore(env.config.metaStorePath, meta)
					if (Object.hasOwn(validated.patch, 'replyStyle')) env.config.replyStyle = validated.patch.replyStyle
					if (Object.hasOwn(validated.patch, 'themeMode')) env.config.themeMode = validated.patch.themeMode
					if (Object.hasOwn(validated.patch, 'agentPreset')) env.config.agentPreset = validated.patch.agentPreset
					if (Object.hasOwn(validated.patch, 'webSearchEnabled')) env.config.webSearchEnabled = validated.patch.webSearchEnabled
					env.config.onboarding = normalizeOnboarding(meta.settings?.onboarding, {
						availablePeople: people,
						matchMasters: createOnboardingKit().matchMasters,
					})
					return publicSettings({
						version: PLUGIN_VERSION,
						replyStyle: env.config.replyStyle,
						transcriptsDir: env.config.transcriptsDir,
						themeMode: env.config.themeMode,
						agentPreset: env.config.agentPreset,
						webSearchEnabled: env.config.webSearchEnabled,
						onboarding: env.config.onboarding,
					})
				})
				sendJson(response, 200, snapshot)
				return
			}
			if (masterUpload && (Object.hasOwn(body, 'localPath') || Object.hasOwn(body, 'path')) && !isLocalSkillRequest(request)) {
				sendError(response, 403, 'local-skill-only', '路径导入仅可在运行 Harness 的本机使用。也可以通过「添加大师」选择文件夹。')
				return
			}
			if (route === '/master-preview') {
				const { info, digest } = await previewMaster(body)
				const { all } = await loadAllPeople(ROSTER_FILE, env.config.customSkillsDir)
				if (all.some((person) => person.skill === info.name)) {
					sendError(response, 409, 'duplicate-skill', '已有大师使用此 Skill。')
					return
				}
				sendJson(response, 200, { ok: true, info, digest })
				return
			}
			if (route === '/master-scan') {
				if (!isLocalSkillRequest(request)) {
					sendError(response, 403, 'local-skill-only', '扫描本地 Skill 仅可在运行 Harness 的本机使用。')
					return
				}
				const { all } = await loadAllPeople(ROSTER_FILE, env.config.customSkillsDir)
				const result = await scanLocalSkills({
					roots: localSkillScanRoots(env.config),
					installed: all.map((person) => person.skill),
				})
				sendJson(response, 200, { ok: true, ...result })
				return
			}
			if (route === '/master-probe' || route === '/master-pick') {
				if (!isLocalSkillRequest(request)) {
					sendError(response, 403, 'local-skill-only', '路径检查仅可在运行 Harness 的本机使用。')
					return
				}
				if (route === '/master-pick' && !/^application\/json(?:;|$)/i.test(request.headers?.['content-type'] || '')) {
					sendError(response, 415, 'bad-content-type', '请从女娲炼师页面选择文件。')
					return
				}
				const selected = route === '/master-pick' ? await pickMasterSource() : body.path || body.localPath
				if (!selected) { sendJson(response, 200, { ok: true, cancelled: true }); return }
				const result = await probeLocalMaster(selected)
				if (result.verdict === 'direct-import') {
					const { all } = await loadAllPeople(ROSTER_FILE, env.config.customSkillsDir)
					if (all.some((person) => person.skill === result.info.name)) {
						sendError(response, 409, 'duplicate-skill', '已有大师使用此 Skill。')
						return
					}
				}
				sendJson(response, 200, { ok: true, ...result })
				return
			}
			if (route === '/master-install') {
				const person = await env.locked(() => installMaster(ROSTER_FILE, env.config.customSkillsDir, body))
				sendJson(response, 201, { ok: true, person })
				return
			}
		if (route === '/master-domains') {
				if (!isLocalSkillRequest(request) || !/^application\/json(?:;|$)/i.test(request.headers?.['content-type'] || '')) {
					sendError(response, 403, 'local-only', '请在运行 Harness 的本机调整大师领域。')
					return
				}
				if (typeof body.id !== 'string' || !ID_PATTERN.test(body.id)) {
					sendError(response, 400, 'bad-master', '大师编号无效。')
					return
				}
				const person = await env.locked(() => setMasterDomains(ROSTER_FILE, env.config.customSkillsDir, body.id, body.domains))
				sendJson(response, 200, { ok: true, person })
				return
			}
			if (route === '/master-state') {
				if (!isLocalSkillRequest(request) || !/^application\/json(?:;|$)/i.test(request.headers?.['content-type'] || '')) {
					sendError(response, 403, 'local-only', '请在运行 Harness 的本机管理导入 Skill。')
					return
				}
				if (typeof body.id !== 'string' || !ID_PATTERN.test(body.id) || typeof body.active !== 'boolean') {
					sendError(response, 400, 'bad-master-state', '需要有效的人物 ID 和启用状态。')
					return
				}
				const entry = await env.locked(() => setMasterActive(ROSTER_FILE, env.config.customSkillsDir, body.id, body.active))
				sendJson(response, 200, { ok: true, entry })
				return
			}
			if (route === '/master-remove') {
				if (!isLocalSkillRequest(request) || !/^application\/json(?:;|$)/i.test(request.headers?.['content-type'] || '')) {
					sendError(response, 403, 'local-only', '请在运行 Harness 的本机移除大师。')
					return
				}
				if (typeof body.id !== 'string' || !ID_PATTERN.test(body.id) || typeof body.removed !== 'boolean') {
					sendError(response, 400, 'bad-master', '大师或移除状态无效。')
					return
				}
				const person = await env.locked(async () => {
					const roster = await loadAllPeople(ROSTER_FILE, env.config.customSkillsDir)
					const custom = roster.managed.find((item) => item.person.id === body.id)
					if (body.removed && custom?.active) await setMasterActive(ROSTER_FILE, env.config.customSkillsDir, body.id, false)
					return setMasterRemoved(ROSTER_FILE, env.config.customSkillsDir, body.id, body.removed)
				})
				sendJson(response, 200, { ok: true, person })
				return
			}
			if (route === '/storage-pick') {
				if (!isLocalSkillRequest(request) || !/^application\/json(?:;|$)/i.test(request.headers?.['content-type'] || '')) {
					sendError(response, 403, 'local-only', '请在运行 Harness 的本机选择保存文件夹。')
					return
				}
				const directory = await pickMasterSource({ foldersOnly: true })
				sendJson(response, 200, { ok: true, directory, cancelled: !directory })
				return
			}
			if (route === '/storage') {
				const directory = await env.locked(() => updateTranscriptDirectory(env.config, body.transcriptsDir))
				env.archivedRevisions.clear()
				sendJson(response, 200, { ok: true, transcriptsDir: directory })
				return
			}
			if (route === '/topics-migration') {
				if (!isLocalSkillRequest(request) || !/^application\/json(?:;|$)/i.test(request.headers?.['content-type'] || '')) {
					sendError(response, 403, 'local-only', '资料迁移只能在运行 Harness 的本机确认。')
					return
				}
				const result = await env.locked(() => resolveTopicsMigration(env.config, body.action, body.source))
				sendJson(response, 200, { ok: true, ...result })
				return
			}
			if (['/memory', '/memory-append', '/note-save'].includes(route) && env.config.topicsMigration) {
				sendError(response, 409, 'topics-migration-pending', '请先在智囊团顶部确认要使用的资料目录。')
				return
			}
			if (route === '/sync') {
				if (env.config.settingsReady === false) {
					sendError(response, 503, env.config.settingsError?.code || 'meta-unreadable', env.config.settingsError?.message || '本地设置暂不可用')
					return
				}
				const payload = await env.locked(() => buildOverview(env.config, { forceSync: true }))
				sendJson(response, 200, payload)
				return
			}
			if (route === '/memory') {
				const masterId = String(body.masterId ?? '').trim()
				if (!ID_PATTERN.test(masterId)) {
					sendError(response, 400, 'bad-id', '人物编号不合法')
					return
				}
				const content = typeof body.content === 'string' ? body.content : ''
				const memory = await env.locked(async () => {
					const { all } = await loadAllPeople(ROSTER_FILE, env.config.customSkillsDir)
					const lookup = buildRosterLookup(all)
					const person = lookup.resolve({ id: masterId })
					if (!person) return null
					return writeMasterMemory(env.config, person, content)
				})
				if (!memory) {
					sendError(response, 404, 'not-found', '找不到这位人物')
					return
				}
				sendJson(response, 200, { ok: true, memory })
				return
			}
			if (route === '/memory-append') {
				const masterId = String(body.masterId ?? '').trim()
				if (!ID_PATTERN.test(masterId)) {
					sendError(response, 400, 'bad-id', '人物编号不合法')
					return
				}
				const content = typeof body.content === 'string' ? body.content : ''
				if (!content.trim() || content.length > 100000) {
					sendError(response, 400, 'bad-content', '记忆内容不能为空，且不能超过 100000 字')
					return
				}
				const memory = await env.locked(async () => {
					const { all } = await loadAllPeople(ROSTER_FILE, env.config.customSkillsDir)
					const person = buildRosterLookup(all).resolve({ id: masterId })
					return person ? appendMasterMemory(env.config, person, content) : null
				})
				if (!memory) {
					sendError(response, 404, 'not-found', '找不到这位人物')
					return
				}
				sendJson(response, 200, { ok: true, memory })
				return
			}
			if (route === '/note-save') {
				const sessionId = String(body.sessionId ?? '').trim()
				if (!sessionId || sessionId.length > 160) {
					sendError(response, 400, 'bad-id', '会话编号不合法')
					return
				}
				if (typeof body.title !== 'string' || !body.title.trim() || typeof body.content !== 'string' || !body.content.trim() || body.content.length > 100000) {
					sendError(response, 400, 'bad-content', '笔记标题和正文不能为空，正文不能超过 100000 字')
					return
				}
				const note = await env.locked(async () => {
					const { all } = await loadAllPeople(ROSTER_FILE, env.config.customSkillsDir)
					const lookup = buildRosterLookup(all)
					const meta = await loadMetaStore(env.config.metaStorePath)
					const dsh = await scanDshSessions(env.config.dshSessionsDir, lookup)
					const { sessions } = await syncAndMergeSessions(env.config, dsh, lookup, meta)
					const found = sessions.find((session) => session.sessionId === sessionId)
					if (!found || found.deletedAt) return null
					const person = found.isCouncil
						? { id: 'council', name: '多师议事' }
						: lookup.resolve({ id: found.masterId })
					return person ? writeDistilledNote(env.config, person, sessionId, body.title, body.content) : null
				})
				if (!note) {
					sendError(response, 404, 'not-found', '找不到这场对话')
					return
				}
				sendJson(response, 200, { ok: true, note })
				return
			}
			if (route === '/session-meta') {
				const sessionId = String(body.sessionId ?? '').trim()
				const title = String(body.title ?? '').replace(/\s+/g, ' ').trim().slice(0, 60)
				if (!sessionId) {
					sendError(response, 400, 'bad-id', '缺少会话编号')
					return
				}
				const updated = await env.locked(async () => {
					const meta = await loadMetaStore(env.config.metaStorePath)
					const prev = meta.sessions[sessionId] || {}
					const { all } = await loadAllPeople(ROSTER_FILE, env.config.customSkillsDir)
					const byId = new Map(all.map((item) => [item.id, item]))
					const participantIds = Array.isArray(body.participantIds)
						? Array.from(new Set(body.participantIds.map((id) => String(id ?? '')).filter((id) => byId.has(id)))).slice(0, 4)
						: []
					const isCouncil = typeof body.isCouncil === 'boolean' ? body.isCouncil : prev.isCouncil === true
					meta.sessions[sessionId] = {
						...prev,
						masterId: typeof body.masterId === 'string' && body.masterId ? body.masterId : prev.masterId || '',
						title: title || prev.title || '',
					isCouncil,
					participantIds: isCouncil ? (body.isCouncil === true ? participantIds : prev.participantIds || []) : [],
					participantNames: isCouncil ? (body.isCouncil === true ? participantIds.map((id) => byId.get(id).name) : prev.participantNames || []) : [],
					agentPreset: ['standard', 'aio-codex', 'aio-cursor', 'aio-claude-code'].includes(body.agentPreset) ? body.agentPreset : prev.agentPreset || 'standard',
					webSearchEnabled: typeof body.webSearchEnabled === 'boolean' ? body.webSearchEnabled : Boolean(prev.webSearchEnabled),
						updatedAt: new Date().toISOString(),
					}
					await saveMetaStore(env.config.metaStorePath, meta)
					return meta.sessions[sessionId]
				})
				sendJson(response, 200, { ok: true, meta: updated })
				return
			}
			if (route === '/session-delete') {
				const sessionId = String(body.sessionId ?? '').trim()
				const shouldDelete = body.deleted === true
				if (!sessionId) {
					sendError(response, 400, 'bad-id', '缺少会话编号')
					return
				}
				const updated = await env.locked(async () => {
					const { sessions } = await loadState(env.config)
					if (!sessions.some((session) => session.sessionId === sessionId)) return null
					const meta = await loadMetaStore(env.config.metaStorePath)
					const prev = meta.sessions[sessionId] || {}
					meta.sessions[sessionId] = {
						...prev,
						deletedAt: shouldDelete ? new Date().toISOString() : '',
					}
					await saveMetaStore(env.config.metaStorePath, meta)
					return meta.sessions[sessionId]
				})
				if (!updated) {
					sendError(response, 404, 'not-found', '找不到这场对话')
					return
				}
				sendJson(response, 200, { ok: true, meta: updated })
				return
			}
			if (route === '/context-pack') {
				const masterId = String(body.masterId ?? '').trim()
				if (!ID_PATTERN.test(masterId)) {
					sendError(response, 400, 'bad-id', '人物编号不合法')
					return
				}
				const result = await env.locked(async () => {
					const { all } = await loadAllPeople(ROSTER_FILE, env.config.customSkillsDir)
					const lookup = buildRosterLookup(all)
					const person = lookup.resolve({ id: masterId })
					if (!person) return null
					const meta = await loadMetaStore(env.config.metaStorePath)
					const dsh = await scanDshSessions(env.config.dshSessionsDir, lookup)
					const { sessions } = await syncAndMergeSessions(env.config, dsh, lookup, meta)
						const prompt = await buildContextPack(env.config, person, sessions.filter((session) => !session.deletedAt), {
						includeMemory: body.includeMemory !== false,
						notePaths: Array.isArray(body.notePaths) ? body.notePaths : [],
						sessionIds: Array.isArray(body.sessionIds) ? body.sessionIds : [],
					})
					const memory = await readMasterMemory(env.config, person)
					return { prompt, memoryAbsPath: memory.absPath }
				})
				if (!result) {
					sendError(response, 404, 'not-found', '找不到这位人物')
					return
				}
				sendJson(response, 200, { ok: true, ...result })
				return
			}
		}

		sendError(response, 404, 'not-found', `未知接口：${method} ${url.pathname}`)
	} catch (error) {
		const status = error?.status && Number.isInteger(error.status) ? error.status : 500
		const code = error?.code || 'internal-error'
		sendError(response, status, code, error instanceof Error ? error.message : String(error))
	}
}

function validStoredDirectory(value) {
	return typeof value === 'string' && path.isAbsolute(value) ? path.resolve(value) : ''
}

function localSkillScanRoots(config) {
	const home = os.homedir()
	return [...new Set([
		path.join(home, '.agents', 'skills'),
		path.join(home, '.masters'),
		path.join(home, '.claude', 'skills'),
		path.join(home, '.dsh', 'skills'),
		path.join(home, '.cursor', 'skills'),
		path.join(home, '.codex', 'skills'),
		path.join(home, '.config', 'opencode', 'skills'),
		config.customSkillsDir,
		MASTERS_DIR,
	])]
}

function uniqueDirectories(values, selected) {
	const seen = new Set([selected])
	const dirs = []
	for (const value of values) {
		const directory = validStoredDirectory(value)
		if (!directory || seen.has(directory)) continue
		seen.add(directory)
		dirs.push(directory)
		if (dirs.length >= 12) break
	}
	return dirs
}

async function updateTranscriptDirectory(config, value) {
	const input = typeof value === 'string' ? value.trim() : ''
	const expanded = input.startsWith('~/') ? path.join(os.homedir(), input.slice(2)) : input
	if (!path.isAbsolute(expanded)) {
		const error = new Error('请输入本机文件夹的绝对路径')
		error.status = 400
		error.code = 'bad-directory'
		throw error
	}
	const directory = path.resolve(expanded)
	if (directory === path.parse(directory).root || directory === config.dshSessionsDir || directory.startsWith(config.dshSessionsDir + path.sep)) {
		const error = new Error('请选择独立的对话记录文件夹')
		error.status = 400
		error.code = 'bad-directory'
		throw error
	}
	await mkdir(directory, { recursive: true })
	const info = await stat(directory)
	if (!info.isDirectory()) throw new Error('所选路径不是文件夹')
	await access(directory, constants.R_OK | constants.W_OK)
	const meta = await loadMetaStore(config.metaStorePath)
	const previous = uniqueDirectories([config.transcriptsDir, ...config.legacyTranscriptsDirs], directory)
	meta.settings = { ...meta.settings, transcriptsDir: directory, previousTranscriptsDirs: previous }
	await saveMetaStore(config.metaStorePath, meta)
	config.transcriptsDir = directory
	config.legacyTranscriptsDirs = previous
	return directory
}

function scheduleArchive(env, transcript) {
	if (!transcript?.sessionId || !transcript.sourceMtimeMs) return
	if (transcript.messages?.at(-1)?.role !== 'assistant') return
	const revision = transcript.sourceMtimeMs
	if (env.archivedRevisions.get(transcript.sessionId) === revision) return
	env.archivedRevisions.set(transcript.sessionId, revision)
	void env.locked(async () => {
		const { all } = await loadAllPeople(ROSTER_FILE, env.config.customSkillsDir)
		const lookup = buildRosterLookup(all)
		const meta = await loadMetaStore(env.config.metaStorePath)
		const { storageError } = await syncAndMergeSessions(env.config, [transcript], lookup, meta)
		if (storageError) throw new Error(storageError)
	}).catch((error) => {
		env.archivedRevisions.delete(transcript.sessionId)
		console.warn('[dsh-wisdom-hall] transcript save failed', error)
	})
}

// ─── Data Builders ───────────────────────────────────────────────────────────

async function loadState(config, { forceSync = false } = {}) {
	const { domains, people, all, helpers, managed } = await loadAllPeople(ROSTER_FILE, config.customSkillsDir)
	const lookup = buildRosterLookup(all)
	const meta = await loadMetaStore(config.metaStorePath)
	const [dshSessions, notes] = await Promise.all([
		scanDshSessions(config.dshSessionsDir, lookup),
		scanDistilledNotes(config, lookup),
	])
	const { sessions, syncedCount, storageError } = await syncAndMergeSessions(config, dshSessions, lookup, meta, { force: forceSync })
	return { domains, people, helpers, managed, all, lookup, sessions, notes, syncedCount, storageError }
}

async function buildOverview(config, options = {}) {
	const { domains, people, helpers, managed, sessions, notes, syncedCount, storageError } = await loadState(config, options)
	const activeSessions = sessions.filter((session) => !session.deletedAt)
	const deletedSessions = sessions.filter((session) => Boolean(session.deletedAt))
	const counts = {}
	const touch = (id) => {
		if (!counts[id]) counts[id] = { sessions: 0, notes: 0, lastAt: '' }
		return counts[id]
	}
	for (const s of activeSessions) {
		const c = touch(s.masterId)
		c.sessions += 1
		if (!c.lastAt || s.updatedAt > c.lastAt) c.lastAt = s.updatedAt
	}
	for (const n of notes) {
		const c = touch(n.masterId)
		c.notes += 1
		if (!c.lastAt || n.updated > c.lastAt) c.lastAt = n.updated
	}

	const onboarding = normalizeOnboarding(config.onboarding, {
		availablePeople: people,
		matchMasters: createOnboardingKit().matchMasters,
	})

	return {
		ok: true,
		version: PLUGIN_VERSION,
		skillsDir: SKILLS_DIR,
		customSkillsDir: config.customSkillsDir,
		replyStyle: config.replyStyle,
		themeMode: config.themeMode,
		agentPreset: config.agentPreset,
		webSearchEnabled: config.webSearchEnabled,
		onboarding,
		rosterFile: ROSTER_FILE,
		topicsRoot: config.topicsRoot,
		hallDir: config.hallDir,
		transcriptsDir: config.transcriptsDir,
		memoriesDir: config.memoriesDir,
		topicsMigration: config.topicsMigration,
		domains,
		people,
		helpers,
		managed,
		syncedCount,
		storageError,
		counts,
		sessions: activeSessions.map(summarizeSession),
		deletedSessions: deletedSessions.map(summarizeSession),
		notes: notes.map(summarizeNote),
	}
}

async function buildMasterDesk(config, masterId) {
	const { lookup, sessions, notes, syncedCount, storageError } = await loadState(config)
	const person = lookup.resolve({ id: masterId })
	if (!person) return null

	const masterSessions = sessions.filter((s) => !s.deletedAt && s.masterId === person.id).map(summarizeSession)
	const masterNotes = notes.filter((n) => n.masterId === person.id).map(summarizeNote)
	const memory = await readMasterMemory(config, person)

	return {
		ok: true,
		syncedCount,
		storageError,
		transcriptsDir: config.transcriptsDir,
		topicsRoot: config.topicsRoot,
		hallDir: config.hallDir,
		master: person,
		memory,
		sessions: masterSessions,
		notes: masterNotes,
	}
}

async function getTranscriptDetail(config, sessionId) {
	const { sessions } = await loadState(config)
	const found = sessions.find((s) => s.sessionId === sessionId)
	if (!found) return null
	return {
		sessionId: found.sessionId,
		masterId: found.masterId,
		masterName: found.masterName,
		domainId: found.domainId,
		isCouncil: Boolean(found.isCouncil),
		participantIds: found.participantIds || [],
		participantNames: found.participantNames || [],
		agentPreset: found.agentPreset || 'standard',
		title: found.title,
		rawTitle: found.rawTitle || '',
		dshExists: found.dshExists,
		archiveRelPath: found.archiveRelPath || '',
		archiveAbsPath: found.archiveAbsPath || '',
		createdAt: found.createdAt,
		updatedAt: found.updatedAt,
		turns: found.turns,
		messages: found.messages,
	}
}

async function getLiveTranscript(config, sessionId) {
	const { all } = await loadAllPeople(ROSTER_FILE, config.customSkillsDir)
	const lookup = buildRosterLookup(all)
	const dshSessions = await scanDshSessions(config.dshSessionsDir, lookup)
	const found = dshSessions.find((session) => session.sessionId === sessionId)
	if (!found) return null
	const meta = await loadMetaStore(config.metaStorePath)
	const saved = meta?.sessions?.[sessionId] || {}
	const isCouncil = saved.isCouncil === true
	return {
		...found,
		masterId: isCouncil ? 'council' : found.masterId,
		masterName: isCouncil ? '多师议事' : found.masterName,
		domainId: isCouncil ? 'council' : found.domainId,
		isCouncil,
		participantIds: isCouncil && Array.isArray(saved.participantIds) ? saved.participantIds : [],
		participantNames: isCouncil && Array.isArray(saved.participantNames) ? saved.participantNames : [],
		agentPreset: saved.agentPreset || found.agentPreset || 'standard',
		webSearchEnabled: typeof saved.webSearchEnabled === 'boolean' ? saved.webSearchEnabled : false,
		title: typeof saved.title === 'string' && saved.title.trim() ? saved.title.trim() : found.title,
		rawTitle: found.rawTitle || '',
		dshExists: true,
		archiveRelPath: '',
		archiveAbsPath: '',
		messages: found.messages,
	}
}

function summarizeSession(s) {
	return {
		sessionId: s.sessionId,
		masterId: s.masterId,
		masterName: s.masterName,
		domainId: s.domainId,
		isCouncil: Boolean(s.isCouncil),
		participantIds: s.participantIds || [],
		participantNames: s.participantNames || [],
		agentPreset: s.agentPreset || 'standard',
		webSearchEnabled: Boolean(s.webSearchEnabled),
		title: s.title,
		preview: s.preview || '',
		dshExists: Boolean(s.dshExists),
		archiveRelPath: s.archiveRelPath || '',
		createdAt: s.createdAt,
		updatedAt: s.updatedAt,
		updatedAtMs: s.updatedAtMs,
		turns: s.turns,
		messageCount: s.messageCount,
		deletedAt: s.deletedAt || '',
	}
}

function summarizeNote(n) {
	return {
		path: n.path,
		title: n.title,
		topicName: n.topicName,
		masterId: n.masterId,
		masterName: n.masterName,
		domainId: n.domainId,
		created: n.created,
		updated: n.updated,
		updatedMs: n.updatedMs,
		summary: n.summary,
	}
}

// ─── HTTP & Security Helpers ─────────────────────────────────────────────────

async function sendAsset(response, file, contentType, headOnly, missingCode, cacheControl = 'public, max-age=86400') {
	try {
		const body = await readFile(file)
		response.writeHead(200, {
			'content-type': contentType,
			'cache-control': cacheControl,
			'content-length': body.length,
		})
		response.end(headOnly ? undefined : body)
	} catch {
		sendJson(response, 404, { ok: false, error: { code: missingCode } })
	}
}

async function sendImage(response, directory, rawId, headOnly, missingCode) {
	return sendNamedImage(response, directory, rawId, headOnly, missingCode, '.jpg', 'image/jpeg')
}

async function sendDoorImage(response, directory, rawId, headOnly, missingCode) {
	return sendNamedImage(response, directory, rawId, headOnly, missingCode, '.webp', 'image/webp')
}

async function sendNamedImage(response, directory, rawId, headOnly, missingCode, ext, contentType) {
	const id = String(rawId ?? '')
	if (!ID_PATTERN.test(id)) {
		sendJson(response, 400, { ok: false, error: { code: 'bad-id' } })
		return
	}
	const file = path.join(directory, `${id}${ext}`)
	if (!file.startsWith(directory + path.sep)) {
		sendJson(response, 400, { ok: false, error: { code: 'bad-id' } })
		return
	}
	try {
		const body = await readFile(file)
		response.writeHead(200, {
			'content-type': contentType,
			'cache-control': 'public, max-age=86400',
			'content-length': body.length,
		})
		response.end(headOnly ? undefined : body)
	} catch {
		sendJson(response, 404, { ok: false, error: { code: missingCode } })
	}
}

async function sendDoorLight(response, rawId, headOnly) {
	return sendNamedImage(response, DOOR_LIGHT_DIR, rawId, headOnly, 'missing-door', '.webp', 'image/webp')
}

async function readJson(request, limit = MAX_BODY_BYTES) {
	const chunks = []
	let total = 0
	for await (const chunk of request) {
		total += chunk.length
		if (total > limit) {
			const err = new Error('请求体过大')
			err.status = 413
			err.code = 'body-too-large'
			throw err
		}
		chunks.push(chunk)
	}
	const text = Buffer.concat(chunks).toString('utf8').trim()
	if (!text) return {}
	try {
		const parsed = JSON.parse(text)
		if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
			const err = new Error('请求体必须是 JSON 对象')
			err.status = 400
			err.code = 'bad-body'
			throw err
		}
		return parsed
	} catch (error) {
		if (error?.status) throw error
		const err = new Error('请求体不是合法 JSON')
		err.status = 400
		err.code = 'bad-json'
		throw err
	}
}

function sendJson(response, status, payload) {
	const body = JSON.stringify(payload)
	response.writeHead(status, {
		'content-type': 'application/json; charset=utf-8',
		'cache-control': 'no-store',
		'content-length': Buffer.byteLength(body),
	})
	response.end(body)
}

function sendError(response, status, code, message) {
	sendJson(response, status, { ok: false, error: { code, message: message ?? code } })
}

function createFence(ctx) {
	const connection = typeof ctx.get === 'function' ? ctx.get('connection') : undefined
	return (request) => {
		if (isLoopbackRequest(request)) return undefined
		if (connection === undefined || typeof connection.requestRejection !== 'function') return 403
		try {
			return connection.requestRejection(toFetchRequest(request))
		} catch {
			return 403
		}
	}
}

function isLoopbackRequest(request) {
	const host = String(request?.headers?.host ?? '')
	if (host === '') return false
	try {
		return isLoopbackHostname(new URL(`http://${host}`).hostname)
	} catch {
		return false
	}
}

function isLocalSkillRequest(request) {
	const remote = String(request.socket?.remoteAddress || '').replace(/^::ffff:/i, '').toLowerCase()
	if (!['127.0.0.1', '::1'].includes(remote) || !isLoopbackRequest(request)) return false
	const { origin, host, 'sec-fetch-site': fetchSite, 'x-forwarded-for': forwarded, 'forwarded': proxy } = request.headers
	if (forwarded || proxy || (fetchSite && fetchSite !== 'same-origin')) return false
	if (!origin) return true
	try {
		const url = new URL(origin)
		return ['http:', 'https:'].includes(url.protocol) && url.host.toLowerCase() === host.toLowerCase()
	} catch {
		return false
	}
}

function toFetchRequest(request) {
	const headers = {}
	for (const [key, value] of Object.entries(request.headers ?? {})) {
		if (typeof value === 'string') headers[key] = value
		else if (Array.isArray(value)) headers[key] = value.join(', ')
	}
	return new Request(`http://localhost${request.url ?? '/'}`, { method: request.method ?? 'GET', headers })
}

function isLoopbackHostname(hostname) {
	const name = String(hostname).trim().toLowerCase().replace(/^\[|\]$/g, '')
	return name === '127.0.0.1' || name === 'localhost' || name === '::1' || name === '0.0.0.0' || name === '::'
}
