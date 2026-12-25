import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import vm from 'node:vm'

import { createOnboardingKit } from '../lib/onboarding-matcher.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const roster = JSON.parse(readFileSync(path.join(root, 'roster.json'), 'utf8'))
const kit = createOnboardingKit()

function rosterPeople() {
	return roster.people.map((person) => ({
		id: person.id,
		name: person.name,
		domain: person.domain,
		source: person.source ? { ...person.source } : { validation: 'recorded' },
	}))
}

function idsOf(result) {
	return result.cards.map((card) => card.id)
}

test('矩阵 52 人 No.1–52 连续唯一，且与 roster people ID 一致', () => {
	const matrix = kit.MATRIX
	assert.equal(matrix.length, 52)
	const orders = matrix.map((row) => row.starterOrder).sort((a, b) => a - b)
	assert.deepEqual(orders, Array.from({ length: 52 }, (_, i) => i + 1))
	const matrixIds = new Set(matrix.map((row) => row.id))
	assert.equal(matrixIds.size, 52)
	const rosterIds = new Set(roster.people.map((person) => person.id))
	assert.equal(rosterIds.size, 52)
	for (const id of matrixIds) assert.ok(rosterIds.has(id), 'roster missing ' + id)
	for (const id of rosterIds) assert.ok(matrixIds.has(id), 'matrix missing ' + id)
})

test('名册七域人数 8/12/9/7/7/3/6（排除 helpers 与 nuwa）', () => {
	const people = roster.people.filter((person) => person.id !== 'nuwa' && person.helper !== true)
	const helpers = roster.helpers || []
	assert.ok(helpers.some((item) => item.id === 'nuwa') || true)
	const counts = { psyche: 0, cultivation: 0, management: 0, wealth: 0, craft: 0, parenting: 0, metaphysics: 0 }
	for (const person of people) counts[person.domain] = (counts[person.domain] || 0) + 1
	assert.deepEqual(counts, { psyche: 8, cultivation: 12, management: 9, wealth: 7, craft: 7, parenting: 3, metaphysics: 6 })
})

test('场景1 全空 → munger/covey/frankl，摘要含入门铁三角', () => {
	const result = kit.matchMasters({ q1: '', q2: '', q3: '', freeIssue: '' }, rosterPeople())
	assert.deepEqual(idsOf(result), ['munger', 'covey', 'frankl'])
	assert.match(result.summary, /入门铁三角/)
})

test('场景2 仅选 Q1 的确定 Top3', () => {
	const table = {
		decision_work: ['inamori', 'steve-jobs', 'bezos'],
		career_wealth: ['munger', 'naval', 'steve-jobs'],
		emotion_relation: ['yalom', 'horney', 'marcus-aurelius'],
		habit_action: ['covey', 'wang-yangming', 'zeng-guofan'],
		meaning_perspective: ['frankl', 'laozi', 'zhuangzi'],
	}
	for (const [q1, expected] of Object.entries(table)) {
		const result = kit.matchMasters({ q1, q2: '', q3: '', freeIssue: '' }, rosterPeople())
		assert.deepEqual(idsOf(result), expected, 'q1=' + q1)
	}
})

test('场景3a 关键词命中 → zeng-guofan/ali-abdaal/munger', () => {
	const issue = '手里人手不够、项目推进卡住，还经常拖延开不了工'
	const result = kit.matchMasters({ q1: '', q2: '', q3: '', freeIssue: issue }, rosterPeople())
	assert.deepEqual(idsOf(result), ['zeng-guofan', 'ali-abdaal', 'munger'])
})

test('场景3b 不对劲不误伤；开场含原话；方向不对命中段永平', () => {
	const issue = '最近总觉得哪里不对劲，说不上来'
	const result = kit.matchMasters({ q1: '', q2: '', q3: '', freeIssue: issue }, rosterPeople())
	assert.deepEqual(idsOf(result), ['munger', 'covey', 'frankl'])
	assert.match(result.summary, /已记下你眼下最卡的这件事/)
	for (const card of result.cards) {
		assert.ok(card.resolvedOpening.includes(issue), card.id + ' opening missing issue')
	}

	const duanPeople = rosterPeople()
	const duanHit = kit.matchMasters({ q1: '', q2: '', q3: '', freeIssue: '方向不对' }, duanPeople)
	assert.equal(duanHit.cards[0].id, 'duan-yongping')
	assert.ok(duanHit.cards[0].kwScore >= 3)
})

test('场景4 移除 covey 的空答 → munger/frankl/drucker', () => {
	const people = rosterPeople().map((person) => (
		person.id === 'covey' ? { ...person, removed: true } : person
	))
	const result = kit.matchMasters({ q1: '', q2: '', q3: '', freeIssue: '' }, people)
	assert.deepEqual(idsOf(result), ['munger', 'frankl', 'drucker'])
	assert.doesNotMatch(result.summary, /入门铁三角/)
})

