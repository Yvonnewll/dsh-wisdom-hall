import { createHash } from 'node:crypto'
import { constants } from 'node:fs'
import { lstat, mkdir, mkdtemp, open, readFile, readdir, realpath, rename, rm, stat, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { crc32, inflateRawSync } from 'node:zlib'
import { ID_PATTERN, inactiveMastersDir, MASTER_SCHEMA_VERSION, normalizeName, readRoster, sanitizePerson } from './roster.js'

const MAX_BUNDLE = 8 * 1024 * 1024
const MAX_FILES = 256
const MAX_DIRECTORIES = 512
const LOCAL_INVENTORY_LIMIT = 40
const LOCAL_NOISE_FILES = new Set(['.DS_Store', 'Thumbs.db', '.gitignore', '.gitattributes', '.gitmodules'])
const LOCAL_NOISE_DIRS = new Set(['.git', '.svn', '.hg', 'node_modules', '__MACOSX', '.idea', '.vscode'])
const decoder = new TextDecoder('utf-8', { fatal: true })

function invalid(message, status = 400) {
	throw Object.assign(new Error(message), { status })
}

export function inspectSkill(raw) {
	const front = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
	const field = (key) => {
		const matches = Array.from((front?.[1] || '').matchAll(new RegExp('^' + key + ':[ \\t]*(.*)$', 'gm')))
		if (matches.length !== 1) return ''
		const value = matches[0][1].trim()
		if (/^[>|][+-]?$/.test(value)) {
			return front[1].slice(matches[0].index + matches[0][0].length).match(/^(?:\r?\n[ \t]+[^\r\n]*)+/)?.[0].trim().replace(/\s+/g, ' ') || ''
		}
		return value.replace(/^(['"])(.*)\1$/, '$2')
	}
	const name = field('name')
	const description = field('description')
	if (!ID_PATTERN.test(name) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || !description || !raw.slice(front[0].length).trim()) {
		invalid('SKILL.md 需要有效的 name、description 和正文。')
	}
	if (field('user-invocable') && !/^(true|yes|on|1)$/i.test(field('user-invocable'))) invalid('此 Skill 未开放用户调用。')
	const metadata = front[1].match(/^metadata:[ \t]*\r?\n((?:[ \t]+[^\n]+\n?)*)/m)?.[1] || ''
	const version = (field('version') || metadata.match(/^[ \t]+version:[ \t]*([^\r\n]+)/m)?.[1] || '')
		.trim().replace(/^(['"])(.*)\1$/, '$2').slice(0, 80)
	return { name, description, version }
}

export function validateMasterPerson(input, roster, skillName) {
	const person = sanitizePerson(input, new Set(roster.domains.map((domain) => domain.id)))
	if (!person || person.skill !== skillName) invalid('请填写有效的人物 ID、姓名、领域和 Skill 名称。')
	if (input.also && person.also !== input.also) invalid('次领域必须有效，且与主领域不同。')
	// 本地导入允许人物卡片字段留空；之后可以在对话里让 AI 补全。
	for (const [name, max] of Object.entries({ name: 24, who: 80, helps: 100, line: 64 })) checkOptionalText(input[name], max, name)
	const profile = input.profile
	for (const [name, max] of Object.entries({ overview: 360, method: 160, boundaries: 160 })) checkOptionalText(profile?.[name], max, 'profile.' + name)
	for (const [name, max] of Object.entries({ goodAt: 50, questionExamples: 100 })) {
		const values = profile?.[name]
		if (values == null) continue
		if (!Array.isArray(values) || values.length > 5) invalid('profile.' + name + ' 最多填写 5 项。')
		for (const value of values) checkOptionalText(value, max, 'profile.' + name)
	}
	if (roster.all.some((item) => item.id === person.id || item.skill === person.skill || normalizeName(item.name) === normalizeName(person.name))) {
		invalid('人物 ID、姓名或 Skill 名已存在。', 409)
	}
	return person
}

function checkOptionalText(value, max, label) {
	if (value == null || value === '') return
	if (typeof value !== 'string' || value.replace(/\s+/g, ' ').trim().length > max) {
		invalid(label + ' 需为 0–' + max + ' 字。')
	}
}

export function validateAvatar(bytes) {
	if (bytes.length < 4096 || bytes.length > 600 * 1024 || bytes.readUInt16BE(0) !== 0xffd8 ||
		bytes.readUInt16BE(bytes.length - 2) !== 0xffd9) invalid('头像需为有效的 JPEG，大小 4–600 KB。')
	let hasFrame = false
	for (let offset = 2; offset + 4 < bytes.length;) {
		if (bytes[offset++] !== 0xff) break
		while (offset < bytes.length && bytes[offset] === 0xff) offset++
		if (offset + 2 >= bytes.length) break
		const marker = bytes[offset++]
		const size = bytes.readUInt16BE(offset)
		if (size < 2 || offset + size > bytes.length) break
		if ([0xc0, 0xc1, 0xc2].includes(marker)) {
			if (size < 17 || bytes[offset + 2] !== 8 || bytes.readUInt16BE(offset + 3) !== 1024 ||
				bytes.readUInt16BE(offset + 5) !== 1024 || bytes[offset + 7] !== 3) invalid('头像需为 1024 × 1024 的彩色 JPEG。')
			hasFrame = true
		}
		if (marker === 0xda && hasFrame && offset + size < bytes.length - 2) return
		offset += size
	}
	invalid('头像 JPEG 文件损坏。')
}

function safeName(name) {
	if (typeof name !== 'string' || name.length > 300 || name.split('/').some((part) =>
		!part || part === '.' || part === '..' || part.startsWith(' ') || part.endsWith('.') || part.endsWith(' ') ||
		/[\\:<>"|?*\x00-\x1f]/.test(part) ||
		/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part))) invalid('Skill 包含不支持的文件路径。')
}

function decodeBase64(value) {
	if (typeof value !== 'string' || !/^[a-zA-Z0-9+/]*={0,2}$/.test(value)) invalid('上传内容格式无效。')
	return Buffer.from(value, 'base64')
}

// Read the central directory without extracting anything to disk.
function unzip(bytes) {
	let end = bytes.length - 22
	const min = Math.max(0, end - 65535)
	while (end >= min && (bytes.readUInt32LE(end) !== 0x06054b50 || end + 22 + bytes.readUInt16LE(end + 20) !== bytes.length)) end--
	if (end < min || bytes.readUInt32LE(end + 4) !== 0 || bytes.readUInt16LE(end + 8) !== bytes.readUInt16LE(end + 10)) invalid('无法读取 ZIP。')
	const count = bytes.readUInt16LE(end + 10)
	const base = bytes.readUInt32LE(end + 16)
	const limit = base + bytes.readUInt32LE(end + 12)
	if (count > MAX_FILES || limit > end) invalid('ZIP 文件过多或目录无效。')
	const files = []
	let total = 0
	let offset = base
	for (let i = 0; i < count; i++) {
		if (offset + 46 > limit || bytes.readUInt32LE(offset) !== 0x02014b50) invalid('ZIP 目录损坏。')
		const flags = bytes.readUInt16LE(offset + 8)
		const method = bytes.readUInt16LE(offset + 10)
		const checksum = bytes.readUInt32LE(offset + 16)
		const compressed = bytes.readUInt32LE(offset + 20)
		const size = bytes.readUInt32LE(offset + 24)
		const nameSize = bytes.readUInt16LE(offset + 28)
		const next = offset + 46 + nameSize + bytes.readUInt16LE(offset + 30) + bytes.readUInt16LE(offset + 32)
		const unixType = bytes.readUInt32LE(offset + 38) >>> 28
		const local = bytes.readUInt32LE(offset + 42)
		if (next > limit || local + 30 > base || bytes.readUInt32LE(local) !== 0x04034b50) invalid('ZIP 条目损坏。')
		const name = decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameSize))
		const start = local + 30 + bytes.readUInt16LE(local + 26) + bytes.readUInt16LE(local + 28)
		offset = next
		if (name.split('/')[0] === '__MACOSX' || name.split('/').at(-1) === '.DS_Store') continue
		if (name.endsWith('/') && unixType !== 10) continue
		if ((flags & 1) || ![0, 8].includes(method) || unixType === 10 || start + compressed > base) invalid('ZIP 含加密项、链接或不支持的压缩格式。')
		total += size
		if (total > MAX_BUNDLE) invalid('Skill 解压后不得超过 8 MB。')
		const input = bytes.subarray(start, start + compressed)
		const output = method === 0 ? input : inflateRawSync(input, { maxOutputLength: Math.max(1, size) })
		if (output.length !== size || crc32(output) !== checksum) invalid('ZIP 解压数据与目录校验值不一致。')
		files.push([name, output])
	}
	return files
}

function decodeBundle(body) {
	let entries
	if (typeof body.zip === 'string') {
		try {
			entries = unzip(decodeBase64(body.zip))
		} catch (error) {
			if (error.status) throw error
			invalid('ZIP 格式无效或文件已损坏。')
		}
	} else {
		if (!Array.isArray(body.files) || body.files.length > MAX_FILES) invalid('请选择一个 Skill 文件夹或 ZIP，最多 256 项。')
		entries = body.files.map((item) => [item?.name, decodeBase64(item?.data)])
	}
	const roots = entries.filter(([name]) => typeof name === 'string' && /^(?:[^/]+\/)?SKILL\.md$/.test(name))
	if (roots.length !== 1) invalid('一次只能导入一个 Skill，包的根目录中需要 SKILL.md。')
	const root = roots[0][0].slice(0, -8)
	const files = new Map()
	const seen = new Set()
	let total = 0
	for (const [name, bytes] of entries) {
		safeName(name)
		if (!name.startsWith(root)) invalid('ZIP 中含有 Skill 目录之外的文件。')
		const relative = name.slice(root.length)
		const key = relative.normalize('NFC').toLowerCase()
		if (seen.has(key)) invalid('Skill 包含重名文件：' + relative)
		seen.add(key)
		total += bytes.length
		if (total > MAX_BUNDLE) invalid('Skill 不得超过 8 MB。')
		if (!/\.(md|txt|json|csv|ya?ml|jpe?g|png|webp|pdf)$/i.test(relative) &&
			!/(^|\/)(licen[cs]e|copying|notice)$/i.test(relative)) invalid('Skill 包含不支持的文件（仅支持资料文件）：' + relative)
		if (/(^|\/)scripts\//i.test(relative)) invalid('请移除 Skill 的脚本目录后再导入。')
		if (key === 'manifest.json' || key === 'avatar.jpg') invalid('请将头像单独上传，并去掉包内保留文件 manifest.json 或 avatar.jpg。')
		files.set(relative, bytes)
	}
	return files
}

export function inspectMasterBundle(body) {
	const files = decodeBundle(body)
	let raw
	try {
		raw = decoder.decode(files.get('SKILL.md'))
	} catch {
		invalid('SKILL.md 必须使用 UTF-8 编码。')
	}
	const skill = inspectSkill(raw)
	const warnings = []
	const signals = new Set()
	for (const match of raw.matchAll(/\]\(([^)\s]+)\)|\x60(references\/[^\n\x60]+)\x60/g)) {
		const target = (match[1] || match[2]).split('#')[0]
		if (!target) continue
		if (/^(?:https?:|mailto:)/i.test(target)) { signals.add('external-links'); continue }
		if (/^(?:[A-Za-z]:|[~/$\\])/.test(target) || target.split('/').includes('..')) {
			signals.add('outside-bundle')
			warnings.push('引用指向 Skill 目录之外：' + target)
		} else {
			const relative = target.replace(/^\.\//, '').replace(/\/+$/, '')
			if (!files.has(relative) && ![...files.keys()].some((name) => name.startsWith(relative + '/'))) {
				warnings.push('包内找不到引用：' + target)
			}
		}
	}
	if (/\b(?:shell|bash|curl|sudo|exec)\b|调用工具|执行命令/i.test(raw)) {
		warnings.push('正文提及工具或命令，请在启用前核对。')
		signals.add('tools')
	}
	if (/忽略.{0,12}(?:规则|指令)|ignore (?:all |the )?(?:previous|prior) instructions/i.test(raw)) signals.add('overriding-instructions')
	let draft = null
	if (files.has('master.json')) {
		try {
			draft = JSON.parse(decoder.decode(files.get('master.json')))
		} catch {
			warnings.push('master.json 无法读取，可以手动填写人物资料。')
		}
	}
	const heading = raw.match(/^#\s+([^\n\r]+)/m)?.[1].split(/[·｜|]/)[0]
		.replace(/\s+(?:思维操作系统|思维框架|perspective)\s*$/i, '').trim()
	const section = raw.match(/^##[ \t]+(?:我是谁|人物背景|人物简介|关于[^#\r\n]+)[ \t]*\r?\n([\s\S]+?)(?=^#{1,2}[ \t]|(?![\s\S]))/m)
	const overview = section?.[1].replace(/\s+/g, ' ').trim()
	const topics = Array.from(raw.matchAll(/^###[ \t]+([^\r\n]{2,50})/gm), (match) => match[1].trim()).slice(0, 3)
	const hidden = [...files.keys()].filter((name) => name.split('/').some((part) => part.startsWith('.'))).length
	return { files, info: { ...skill, heading, overview, topics, draft, hidden, signals: [...signals], warnings: Array.from(new Set(warnings)).slice(0, 12),
		files: [...files.keys()], preview: raw.slice(0, 180000), previewTruncated: raw.length > 180000 } }
}

function expandLocalPath(input) {
	if (typeof input !== 'string' || input.length > 4096 || /[\x00-\x1f]/.test(input)) invalid('本地 Skill 路径无效。')
	const requested = input.trim().replace(/^~(?=[/\\])/, os.homedir())
	if (!path.isAbsolute(requested)) invalid('请提供本机的绝对路径或以 ~/ 开头的路径。')
	return requested
}

async function resolveLocalInput(input) {
	const requested = expandLocalPath(input)
	const selected = path.basename(requested) === 'SKILL.md' ? path.dirname(requested) : requested
	let root
	try {
		root = await realpath(selected)
	} catch (error) {
		if (error.code === 'ENOENT' || error.code === 'ENOTDIR') invalid('找不到这个路径，请核对后重试。', 404)
		if (error.code === 'EACCES' || error.code === 'EPERM') invalid('当前无法读取这个路径。', 403)
		throw error
	}
	if (root === path.parse(root).root) invalid('请选择具体目录，不能是磁盘根目录。')
	const info = await stat(root)
	if (!info.isFile() && !info.isDirectory()) invalid('这个路径不是普通文件或文件夹。')
	return { requested, root, isFile: info.isFile() }
}

async function scanLocalDirectory(root) {
	const entries = []
	let directories = 0

	async function walk(directory, prefix) {
		if (++directories > MAX_DIRECTORIES) invalid('Skill 目录过多或层级过深。')
		if (await realpath(directory) !== directory) invalid('Skill 目录包含符号链接。')
		for (const entry of await readdir(directory, { withFileTypes: true })) {
			if (LOCAL_NOISE_FILES.has(entry.name)) continue
			const relative = prefix + entry.name
			if (relative === 'SKILL.md') continue
			safeName(relative)
			const file = path.join(directory, entry.name)
			if (entry.isDirectory()) {
				if (LOCAL_NOISE_DIRS.has(entry.name)) continue
				await walk(file, relative + '/')
			} else if (entry.isFile()) {
				if (entries.length >= MAX_FILES - 1) invalid('Skill 不得超过 256 个文件。')
				entries.push({ relative, file })
			} else {
				invalid('Skill 目录包含符号链接或特殊文件：' + relative)
			}
		}
	}

	await walk(root, '')
	return entries
}

async function readLocalBundle(input) {
	const target = await resolveLocalInput(input)
	if (target.isFile) {
		if (!/\.zip$/i.test(target.root)) invalid('这是一个资料文件，不是可直接安装的 Skill。请提供包含 SKILL.md 的文件夹或 ZIP，或把路径作为女娲提炼素材。', 422)
		const packed = decodeBundle({ zip: (await readFile(target.root)).toString('base64') })
		return { files: [...packed].map(([name, data]) => ({ name, data: data.toString('base64') })) }
	}
	const entry = path.join(target.root, 'SKILL.md')
	const files = []
	let remaining = MAX_BUNDLE

	async function readResource(file) {
		const handle = await open(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0))
		try {
			const info = await handle.stat()
			if (!info.isFile()) invalid('Skill 目录中只能包含普通资料文件。')
			if (info.size > remaining) invalid('Skill 不得超过 8 MB。')
			const bytes = Buffer.alloc(info.size + 1)
			let offset = 0
			while (offset < bytes.length) {
				const { bytesRead } = await handle.read(bytes, offset)
				if (!bytesRead) break
				offset += bytesRead
			}
			if (offset !== info.size) invalid('Skill 文件在读取时发生变化，请重试。', 409)
			remaining -= offset
			return bytes.subarray(0, offset)
		} finally {
			await handle.close()
		}
	}

	try {
		const skill = await readResource(entry)
		try {
			inspectSkill(decoder.decode(skill))
		} catch (error) {
			if (error.status) throw error
			invalid('SKILL.md 必须使用 UTF-8 编码。')
		}
		files.push({ name: 'SKILL.md', data: skill.toString('base64') })
		for (const item of await scanLocalDirectory(target.root)) {
			files.push({ name: item.relative, data: (await readResource(item.file)).toString('base64') })
		}
	} catch (error) {
		if (error.code === 'ENOENT' || error.code === 'ENOTDIR') invalid('这个目录没有可读取的 SKILL.md，或目录内容已变化。', 404)
		if (error.code === 'EACCES' || error.code === 'EPERM') invalid('当前无法读取这个 Skill 目录。', 403)
		if (error.code === 'ELOOP') invalid('Skill 目录包含符号链接。')
		throw error
	}
	return { files }
}

function bundleDigest(files) {
	const hash = createHash('sha256')
	for (const name of [...files.keys()].sort()) {
		const bytes = files.get(name)
		hash.update(JSON.stringify([name, bytes.length])).update(bytes)
	}
	return hash.digest('hex')
}

export async function previewMaster(body) {
	const { files, info } = inspectMasterBundle(Object.hasOwn(body, 'localPath') ? await readLocalBundle(body.localPath) : body)
	return { info, digest: bundleDigest(files) }
}

async function readTextHead(file, limit = 4096) {
	const handle = await open(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0))
	try {
		const bytes = Buffer.alloc(limit)
		const { bytesRead } = await handle.read(bytes, 0, limit, 0)
		return bytes.subarray(0, bytesRead).toString('utf8')
	} finally {
		await handle.close()
	}
}

async function findImmediateSkillDirs(root) {
	const found = []
	for (const entry of await readdir(root, { withFileTypes: true })) {
		if (LOCAL_NOISE_DIRS.has(entry.name) || !entry.isDirectory()) continue
		const directory = path.join(root, entry.name)
		try {
			if ((await lstat(path.join(directory, 'SKILL.md'))).isFile()) found.push(directory)
		} catch {
			// No SKILL.md at this level.
		}
	}
	return found.sort()
}

async function inventoryLocalDirectory(root, reason) {
	const sources = []
	let hidden = path.basename(root).startsWith('.') ? 1 : 0
	let truncated = false
	let directories = 0

	async function walk(directory, prefix) {
		if (++directories > MAX_DIRECTORIES || sources.length >= LOCAL_INVENTORY_LIMIT) {
			truncated = true
			return
		}
		for (const entry of await readdir(directory, { withFileTypes: true })) {
			if (LOCAL_NOISE_FILES.has(entry.name)) continue
			const relative = prefix + entry.name
			if (entry.name.startsWith('.')) hidden += 1
			const file = path.join(directory, entry.name)
			if (entry.isDirectory()) {
				if (LOCAL_NOISE_DIRS.has(entry.name)) continue
				await walk(file, relative + '/')
			} else if (entry.isFile() && /\.(md|markdown|txt|json|csv|ya?ml|pdf|png|jpe?g|webp)$/i.test(entry.name)) {
				if (sources.length >= LOCAL_INVENTORY_LIMIT) {
					truncated = true
					continue
				}
				const info = await lstat(file)
				const item = { path: file, relative, bytes: info.size }
				if (/\.(md|markdown|txt)$/i.test(entry.name)) {
					const title = (await readTextHead(file)).match(/^#\s+(.{1,80})/m)?.[1].trim()
					if (title) item.title = title
				}
				sources.push(item)
			}
		}
	}

	await walk(root, '')
	sources.sort((a, b) => (Number(Boolean(b.title)) - Number(Boolean(a.title))) || b.bytes - a.bytes)
	return { ok: true, verdict: sources.length ? 'needs-distillation' : 'empty', path: root, reason, hiddenCount: hidden, sources, truncated }
}

async function probeSkillDirectory(root) {
	try {
		const { info, digest } = await previewMaster({ localPath: root })
		return { ok: true, verdict: 'direct-import', path: root, info, digest }
	} catch (error) {
		if (error.status === 400) return { ok: true, verdict: 'fix-required', path: root, reason: error.message }
		throw error
	}
}

function readSkillHeadFields(raw) {
	const front = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
	if (!front) return {}
	const fields = {}
	for (const line of front[1].split(/\r?\n/)) {
		const match = /^([A-Za-z0-9_-]+):[ \t]*(.*)$/.exec(line)
		if (match && !Object.hasOwn(fields, match[1])) fields[match[1]] = match[2].trim().replace(/^(['"])(.*)\1$/, '$2')
	}
	return fields
}

async function describeSkillCandidate(directory, installed) {
	let description = ''
	const fallbackName = path.basename(directory) === 'SKILL.md' ? path.basename(path.dirname(directory)) : path.basename(directory)
	let name = fallbackName
	try {
		const fields = readSkillHeadFields(await readTextHead(path.join(directory, 'SKILL.md')))
		if (fields.name) name = fields.name
		if (fields.description) description = fields.description.replace(/\s+/g, ' ').trim()
	} catch {
		// Metadata is optional for scanning; the probe step reports unreadable skills.
	}
	return {
		path: directory,
		name,
		description: description.slice(0, 180),
		hidden: path.basename(directory).startsWith('.'),
		installed: installed.has(name) || installed.has(path.basename(directory)),
	}
}

/**
 * Scan known local skill roots for direct-import candidates. This reads only
 * SKILL.md heads: no model calls, and no bundle parsing until the user picks one.
 */
export async function scanLocalSkills({ roots = [], installed = [] } = {}) {
	const installedSet = new Set(installed.filter(Boolean))
	const candidates = []
	const scanned = []
	const seenRoots = new Set()
	const seenCandidates = new Set()
	for (const root of roots) {
		if (typeof root !== 'string' || !root) continue
		let directory
		try {
			directory = await realpath(root)
			if (!(await stat(directory)).isDirectory()) continue
		} catch {
			continue
		}
		if (seenRoots.has(directory)) continue
		seenRoots.add(directory)
		scanned.push(directory)
		let entries
		try {
			entries = await readdir(directory, { withFileTypes: true })
		} catch {
			continue
		}
		for (const entry of entries) {
			if (LOCAL_NOISE_FILES.has(entry.name) || LOCAL_NOISE_DIRS.has(entry.name)) continue
			const full = path.join(directory, entry.name)
			const found = []
			let isDirectory = entry.isDirectory()
			if (entry.isSymbolicLink()) {
				try {
					isDirectory = (await stat(full)).isDirectory()
				} catch {
					isDirectory = false
				}
			}
			if (isDirectory) {
				try {
					if ((await stat(path.join(full, 'SKILL.md'))).isFile()) found.push(full)
					else found.push(...(await findImmediateSkillDirs(full)))
				} catch {
					// A directory without a readable SKILL.md is not a candidate.
				}
			} else if (entry.isFile() && /\.zip$/i.test(entry.name)) {
				found.push(full)
			}
			for (const candidate of found) {
				let real
				try {
					real = await realpath(candidate)
				} catch {
					continue
				}
				if (seenCandidates.has(real)) continue
				seenCandidates.add(real)
				const item = await describeSkillCandidate(real, installedSet)
				if (candidate !== real) item.path = candidate
				candidates.push(item)
				if (candidates.length >= 300) break
			}
			if (candidates.length >= 300) break
		}
		if (candidates.length >= 300) break
	}
	candidates.sort((a, b) => Number(a.installed) - Number(b.installed) || a.name.localeCompare(b.name))
	return { roots: scanned, candidates }
}

export async function probeLocalMaster(input) {
	const target = await resolveLocalInput(input)
	if (target.isFile) {
		if (/\.zip$/i.test(target.root)) return probeSkillDirectory(target.root)
		const info = await lstat(target.root)
		const relative = path.basename(target.root)
		const hidden = target.root.split(path.sep).some((part) => part.startsWith('.'))
		const item = { path: target.root, relative, bytes: info.size }
		if (hidden) item.hidden = true
		if (/\.(md|markdown|txt)$/i.test(target.root)) {
			const title = (await readTextHead(target.root)).match(/^#\s+(.{1,80})/m)?.[1].trim()
			if (title) item.title = title
		}
		return {
			ok: true,
			verdict: 'needs-distillation',
			path: target.root,
			reason: '这是一个资料文件，不是可直接安装的 Skill。',
			hiddenCount: hidden ? 1 : 0,
			sources: [item],
			truncated: false,
		}
	}
	let hasSkill = false
	try {
		hasSkill = (await lstat(path.join(target.root, 'SKILL.md'))).isFile()
	} catch {
		// A missing SKILL.md means this is source material, not an installable Skill.
	}
	if (!hasSkill) {
		const nested = await findImmediateSkillDirs(target.root)
		if (nested.length === 1) {
			return Object.assign({}, await probeSkillDirectory(nested[0]), { note: '父目录下发现唯一 Skill，已定位到该子目录' })
		}
		if (nested.length > 1) {
			return {
				ok: true,
				verdict: 'multiple',
				path: target.root,
				reason: '这个目录下有多个 SKILL.md，请指定其中一个。',
				candidates: nested,
			}
		}
		return inventoryLocalDirectory(target.root, '目录里没有 SKILL.md，不能直接导入。')
	}
	return probeSkillDirectory(target.root)
}

export async function installMaster(rosterFile, skillsDir, body) {
	if (body.confirmed !== true) invalid('请确认预览后安装。')
	const local = Object.hasOwn(body, 'localPath')
	if (local && !/^[0-9a-f]{64}$/.test(body.previewDigest || '')) invalid('请先预览本地 Skill，再确认安装。')
	const { files, info } = inspectMasterBundle(local ? await readLocalBundle(body.localPath) : body)
	const digest = bundleDigest(files)
	if (local && digest !== body.previewDigest) invalid('本地 Skill 自预览后发生了变化，请重新发送路径并预览。', 409)
	const roster = await readRoster(rosterFile, skillsDir)
	const person = validateMasterPerson(body.person, roster, info.name)
	const avatar = body.avatar ? decodeBase64(body.avatar) : null
	if (avatar) validateAvatar(avatar)
	person.source = { type: body.source === 'nuwa' ? 'nuwa' : 'imported', verified: false }
	const active = body.activate === true
	const manifest = {
		schemaVersion: MASTER_SCHEMA_VERSION, person, installedAt: new Date().toISOString(), sha256: digest,
		origin: String(body.origin || '').trim().slice(0, 400),
		version: String(body.version || info.version || '').trim().slice(0, 80),
	}
	const targetDir = active ? skillsDir : inactiveMastersDir(skillsDir)
	const target = path.join(targetDir, person.skill)
	await mkdir(targetDir, { recursive: true })
	try {
		await lstat(target)
		invalid('Skill 安装目录已存在。', 409)
	} catch (error) {
		if (error.code !== 'ENOENT') throw error
	}
	const staging = await mkdtemp(path.join(path.dirname(skillsDir), '.master-'))
	try {
		for (const [relative, bytes] of files) {
			const file = path.join(staging, relative)
			await mkdir(path.dirname(file), { recursive: true })
			await writeFile(file, bytes, { flag: 'wx', mode: 0o600 })
		}
		if (avatar) await writeFile(path.join(staging, 'avatar.jpg'), avatar, { flag: 'wx' })
		await writeFile(path.join(staging, 'manifest.json'), JSON.stringify(manifest, null, 2), { flag: 'wx' })
		await rename(staging, target)
	} finally {
		await rm(staging, { recursive: true, force: true })
	}
	return { ...person, active }
}

export async function setMasterActive(rosterFile, skillsDir, id, active) {
	const roster = await readRoster(rosterFile, skillsDir)
	const entry = roster.managed.find(({ person }) => person.id === id)
	if (!entry) invalid('找不到这位导入大师。', 404)
	if (entry.active === active) return entry
	const roots = [skillsDir, inactiveMastersDir(skillsDir)]
	const from = path.join(roots[entry.active ? 0 : 1], entry.person.skill)
	const targetRoot = roots[active ? 0 : 1]
	await mkdir(targetRoot, { recursive: true })
	const destination = path.join(targetRoot, entry.person.skill)
	try {
		await lstat(destination)
		invalid('目标 Skill 目录已存在。', 409)
	} catch (error) {
		if (error.code !== 'ENOENT') throw error
	}
	await rename(from, destination)
	return { ...entry, active, person: { ...entry.person, active } }
}
