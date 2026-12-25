/**
 * 本地记录与可选 Obsidian 笔记互通层：
 * - 扫描 topics/ 下的沉淀笔记（兼容 智囊团 / 问津 与任意主题 research/）
 * - 自动增量保存 DSH 会话为 Markdown 到独立的 transcriptsDir
 * - 读写大师长期记忆卡：topics/智囊团/memories/<大师名>.md
 * - 组装跨会话记忆上下文包（Context Pack）
 */
import { mkdir, readdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import path from 'node:path'

const SKIP_DIRS = new Set(['.git', '.obsidian', '.trash', 'node_modules', '__pycache__', 'transcripts', 'memories'])
const NOTE_SOURCE_RE = /来自「(?:智囊团|问津)\s*[·・]\s*([^」]+)」/
const MAX_NOTE_DEPTH = 4
const MAX_CONTEXT_CHARS = 3200

// ─── Frontmatter helpers ─────────────────────────────────────────────────────

export function parseFrontmatter(raw) {
	const text = String(raw ?? '').replace(/\r\n/g, '\n')
	if (!text.startsWith('---\n')) {
		return { data: {}, body: text }
	}
	const endIdx = text.indexOf('\n---', 4)
	if (endIdx === -1) return { data: {}, body: text }
	const yamlBlock = text.slice(4, endIdx)
	let rest = text.slice(endIdx + 4)
	if (rest.startsWith('\n')) rest = rest.slice(1)
	if (rest.startsWith('\n')) rest = rest.slice(1)

	const data = {}
	let currentArrayKey = null
	for (const line of yamlBlock.split('\n')) {
		if (!line.trim() || line.trim().startsWith('#')) continue
		if (currentArrayKey && /^\s*-\s+/.test(line)) {
			const val = unquoteYaml(line.replace(/^\s*-\s+/, '').trim())
			data[currentArrayKey].push(val)
			continue
		}
		currentArrayKey = null
		const colonIdx = line.indexOf(':')
		if (colonIdx === -1) continue
		const key = line.slice(0, colonIdx).trim()
		const valRaw = line.slice(colonIdx + 1).trim()
		if (!key) continue
		if (valRaw === '' || valRaw === '[]') {
			if (valRaw === '[]') {
				data[key] = []
			} else {
				data[key] = []
				currentArrayKey = key
			}
			continue
		}
		if (valRaw.startsWith('[') && valRaw.endsWith(']')) {
			const inner = valRaw.slice(1, -1).trim()
			data[key] = inner ? inner.split(',').map((s) => unquoteYaml(s.trim())).filter(Boolean) : []
			continue
		}
		data[key] = unquoteYaml(valRaw)
	}
	return { data, body: rest }
}

function unquoteYaml(value) {
	const s = String(value ?? '').trim()
	if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
		return s.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\')
	}
	return s
}

