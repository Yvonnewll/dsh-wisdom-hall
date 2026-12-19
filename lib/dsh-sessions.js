/**
 * 扫描并解析 DSH 本地会话（~/.dsh/sessions/<ws>/<sessionId>/session.v4.jsonl.zstd）。
 * 支持多帧拼接的 zstd 文件，带 mtime 内存缓存，只解析变动过的会话。
 */
import { readdir, readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import zlib from 'node:zlib'

const ZSTD_MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd])
const TITLE_PREFIX_RE = /^(?:智囊团|问津)\s*[·・]\s*(.+)$/
const SKILL_LINE_RE = /^\/([a-z0-9-]+)(?:\s|$)/i

/** @type {Map<string, { mtimeMs: number, size: number, rosterRevision: string, parsed: object | null }>} */
const parseCache = new Map()

export async function scanDshSessions(sessionsRoot, lookup) {
	const rosterRevision = JSON.stringify(Array.from(lookup.bySkill ?? [], ([skill, person]) => [skill, person.id, person.name, person.domain]))
	const results = []
	let workspaces = []
	try {
		workspaces = await readdir(sessionsRoot, { withFileTypes: true })
	} catch {
		return results
	}

	for (const wsEntry of workspaces) {
		if (!wsEntry.isDirectory()) continue
		const wsDir = path.join(sessionsRoot, wsEntry.name)
		let sessionDirs = []
		try {
			sessionDirs = await readdir(wsDir, { withFileTypes: true })
		} catch {
			continue
		}

		for (const sEntry of sessionDirs) {
			if (!sEntry.isDirectory()) continue
			const zstdFile = path.join(wsDir, sEntry.name, 'session.v4.jsonl.zstd')
			let st = null
			try {
				st = await stat(zstdFile)
			} catch {
				continue
			}
			const cached = parseCache.get(zstdFile)
			if (cached && cached.mtimeMs === st.mtimeMs && cached.size === st.size && cached.rosterRevision === rosterRevision) {
				if (cached.parsed) results.push(cached.parsed)
				continue
			}
			const parsed = await parseSessionFile(zstdFile, wsEntry.name, sEntry.name, st, lookup)
			parseCache.set(zstdFile, { mtimeMs: st.mtimeMs, size: st.size, rosterRevision, parsed })
			if (parsed) results.push(parsed)
		}
	}

	results.sort((a, b) => b.updatedAtMs - a.updatedAtMs)
	return results
}