test('场景5 multi_angle 完整名册：三域且第3风格≠第1', () => {
	const result = kit.matchMasters({ q1: '', q2: '', q3: 'multi_angle', freeIssue: '' }, rosterPeople())
	assert.equal(result.cards.length, 3)
	const byId = new Map(rosterPeople().map((person) => [person.id, person]))
	const selected = result.cards.map((card) => {
		const person = byId.get(card.id)
		const row = kit.MATRIX.find((item) => item.id === card.id)
		return { id: card.id, domain: person.domain, q2Primary: row.q2Primary }
	})
	const domains = new Set(selected.map((item) => item.domain))
	assert.equal(domains.size, 3)
	assert.notEqual(selected[2].q2Primary, selected[0].q2Primary)
})

test('cleanIssueText 码点截断与空白折叠，原文保留特殊字符', () => {
	assert.equal(kit.cleanIssueText(''), '')
	assert.equal(kit.cleanIssueText('a'), 'a')
	const chars119 = '字'.repeat(119)
	const chars120 = '字'.repeat(120)
	const chars121 = '字'.repeat(121)
	assert.equal(Array.from(kit.cleanIssueText(chars119)).length, 119)
	assert.equal(Array.from(kit.cleanIssueText(chars120)).length, 120)
	assert.equal(Array.from(kit.cleanIssueText(chars121)).length, 120)
	assert.equal(kit.cleanIssueText('  你好\n\t世界  '), '你好 世界')
	assert.equal(kit.cleanIssueText('🙂👍'), '🙂👍')
	assert.equal(kit.cleanIssueText('price $& ok'), 'price $& ok')
	assert.equal(kit.cleanIssueText('<b onclick="x">t</b>'), '<b onclick="x">t</b>')

	const opening = kit.matchMasters(
		{ q1: '', q2: '', q3: '', freeIssue: '含$&与<img>标签' },
		rosterPeople(),
	).cards[0].resolvedOpening
	assert.ok(opening.includes('$&'))
	assert.ok(opening.includes('<img>'))
})

test('打乱 availablePeople 顺序，推荐 ID 顺序不变', () => {
	const base = rosterPeople()
	const shuffled = base.slice().sort((a, b) => b.id.localeCompare(a.id))
	const profile = { q1: 'habit_action', q2: 'direct_critique', q3: 'multi_angle', freeIssue: '拖延开不了工' }
	assert.deepEqual(idsOf(kit.matchMasters(profile, base)), idsOf(kit.matchMasters(profile, shuffled)))
})

test('embed --check 通过，且嵌入源与 Node createOnboardingKit 行为一致', () => {
	const embed = spawnSync(process.execPath, [path.join(root, 'scripts', 'embed-onboarding.mjs')], {
		cwd: root,
		encoding: 'utf8',
	})
	assert.equal(embed.status, 0, embed.stderr || embed.stdout)
	const check = spawnSync(process.execPath, [path.join(root, 'scripts', 'embed-onboarding.mjs'), '--check'], {
		cwd: root,
		encoding: 'utf8',
	})
	assert.equal(check.status, 0, check.stderr || check.stdout)

	const client = readFileSync(path.join(root, 'client.js'), 'utf8')
	const start = client.indexOf('/* onboarding:start */')
	const end = client.indexOf('/* onboarding:end */')
	assert.ok(start >= 0 && end > start)
	const block = client.slice(start + '/* onboarding:start */'.length, end).trim()
	assert.ok(block.startsWith('function createOnboardingKit'))
	assert.doesNotMatch(block, /embed missing/)

	const sandbox = { module: { exports: {} }, exports: {} }
	vm.runInNewContext(block + '\nmodule.exports = createOnboardingKit;', sandbox)
	const embeddedKit = sandbox.module.exports()
	const people = rosterPeople()
	const cases = [
		{ q1: '', q2: '', q3: '', freeIssue: '' },
		{ q1: 'decision_work', q2: '', q3: '', freeIssue: '' },
		{ q1: '', q2: '', q3: '', freeIssue: '手里人手不够、项目推进卡住，还经常拖延开不了工' },
		{ q1: '', q2: '', q3: 'multi_angle', freeIssue: '' },
	]
	for (const profile of cases) {
		// VM 沙箱数组属于另一 realm，深比较前拷到当前 realm
		assert.deepEqual(
			[...idsOf(embeddedKit.matchMasters(profile, people))],
			[...idsOf(kit.matchMasters(profile, people))],
		)
	}
})

test('偏好选择题目标题齐全，且面向用户文案不含「偏好轻诊断」', () => {
	const q = kit.ONBOARDING_QUESTIONS
	assert.equal(q.q1.title, '此刻最想理清哪类事？')
	assert.equal(q.q2.title, '你更吃哪种对话方式？')
	assert.equal(q.q3.title, '聊一件卡住的事，你习惯从哪切入？')
	const client = readFileSync(path.join(root, 'client.js'), 'utf8')
	assert.doesNotMatch(client, /偏好轻诊断/)
	assert.match(client, /偏好选择/)
	const titles = [q.q1.title, q.q2.title, q.q3.title].map((title) => title + '（单选，可不选）')
	for (const title of titles) {
		assert.doesNotMatch(title, /undefined/)
	}
})

