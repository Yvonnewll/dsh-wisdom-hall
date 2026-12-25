/**
 * 设置与新手引导：磁盘归一化、严格补丁校验、合并与公开字段投影。
 */
import { AGENT_PRESETS, DEFAULT_AGENT_PRESET, DEFAULT_THEME_MODE, DEFAULT_WEB_SEARCH, REPLY_STYLES, THEME_MODES } from './config.js'
import { ID_PATTERN } from './roster.js'

const Q1_VALUES = new Set(['', 'decision_work', 'career_wealth', 'emotion_relation', 'habit_action', 'meaning_perspective'])
const Q2_VALUES = new Set(['', 'gentle_insight', 'direct_critique', 'system_framework', 'cycle_tradeoff'])
const Q3_VALUES = new Set(['', 'big_picture', 'concrete_blocker', 'multi_angle'])
const PATCH_KEYS = new Set(['replyStyle', 'themeMode', 'agentPreset', 'webSearchEnabled', 'onboarding', 'clearOnboarding'])
const ONBOARDING_SKIP_KEYS = new Set(['skipped', 'schemaVersion'])
const ONBOARDING_COMPLETE_KEYS = new Set(['onboardingCompleted', 'habitProfile', 'schemaVersion'])
const HABIT_KEYS = new Set(['q1', 'q2', 'q3', 'freeIssue'])

export function defaultOnboarding() {
	return {
		schemaVersion: 1,
		onboardingCompleted: false,
		completedAt: '',
		skippedAt: '',
		updatedAt: '',
		habitProfile: { q1: '', q2: '', q3: '', freeIssue: '' },
		recommendedMasters: [],
	}
}

export function normalizeThemeMode(value, fallback = DEFAULT_THEME_MODE) {
	// 旧版「跟随系统」与非法值统一静默回退为深色，不抛错。
	if (value === 'system') return DEFAULT_THEME_MODE
	if (THEME_MODES.includes(value)) return value
	if (fallback === 'system') return DEFAULT_THEME_MODE
	if (THEME_MODES.includes(fallback)) return fallback
	return DEFAULT_THEME_MODE
}

/** 读盘时优先合法 themeMode，再取旧版 settings.theme 别名；system/非法值回退深色。 */
export function resolveStoredThemeMode(settings) {
	const raw = settings && typeof settings === 'object' ? settings : {}
	if (Object.hasOwn(raw, 'themeMode')) return normalizeThemeMode(raw.themeMode)
	if (Object.hasOwn(raw, 'theme')) return normalizeThemeMode(raw.theme)
	return DEFAULT_THEME_MODE
}

export function normalizeOnboarding(raw, { availablePeople, matchMasters } = {}) {
	const defaults = defaultOnboarding()
	if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return defaults

	const schemaVersion = Number(raw.schemaVersion)
	if (Number.isFinite(schemaVersion) && schemaVersion > 1) {
		return {
			...raw,
			schemaVersion,
			unsupported: true,
			onboardingCompleted: raw.onboardingCompleted === true,
			completedAt: typeof raw.completedAt === 'string' ? raw.completedAt : '',
			skippedAt: typeof raw.skippedAt === 'string' ? raw.skippedAt : '',
			updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
			habitProfile: preserveHabitProfile(raw.habitProfile, defaults.habitProfile),
			recommendedMasters: Array.isArray(raw.recommendedMasters) ? raw.recommendedMasters.slice(0, 3) : [],
		}
	}

	const habitProfile = {
		q1: normalizeEnum(raw.habitProfile?.q1, Q1_VALUES),
		q2: normalizeEnum(raw.habitProfile?.q2, Q2_VALUES),
		q3: normalizeEnum(raw.habitProfile?.q3, Q3_VALUES),
		freeIssue: typeof raw.habitProfile?.freeIssue === 'string' ? raw.habitProfile.freeIssue : '',
	}
	const availableIds = availableIdSet(availablePeople)
	let recommendedMasters = normalizeRecommendedMasters(raw.recommendedMasters, availableIds)
	const originalInvalid = Array.isArray(raw.recommendedMasters)
		&& raw.recommendedMasters.length > 0
		&& recommendedMasters.length === 0
	if ((originalInvalid || recommendedNeedsRefresh(raw.recommendedMasters, availableIds)) && typeof matchMasters === 'function') {
		recommendedMasters = cardsToPublic(matchMasters(habitProfile, availablePeople || []).cards)
	}

	return {
		schemaVersion: 1,
		onboardingCompleted: raw.onboardingCompleted === true,
		completedAt: normalizeIsoTime(raw.completedAt),
		skippedAt: normalizeIsoTime(raw.skippedAt),
		updatedAt: normalizeIsoTime(raw.updatedAt),
		habitProfile,
		recommendedMasters,
	}
}

