import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { Readable } from 'node:stream'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { apply } from '../index.js'

const pluginRoot = path.dirname(fileURLToPath(new URL('../index.js', import.meta.url)))

async function createDoorHarness(root) {
	const options = {
		topicsRoot: path.join(root, 'topics'),
		transcriptsDir: path.join(root, 'records'),
		metaStorePath: path.join(root, 'meta.json'),
		dshSessionsDir: path.join(root, 'dsh-sessions'),
	}
	let handler
	const ctx = {
		get: () => undefined,
		effect: (register) => register(),
		webServer: { register: (entry) => { handler = entry.handler; return () => {} } },
	}
	const call = async (route) => {
		const request = Readable.from([])
		Object.assign(request, {
			method: 'GET',
			url: '/api/dsh-wisdom-hall' + route,
			headers: { host: '127.0.0.1' },
			socket: { remoteAddress: '127.0.0.1' },
		})
		const response = {
			status: 0,
			headers: null,
			body: null,
			writeHead(status, headers) {
				this.status = status
				this.headers = headers || null
			},
			end(payload) {
				this.body = payload === undefined ? null : payload
			},
		}
		await handler(request, response)
		return response
	}
	apply(ctx, options)
	return { call }
}

function assertWebp(buffer) {
	assert.ok(Buffer.isBuffer(buffer))
	assert.equal(buffer.subarray(0, 4).toString('ascii'), 'RIFF')
	assert.equal(buffer.subarray(8, 12).toString('ascii'), 'WEBP')
}

test('/door?id=psyche&theme=light 返回浅色 WebP', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-door-light-'))
	try {
		const { call } = await createDoorHarness(root)
		const result = await call('/door?id=psyche&theme=light')
		assert.equal(result.status, 200)
		assert.equal(result.headers['content-type'], 'image/webp')
		const expected = await readFile(path.join(pluginRoot, 'assets/doors-light/psyche.webp'))
		assertWebp(result.body)
		assert.equal(Buffer.compare(result.body, expected), 0)
	} finally {
		await rm(root, { recursive: true, force: true })
	}
})

test('/door?id=nuwa 默认返回深色 WebP', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-door-nuwa-dark-'))
	try {
		const { call } = await createDoorHarness(root)
		const result = await call('/door?id=nuwa')
		assert.equal(result.status, 200)
		assert.equal(result.headers['content-type'], 'image/webp')
		const expected = await readFile(path.join(pluginRoot, 'assets/doors/nuwa.webp'))
		assertWebp(result.body)
		assert.equal(Buffer.compare(result.body, expected), 0)
	} finally {
		await rm(root, { recursive: true, force: true })
	}
})

test('/door?id=nuwa&theme=light 返回浅色 WebP', async () => {
	const root = await mkdtemp(path.join(os.tmpdir(), 'wisdom-door-nuwa-light-'))
	try {
		const { call } = await createDoorHarness(root)
		const result = await call('/door?id=nuwa&theme=light')
		assert.equal(result.status, 200)
		assert.equal(result.headers['content-type'], 'image/webp')
		const expected = await readFile(path.join(pluginRoot, 'assets/doors-light/nuwa.webp'))
		assertWebp(result.body)
		assert.equal(Buffer.compare(result.body, expected), 0)
	} finally {
		await rm(root, { recursive: true, force: true })
	}
})