async function parseSessionFile(filePath, workspaceSlug, folderSessionId, st, lookup) {
	let buf
	try {
		buf = await readFile(filePath)
	} catch {
		return null
	}
	const events = decodeMultiFrameZstdJsonl(buf)
	if (events.length === 0) return null

	let sessionId = folderSessionId
	let createdAtMs = st.birthtimeMs || st.mtimeMs
	let lastEventMs = st.mtimeMs
	let cwd = ''
	let rawTitle = ''
	let agentPreset = 'standard'
	let skillName = ''
	let firstUserRaw = ''
	const messages = []

	for (const ev of events) {
		if (typeof ev.time === 'number' && ev.time > 0) {
			if (ev.time > lastEventMs) lastEventMs = ev.time
		}
		if (ev.type === 'session') {
			if (typeof ev.id === 'string' && ev.id) sessionId = ev.id
			if (typeof ev.createdAt === 'number' && ev.createdAt > 0) createdAtMs = ev.createdAt
			if (typeof ev.cwd === 'string') cwd = ev.cwd
			if (typeof ev.agentPreset === 'string' && ev.agentPreset) agentPreset = ev.agentPreset
			continue
		}
		if (ev.type === 'agent-preset/selected' && typeof ev.data?.agentPreset === 'string') {
			agentPreset = ev.data.agentPreset
			continue
		}
		if (ev.type === 'session/title' && typeof ev.data?.title === 'string') {
			rawTitle = ev.data.title.trim()
			continue
		}
		if (ev.type === 'user/message') {
			const source = ev.data?.source
			if (source?.kind === 'skill-invocation' && typeof source.name === 'string' && !skillName) {
				skillName = source.name.trim()
				continue
			}
			if (source?.kind !== 'user') continue
			const extracted = extractUserContent(ev.data?.content)
			extracted.text = extracted.text.replace(/^【智囊团回复偏好 · (?:concise|balanced|detailed)】\n[\s\S]*?\n【回复偏好结束】\n\n/, '')
			if (!extracted.text && !extracted.hasAttachment) continue
			if (!firstUserRaw) {
				firstUserRaw = extracted.text
				if (!skillName) {
					const m = firstUserRaw.match(SKILL_LINE_RE)
					if (m) skillName = m[1]
				}
			}
			const isOpening = messages.length === 0 && SKILL_LINE_RE.test(extracted.text)
			messages.push({
				id: ev.data?.id || `u-${ev.seq ?? messages.length}`,
				role: 'user',
				text: extracted.text,
				hasAttachment: extracted.hasAttachment,
				isOpening,
				time: typeof ev.time === 'number' ? ev.time : createdAtMs,
			})
			continue
		}
		if (ev.type === 'assistant/message') {
			const text = extractAssistantText(ev.data?.message?.content)
			if (!text) continue
			const turn = ev.data?.turn
			const prev = messages[messages.length - 1]
			if (prev && prev.role === 'assistant' && turn !== undefined && prev.turn === turn) {
				prev.text = `${prev.text}\n\n${text}`
				prev.time = typeof ev.time === 'number' ? ev.time : prev.time
			} else {
				messages.push({
					id: `a-${ev.seq ?? messages.length}`,
					role: 'assistant',
					text,
					turn,
					isOpening: false,
					time: typeof ev.time === 'number' ? ev.time : lastEventMs,
				})
			}
		}
	}

	// 判断是否属于智囊团 / 问津会话
	const titleMatch = rawTitle.match(TITLE_PREFIX_RE)
	const titleTail = titleMatch ? titleMatch[1].trim() : ''
	let titleMasterHint = ''
	let titleTopic = ''
	if (titleTail) {
		const parts = titleTail.split(/\s*[·・\-—]\s*/).filter(Boolean)
		titleMasterHint = parts[0] || ''
		titleTopic = parts.slice(1).join(' · ')
	}

	const isHubSkill = skillName.toLowerCase() === 'wisdom-hall'
	let hubResolvedSkill = ''
	let hubNameHint = ''
	if (isHubSkill && firstUserRaw) {
		const hubMatch = firstUserRaw.match(/^\/wisdom-hall(?:[ \t]+([^\r\n]+))?/i)
		if (hubMatch && hubMatch[1]) {
			const tokens = hubMatch[1].trim().split(/[\s,，、]+/).filter(Boolean)
			for (const token of tokens) {
				const matched = lookup.resolve({ skill: token, id: token, name: token })
				if (matched) {
					hubResolvedSkill = matched.skill || ''
					hubNameHint = matched.name || ''
					break
				}
				if (/-perspective$/i.test(token) && !hubResolvedSkill) hubResolvedSkill = token
			}
			if (!hubResolvedSkill && !hubNameHint && tokens[0]) hubNameHint = tokens[0]
		}
	}

	const effectiveSkill = hubResolvedSkill || skillName
	const isPerspectiveSkill = /-perspective$/i.test(effectiveSkill) || lookup.bySkill?.has(effectiveSkill.toLowerCase())
	if (!titleMatch && !isPerspectiveSkill && !isHubSkill) return null

	const person = lookup.resolve({ skill: effectiveSkill, name: titleMasterHint || hubNameHint })
	if (!person && !titleMatch && !isHubSkill) return null

	const masterId = person ? person.id : slugifyFallback(effectiveSkill || titleMasterHint || hubNameHint)
	const masterName = person ? person.name : (titleMasterHint || hubNameHint || effectiveSkill || '未命名大师')
	const domainId = person ? person.domain : 'metaphysics'

	const realUserMessages = messages.filter((m) => m.role === 'user' && !m.isOpening)
	const firstQuestion = realUserMessages[0]?.text
		? cleanOneLine(realUserMessages[0].text, 48)
		: ''
	const assistantMessages = messages.filter((m) => m.role === 'assistant')
	const previewSource = firstQuestion || cleanOneLine(assistantMessages[0]?.text || '', 72)

	const displayTitle = titleTopic || firstQuestion || '开场对话'
	const updatedAtMs = Math.max(createdAtMs, lastEventMs, st.mtimeMs)

	return {
		sessionId,
		workspaceSlug,
		cwd,
		source: 'dsh',
		dshExists: true,
		sourceMtimeMs: Math.round(st.mtimeMs),
		masterId,
		masterName,
		domainId,
		agentPreset,
		skill: skillName || (person ? person.skill : ''),
		rawTitle,
		title: displayTitle,
		hasRealQuestions: realUserMessages.length > 0,
		firstQuestion,
		preview: previewSource,
		createdAtMs,
		updatedAtMs,
		createdAt: formatDate(createdAtMs),
		updatedAt: formatDate(updatedAtMs),
		turns: realUserMessages.length > 0 ? realUserMessages.length : (assistantMessages.length > 0 ? 1 : 0),
		messageCount: messages.length,
		messages,
	}
}