export function normalizeAgentPreset(value, fallback = DEFAULT_AGENT_PRESET) {
	if (typeof value === 'string' && AGENT_PRESETS.includes(value)) return value
	if (typeof fallback === 'string' && AGENT_PRESETS.includes(fallback)) return fallback
	return DEFAULT_AGENT_PRESET
}

export function normalizeWebSearch(value, fallback = DEFAULT_WEB_SEARCH) {
	if (typeof value === 'boolean') return value
	return typeof fallback === 'boolean' ? fallback : DEFAULT_WEB_SEARCH
}

export function publicSettings({ version, replyStyle, transcriptsDir, themeMode, agentPreset, webSearchEnabled, onboarding }) {
	return {
		ok: true,
		version,
		replyStyle,
		transcriptsDir,
		themeMode: normalizeThemeMode(themeMode),
		agentPreset: normalizeAgentPreset(agentPreset),
		webSearchEnabled: normalizeWebSearch(webSearchEnabled),
		onboarding: onboarding && typeof onboarding === 'object' ? onboarding : defaultOnboarding(),
	}
}

export function validateSettingsPatch(body) {
	if (body === null || typeof body !== 'object' || Array.isArray(body)) {
		return fail('bad-settings-patch', '设置更新必须是对象。')
	}
	const keys = Object.keys(body)
	if (keys.length === 0) return fail('bad-settings-patch', '请至少提供一个设置字段。')
	for (const key of keys) {
		if (!Object.hasOwn(body, key) || !PATCH_KEYS.has(key)) {
			return fail('bad-settings-patch', '包含不支持的设置字段。')
		}
		if (body[key] === null || Array.isArray(body[key])) {
			return fail('bad-settings-patch', '设置字段类型不正确。')
		}
	}

	const patch = {}
	if (Object.hasOwn(body, 'replyStyle')) {
		if (typeof body.replyStyle !== 'string' || !REPLY_STYLES.includes(body.replyStyle)) {
			return fail('bad-reply-style', '请选择有效的回答风格。')
		}
		patch.replyStyle = body.replyStyle
	}
	if (Object.hasOwn(body, 'themeMode')) {
		if (typeof body.themeMode !== 'string') {
			return fail('bad-theme-mode', '请选择有效的主题模式。')
		}
		// 旧客户端若仍提交 system，静默归一为默认深色；其余非法值拒绝。
		const themeMode = body.themeMode === 'system' ? DEFAULT_THEME_MODE : body.themeMode
		if (!THEME_MODES.includes(themeMode)) {
			return fail('bad-theme-mode', '请选择有效的主题模式。')
		}
		patch.themeMode = themeMode
	}
	if (Object.hasOwn(body, 'agentPreset')) {
		if (typeof body.agentPreset !== 'string' || !AGENT_PRESETS.includes(body.agentPreset)) {
			return fail('bad-agent-preset', '请选择有效的默认回答模型。')
		}
		patch.agentPreset = body.agentPreset
	}
	if (Object.hasOwn(body, 'webSearchEnabled')) {
		if (typeof body.webSearchEnabled !== 'boolean') {
			return fail('bad-web-search', '联网搜索开关必须为布尔值。')
		}
		patch.webSearchEnabled = body.webSearchEnabled
	}
	if (Object.hasOwn(body, 'clearOnboarding')) {
		if (body.clearOnboarding !== true) {
			return fail('bad-settings-patch', 'clearOnboarding 仅接受 true。')
		}
		patch.clearOnboarding = true
	}
	if (Object.hasOwn(body, 'onboarding')) {
		if (Object.hasOwn(body, 'clearOnboarding') || Object.hasOwn(patch, 'clearOnboarding')) {
			return fail('bad-settings-patch', '清除引导与引导动作不能同时提交。')
		}
		const action = validateOnboardingAction(body.onboarding)
		if (!action.ok) return action
		patch.onboarding = action.patch
	}
	if (Object.keys(patch).length === 0) return fail('bad-settings-patch', '请至少提供一个设置字段。')
	return { ok: true, errorCode: null, errorMessage: null, patch }
}

