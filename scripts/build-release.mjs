import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
const destination = path.join(root, 'dist', 'v' + pkg.version)
const temporary = mkdtempSync(path.join(os.tmpdir(), 'wisdom-release-'))
const npm = process.env.npm_execpath
const run = (command, args, cwd = root) => execFileSync(command, args, { cwd, encoding: 'utf8', env: { ...process.env, COPYFILE_DISABLE: '1' } })
const npmRun = (args) => run(npm ? process.execPath : 'npm', npm ? [npm, ...args] : args)
const hash = (file) => createHash('sha256').update(readFileSync(file)).digest('hex')
const deniedPath = /(^|\/)(?:artifacts|dist|transcripts|memories|research|\.dsh|node_modules|\.git)(?:\/|$)|(?:^|\/)(?:meta\.json|skills-(?:domains|removed)\.json|\.env(?:\..*)?)$|\.(?:jsonl|zstd|sqlite|db)$/i

function filesIn(directory, prefix = '') {
	return readdirSync(directory).flatMap((name) => {
		const file = path.join(directory, name)
		const info = lstatSync(file)
		if (info.isSymbolicLink()) throw new Error('发布包不允许符号链接：' + prefix + name)
		return info.isDirectory() ? filesIn(file, prefix + name + '/') : [prefix + name]
	})
}

function audit(directory) {
	const files = filesIn(directory)
	for (const name of files) {
		if (deniedPath.test(name)) throw new Error('发现运行数据或私有目录：' + name)
		if (/\.(?:md|json|js|mjs|ya?ml|txt|sh|py)$/.test(name)) {
			const text = readFileSync(path.join(directory, name), 'utf8')
			if (text.includes(os.homedir())) throw new Error('发现开发者绝对主目录：' + name)
		}
	}
	return files
}

try {
	if (existsSync(destination)) throw new Error('发布目录已存在，请先更新版本号或移走旧构建：' + destination)
	npmRun(['run', 'verify'])
	const cache = path.join(temporary, 'npm-cache')
	const [packed] = JSON.parse(npmRun(['--cache', cache, 'pack', '--ignore-scripts', '--json', '--pack-destination', temporary]))
	const archive = path.join(temporary, packed.filename)
	const extracted = path.join(temporary, 'extracted')
	mkdirSync(extracted)
	run('tar', ['-xzf', archive, '-C', extracted])
	const runtime = path.join(extracted, 'package')
	const runtimeFiles = audit(runtime)
	const sourceName = pkg.name + '-' + pkg.version + '-source'
	const source = path.join(temporary, sourceName)
	cpSync(runtime, source, { recursive: true })
	for (const name of ['test', 'scripts', '.github', '.gitignore', '.npmignore', 'CONTRIBUTING.md']) {
		const original = path.join(root, name)
		if (existsSync(original)) cpSync(original, path.join(source, name), { recursive: true })
	}
	const sourceFiles = audit(source)
	const zip = path.join(temporary, sourceName + '.zip')
	run('zip', ['-q', '-r', zip, sourceName], temporary)
	const checks = {
		version: pkg.version,
		checks: { noUserDataDirectories: true, noSessionLogs: true, noDeveloperHomePaths: true, noSymlinks: true },
		excluded: ['personal conversations', 'notes and memory cards', 'user-imported skills and avatars', 'local settings and domain overrides', 'private review documents and research drafts'],
		runtimeFileCount: runtimeFiles.length,
		sourceFileCount: sourceFiles.length,
		files: [archive, zip].map((file) => ({ name: path.basename(file), bytes: lstatSync(file).size, sha256: hash(file) })),
		runtimeFiles,
		sourceFiles,
	}
	mkdirSync(destination, { recursive: true })
	for (const file of [archive, zip]) cpSync(file, path.join(destination, path.basename(file)))
	writeFileSync(path.join(destination, 'release-manifest.json'), JSON.stringify(checks, null, 2) + '\n')
	writeFileSync(path.join(destination, 'SHA256SUMS'), checks.files.map((file) => file.sha256 + '  ' + file.name).join('\n') + '\n')
	console.log('已生成并通过数据排除检查：' + destination)
	for (const file of checks.files) console.log(file.name + ' · ' + (file.bytes / 1024 / 1024).toFixed(2) + ' MiB')
} finally {
	rmSync(temporary, { recursive: true, force: true })
}
