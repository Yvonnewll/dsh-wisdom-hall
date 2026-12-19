import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkForUpdate, compareSemver, isPlaceholderVersion } from '../lib/update-check.js'

const NPM_URL = 'https://registry.npmjs.org/dsh-wisdom-hall/latest'
const MIRROR_URL = 'https://registry.npmmirror.com/dsh-wisdom-hall/latest'
const GITHUB_URL = 'https://github.com/design-10/dsh-wisdom-hall/releases/latest'

const npmJson = (version) => ({ ok: true, json: async () => ({ version }) })
const githubRedirect = (tag) => ({
	ok: false,
	status: 302,
	headers: { get: (name) => (name.toLowerCase() === 'location' ? `https://github.com/design-10/dsh-wisdom-hall/releases/tag/${tag}` : null) },
})

test('compareSemver 正确比较正式版与预发布版本号', () => {
	assert.equal(compareSemver('0.2.0-rc.9', '0.2.0'), -1)
	assert.equal(compareSemver('0.2.0-rc.9', '0.2.0-rc.10'), -1)
	assert.equal(compareSemver('0.2.0', '0.2.1'), -1)
	assert.equal(compareSemver('0.2.0', '0.2.0'), 0)
	assert.equal(compareSemver('0.3.0', '0.2.9'), 1)
	assert.equal(compareSemver('bad', '0.2.0'), null)
})

test('isPlaceholderVersion 识别 0.0.0 占位版本', () => {
	assert.equal(isPlaceholderVersion('0.0.0-stage'), true)
	assert.equal(isPlaceholderVersion('0.0.0'), true)
	assert.equal(isPlaceholderVersion('0.2.0-rc.9'), false)
	assert.equal(isPlaceholderVersion('0.4.0'), false)
})

test('checkForUpdate 不被 npmmirror 的 0.0.0-stage 占位版本误导，采用 npm 官方源', async () => {
	const seen = []
	const result = await checkForUpdate({
		currentVersion: '0.3.0',
		fetchImpl: async (url) => {
			seen.push(url)
			if (url === NPM_URL) return npmJson('0.4.0')
			if (url === MIRROR_URL) return npmJson('0.0.0-stage')
			if (url === GITHUB_URL) return githubRedirect('v0.3.0')
			throw new Error('unexpected url ' + url)
		},
	})
	assert.equal(seen.length, 3)
	assert.equal(result.hasUpdate, true)
	assert.equal(result.latestVersion, '0.4.0')
	assert.equal(result.source, 'npm')
	assert.equal(result.offline, false)
	assert.equal(result.releaseUrl, 'https://github.com/design-10/dsh-wisdom-hall/releases/tag/v0.4.0')
})

test('checkForUpdate 汇总所有源并取最高版本', async () => {
	const result = await checkForUpdate({
		currentVersion: '0.3.0',
		fetchImpl: async (url) => {
			if (url === NPM_URL) return npmJson('0.3.0')
			if (url === MIRROR_URL) return npmJson('0.4.0')
			if (url === GITHUB_URL) return githubRedirect('v0.3.0')
			throw new Error('unexpected url ' + url)
		},
	})
	assert.equal(result.hasUpdate, true)
	assert.equal(result.latestVersion, '0.4.0')
	assert.equal(result.source, 'npmmirror')
})

test('checkForUpdate 在 npm 源不可用时仍可识别其他源的新版本', async () => {
	const result = await checkForUpdate({
		currentVersion: '0.2.0',
		fetchImpl: async (url) => {
			if (url === NPM_URL) throw new Error('timeout')
			if (url === MIRROR_URL) return npmJson('0.0.0-stage')
			if (url === GITHUB_URL) return githubRedirect('v0.4.0')
			throw new Error('unexpected url ' + url)
		},
	})
	assert.equal(result.hasUpdate, true)
	assert.equal(result.latestVersion, '0.4.0')
	assert.equal(result.source, 'github')
})

test('checkForUpdate 在 npm 404 时静默回退 GitHub Releases 重定向', async () => {
	const seen = []
	const result = await checkForUpdate({
		currentVersion: '0.2.0-rc.9',
		fetchImpl: async (url) => {
			seen.push(url)
			if (url.includes('registry.')) return { ok: false, status: 404 }
			return githubRedirect('v0.2.0')
		},
	})
	assert.equal(seen.length, 3)
	assert.equal(result.hasUpdate, true)
	assert.equal(result.latestVersion, '0.2.0')
	assert.equal(result.source, 'github')
	assert.equal(result.offline, false)
})

test('checkForUpdate 当仅返回占位版本时视为无可用更新源', async () => {
	const result = await checkForUpdate({
		currentVersion: '0.3.0',
		fetchImpl: async (url) => {
			if (url === NPM_URL || url === GITHUB_URL) return { ok: false, status: 404 }
			if (url === MIRROR_URL) return npmJson('0.0.0-stage')
			throw new Error('unexpected url ' + url)
		},
	})
	assert.equal(result.ok, true)
	assert.equal(result.hasUpdate, false)
	assert.equal(result.latestVersion, '')
	assert.equal(result.source, null)
	assert.equal(result.offline, true)
})

test('checkForUpdate 已是最新时返回最高版本且不提示更新', async () => {
	const result = await checkForUpdate({
		currentVersion: '0.4.0',
		fetchImpl: async (url) => {
			if (url === NPM_URL) return npmJson('0.4.0')
			if (url === MIRROR_URL) return npmJson('0.0.0-stage')
			if (url === GITHUB_URL) return githubRedirect('v0.4.0')
			throw new Error('unexpected url ' + url)
		},
	})
	assert.equal(result.ok, true)
	assert.equal(result.hasUpdate, false)
	assert.equal(result.latestVersion, '0.4.0')
	assert.equal(result.source, 'npm')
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
