import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const cache = mkdtempSync(path.join(os.tmpdir(), 'wisdom-pack-'))
try {
	const npmPath = process.env.npm_execpath
	const flags = ['--cache', cache, 'pack', '--ignore-scripts', '--dry-run', '--json']
	const [pkg] = JSON.parse(execFileSync(npmPath ? process.execPath : 'npm', npmPath ? [npmPath, ...flags] : flags, { cwd: root, encoding: 'utf8' }))
	const names = new Set(pkg.files.map(({ path }) => path))
	const roster = JSON.parse(readFileSync(path.join(root, 'roster.json'), 'utf8'))
	const required = [
		'NOTICE', 'README.md', 'index.js', 'client.js', 'cordis.patch.yml', 'lib/topics-migration.js',
		'lib/onboarding-matcher.js', 'lib/settings.js',
		'docs/INSTALL.md', 'docs/CONFIGURATION.md', 'docs/CONTENT-POLICY.md', 'PRIVACY.md', 'SECURITY.md',
		'skills/wisdom-hall/SKILL.md',
		'skills/huashu-nuwa/LICENSE', 'skills/huashu-nuwa/SKILL.md', 'skills/huashu-nuwa/references/skill-template.md',
		...roster.domains.flatMap((domain) => [`assets/doors/${domain.id}.webp`, `assets/doors-light/${domain.id}.webp`]),
		...roster.people.flatMap((person) => [`skills/wisdom-hall/masters/${person.skill}/SKILL.md`, `skills/wisdom-hall/masters/${person.skill}/FIDELITY.md`, `assets/avatars/${person.id}.jpg`, `assets/avatar-thumbnails/${person.id}.jpg`]),
	]
	const problems = required.filter((name) => !names.has(name)).map((name) => '缺少 ' + name)
	for (const doc of ['README.md', 'docs/INSTALL.md', 'docs/CONFIGURATION.md', 'docs/CONTENT-POLICY.md', 'PRIVACY.md', 'SECURITY.md']) {
		if (!names.has(doc)) continue
		const markdown = readFileSync(path.join(root, doc), 'utf8')
		for (const [, link] of markdown.matchAll(/\]\(([A-Za-z0-9./_-]+)(?:#[^)]*)?\)/g)) {
			const local = path.posix.normalize(path.posix.join(path.posix.dirname(doc), link))
			if (!names.has(local)) problems.push(doc + ' 的链接未随包提供：' + link)
		}
	}
	for (const name of names) {
		if (/\/references\/(?:research|sources)\/|\/references\/holdout\.md$|\/(?:SKILL|FIDELITY)-v\d+\.md$|(^|\/)\.github\/|^skills\/huashu-nuwa\/(?:README|CONTRIBUTING|COMMUNITY|cordis\.patch)|^docs\/public-release-review/.test(name)) {
			problems.push('不应打包 ' + name)
		}
	}
	if (pkg.size > 20 * 1024 * 1024) problems.push('压缩包超出 20 MiB 预算。')
	if (problems.length) throw new Error(problems.join('\n'))
	console.log(`发布包检查通过：${pkg.entryCount} 个文件，${(pkg.size / (1024 * 1024)).toFixed(2)} MiB。`)
} finally {
	rmSync(cache, { recursive: true, force: true })
}
