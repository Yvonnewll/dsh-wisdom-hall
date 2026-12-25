/**
 * 配置解析：对话归档独立于可选的 Obsidian 笔记目录。
 */
import os from 'node:os'
import path from 'node:path'

const DATA_ROOT = path.join(os.homedir(), '.dsh', 'dsh-wisdom-hall')
const DEFAULT_TOPICS_ROOT = path.join(DATA_ROOT, 'topics')
const DEFAULT_HALL_FOLDER = '智囊团'
const DEFAULT_DSH_SESSIONS = path.join(os.homedir(), '.dsh', 'sessions')
const DEFAULT_META_STORE = path.join(os.homedir(), '.dsh', 'dsh-wisdom-hall', 'meta.json')
const DEFAULT_TRANSCRIPTS = path.join(os.homedir(), '.dsh', 'dsh-wisdom-hall', 'transcripts')

export const REPLY_STYLES = ['concise', 'balanced', 'detailed']
export const THEME_MODES = ['light', 'dark']
export const DEFAULT_THEME_MODE = 'dark'
export const AGENT_PRESETS = ['standard', 'aio-codex', 'aio-cursor', 'aio-claude-code']
export const DEFAULT_AGENT_PRESET = 'standard'
export const DEFAULT_WEB_SEARCH = false

export function resolveConfig(rawConfig) {
	const raw = rawConfig && typeof rawConfig === 'object' ? rawConfig : {}
	const configuredTopicsRoot = cleanStr(raw.topicsRoot)
	const folder = cleanStr(raw.hallFolder)
	const hallFolder = folder && !/[/\\]|\x00/.test(folder) && !['.', '..'].includes(folder) ? folder : DEFAULT_HALL_FOLDER
	const transcriptsDir = path.resolve(cleanStr(raw.transcriptsDir) || DEFAULT_TRANSCRIPTS)
	const config = {
		replyStyle: 'balanced',
		agentPreset: DEFAULT_AGENT_PRESET,
		webSearchEnabled: DEFAULT_WEB_SEARCH,
		defaultTopicsRoot: DEFAULT_TOPICS_ROOT,
		configuredTopicsRoot: Boolean(configuredTopicsRoot),
		topicsMigration: null,
		hallFolder,
		transcriptsDir,
		legacyTranscriptsDirs: [],
		dshSessionsDir: path.resolve(cleanStr(raw.dshSessionsDir) || DEFAULT_DSH_SESSIONS),
		metaStorePath: path.resolve(cleanStr(raw.metaStorePath) || DEFAULT_META_STORE),
		customSkillsDir: path.join(DATA_ROOT, 'skills'),
	}
	setTopicsRoot(config, path.resolve(configuredTopicsRoot || DEFAULT_TOPICS_ROOT))
	return config
}

export function setTopicsRoot(config, topicsRoot) {
	config.topicsRoot = topicsRoot
	config.hallDir = path.join(topicsRoot, config.hallFolder)
	config.researchDir = path.join(config.hallDir, 'research')
	config.memoriesDir = path.join(config.hallDir, 'memories')
	addLegacyTopics(config, topicsRoot)
}

export function addLegacyTopics(config, topicsRoot) {
	const paths = [config.hallFolder, '问津'].map((folder) => path.join(topicsRoot, folder, 'transcripts'))
	config.legacyTranscriptsDirs = [...new Set([...config.legacyTranscriptsDirs, ...paths])]
		.filter((directory) => directory !== config.transcriptsDir)
}

function cleanStr(value) {
	return typeof value === 'string' ? value.trim() : ''
}
