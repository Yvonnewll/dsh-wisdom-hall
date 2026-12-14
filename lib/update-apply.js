/**
 * 插件一键更新执行层：
 * - 只允许固定包名 dsh-wisdom-hall
 * - 版本必须是合法 semver
 * - 用 execFile 传参，禁止 shell 拼接，防命令注入
 * - 绝不读写用户配置与大师记忆目录
 * - 提供并发锁、失败分类与可复制的安全手动命令
 */
import { execFile as execFileCb } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'

import { parseSemver } from './update-check.js'

const execFileDefault = promisify(execFileCb)

export const FIXED_PACKAGE_NAME = 'dsh-wisdom-hall'
export const DEFAULT_UPDATE_TIMEOUT_MS = 180_000
export const USER_DATA_HINT = '~/.dsh/dsh-wisdom-hall/'

const PROFILE_NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/
const PACKAGE_SPEC_RE = /^dsh-wisdom-hall(?:@v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?)?$/

export function normalizePackageName(value) {
	const name = String(value ?? '').trim()
	return name === FIXED_PACKAGE_NAME ? FIXED_PACKAGE_NAME : ''
}

export function normalizeTargetVersion(value) {
	const raw = String(value ?? '').trim().replace(/^v/, '')
	if (!raw) return ''
	return parseSemver(raw) ? raw : ''
}

export function assertSafeUpdateRequest({ packageName = FIXED_PACKAGE_NAME, targetVersion = '' } = {}) {
	const name = normalizePackageName(packageName)
	if (!name) {
		const error = new Error('只允许更新固定包名 dsh-wisdom-hall。')
		error.code = 'bad-package'
		throw error
	}
	const version = normalizeTargetVersion(targetVersion)
	if (targetVersion && !version) {
		const error = new Error('目标版本号不合法，已拒绝执行。')
		error.code = 'bad-version'
		throw error
	}
	const spec = version ? `${name}@${version}` : name
	if (!PACKAGE_SPEC_RE.test(spec)) {
		const error = new Error('更新规格校验失败，已拒绝执行。')
		error.code = 'bad-spec'
		throw error
	}
	return { packageName: name, targetVersion: version, packageSpec: spec }
}

export function detectProfileName(pluginRoot, { homeDir = os.homedir() } = {}) {
	const root = path.resolve(String(pluginRoot || ''))
	const profilesRoot = path.join(path.resolve(homeDir), '.dsh', 'profiles')
	const relative = path.relative(profilesRoot, root)
	if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) return ''
	const [profile] = relative.split(path.sep)
	return PROFILE_NAME_RE.test(profile || '') ? profile : ''
}

