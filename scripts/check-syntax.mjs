import { execFileSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const files = ['client.js', 'index.js', ...readdirSync(new URL('../lib/', import.meta.url))
	.filter((name) => name.endsWith('.js')).map((name) => 'lib/' + name)]
for (const name of files) execFileSync(process.execPath, ['--check', name], { cwd: root, stdio: 'inherit' })
console.log('语法检查通过，共 ' + files.length + ' 个文件。')