function quoteYaml(value) {
	const s = String(value ?? '').replace(/\r?\n/g, ' ').trim()
	if (s === '') return '""'
	if (/[:#[\]{}&*!|>'"%@`]|^\s|\s$/.test(s)) {
		return `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
	}
	return s
}

function formatFrontmatter(fields) {
	const lines = ['---']
	for (const [key, val] of Object.entries(fields)) {
		if (val === undefined || val === null) continue
		if (Array.isArray(val)) {
			if (val.length === 0) {
				lines.push(`${key}: []`)
			} else {
				lines.push(`${key}:`)
				for (const item of val) lines.push(`  - ${quoteYaml(item)}`)
			}
		} else if (typeof val === 'number' || typeof val === 'boolean') {
			lines.push(`${key}: ${val}`)
		} else {
			lines.push(`${key}: ${quoteYaml(val)}`)
		}
	}
	lines.push('---')
	return lines.join('\n')
}

// ─── Lightweight metadata store (~/.dsh/dsh-wisdom-hall/meta.json) ───────────

export async function loadMetaStore(file) {
	let text
	try {
		text = await readFile(file, 'utf8')
	} catch (error) {
		if (error?.code === 'ENOENT') return { sessions: {}, settings: {} }
		throw metaUnreadable(error)
	}
	let raw
	try {
		raw = JSON.parse(text)
	} catch (error) {
		throw metaUnreadable(error)
	}
	if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw metaUnreadable()
	if (Object.hasOwn(raw, 'sessions') && (!raw.sessions || typeof raw.sessions !== 'object' || Array.isArray(raw.sessions))) {
		throw metaUnreadable()
	}
	if (Object.hasOwn(raw, 'settings') && (!raw.settings || typeof raw.settings !== 'object' || Array.isArray(raw.settings))) {
		throw metaUnreadable()
	}
	return {
		...raw,
		sessions: Object.hasOwn(raw, 'sessions') ? raw.sessions : {},
		settings: Object.hasOwn(raw, 'settings') ? raw.settings : {},
	}
}

function metaUnreadable(cause) {
	const err = new Error('本地设置文件不可读或已损坏')
	err.code = 'meta-unreadable'
	err.status = 503
	if (cause) err.cause = cause
	return err
}

export async function saveMetaStore(file, meta) {
	await atomicWrite(file, JSON.stringify(meta, null, 2))
}

// ─── Distilled notes scanner (topics/**/research/*.md etc.) ──────────────────

export async function scanDistilledNotes(config, lookup) {
	const notes = []
	await walkNotes(config.topicsRoot, config.topicsRoot, 0, notes, lookup)
	notes.sort((a, b) => b.updatedMs - a.updatedMs)
	return notes
}

async function walkNotes(root, currentDir, depth, out, lookup) {
	if (depth > MAX_NOTE_DEPTH) return
	let entries = []
	try {
		entries = await readdir(currentDir, { withFileTypes: true })
	} catch {
		return
	}
	for (const entry of entries) {
		if (entry.name.startsWith('.')) continue
		const full = path.join(currentDir, entry.name)
		if (entry.isDirectory()) {
			if (SKIP_DIRS.has(entry.name)) continue
			await walkNotes(root, full, depth + 1, out, lookup)
			continue
		}
		if (!entry.name.endsWith('.md') || entry.name.toLowerCase() === 'readme.md') continue
		let st
		try {
			st = await stat(full)
			if (st.size > 512 * 1024) continue
		} catch {
			continue
		}
		let raw
		try {
			raw = await readFile(full, 'utf8')
		} catch {
			continue
		}

		const relPath = toPosix(path.relative(root, full))
		const { data, body } = parseFrontmatter(raw)
		if (data.type === 'wisdom-hall-transcript' || data.type === 'wisdom-hall-memory') continue

		const inHallResearch = relPath.startsWith('智囊团/research/') || relPath.startsWith('问津/research/')
		const sourceMatch = body.match(NOTE_SOURCE_RE)
		const fmMasterId = typeof data.master_id === 'string' ? data.master_id.trim() : ''
		const fmMasterName = typeof data.master_name === 'string'
			? data.master_name.trim()
			: (typeof data.master === 'string' ? data.master.trim() : '')

		if (!inHallResearch && !sourceMatch && !fmMasterId && !fmMasterName) continue

		const masterHint = sourceMatch ? sourceMatch[1].trim() : fmMasterName
		const person = lookup.resolve({ id: fmMasterId, name: masterHint })
		const masterId = person ? person.id : (fmMasterId || 'unknown')
		const masterName = person ? person.name : (masterHint || '智囊团')
		const domainId = person ? person.domain : ''

		const headingMatch = body.match(/^#\s+(.+)$/m)
		const title = headingMatch ? headingMatch[1].trim() : entry.name.replace(/\.md$/i, '')
		const topicName = relPath.split('/')[0] || '智囊团'
		const created = normalizeDateStr(data.created) || formatDate(st.birthtimeMs || st.mtimeMs)
		const updated = normalizeDateStr(data.updated) || formatDate(st.mtimeMs)
		const updatedMs = dateStrToMs(updated) || st.mtimeMs
		const summary = typeof data.summary === 'string' && data.summary.trim()
			? data.summary.trim()
			: extractSnippet(body, 110)

		out.push({
			path: relPath,
			absPath: full,
			title,
			topicName,
			masterId,
			masterName,
			domainId,
			sessionId: typeof data.session_id === 'string' ? data.session_id.trim() : '',
			created,
			updated,
			updatedMs,
			summary,
		})
	}
}

export async function readVaultNote(config, relPath) {
	const cleaned = String(relPath ?? '').replace(/\\/g, '/').replace(/^\/+/, '')
	if (!cleaned || cleaned.includes('..') || !cleaned.endsWith('.md')) return null
	const absPath = path.resolve(config.topicsRoot, cleaned)
	if (!absPath.startsWith(config.topicsRoot + path.sep)) return null
	try {
		const raw = await readFile(absPath, 'utf8')
		const st = await stat(absPath)
		const { data, body } = parseFrontmatter(raw)
		const headingMatch = body.match(/^#\s+(.+)$/m)
		const title = headingMatch ? headingMatch[1].trim() : path.basename(absPath, '.md')
		return {
			path: cleaned,
			absPath,
			title,
			frontmatter: data,
			body,
			raw,
			created: normalizeDateStr(data.created) || formatDate(st.birthtimeMs || st.mtimeMs),
			updated: normalizeDateStr(data.updated) || formatDate(st.mtimeMs),
			summary: typeof data.summary === 'string' ? data.summary : '',
		}
	} catch {
		return null
	}
}

// ─── Archived transcripts scanner & incremental auto-sync ────────────────────

export async function scanArchivedTranscripts(config, lookup) {
	const items = []
	const seen = new Set()
	const roots = [config.transcriptsDir, ...(config.legacyTranscriptsDirs || [])]
	for (const transcriptRoot of [...new Set(roots)]) {
	let masterDirs = []
	try {
		masterDirs = await readdir(transcriptRoot, { withFileTypes: true })
	} catch {
		continue
	}

	for (const dirEntry of masterDirs) {
		if (!dirEntry.isDirectory() || dirEntry.name.startsWith('.')) continue
		const subDir = path.join(transcriptRoot, dirEntry.name)
		let files = []
		try {
			files = await readdir(subDir, { withFileTypes: true })
		} catch {
			continue
		}
		for (const fileEntry of files) {
			if (!fileEntry.isFile() || !fileEntry.name.endsWith('.md')) continue
			const absPath = path.join(subDir, fileEntry.name)
			try {
				const raw = await readFile(absPath, 'utf8')
				const st = await stat(absPath)
				const { data, body } = parseFrontmatter(raw)
				const sessionId = typeof data.session_id === 'string' && data.session_id.trim()
					? data.session_id.trim()
					: `archive:${toPosix(path.relative(transcriptRoot, absPath))}`
				if (seen.has(sessionId)) continue
				const person = lookup.resolve({
					id: typeof data.master_id === 'string' ? data.master_id : '',
					name: typeof data.master_name === 'string' ? data.master_name : dirEntry.name,
				})
				const isCouncil = String(data.is_council || '') === 'true'
				const participantIds = Array.isArray(data.participant_ids) ? data.participant_ids.map(String) : []
				const participantNames = Array.isArray(data.participant_names) ? data.participant_names.map(String) : []
				const masterId = isCouncil ? 'council' : (person ? person.id : (String(data.master_id || '') || 'unknown'))
				const masterName = isCouncil ? '多师议事' : (person ? person.name : (String(data.master_name || '') || dirEntry.name))
				const domainId = isCouncil ? 'council' : (person ? person.domain : String(data.domain || ''))
				const title = String(data.title || fileEntry.name.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, ''))
				const created = normalizeDateStr(data.created) || formatDate(st.birthtimeMs || st.mtimeMs)
				const updated = normalizeDateStr(data.updated) || formatDate(st.mtimeMs)
				const sourceMtimeMs = Number(data.source_mtime) || 0
				const messages = parseTranscriptBody(body, masterName)
				const realUser = messages.filter((m) => m.role === 'user' && !m.isOpening)
				const preview = realUser[0]?.text
					? cleanOneLine(realUser[0].text, 72)
					: cleanOneLine(messages.find((m) => m.role === 'assistant')?.text || '', 72)
				items.push({
					sessionId,
					source: 'archive',
					dshExists: false,
					archiveRelPath: toPosix(path.relative(transcriptRoot, absPath)),
					archiveAbsPath: absPath,
					sourceMtimeMs,
					masterId,
					masterName,
					domainId,
					isCouncil,
					participantIds,
					participantNames,
					agentPreset: typeof data.agent_preset === 'string' ? data.agent_preset : 'standard',
					title,
					preview,
					createdAt: created,
					updatedAt: updated,
					createdAtMs: dateStrToMs(created) || st.birthtimeMs || st.mtimeMs,
					updatedAtMs: Math.max(sourceMtimeMs, dateStrToMs(updated) || st.mtimeMs),
					turns: Number(data.turns) || realUser.length,
					messageCount: messages.length,
					messages,
				})
				seen.add(sessionId)
			} catch {
				// Ignore unreadable file
			}
		}
	}
	}
	return items
}

/**
 * 自动增量保存：把 DSH 会话写入用户选定的 transcriptsDir。
 * 并合并 DSH 实时会话与纯归档会话（按 sessionId 去重，DSH 实时版本优先）。
 */
export async function syncAndMergeSessions(config, dshSessions, lookup, metaStore, options = {}) {
	const existingArchives = await scanArchivedTranscripts(config, lookup)
	/** @type {Map<string, object>} */
	const archiveBySessionId = new Map()
	/** @type {Set<string>} */
	const occupiedPaths = new Set()

	for (const arc of existingArchives) {
		archiveBySessionId.set(arc.sessionId, arc)
		occupiedPaths.add(arc.archiveAbsPath)
	}

	let syncedCount = 0
	let storageError = ''
	const merged = []
	const seenIds = new Set()

	for (const s of dshSessions) {
		seenIds.add(s.sessionId)
		const meta = metaStore?.sessions?.[s.sessionId]
		const effectiveTitle = (meta?.title && meta.title.trim()) ? meta.title.trim() : s.title
		const isCouncil = meta?.isCouncil === true
		const participantIds = isCouncil && Array.isArray(meta.participantIds) ? meta.participantIds : []
		const participantNames = isCouncil && Array.isArray(meta.participantNames) ? meta.participantNames : []
		const sessionView = {
			...s,
			masterId: isCouncil ? 'council' : s.masterId,
			masterName: isCouncil ? '多师议事' : s.masterName,
			domainId: isCouncil ? 'council' : s.domainId,
			isCouncil,
			participantIds,
			participantNames,
			agentPreset: meta?.agentPreset || s.agentPreset || 'standard',
			webSearchEnabled: typeof meta?.webSearchEnabled === 'boolean' ? meta.webSearchEnabled : Boolean(s.webSearchEnabled),
			title: effectiveTitle,
			customTitle: Boolean(meta?.title),
				deletedAt: typeof meta?.deletedAt === 'string' ? meta.deletedAt : '',
		}

		const existing = archiveBySessionId.get(s.sessionId)
		const needsSync = options.force ||
			!existing ||
			!existing.archiveAbsPath.startsWith(config.transcriptsDir + path.sep) ||
			existing.sourceMtimeMs < s.sourceMtimeMs ||
			existing.title !== effectiveTitle

		if (needsSync && s.messages.length > 0) {
			try {
				const writtenPath = await writeTranscriptArchive(config, sessionView, existing, occupiedPaths)
				if (writtenPath) {
					syncedCount += 1
					sessionView.archiveRelPath = toPosix(path.relative(config.transcriptsDir, writtenPath))
					sessionView.archiveAbsPath = writtenPath
				}
			} catch (error) {
				storageError = `对话记录保存失败：${error instanceof Error ? error.message : String(error)}`
				if (existing) {
					sessionView.archiveRelPath = existing.archiveRelPath
					sessionView.archiveAbsPath = existing.archiveAbsPath
				}
			}
		} else if (existing) {
			sessionView.archiveRelPath = existing.archiveRelPath
			sessionView.archiveAbsPath = existing.archiveAbsPath
		}
		merged.push(sessionView)
	}

	// 保留那些 DSH 中已删除、但 Obsidian 里仍存档的会话
	for (const arc of existingArchives) {
		if (seenIds.has(arc.sessionId)) continue
		const meta = metaStore?.sessions?.[arc.sessionId]
		merged.push({ ...arc, deletedAt: typeof meta?.deletedAt === 'string' ? meta.deletedAt : '' })
	}

	merged.sort((a, b) => b.updatedAtMs - a.updatedAtMs)
	return { sessions: merged, syncedCount, storageError }
}

async function writeTranscriptArchive(config, session, existingArchive, occupiedPaths) {
	const safeMaster = sanitizeFileSegment(session.masterName || session.masterId, 24) || '未命名'
	const masterDir = path.join(config.transcriptsDir, safeMaster)
	await mkdir(masterDir, { recursive: true })

	const datePrefix = session.createdAt || formatDate(session.createdAtMs || Date.now())
	const safeTitle = sanitizeFileSegment(session.title || '开场对话', 32) || '开场对话'
	const shortId = String(session.sessionId || '').replace(/^session-/, '').slice(0, 6)

	let targetPath = existingArchive?.archiveAbsPath?.startsWith(config.transcriptsDir + path.sep)
		? existingArchive.archiveAbsPath
		: path.join(masterDir, `${datePrefix}-${safeTitle}-${shortId || 'session'}.md`)
	const isSameAsExisting = existingArchive && existingArchive.archiveAbsPath === targetPath
	if (!isSameAsExisting && occupiedPaths.has(targetPath)) {
		targetPath = path.join(masterDir, `${datePrefix}-${safeTitle}-${shortId || '2'}.md`)
	}

	if (!targetPath.startsWith(config.transcriptsDir + path.sep)) return null

	const markdown = renderTranscriptMarkdown(session)
	await atomicWrite(targetPath, markdown)
	occupiedPaths.add(targetPath)

	// 如果旧归档路径不同（例如从「开场对话」升级成了真实首问标题），安全移除旧占位文件
	if (
		existingArchive &&
		existingArchive.archiveAbsPath &&
		existingArchive.archiveAbsPath !== targetPath &&
		existingArchive.archiveAbsPath.startsWith(config.transcriptsDir + path.sep)
	) {
		try {
			await unlink(existingArchive.archiveAbsPath)
			occupiedPaths.delete(existingArchive.archiveAbsPath)
		} catch {
			// Ignore unlink error
		}
	}

	return targetPath
}

function renderTranscriptMarkdown(session) {
	const fm = formatFrontmatter({
		type: 'wisdom-hall-transcript',
		master_id: session.masterId,
		master_name: session.masterName,
		domain: session.domainId || '',
		is_council: Boolean(session.isCouncil),
		participant_ids: session.participantIds || [],
		participant_names: session.participantNames || [],
		agent_preset: session.agentPreset || 'standard',
		session_id: session.sessionId,
		title: session.title,
		created: session.createdAt,
		updated: session.updatedAt,
		turns: session.turns,
		source_mtime: session.sourceMtimeMs,
	})

	const lines = [
		fm,
		'',
		`# ${session.title}`,
		'',
		`> 来自「智囊团 · ${session.masterName}」完整对话归档${session.isCouncil && session.participantNames?.length ? ` · 成员：${session.participantNames.join('、')}` : ''} · 创建于 ${session.createdAt} · 共 ${session.turns} 轮`,
		'',
	]

	const openingMsg = session.messages.find((m) => m.role === 'user' && m.isOpening)
	if (openingMsg) {
		lines.push('<details>')
		lines.push('<summary>开场设定与上下文</summary>')
		lines.push('')
		lines.push(openingMsg.text.trim())
		lines.push('')
		lines.push('</details>')
		lines.push('')
	}

	lines.push('## 对话记录')
	lines.push('')

	for (const msg of session.messages) {
		if (msg.role === 'user' && msg.isOpening) continue
		const speaker = msg.role === 'user' ? '我' : session.masterName
		const timeStr = msg.time ? formatTime(msg.time) : ''
		lines.push(timeStr ? `### ${speaker} · ${timeStr}` : `### ${speaker}`)
		lines.push('')
		lines.push(msg.text.trim())
		lines.push('')
	}

	return lines.join('\n').trimEnd() + '\n'
}

function parseTranscriptBody(body, masterName) {
	const messages = []
	const detailsMatch = body.match(/<details>\s*<summary>[^<]*<\/summary>\s*([\s\S]*?)\s*<\/details>/i)
	if (detailsMatch && detailsMatch[1].trim()) {
		messages.push({
			id: 'arc-opening',
			role: 'user',
			text: detailsMatch[1].trim(),
			isOpening: true,
			time: 0,
		})
	}

	const idx = body.indexOf('## 对话记录')
	const section = idx >= 0 ? body.slice(idx + '## 对话记录'.length) : body
	const blocks = section.split(/\n(?=###\s+)/)
	let count = 0
	for (const block of blocks) {
		const trimmed = block.trim()
		if (!trimmed.startsWith('### ')) continue
		const nl = trimmed.indexOf('\n')
		if (nl === -1) continue
		const header = trimmed.slice(4, nl).trim()
		const content = trimmed.slice(nl + 1).trim()
		if (!content) continue
		const speaker = header.split(/\s*[·・(（]\s*/)[0].trim()
		const role = speaker === '我' || speaker.toLowerCase() === 'user' ? 'user' : 'assistant'
		messages.push({
			id: `arc-${count++}`,
			role,
			speaker: role === 'assistant' ? (speaker || masterName) : '我',
			text: content,
			isOpening: false,
			time: 0,
		})
	}
	return messages
}

// ─── Explicit note and memory actions ───────────────────────────────────────

export async function writeDistilledNote(config, person, sessionId, title, content) {
	const cleanTitle = String(title ?? '').replace(/\s+/g, ' ').trim().slice(0, 80)
	const cleanBody = String(content ?? '').replace(/\r\n/g, '\n').trim()
	if (!cleanTitle || !cleanBody) throw new Error('笔记标题和正文不能为空')
	if (cleanBody.length > 100000) throw new Error('笔记正文过长')
	const safeId = String(sessionId ?? '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 90)
	if (!safeId) throw new Error('会话编号不合法')
	const today = formatDate(Date.now())
	const safeTitle = sanitizeFileSegment(cleanTitle, 40) || '对话笔记'
	const targetPath = path.join(config.researchDir, `${today}-${safeTitle}-${safeId.slice(-8)}-${randomUUID().slice(0, 6)}.md`)
	if (!targetPath.startsWith(config.researchDir + path.sep)) throw new Error('笔记路径不合法')
	const fm = formatFrontmatter({
		type: 'wisdom-hall-note',
		master_id: person.id,
		master_name: person.name,
		session_id: sessionId,
		created: today,
		updated: today,
		summary: cleanOneLine(cleanBody, 100),
	})
	await atomicWrite(targetPath, `${fm}\n\n# ${cleanTitle}\n\n${cleanBody}\n`)
	return { path: toPosix(path.relative(config.topicsRoot, targetPath)), absPath: targetPath, title: cleanTitle }
}

export async function appendMasterMemory(config, person, content) {
	const clean = String(content ?? '').replace(/\r\n/g, '\n').trim()
	if (!clean) throw new Error('记忆内容不能为空')
	if (clean.length > 100000) throw new Error('记忆内容过长，不能超过 100000 字')
	const previous = await readMasterMemory(config, person)
	const date = formatDate(Date.now())
	const next = [previous.content, `## ${date}\n${clean}`].filter(Boolean).join('\n\n')
	return writeMasterMemory(config, person, next)
}

// ─── Master Memory Card (topics/智囊团/memories/<大师名>.md) ─────────────────

export async function readMasterMemory(config, person) {
	const safeMaster = sanitizeFileSegment(person.name || person.id, 24)
	const primaryPath = path.join(config.memoriesDir, `${safeMaster}.md`)
	const fallbackPath = path.join(config.memoriesDir, `${person.id}.md`)

	for (const candidate of [primaryPath, fallbackPath]) {
		try {
			const raw = await readFile(candidate, 'utf8')
			const st = await stat(candidate)
			const { data, body } = parseFrontmatter(raw)
			return {
				exists: true,
				masterId: person.id,
				masterName: person.name,
				relPath: toPosix(path.relative(config.topicsRoot, candidate)),
				absPath: candidate,
				updated: normalizeDateStr(data.updated) || formatDate(st.mtimeMs),
				content: body.trim(),
			}
		} catch {
			// try next
		}
	}

	return {
		exists: false,
		masterId: person.id,
		masterName: person.name,
		relPath: toPosix(path.relative(config.topicsRoot, primaryPath)),
		absPath: primaryPath,
		updated: '',
		content: '',
	}
}

export async function writeMasterMemory(config, person, content) {
	const safeMaster = sanitizeFileSegment(person.name || person.id, 24)
	const targetPath = path.join(config.memoriesDir, `${safeMaster}.md`)
	if (!targetPath.startsWith(config.memoriesDir + path.sep)) {
		throw new Error('记忆卡路径不合法')
	}
	const today = formatDate(Date.now())
	const cleanBody = String(content ?? '').replace(/\r\n/g, '\n').trim()
	const fm = formatFrontmatter({
		type: 'wisdom-hall-memory',
		master_id: person.id,
		master_name: person.name,
		updated: today,
	})
	const fullText = `${fm}\n\n${cleanBody}\n`
	await atomicWrite(targetPath, fullText)
	return {
		exists: true,
		masterId: person.id,
		masterName: person.name,
		relPath: toPosix(path.relative(config.topicsRoot, targetPath)),
		absPath: targetPath,
		updated: today,
		content: cleanBody,
	}
}

// ─── Cross-session Memory Context Pack ───────────────────────────────────────

export async function buildContextPack(config, person, allSessions, options = {}) {
	const includeMemory = options.includeMemory !== false
	const notePaths = Array.isArray(options.notePaths) ? options.notePaths.slice(0, 4) : []
	const sessionIds = Array.isArray(options.sessionIds) ? options.sessionIds.slice(0, 3) : []

	const sections = []
	let budget = MAX_CONTEXT_CHARS

	if (includeMemory) {
		const memory = await readMasterMemory(config, person)
		if (memory.content) {
			const clipped = clipBlock(memory.content, Math.min(1200, budget))
			sections.push(`### 长期记忆卡（${memory.absPath}）\n${clipped}`)
			budget -= clipped.length
		}
	}

	if (notePaths.length > 0 && budget > 200) {
		const noteChunks = []
		const perNoteBudget = Math.max(240, Math.floor(budget / Math.max(1, notePaths.length + sessionIds.length)))
		for (const rel of notePaths) {
			const note = await readVaultNote(config, rel)
			if (!note) continue
			const bodyExcerpt = clipBlock(note.body.replace(/^#+\s*/gm, '').trim(), perNoteBudget)
			noteChunks.push(
				`- 《${note.title}》（${note.updated}，路径：${note.absPath}）\n` +
				(note.summary ? `  摘要：${note.summary}\n` : '') +
				`  摘录：${bodyExcerpt}`
			)
		}
		if (noteChunks.length > 0) {
			const block = `### 关联沉淀笔记（需要更多细节可直接读取对应路径）\n${noteChunks.join('\n')}`
			sections.push(block)
			budget -= block.length
		}
	}

	if (sessionIds.length > 0 && budget > 200) {
		const sessionMap = new Map(allSessions.map((s) => [s.sessionId, s]))
		const sessionChunks = []
		const perSessionBudget = Math.max(260, Math.floor(budget / sessionIds.length))
		for (const sid of sessionIds) {
			const s = sessionMap.get(sid)
			if (!s) continue
			const qaPairs = []
			for (const msg of s.messages) {
				if (msg.role === 'user' && msg.isOpening) continue
				const who = msg.role === 'user' ? '我' : s.masterName
				qaPairs.push(`${who}：${cleanOneLine(msg.text, 160)}`)
			}
			const excerpt = clipBlock(qaPairs.slice(-6).join('\n  '), perSessionBudget)
			const loc = s.archiveAbsPath ? `，归档：${s.archiveAbsPath}` : ''
			sessionChunks.push(`- 历史对话《${s.title}》（${s.createdAt}${loc}）\n  ${excerpt}`)
		}
		if (sessionChunks.length > 0) {
			sections.push(`### 引用的过往对话片段\n${sessionChunks.join('\n')}`)
		}
	}

	if (sections.length === 0) return ''

	return [
		'【跨会话记忆 · 供延续脉络，不要逐字复述，直接在此基础上回应我的新问题】',
		...sections,
	].join('\n\n')
}

// ─── Utilities ───────────────────────────────────────────────────────────────

export async function atomicWrite(filePath, content) {
	await mkdir(path.dirname(filePath), { recursive: true })
	const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`
	await writeFile(tmp, content, 'utf8')
	await rename(tmp, filePath)
}

function sanitizeFileSegment(value, maxLen) {
	return String(value ?? '')
		.replace(/[\\/:*?"<>|#^[\]\r\n\t]+/g, ' ')
		.replace(/\s+/g, ' ')
		.trim()
		.slice(0, maxLen)
		.replace(/[. ]+$/g, '')
}

function toPosix(p) {
	return String(p ?? '').split(path.sep).join('/')
}

function normalizeDateStr(val) {
	if (!val) return ''
	const s = String(val).trim()
	const m = s.match(/^(\d{4}-\d{2}-\d{2})/)
	return m ? m[1] : ''
}

function dateStrToMs(str) {
	if (!str) return 0
	const ms = Date.parse(str)
	return Number.isNaN(ms) ? 0 : ms
}

function formatDate(ms) {
	const d = new Date(ms)
	if (Number.isNaN(d.getTime())) return ''
	const pad = (n) => String(n).padStart(2, '0')
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function formatTime(ms) {
	const d = new Date(ms)
	if (Number.isNaN(d.getTime())) return ''
	const pad = (n) => String(n).padStart(2, '0')
	return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function extractSnippet(body, maxLen) {
	const lines = String(body ?? '')
		.split('\n')
		.map((l) => l.trim())
		.filter((l) => l && !l.startsWith('#') && !l.startsWith('>') && !l.startsWith('---'))
	return cleanOneLine(lines.join(' '), maxLen)
}

function cleanOneLine(text, max) {
	return String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
}

function clipBlock(text, maxChars) {
	const s = String(text ?? '').trim()
	if (s.length <= maxChars) return s
	return s.slice(0, Math.max(0, maxChars - 1)).trimEnd() + '…'
}