export function applySettingsPatch(meta, patch, { now, people, createOnboardingKit } = {}) {
	const settings = meta.settings && typeof meta.settings === 'object' && !Array.isArray(meta.settings)
		? { ...meta.settings }
		: {}
	const timestamp = typeof now === 'string' && now ? now : new Date().toISOString()

	if (Object.hasOwn(patch, 'replyStyle')) settings.replyStyle = patch.replyStyle
	if (Object.hasOwn(patch, 'themeMode')) {
		settings.themeMode = patch.themeMode
		if (Object.hasOwn(settings, 'theme')) delete settings.theme
	}
	if (Object.hasOwn(patch, 'agentPreset')) settings.agentPreset = patch.agentPreset
	if (Object.hasOwn(patch, 'webSearchEnabled')) settings.webSearchEnabled = patch.webSearchEnabled

	const existingSchema = Number(settings.onboarding?.schemaVersion)
	if ((patch.clearOnboarding === true || patch.onboarding) && Number.isFinite(existingSchema) && existingSchema > 1) {
		const error = new Error('当前偏好画像由更新版本的智囊团保存，请先升级插件再修改。')
		error.code = 'unsupported-onboarding-schema'
		error.status = 409
		throw error
	}

	if (patch.clearOnboarding === true) {
		const cleared = defaultOnboarding()
		cleared.skippedAt = timestamp
		cleared.updatedAt = timestamp
		settings.onboarding = cleared
	} else if (patch.onboarding?.skipped === true) {
		const current = normalizeOnboarding(settings.onboarding, { availablePeople: people })
		if (current.onboardingCompleted === true) {
			const kept = { ...current }
			delete kept.unsupported
			settings.onboarding = kept
		} else {
			const next = { ...current, skippedAt: timestamp, updatedAt: timestamp }
			delete next.unsupported
			settings.onboarding = next
		}
	} else if (patch.onboarding?.onboardingCompleted === true) {
		const habitProfile = {
			q1: patch.onboarding.habitProfile.q1,
			q2: patch.onboarding.habitProfile.q2,
			q3: patch.onboarding.habitProfile.q3,
			freeIssue: normalizeFreeIssue(patch.onboarding.habitProfile.freeIssue),
		}
		let recommendedMasters = []
		if (typeof createOnboardingKit === 'function') {
			const kit = createOnboardingKit()
			if (typeof kit?.matchMasters === 'function') {
				recommendedMasters = cardsToPublic(kit.matchMasters(habitProfile, people || []).cards)
			}
		}
		settings.onboarding = {
			schemaVersion: 1,
			onboardingCompleted: true,
			completedAt: timestamp,
			skippedAt: '',
			updatedAt: timestamp,
			habitProfile,
			recommendedMasters,
		}
	}

	meta.settings = settings
	return meta
}

