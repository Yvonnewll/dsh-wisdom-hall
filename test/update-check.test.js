import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkForUpdate, compareSemver } from '../lib/update-check.js'

test('compareSemver 正确比较正式版与预发布版本号', () => {
	assert.equal(compareSemver('0.2.0-rc.9', '0.2.0'), -1)
	assert.equal(compareSemver('0.2.0-rc.9', '0.2.0-rc.10'), -1)
	assert.equal(compareSemver('0.2.0', '0.2.1'), -1)
	assert.equal(compareSemver('0.2.0', '0.2.0'), 0)
	assert.equal(compareSemver('0.3.0', '0.2.9'), 1)
	assert.equal(compareSemver('bad', '0.2.0'), null)
})

test('checkForUpdate 优先读取 npmmirror，并识别可更新版本', async () => {
	const seen = []
	const result = await checkForUpdate({
		currentVersion: '0.2.0',
		fetchImpl: async (url) => {
			seen.push(url)
			return { ok: true, json: async () => ({ version: '0.2.1' }) }
		},
	})
	assert.equal(seen.length, 1)
	assert.match(seen[0], /^https:\/\/registry\.npmmirror\.com\/dsh-wisdom-hall\/latest$/)
	assert.equal(result.hasUpdate, true)
	assert.equal(result.latestVersion, '0.2.1')
	assert.equal(result.source, 'npmmirror')
	assert.equal(result.releaseUrl, 'https://github.com/design-10/dsh-wisdom-hall/releases/tag/v0.2.1')
})

test('checkForUpdate 在 npm 404 时静默回退 GitHub Releases 重定向', async () => {
	const seen = []
	const result = await checkForUpdate({
		currentVersion: '0.2.0-rc.9',
		fetchImpl: async (url) => {
			seen.push(url)
			if (url.includes('registry.')) return { ok: false, status: 404 }
			return {
				ok: false,
				status: 302,
				headers: { get: (name) => (name.toLowerCase() === 'location' ? 'https://github.com/design-10/dsh-wisdom-hall/releases/tag/v0.2.0' : null) },
			}
		},
	})
	assert.equal(seen.length, 3)
	assert.equal(result.hasUpdate, true)
	assert.equal(result.latestVersion, '0.2.0')
	assert.equal(result.source, 'github')
	assert.equal(result.offline, false)
})

test('checkForUpdate 离线或全部超时时安全降级不抛错', async () => {
	const result = await checkForUpdate({
		currentVersion: '0.2.0',
		fetchImpl: async () => { throw new Error('network down') },
	})
	assert.equal(result.ok, true)
	assert.equal(result.hasUpdate, false)
	assert.equal(result.offline, true)
	assert.equal(result.source, null)
})