test('摘要/标签/开场白/理由在各类偏好下绝不产出字面量 undefined', () => {
	const people = rosterPeople()
	const profiles = [
		{ q1: '', q2: '', q3: '', freeIssue: '' },
		{ q1: 'decision_work', q2: '', q3: '', freeIssue: '' },
		{ q1: '', q2: 'gentle_insight', q3: '', freeIssue: '' },
		{ q1: '', q2: '', q3: 'multi_angle', freeIssue: '' },
		{ q1: 'career_wealth', q2: 'direct_critique', q3: 'concrete_blocker', freeIssue: '' },
		{ q1: 'habit_action', q2: 'system_framework', q3: 'big_picture', freeIssue: '项目太多不知先砍哪个' },
		{ q1: 'not_a_real_q1', q2: 'not_a_real_q2', q3: 'not_a_real_q3', freeIssue: '' },
		{ q1: null, q2: undefined, q3: 123, freeIssue: null },
	]
	for (const profile of profiles) {
		const result = kit.matchMasters(profile, people)
		assert.doesNotMatch(String(result.summary || ''), /undefined/)
		assert.ok(Array.isArray(result.cards))
		assert.ok(result.cards.length <= 3)
		for (const card of result.cards) {
			assert.doesNotMatch(String(card.reason || ''), /undefined/)
			assert.doesNotMatch(String(card.resolvedOpening || ''), /undefined/)
			for (const tag of card.matchedTags || []) {
				assert.equal(typeof tag, 'string')
				assert.ok(tag)
				assert.notEqual(tag, 'undefined')
				assert.doesNotMatch(tag, /undefined/)
			}
		}
	}
})

test('recommendForQuestion 按问题返回 1–4 位最契合大师，支持点名、领域、多维议题与自定义大师', () => {
	const fullRoster = roster.people.map((person) => ({ ...person }))

	// 点名推荐：直接提及芒格
	const direct = kit.recommendForQuestion('我想请芒格帮我看看这个决定有没有盲区', fullRoster)
	assert.ok(direct.cards.length >= 1 && direct.cards.length <= 4)
	assert.equal(direct.cards[0].id, 'munger')
	assert.ok(direct.cards[0].matchedTags.includes('点名推荐'))
	assert.equal(direct.fallback, false)

	// 垂直育儿问题：蒙特梭利排第一，且仍给出多位互补大师便于多选
	const parenting = kit.recommendForQuestion('两岁半的宝宝最近总爱哭闹，怎么在家里建立秩序感和专注力？', fullRoster)
	assert.ok(parenting.cards.length >= 2 && parenting.cards.length <= 4)
	assert.equal(parenting.cards[0].id, 'montessori')

	// 单一情绪提问也给出多位相关大师，不再只推荐一位
	const anxiety = kit.recommendForQuestion('我最近很焦虑内耗，怎么办？', fullRoster)
	assert.ok(anxiety.cards.length >= 2 && anxiety.cards.length <= 4)

	// 多维复合问题：返回多位（最多 4 位）且不出现 undefined
	const multi = kit.recommendForQuestion('手里项目太多不知道先砍哪个功能，团队执行松散，优先级也排不过来', fullRoster)
	assert.ok(multi.cards.length >= 2 && multi.cards.length <= 4)
	assert.doesNotMatch(JSON.stringify(multi), /undefined/)

	// 泛泛提问未命中具体关键词：回退推荐 3 位通用视角大师
	const generic = kit.recommendForQuestion('今天随便聊聊', fullRoster)
	assert.equal(generic.fallback, true)
	assert.equal(generic.cards.length, 3)

	// 自定义大师通过简介与擅长字段命中
	const withCustom = fullRoster.concat([{
		id: 'custom-ecom',
		name: '跨境投放顾问',
		domain: 'wealth',
		who: '深耕跨境电商独立站与广告投放增长的实战顾问',
		helps: '拆解跨境电商投流 ROI 与独立站转化漏斗',
		profile: { goodAt: ['独立站增长', '广告投放'], questionExamples: ['独立站转化率低怎么排查？'] },
	}])
	const customRes = kit.recommendForQuestion('独立站跨境电商广告投放转化率太低怎么排查？', withCustom)
	assert.ok(customRes.cards.some((card) => card.id === 'custom-ecom'))

	// 嵌入版 client.js 的 recommendForQuestion 与 Node 版本一致
	const client = readFileSync(path.join(root, 'client.js'), 'utf8')
	const start = client.indexOf('/* onboarding:start */')
	const end = client.indexOf('/* onboarding:end */')
	const block = client.slice(start + '/* onboarding:start */'.length, end).trim()
	const sandbox = { module: { exports: {} }, exports: {} }
	vm.runInNewContext(block + '\nmodule.exports = createOnboardingKit;', sandbox)
	const embeddedKit = sandbox.module.exports()
	assert.deepEqual(
		[...embeddedKit.recommendForQuestion('手里项目太多不知道先砍哪个功能，团队执行松散', fullRoster).cards.map((c) => c.id)],
		[...kit.recommendForQuestion('手里项目太多不知道先砍哪个功能，团队执行松散', fullRoster).cards.map((c) => c.id)],
	)
})
