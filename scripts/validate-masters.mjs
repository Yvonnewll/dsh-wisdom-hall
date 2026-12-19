import { execFile } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { inspectSkill, validateAvatar, validateMasterPerson } from '../lib/master-install.js'
import { inactiveMastersDir, readMasterManifests, readRoster } from '../lib/roster.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const run = promisify(execFile)

async function checkBrightness(file) {
	if (process.platform !== 'darwin') return
	const temp = await mkdtemp(path.join(os.tmpdir(), 'wisdom-avatar-'))
	try {
		const output = path.join(temp, 'sample.bmp')
		await run('/usr/bin/sips', ['-s', 'format', 'bmp', '-z', '24', '24', file, '--out', output])
		const bitmap = await readFile(output)
		const offset = bitmap.readUInt32LE(10)
		const components = bitmap.readUInt16LE(28) / 8
		const stride = Math.ceil((24 * components) / 4) * 4
		if (![3, 4].includes(components) || bitmap.length < offset + stride * 24) throw new Error('无法解码头像。')
		let min = 255
		let max = 0
		for (let y = 0; y < 24; y++) {
			for (let x = 0; x < 24; x++) {
				const start = offset + y * stride + x * components
				const gray = (bitmap[start] + bitmap[start + 1] * 5 + bitmap[start + 2] * 2) / 8
				min = Math.min(min, gray)
				max = Math.max(max, gray)
			}
		}
		if (max < 70 || min > 235 || max - min < 30) throw new Error('头像明显过暗、过亮或接近空白。')
	} finally {
		await rm(temp, { recursive: true, force: true })
	}
}
const args = process.argv.slice(2)
function option(name) {
	const index = args.indexOf(name)
	if (index < 0) return ''
	if (!args[index + 1] || args[index + 1].startsWith('--')) throw new Error(name + ' 缺少参数。')
	return args[index + 1]
}
const selected = option('--person')
const custom = option('--custom-dir')
const rosterFile = path.join(root, 'roster.json')
const roster = await readRoster(rosterFile, custom)
const bundled = JSON.parse(await readFile(rosterFile, 'utf8')).people
const customEntries = []
for (const directory of custom ? [custom, inactiveMastersDir(custom)] : []) {
	for (const { person } of await readMasterManifests(directory)) {
		const bundle = path.join(directory, person.skill)
		customEntries.push({ person, skill: path.join(bundle, 'SKILL.md'), avatar: path.join(bundle, 'avatar.jpg') })
	}
}
const people = [
	...bundled.map((person) => ({ person, bundled: true, skill: path.join(root, 'skills', 'wisdom-hall', 'masters', person.skill, 'SKILL.md'), avatar: path.join(root, 'assets', 'avatars', person.id + '.jpg') })),
	...customEntries,
]
const targets = people.filter(({ person }) => !selected || person.id === selected)
let problems = 0
if (!targets.length) {
	console.error('找不到要检查的大师：' + selected)
	problems++
}
for (const entry of targets) {
	const existing = people.filter((other) => other !== entry).map(({ person }) => person)
	try {
		const skill = inspectSkill(await readFile(entry.skill, 'utf8'))
		validateMasterPerson(entry.person, { domains: roster.domains, all: [...existing, ...roster.helpers] }, skill.name)
		if (path.basename(path.dirname(entry.skill)) !== skill.name) throw new Error('Skill 目录名与 name 不符。')
		if (entry.bundled) {
			const { who, helps, line, profile } = entry.person
			if (![who, helps, line, profile?.overview, profile?.method, profile?.boundaries].every((field) => field?.trim())
				|| !profile?.goodAt?.length || !profile?.questionExamples?.length) throw new Error('内置人物需填写完整的卡片与详情资料。')
			const evidence = await readFile(path.join(path.dirname(entry.skill), 'FIDELITY.md'), 'utf8')
			if (entry.person.source?.validation === 'model-blind' && !/盲评|盲审|盲验证|匿名答卷/.test(evidence)) throw new Error('模型盲评标记缺少对应记录。')
		}
	} catch (error) {
		console.error(entry.person.id + ' · 人物/Skill · ' + error.message)
		problems++
	}
	try {
		validateAvatar(await readFile(entry.avatar))
		await checkBrightness(entry.avatar)
	} catch (error) {
		if (!entry.bundled && error.code === 'ENOENT') continue
		console.error(entry.person.id + ' · 头像 · ' + error.message)
		problems++
	}
}
if (problems) process.exitCode = 1
else console.log('已校验 ' + targets.length + ' 位大师的资料、Skill 和 JPEG 头像。')
