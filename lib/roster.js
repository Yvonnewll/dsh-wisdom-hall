/**
 * 智囊团名册：roster.json 是人物与领域的唯一静态数据源。
 */
import { mkdir, readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { atomicWrite } from './vault.js'

export const ID_PATTERN = /^[a-z0-9-]{2,48}$/
export const MASTER_SCHEMA_VERSION = 1
export const inactiveMastersDir = (dir) => dir + '-inactive'

export async function readRoster(rosterFile, customSkillsDir) {
	const raw = JSON.parse(await readFile(rosterFile, 'utf8'))
	if (!Array.isArray(raw?.domains) || !Array.isArray(raw?.people)) {
		throw new Error('roster.json 必须包含 domains 和 people 数组')
	}
	if ((raw.schemaVersion ?? 1) !== MASTER_SCHEMA_VERSION) throw new Error('名册版本超出当前插件支持范围。')

	const domains = raw.domains.map(sanitizeDomain).filter(Boolean)
	const domainIds = new Set(domains.map((item) => item.id))
	if (domains.length === 0 || domainIds.size !== domains.length) {
		throw new Error('roster.json 的 domains 为空或包含重复/无效领域')
	}

	const peopleById = new Map()
	for (const [index, item] of raw.people.entries()) {
		const person = sanitizePerson(item, domainIds)
		if (!person) throw new Error(`roster.json people[${index}] 缺少必需字段或引用了无效领域`)
		if (peopleById.has(person.id)) throw new Error(`roster.json 存在重复人物编号：${person.id}`)
		peopleById.set(person.id, person)
	}

	const people = Array.from(peopleById.values())
	for (const domain of domains) {
		domain.people = people
			.filter((person) => person.domain === domain.id || person.also === domain.id)
			.map((person) => person.id)
	}
	const helpers = Array.isArray(raw.helpers) ? raw.helpers.map(sanitizeHelper).filter(Boolean) : []
	const managed = []
	const inactive = []
	if (customSkillsDir) {
		const reserved = [...people, ...helpers]
		const names = new Set(reserved.map((person) => normalizeName(person.name)))
		const skills = new Set(reserved.map((person) => person.skill))
		const ids = new Set(reserved.map((person) => person.id))
		const batches = await Promise.all([readMasterManifests(customSkillsDir), readMasterManifests(inactiveMastersDir(customSkillsDir))])
		for (const [index, batch] of batches.entries()) for (const manifest of batch) {
			const person = sanitizePerson(manifest.person, domainIds)
			if (!person || ids.has(person.id) || skills.has(person.skill) || names.has(normalizeName(person.name))) continue
			ids.add(person.id)
			skills.add(person.skill)
			names.add(normalizeName(person.name))
			const active = index === 0
			person.active = active
			managed.push({ person, active, origin: clip(manifest.origin, 400), version: clip(manifest.version, 80),
				installedAt: clip(manifest.installedAt, 40), sha256: clip(manifest.sha256, 64) })
			if (!active) {
				inactive.push(person)
				continue
			}
			people.push(person)
			for (const domain of domains) {
				if (domain.id === person.domain || domain.id === person.also) domain.people.push(person.id)
			}
		}
	}
	const allById = new Map([...people, ...inactive].map((item) => [item.id, item]))
	for (const helper of helpers) {
		if (allById.has(helper.id)) throw new Error(`roster.json 存在重复人物编号：${helper.id}`)
		allById.set(helper.id, helper)
	}
	let removedIds = []
	if (customSkillsDir) {
		try {
			const settings = JSON.parse(await readFile(customSkillsDir + '-removed.json', 'utf8'))
			removedIds = Array.isArray(settings.removedIds) ? settings.removedIds : []
		} catch (error) {
			if (error.code !== 'ENOENT') throw error
		}
	}
	const removedSet = new Set(removedIds)
	let domainOverrides = {}
	if (customSkillsDir) {
		try { domainOverrides = JSON.parse(await readFile(customSkillsDir + '-domains.json', 'utf8')).domainsById || {} }
		catch (error) { if (error.code !== 'ENOENT') throw error }
	}
	for (const person of allById.values()) {
		if (person.helper) continue
		const saved = domainOverrides[person.id]
		person.domains = Array.isArray(saved)
			? [...new Set(saved.filter((id) => domainIds.has(id)))]
			: [person.domain, person.also].filter(Boolean)
		person.domain = person.domains[0] || ''
		person.also = person.domains[1] || ''
	}
	for (const person of allById.values()) person.removed = !person.helper && removedSet.has(person.id)
	for (const domain of domains) domain.people = people.filter((person) => !person.removed && person.domains.includes(domain.id)).map((person) => person.id)
	return { domains, people: people.filter((person) => !person.removed), helpers, managed, all: Array.from(allById.values()), byId: allById }
}

export async function setMasterDomains(rosterFile, skillsDir, id, selectedDomains) {
	const roster = await readRoster(rosterFile, skillsDir)
	const person = roster.byId.get(id)
	if (!person || person.helper) throw Object.assign(new Error('找不到这位大师。'), { status: 404 })
	const valid = new Set(roster.domains.map((domain) => domain.id))
	if (!Array.isArray(selectedDomains) || selectedDomains.length > valid.size
		|| selectedDomains.some((domain) => typeof domain !== 'string' || !valid.has(domain))) {
		throw Object.assign(new Error('请选择有效的领域。'), { status: 400 })
	}
	const selected = [...new Set(selectedDomains)]
	let settings = { schemaVersion: 1, domainsById: {} }
	try { settings = JSON.parse(await readFile(skillsDir + '-domains.json', 'utf8')) }
	catch (error) { if (error.code !== 'ENOENT') throw error }
	settings.domainsById = { ...settings.domainsById, [id]: selected }
	await mkdir(path.dirname(skillsDir), { recursive: true })
	await atomicWrite(skillsDir + '-domains.json', JSON.stringify(settings, null, 2))
	return { ...person, domains: selected, domain: selected[0] || '', also: selected[1] || '' }
}

export async function setMasterRemoved(rosterFile, skillsDir, id, removed) {
	const roster = await readRoster(rosterFile, skillsDir)
	const person = roster.byId.get(id)
	if (!person || person.helper) throw Object.assign(new Error('找不到这位大师。'), { status: 404 })
	const ids = new Set(roster.all.filter((item) => item.removed).map((item) => item.id))
	if (removed) ids.add(id)
	else ids.delete(id)
	await mkdir(path.dirname(skillsDir), { recursive: true })
	await atomicWrite(skillsDir + '-removed.json', JSON.stringify({ schemaVersion: 1, removedIds: [...ids] }, null, 2))
	return { ...person, removed }
}

export async function readMasterManifests(dir) {
	let entries
	try {
		entries = await readdir(dir, { withFileTypes: true })
	} catch (error) {
		if (error.code === 'ENOENT') return []
		throw error
	}
	const manifests = []
	for (const entry of entries.filter((item) => item.isDirectory() && ID_PATTERN.test(item.name))) {
		try {
			const manifest = JSON.parse(await readFile(path.join(dir, entry.name, 'manifest.json'), 'utf8'))
			if (manifest?.person?.skill === entry.name && (manifest.schemaVersion ?? 1) === MASTER_SCHEMA_VERSION) manifests.push(manifest)
		} catch (error) {
			if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error
		}
	}
	return manifests
}

export const loadAllPeople = readRoster

export function buildRosterLookup(allPeople) {
	const byId = new Map()
	const bySkill = new Map()
	const byName = new Map()
	for (const item of allPeople) {
		byId.set(item.id, item)
		if (item.skill) bySkill.set(item.skill.toLowerCase(), item)
		if (item.name) byName.set(normalizeName(item.name), item)
	}
	return {
		byId,
		bySkill,
		byName,
		resolve({ id, skill, name } = {}) {
			if (id && byId.has(id)) return byId.get(id)
			if (skill) {
				const clean = String(skill).trim().replace(/^\//, '').toLowerCase()
				if (bySkill.has(clean)) return bySkill.get(clean)
				if (clean.endsWith('-perspective')) {
					const stripped = clean.slice(0, -'-perspective'.length)
					if (byId.has(stripped)) return byId.get(stripped)
				}
			}
			if (name) {
				const key = normalizeName(name)
				if (byName.has(key)) return byName.get(key)
				for (const item of allPeople) {
					const itemKey = normalizeName(item.name)
					if (itemKey && (key.includes(itemKey) || itemKey.includes(key))) return item
				}
			}
			return null
		},
	}
}

export function normalizeName(value) {
	return String(value ?? '')
		.replace(/[·・.\s_-]+/g, '')
		.trim()
		.toLowerCase()
}

export function sanitizeDomain(item) {
	if (!item || typeof item !== 'object') return null
	const id = String(item.id ?? '')
	const name = clip(item.name, 24)
	if (!ID_PATTERN.test(id) || !name) return null
	return {
		id,
		name,
		seal: clip(item.seal, 2),
		line: clip(item.line, 48),
		tint: colorOr(item.tint, '#c8c6cc'),
		people: [],
	}
}

export function sanitizePerson(item, domainIds) {
	if (!item || typeof item !== 'object') return null
	const id = String(item.id ?? '')
	const skill = String(item.skill ?? '')
	const domain = String(item.domain ?? '')
	const name = clip(item.name, 24)
	if (!ID_PATTERN.test(id) || !ID_PATTERN.test(skill) || !name || !domainIds?.has(domain)) return null
	const also = domainIds.has(item.also) && item.also !== domain ? String(item.also) : ''
	return {
		id,
		name,
		who: clip(item.who, 80),
		helps: clip(item.helps, 100),
		skill,
		line: clip(item.line, 64),
		domain,
		also,
		hair: clip(item.hair, 16) || 'short',
		beard: clip(item.beard, 16) || 'none',
		collar: clip(item.collar, 16) || 'jacket',
		robe: colorOr(item.robe, '#3a4038'),
		skin: colorOr(item.skin, '#e7d6b8'),
		hairInk: colorOr(item.hairInk, '#242018'),
		glasses: item.glasses === true,
		profile: sanitizeProfile(item.profile),
		source: ['imported', 'nuwa'].includes(item.source?.type)
			? { type: item.source.type, verified: false }
			: { type: 'bundled', validation: item.source?.validation === 'model-blind' ? 'model-blind' : 'recorded' },
	}
}

export function sanitizeProfile(profile) {
	const list = (items, max) => Array.isArray(items) ? items.slice(0, 5).map((s) => clip(s, max)).filter(Boolean) : []
	return {
		overview: clip(profile?.overview, 360),
		goodAt: list(profile?.goodAt, 50),
		questionExamples: list(profile?.questionExamples, 100),
		method: clip(profile?.method, 160),
		boundaries: clip(profile?.boundaries, 160),
	}
}

export function sanitizeHelper(item) {
	if (!item || typeof item !== 'object') return null
	const id = String(item.id ?? '')
	const skill = String(item.skill ?? '')
	const name = clip(item.name, 24)
	if (!ID_PATTERN.test(id) || !ID_PATTERN.test(skill) || !name) return null
	return { id, name, skill, line: clip(item.line, 64), helper: true }
}

function clip(value, max) {
	return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
}

function colorOr(value, fallback) {
	const color = String(value ?? '').trim()
	return /^#[0-9a-fA-F]{6}$/.test(color) ? color : fallback
}