export function classifyInstallKind(depSpec) {
	const spec = String(depSpec ?? '').trim()
	if (!spec) return 'unknown'
	if (/^(?:file|link|workspace):/i.test(spec) || spec.startsWith('.') || path.isAbsolute(spec)) return 'local'
	if (/^github:/i.test(spec) || /github\.com[:/]/i.test(spec) || /^git\+/i.test(spec) || /^https?:\/\//i.test(spec)) return 'git'
	if (parseSemver(spec.replace(/^[\^~>=<\s]*/, '')) || /^[\^~*]/.test(spec) || spec === 'latest' || /^\d+\.\d+\.\d+/.test(spec)) return 'npm'
	return 'unknown'
}

export async function readInstallContext({
	pluginRoot,
	homeDir = os.homedir(),
	readFileImpl = readFile,
} = {}) {
	const profile = detectProfileName(pluginRoot, { homeDir })
	const profileDir = profile ? path.join(path.resolve(homeDir), '.dsh', 'profiles', profile) : ''
	let depSpec = ''
	if (profileDir) {
		try {
			const pkg = JSON.parse(await readFileImpl(path.join(profileDir, 'package.json'), 'utf8'))
			depSpec = typeof pkg?.dependencies?.[FIXED_PACKAGE_NAME] === 'string'
				? pkg.dependencies[FIXED_PACKAGE_NAME]
				: ''
		} catch {
			depSpec = ''
		}
	}
	const installKind = classifyInstallKind(depSpec)
	const canAutoUpdate = installKind === 'npm' || installKind === 'git'
	return {
		packageName: FIXED_PACKAGE_NAME,
		profile,
		profileDir,
		depSpec,
		installKind,
		canAutoUpdate,
		userDataDir: path.join(path.resolve(homeDir), '.dsh', FIXED_PACKAGE_NAME),
	}
}

export function buildManualCommands({ profile = '', targetVersion = '', installKind = 'unknown' } = {}) {
	const safeProfile = PROFILE_NAME_RE.test(profile) ? profile : 'web'
	const version = normalizeTargetVersion(targetVersion)
	const npmSpec = version ? `${FIXED_PACKAGE_NAME}@${version}` : FIXED_PACKAGE_NAME
	const commands = []
	if (installKind === 'local') {
		commands.push({
			label: '本机开发链接无法一键覆盖，请改用包名安装后再更新',
			command: `dsh plugin --profile ${safeProfile} remove ${FIXED_PACKAGE_NAME} && dsh plugin --profile ${safeProfile} add ${FIXED_PACKAGE_NAME}`,
		})
	} else if (installKind === 'git') {
		commands.push({
			label: '用 Harness CLI 更新 Git 安装的智囊团',
			command: `dsh plugin --profile ${safeProfile} update ${FIXED_PACKAGE_NAME}`,
		})
		commands.push({
			label: '如需切换到 npm 包名以便后续官方一键更新',
			command: `dsh plugin --profile ${safeProfile} remove ${FIXED_PACKAGE_NAME} && dsh plugin --profile ${safeProfile} add ${FIXED_PACKAGE_NAME}`,
		})
	} else {
		commands.push({
			label: '用 Harness CLI 更新到指定版本（推荐）',
			command: `dsh plugin --profile ${safeProfile} update ${npmSpec}`,
		})
		commands.push({
			label: '若 update 不可用，可用 add 覆盖安装',
			command: `dsh plugin --profile ${safeProfile} add ${npmSpec}`,
		})
	}
	commands.push({
		label: '桌面版也可在「插件管理」中找到「智囊团」点更新；用户对话与大师记忆不会被删除',
		command: `提示：资料目录在 ${USER_DATA_HINT}，卸载/更新插件不会清空。`,
	})
	return commands
}

export function classifyUpdateFailure(raw = {}) {
	const code = String(raw.code || raw.failureCode || '').toUpperCase()
	const status = Number(raw.status) || 0
	const message = String(raw.message || raw.stderr || raw.stdout || raw.error || '')
	const lower = message.toLowerCase()
	const combined = `${code} ${lower}`

	if (code === 'UPDATE_BUSY' || code === 'OPERATION_BUSY' || /already running|并发|busy|in progress/i.test(combined)) {
		return {
			code: 'UPDATE_BUSY',
			reason: '已有更新任务在进行中，请稍候再试，避免重复安装。',
			retryable: true,
		}
	}
	if (code === 'ETIMEDOUT' || code === 'UPDATE_TIMEOUT' || /timed?\s*out|超时/i.test(combined)) {
		return {
			code: 'UPDATE_TIMEOUT',
			reason: '更新超时：网络较慢或源站无响应。可稍后重试，或复制下方手动命令在终端执行。',
			retryable: true,
		}
	}
	if (code === 'EACCES' || code === 'EPERM' || /permission denied|eacces|权限/i.test(combined)) {
		return {
			code: 'UPDATE_PERMISSION',
			reason: '没有写入当前 Harness 配置目录的权限。请用本机有权限的账号执行手动命令，或在桌面版「插件管理」中更新。',
			retryable: false,
		}
	}
	if (code === 'ENOTFOUND' || code === 'ECONNREFUSED' || code === 'EAI_AGAIN' || /enotfound|econnrefused|network|registry|npmmirror|npmjs|源不可达|离线/i.test(combined)) {
		return {
			code: 'UPDATE_NETWORK',
			reason: '暂时连不上 npm / 镜像源。请检查网络后重试，或改用下方手动命令。',
			retryable: true,
		}
	}
	if (code === 'UPDATE_FORBIDDEN' || code === 'HOST_RESTRICTED' || status === 403 || /host.?restrict|management-required|desktop|宿主|桌面版.*限制|stop-profile/i.test(combined)) {
		return {
			code: 'HOST_RESTRICTED',
			reason: '当前宿主不允许插件自行改安装目录（常见于桌面版受管环境）。请打开 Harness「插件管理」更新，或复制下方安全手动命令。',
			retryable: false,
		}
	}
	if (code === 'UNSUPPORTED_INSTALL' || /local|link:|file:|开发链接/i.test(combined)) {
		return {
			code: 'UNSUPPORTED_INSTALL',
			reason: '当前是本地链接或安装包路径安装，不能直接覆盖更新。请先改为 npm 包名安装；本地对话与大师记忆仍保留在用户资料目录。',
			retryable: false,
		}
	}
	if (code === 'BAD_PACKAGE' || code === 'BAD_VERSION' || code === 'BAD_SPEC') {
		return {
			code,
			reason: message || '更新参数不合法，已拒绝执行以防误改其他插件。',
			retryable: false,
		}
	}
	if (code === 'ENOENT' || /not found|不是内部或外部命令|no such file/i.test(combined)) {
		return {
			code: 'CLI_MISSING',
			reason: '找不到 dsh 命令。请确认已安装 DeepSeek Harness CLI，或直接在应用内「插件管理」更新。',
			retryable: false,
		}
	}
	return {
		code: code || 'UPDATE_FAILED',
		reason: message ? `更新失败：${message.slice(0, 400)}` : '更新失败，请查看手动命令后重试。',
		retryable: true,
	}
}

export function createUpdateLock() {
	let inflight = null
	return {
		isBusy() {
			return Boolean(inflight)
		},
		async run(task) {
			if (inflight) {
				const error = new Error('已有更新任务在进行中')
				error.code = 'UPDATE_BUSY'
				throw error
			}
			const run = Promise.resolve().then(task)
			inflight = run
			try {
				return await run
			} finally {
				if (inflight === run) inflight = null
			}
		},
	}
}

function buildCliArgs(profile, packageSpec) {
	if (!PROFILE_NAME_RE.test(profile)) {
		const error = new Error('无法识别当前 Harness profile，已拒绝自动更新。')
		error.code = 'HOST_RESTRICTED'
		throw error
	}
	if (!PACKAGE_SPEC_RE.test(packageSpec)) {
		const error = new Error('更新规格校验失败，已拒绝执行。')
		error.code = 'bad-spec'
		throw error
	}
	// argv 数组传给 execFile，绝不经 shell
	return ['plugin', '--profile', profile, 'update', packageSpec]
}

export async function applyPluginUpdate({
	packageName = FIXED_PACKAGE_NAME,
	targetVersion = '',
	pluginRoot = '',
	homeDir = os.homedir(),
	timeoutMs = DEFAULT_UPDATE_TIMEOUT_MS,
	execFileImpl = execFileDefault,
	readFileImpl = readFile,
	dshBin = 'dsh',
	lock,
	context,
} = {}) {
	const request = assertSafeUpdateRequest({ packageName, targetVersion })
	const install = context || await readInstallContext({ pluginRoot, homeDir, readFileImpl })
	const manualCommands = buildManualCommands({
		profile: install.profile,
		targetVersion: request.targetVersion,
		installKind: install.installKind,
	})

	if (!install.canAutoUpdate) {
		const failure = classifyUpdateFailure({ code: 'UNSUPPORTED_INSTALL', message: install.depSpec || 'local' })
		return {
			ok: false,
			status: 'failed',
			packageName: request.packageName,
			targetVersion: request.targetVersion,
			installKind: install.installKind,
			profile: install.profile,
			failure,
			manualCommands,
			preservedUserData: true,
			userDataDir: install.userDataDir,
		}
	}

	if (!install.profile) {
		const failure = classifyUpdateFailure({ code: 'HOST_RESTRICTED', message: 'missing profile' })
		return {
			ok: false,
			status: 'failed',
			packageName: request.packageName,
			targetVersion: request.targetVersion,
			installKind: install.installKind,
			profile: '',
			failure,
			manualCommands,
			preservedUserData: true,
			userDataDir: install.userDataDir,
		}
	}

	const packageSpec = install.installKind === 'git' && !request.targetVersion
		? request.packageName
		: request.packageSpec
	const args = buildCliArgs(install.profile, packageSpec)

	const runner = async () => {
		try {
			const result = await execFileImpl(dshBin, args, {
				timeout: timeoutMs,
				maxBuffer: 2 * 1024 * 1024,
				windowsHide: true,
				env: { ...process.env },
			})
			return {
				ok: true,
				status: 'succeeded',
				packageName: request.packageName,
				targetVersion: request.targetVersion,
				installedVersion: request.targetVersion || '',
				installKind: install.installKind,
				profile: install.profile,
				restartRequired: true,
				stdout: String(result?.stdout || '').slice(-800),
				manualCommands,
				preservedUserData: true,
				userDataDir: install.userDataDir,
				command: [dshBin, ...args].join(' '),
			}
		} catch (error) {
			const failure = classifyUpdateFailure({
				code: error?.code,
				message: [error?.message, error?.stderr, error?.stdout].filter(Boolean).join('\n'),
				stderr: error?.stderr,
				stdout: error?.stdout,
			})
			return {
				ok: false,
				status: 'failed',
				packageName: request.packageName,
				targetVersion: request.targetVersion,
				installKind: install.installKind,
				profile: install.profile,
				failure,
				manualCommands,
				preservedUserData: true,
				userDataDir: install.userDataDir,
				command: [dshBin, ...args].join(' '),
			}
		}
	}

	if (lock?.run) return lock.run(runner)
	return runner()
}
