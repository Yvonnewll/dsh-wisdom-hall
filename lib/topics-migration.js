import { constants } from 'node:fs'
import { copyFile, lstat, mkdir, readdir } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { addLegacyTopics, setTopicsRoot } from './config.js'
import { loadMetaStore, saveMetaStore } from './vault.js'

async function entries(directory, { detect = false } = {}) {
	try {
		if (!(await lstat(directory)).isDirectory()) return []
		return await readdir(directory, { withFileTypes: true })
	} catch (error) {
		if (['ENOENT', 'ENOTDIR'].includes(error.code) || (detect && ['EACCES', 'EPERM'].includes(error.code))) return []
		throw error
	}
}

export async function initializeTopicsStorage(config, settings, documents = path.join(os.homedir(), 'Documents')) {
	const resolved = settings?.topicsMigration
	const legacy = Array.isArray(resolved?.legacy) ? resolved.legacy.filter((dir) => typeof dir === 'string' && path.isAbsolute(dir)) : []
	for (const root of legacy) addLegacyTopics(config, root)
	if (config.configuredTopicsRoot) return
	if (['keep', 'copy', 'new'].includes(resolved?.action) && typeof resolved.root === 'string' && path.isAbsolute(resolved.root)) {
		setTopicsRoot(config, resolved.root)
		return
	}

	const folders = [...new Set([config.hallFolder, '智囊团', '问津'])]
	const candidates = [path.join(documents, 'topics'), ...(await entries(documents, { detect: true }))
		.filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
		.map((entry) => path.join(documents, entry.name, 'topics'))]
	const found = []
	for (const root of candidates) {
		if (root === config.defaultTopicsRoot || found.includes(root)) continue
		for (const folder of folders) {
			const records = await entries(path.join(root, folder), { detect: true })
			if (!records.some((entry) => entry.isDirectory() && ['research', 'memories', 'transcripts'].includes(entry.name))) continue
			found.push(root)
			addLegacyTopics(config, root)
			break
		}
	}
	if (!found.length) return
	config.topicsMigration = { candidates: found, destination: config.defaultTopicsRoot }
	if (found.length === 1) setTopicsRoot(config, found[0])
}

export async function resolveTopicsMigration(config, action, source) {
	const pending = config.topicsMigration
	if (!pending || !['keep', 'copy', 'new'].includes(action) || (action !== 'new' && !pending.candidates.includes(source))) {
		throw Object.assign(new Error('旧资料目录选择无效，请刷新后重试。'), { status: 400 })
	}
	const destination = action === 'keep' ? source : pending.destination
	const result = { copied: 0, skipped: 0 }
	if (action === 'copy') {
		// Copy only the plugin-owned note and memory files. Archived chats stay readable in their old location.
		const folders = [...new Set([config.hallFolder, '智囊团', '问津'])]
		for (const folder of folders) {
			for (const kind of ['research', 'memories']) {
				const from = path.join(source, folder, kind)
				const to = path.join(destination, config.hallFolder, kind)
				for (const entry of await entries(from)) {
					if (!entry.isFile() || !entry.name.endsWith('.md')) continue
					await mkdir(to, { recursive: true })
					try {
						await copyFile(path.join(from, entry.name), path.join(to, entry.name), constants.COPYFILE_EXCL)
						result.copied++
					} catch (error) {
						if (error.code !== 'EEXIST') throw error
						result.skipped++
					}
				}
			}
		}
	}
	const meta = await loadMetaStore(config.metaStorePath)
	meta.settings.topicsMigration = { action, root: destination, legacy: pending.candidates }
	await saveMetaStore(config.metaStorePath, meta)
	setTopicsRoot(config, destination)
	config.topicsMigration = null
	return { ...result, topicsRoot: config.topicsRoot }
}