function validateOnboardingAction(raw) {
	if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw === null) {
		return fail('bad-onboarding', '引导动作不合法。')
	}
	const keys = Object.keys(raw)
	if (keys.length === 0) return fail('bad-onboarding', '引导动作不合法。')
	for (const key of keys) {
		if (!Object.hasOwn(raw, key)) return fail('bad-onboarding', '引导动作不合法。')
	}

	const skipped = Object.hasOwn(raw, 'skipped') && raw.skipped === true
	const completed = Object.hasOwn(raw, 'onboardingCompleted') && raw.onboardingCompleted === true
	if (skipped && completed) return fail('bad-onboarding', '完成与跳过不能同时提交。')
	if (!skipped && !completed) return fail('bad-onboarding', '引导动作不合法。')

	if (skipped) {
		for (const key of keys) {
			if (!ONBOARDING_SKIP_KEYS.has(key)) return fail('bad-onboarding', '引导动作包含多余字段。')
		}
		if (Object.hasOwn(raw, 'schemaVersion') && raw.schemaVersion !== 1) {
			return fail('bad-onboarding', '引导 schema 版本不支持。')
		}
		if (raw.skipped !== true) return fail('bad-onboarding', '引导动作不合法。')
		return { ok: true, errorCode: null, errorMessage: null, patch: { skipped: true } }
	}

	for (const key of keys) {
		if (!ONBOARDING_COMPLETE_KEYS.has(key)) return fail('bad-onboarding', '引导动作包含多余字段。')
	}
	if (Object.hasOwn(raw, 'schemaVersion') && raw.schemaVersion !== 1) {
		return fail('bad-onboarding', '引导 schema 版本不支持。')
	}
	if (raw.onboardingCompleted !== true) return fail('bad-onboarding', '引导动作不合法。')
	const habit = raw.habitProfile
	if (!habit || typeof habit !== 'object' || Array.isArray(habit)) {
		return fail('bad-onboarding', '请提供完整的习惯画像。')
	}
	for (const key of Object.keys(habit)) {
		if (!HABIT_KEYS.has(key)) return fail('bad-onboarding', '习惯画像字段不合法。')
	}
	for (const field of ['q1', 'q2', 'q3', 'freeIssue']) {
		if (!Object.hasOwn(habit, field) || typeof habit[field] !== 'string') {
			return fail('bad-onboarding', '习惯画像四项均须为字符串。')
		}
	}
	if (!Q1_VALUES.has(habit.q1) || !Q2_VALUES.has(habit.q2) || !Q3_VALUES.has(habit.q3)) {
		return fail('bad-onboarding', '习惯画像枚举不合法。')
	}
	return {
		ok: true,
		errorCode: null,
		errorMessage: null,
		patch: {
			onboardingCompleted: true,
			habitProfile: {
				q1: habit.q1,
				q2: habit.q2,
				q3: habit.q3,
				freeIssue: habit.freeIssue,
			},
		},
	}
}

function fail(errorCode, errorMessage) {
	return { ok: false, errorCode, errorMessage, patch: null }
}

function normalizeEnum(value, allowed) {
	return typeof value === 'string' && allowed.has(value) ? value : ''
}

function normalizeIsoTime(value) {
	if (typeof value !== 'string') return ''
	const text = value.trim()
	if (!text) return ''
	const ms = Date.parse(text)
	return Number.isNaN(ms) ? '' : text
}

function normalizeFreeIssue(value) {
	const cleaned = String(value ?? '').trim().replace(/\s+/g, ' ')
	return Array.from(cleaned).slice(0, 120).join('')
}

function preserveHabitProfile(raw, fallback) {
	if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ...fallback }
	return {
		q1: typeof raw.q1 === 'string' ? raw.q1 : '',
		q2: typeof raw.q2 === 'string' ? raw.q2 : '',
		q3: typeof raw.q3 === 'string' ? raw.q3 : '',
		freeIssue: typeof raw.freeIssue === 'string' ? raw.freeIssue : '',
	}
}

function availableIdSet(people) {
	if (!Array.isArray(people)) return null
	return new Set(people.map((person) => person?.id).filter((id) => typeof id === 'string' && ID_PATTERN.test(id)))
}

function normalizeRecommendedMasters(list, availableIds) {
	if (!Array.isArray(list)) return []
	const out = []
	for (const item of list) {
		if (!item || typeof item !== 'object' || Array.isArray(item)) continue
		const id = typeof item.id === 'string' ? item.id.trim() : ''
		if (!ID_PATTERN.test(id)) continue
		if (availableIds && availableIds.size > 0 && !availableIds.has(id)) continue
		out.push({
			id,
			reason: typeof item.reason === 'string' ? item.reason : '',
			matchedTags: Array.isArray(item.matchedTags)
				? item.matchedTags.filter((tag) => typeof tag === 'string').slice(0, 2)
				: [],
		})
		if (out.length >= 3) break
	}
	return out
}

function recommendedNeedsRefresh(list, availableIds) {
	if (!Array.isArray(list) || !availableIds || availableIds.size === 0) return false
	for (const item of list) {
		const id = item && typeof item === 'object' ? item.id : ''
		if (typeof id !== 'string' || !ID_PATTERN.test(id) || !availableIds.has(id)) return true
	}
	return false
}

function cardsToPublic(cards) {
	if (!Array.isArray(cards)) return []
	return cards.slice(0, 3).map((card) => ({
		id: card.id,
		reason: typeof card.reason === 'string' ? card.reason : '',
		matchedTags: Array.isArray(card.matchedTags)
			? card.matchedTags.filter((tag) => typeof tag === 'string').slice(0, 2)
			: [],
	})).filter((card) => ID_PATTERN.test(card.id))
}
