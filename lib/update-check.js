/**
 * 轻量新版本检测：
 * 优先查询 npm 镜像源（npmmirror）与 npm 官方源，未上架或不可达时回退 GitHub Releases 重定向。
 * 只读元数据、短超时、绝不抛出未捕获异常。
 */

const SEMVER_RE = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/
const DEFAULT_PACKAGE = 'dsh-wisdom-hall'
const DEFAULT_REPO = 'design-10/dsh-wisdom-hall'
const DEFAULT_TIMEOUT_MS = 4000

export function parseSemver(input) {
	if (typeof input !== 'string') return null
	const match = SEMVER_RE.exec(input.trim())
	if (!match) return null
	return {
		major: Number(match[1]),
		minor: Number(match[2]),
		patch: Number(match[3]),
		pre: match[4] ? match[4].split('.').map((part) => (/^\d+$/.test(part) ? Number(part) : part)) : [],
	}
}

export function compareSemver(a, b) {
	const left = parseSemver(a)
	const right = parseSemver(b)
	if (!left || !right) return null
	for (const key of ['major', 'minor', 'patch']) {
		if (left[key] !== right[key]) return left[key] < right[key] ? -1 : 1
	}
	if (left.pre.length === 0 && right.pre.length === 0) return 0
	if (left.pre.length === 0) return 1
	if (right.pre.length === 0) return -1
	const count = Math.max(left.pre.length, right.pre.length)
	for (let i = 0; i < count; i += 1) {
		if (i >= left.pre.length) return -1
		if (i >= right.pre.length) return 1
		const l = left.pre[i]
		const r = right.pre[i]
		if (l === r) continue
		if (typeof l === 'number' && typeof r === 'number') return l < r ? -1 : 1
		if (typeof l === 'number') return -1
		if (typeof r === 'number') return 1
		return l < r ? -1 : 1
	}
	return 0
}

function makeSignal(timeoutMs) {
	if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
		return AbortSignal.timeout(timeoutMs)
	}
	return undefined
}

async function fetchNpmLatest(registryUrl, packageName, fetchImpl, timeoutMs) {
	const url = `${registryUrl.replace(/\/$/, '')}/${encodeURIComponent(packageName)}/latest`
	const response = await fetchImpl(url, {
		headers: { accept: 'application/json', 'user-agent': `${packageName}-update-check` },
		signal: makeSignal(timeoutMs),
	})
	if (!response || !response.ok) return ''
	const payload = await response.json()
	const version = typeof payload?.version === 'string' ? payload.version.trim() : ''
	return parseSemver(version) ? version.replace(/^v/, '') : ''
}

async function fetchGitHubLatest(repo, fetchImpl, timeoutMs) {
	const baseUrl = `https://github.com/${repo}/releases/latest`
	const response = await fetchImpl(baseUrl, {
		method: 'HEAD',
		redirect: 'manual',
		headers: { 'user-agent': 'dsh-wisdom-hall-update-check' },
		signal: makeSignal(timeoutMs),
	})
	if (!response || ![301, 302, 307, 308].includes(response.status)) return ''
	const location = response.headers?.get?.('location') || ''
	if (!location) return ''
	const parsed = new URL(location, baseUrl)
	const prefix = `/${repo}/releases/tag/`
	if (parsed.origin !== 'https://github.com' || !parsed.pathname.toLowerCase().startsWith(prefix.toLowerCase())) return ''
	const tag = decodeURIComponent(parsed.pathname.slice(prefix.length))
	return parseSemver(tag) ? tag.replace(/^v/, '') : ''
}

export async function checkForUpdate({
	currentVersion = '',
	packageName = DEFAULT_PACKAGE,
	repo = DEFAULT_REPO,
	fetchImpl = globalThis.fetch,
	timeoutMs = DEFAULT_TIMEOUT_MS,
} = {}) {
	const cleanCurrent = String(currentVersion || '').trim().replace(/^v/, '')
	const checkedAt = new Date().toISOString()
	const fallbackReleaseUrl = `https://github.com/${repo}/releases`
	if (typeof fetchImpl !== 'function') {
		return { ok: true, currentVersion: cleanCurrent, latestVersion: '', hasUpdate: false, source: null, releaseUrl: fallbackReleaseUrl, checkedAt, offline: true }
	}
	const probes = [
		['npmmirror', () => fetchNpmLatest('https://registry.npmmirror.com', packageName, fetchImpl, timeoutMs)],
		['npm', () => fetchNpmLatest('https://registry.npmjs.org', packageName, fetchImpl, timeoutMs)],
		['github', () => fetchGitHubLatest(repo, fetchImpl, timeoutMs)],
	]
	for (const [source, run] of probes) {
		try {
			const latestVersion = await run()
			if (!latestVersion) continue
			const cmp = compareSemver(cleanCurrent, latestVersion)
			const hasUpdate = cmp !== null && cmp < 0
			return {
				ok: true,
				currentVersion: cleanCurrent,
				latestVersion,
				hasUpdate,
				source,
				releaseUrl: `https://github.com/${repo}/releases/tag/v${latestVersion}`,
				checkedAt,
				offline: false,
			}
		} catch {
			// 单个源超时或不可达时静默回退下一个源
		}
	}
	return {
		ok: true,
		currentVersion: cleanCurrent,
		latestVersion: '',
		hasUpdate: false,
		source: null,
		releaseUrl: fallbackReleaseUrl,
		checkedAt,
		offline: true,
	}
}
