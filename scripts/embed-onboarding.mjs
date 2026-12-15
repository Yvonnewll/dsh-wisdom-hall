import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const matcherPath = path.join(root, 'lib', 'onboarding-matcher.js')
const clientPath = path.join(root, 'client.js')
const START = '/* onboarding:start */'
const END = '/* onboarding:end */'
const checkOnly = process.argv.includes('--check')

function extractCreateOnboardingKit(source) {
	const marker = 'export function createOnboardingKit'
	const start = source.indexOf(marker)
	if (start < 0) throw new Error('lib/onboarding-matcher.js 中未找到 export function createOnboardingKit')
	const second = source.indexOf(marker, start + marker.length)
	if (second >= 0) throw new Error('lib/onboarding-matcher.js 中 createOnboardingKit 导出重复')

	let i = start + marker.length
	while (i < source.length && source[i] !== '{') i++
	if (i >= source.length) throw new Error('createOnboardingKit 缺少函数体')

	let depth = 0
	let end = -1
	let quote = null
	for (; i < source.length; i++) {
		const ch = source[i]
		const prev = i > 0 ? source[i - 1] : ''
		if (quote) {
			if (ch === quote && prev !== '\\') quote = null
			continue
		}
		if (ch === '\'' || ch === '"' || ch === '`') {
			quote = ch
			continue
		}
		if (ch === '{') depth++
		else if (ch === '}') {
			depth--
			if (depth === 0) {
				end = i + 1
				break
			}
		}
	}
	if (end < 0) throw new Error('createOnboardingKit 函数体未闭合')

	const block = source.slice(start, end)
	if (!block.startsWith('export ')) throw new Error('createOnboardingKit 源码缺少 export 前缀')
	return block.slice('export '.length)
}

function replaceMarkers(clientSource, embedded) {
	const starts = []
	const ends = []
	let from = 0
	while (true) {
		const at = clientSource.indexOf(START, from)
		if (at < 0) break
		starts.push(at)
		from = at + START.length
	}
	from = 0
	while (true) {
		const at = clientSource.indexOf(END, from)
		if (at < 0) break
		ends.push(at)
		from = at + END.length
	}
	if (starts.length !== 1 || ends.length !== 1) {
		throw new Error(`client.js onboarding 标记必须恰好各 1 处（start=${starts.length}, end=${ends.length}）`)
	}
	const startAt = starts[0]
	const endAt = ends[0]
	if (endAt <= startAt) throw new Error('client.js onboarding 结束标记位于开始标记之前')

	const before = clientSource.slice(0, startAt + START.length)
	const after = clientSource.slice(endAt)
	const indentMatch = clientSource.slice(Math.max(0, startAt - 20), startAt).match(/(\n\t*)[^\n]*$/)
	const indent = indentMatch ? indentMatch[1].replace(/^\n/, '\n') : '\n\t\t'
	const bodyIndent = indent.endsWith('\t') ? indent : indent + '\t'
	const lines = embedded.split('\n')
	const indented = lines.map((line, index) => {
		if (index === 0) return bodyIndent + line
		if (!line) return ''
		return bodyIndent + line
	}).join('\n')
	return before + '\n' + indented + '\n' + bodyIndent.slice(0, -1) + after
}

const matcherSource = await readFile(matcherPath, 'utf8')
const embedded = extractCreateOnboardingKit(matcherSource)
const clientSource = await readFile(clientPath, 'utf8')
const next = replaceMarkers(clientSource, embedded)

if (checkOnly) {
	if (next !== clientSource) {
		throw new Error('client.js onboarding 嵌入区与 lib/onboarding-matcher.js 不一致')
	}
	console.log('onboarding embed check OK')
} else {
	await writeFile(clientPath, next)
	console.log('onboarding kit embedded into client.js')
}