export function decodeMultiFrameZstdJsonl(buf) {
	if (!Buffer.isBuffer(buf) || buf.length < 4) return []
	const offsets = []
	let idx = 0
	while ((idx = buf.indexOf(ZSTD_MAGIC, idx)) !== -1) {
		offsets.push(idx)
		idx += 4
	}
	if (offsets.length === 0) return []

	const chunks = []
	for (let i = 0; i < offsets.length; i += 1) {
		const slice = buf.subarray(offsets[i], offsets[i + 1] ?? buf.length)
		try {
			chunks.push(zlib.zstdDecompressSync(slice).toString('utf8'))
		} catch {
			// Skip incomplete trailing frame if DSH is mid-write
		}
	}
	const lines = chunks.join('').split('\n')
	const events = []
	for (const line of lines) {
		const trimmed = line.trim()
		if (!trimmed) continue
		try {
			events.push(JSON.parse(trimmed))
		} catch {
			// Ignore truncated json line
		}
	}
	return events
}

function extractUserContent(content) {
	if (!Array.isArray(content)) return { text: '', hasAttachment: false }
	const texts = []
	let hasAttachment = false
	for (const block of content) {
		if (!block || typeof block !== 'object') continue
		if (block.type === 'text' && typeof block.text === 'string') {
			const t = block.text.trim()
			if (t) texts.push(t)
		} else if (block.type === 'image' || block.type === 'image_url' || block.type === 'file' || block.type === 'attachment') {
			hasAttachment = true
		}
	}
	let joined = texts.join('\n').trim()
	if (hasAttachment && !joined) joined = '[附图片/文件]'
	else if (hasAttachment) joined = `${joined}\n[附图片/文件]`
	return { text: joined, hasAttachment }
}

function extractAssistantText(content) {
	if (!Array.isArray(content)) return ''
	const texts = []
	for (const block of content) {
		if (!block || typeof block !== 'object') continue
		if (block.type === 'text' && typeof block.text === 'string') {
			const t = block.text.trim()
			if (t) texts.push(t)
		}
	}
	return texts.join('\n\n').trim()
}

function cleanOneLine(text, max) {
	return String(text ?? '')
		.replace(/\[附图片\/文件\]/g, '')
		.replace(/\s+/g, ' ')
		.trim()
		.slice(0, max)
}

function slugifyFallback(value) {
	const cleaned = String(value ?? '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '')
	return cleaned || 'unknown'
}

export function formatDate(ms) {
	const d = new Date(ms)
	if (Number.isNaN(d.getTime())) return ''
	const pad = (n) => String(n).padStart(2, '0')
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
