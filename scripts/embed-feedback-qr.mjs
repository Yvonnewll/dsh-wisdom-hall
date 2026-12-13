import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const asset = path.join(root, 'assets', 'feedback-qr.jpg')
const client = path.join(root, 'client.js')
const base64 = (await readFile(asset)).toString('base64')
const source = await readFile(client, 'utf8')
const pattern = /const FEEDBACK_QR_SRC = 'data:image\/jpeg;base64,[^']*';/
if (!pattern.test(source)) throw new Error('FEEDBACK_QR_SRC 未找到，未写入')
const next = source.replace(pattern, () => `const FEEDBACK_QR_SRC = 'data:image/jpeg;base64,${base64}';`)
await writeFile(client, next)
console.log(`feedback QR embedded: ${Math.round(base64.length / 1024)} KiB`)
