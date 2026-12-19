import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import {
	FIXED_PACKAGE_NAME,
	applyPluginUpdate,
	assertSafeUpdateRequest,
	buildManualCommands,
	classifyInstallKind,
	classifyUpdateFailure,
	createUpdateLock,
	detectProfileName,
	readInstallContext,
} from '../lib/update-apply.js'

test('assertSafeUpdateRequest 只接受固定包名与合法 semver', () => {
	assert.deepEqual(assertSafeUpdateRequest({ packageName: 'dsh-wisdom-hall', targetVersion: '0.2.1' }), {
		packageName: 'dsh-wisdom-hall',
		targetVersion: '0.2.1',
		packageSpec: 'dsh-wisdom-hall@0.2.1',
	})
	assert.throws(() => assertSafeUpdateRequest({ packageName: 'evil-pkg', targetVersion: '0.2.1' }), /固定包名/)
	assert.throws(() => assertSafeUpdateRequest({ packageName: 'dsh-wisdom-hall', targetVersion: '0.2.1; rm -rf /' }), /版本号不合法/)
	assert.throws(() => assertSafeUpdateRequest({ packageName: 'dsh-wisdom-hall', targetVersion: '$(reboot)' }), /版本号不合法/)
})

test('classifyInstallKind 区分 npm / git / local', () => {
	assert.equal(classifyInstallKind('^0.2.0'), 'npm')
	assert.equal(classifyInstallKind('0.2.1'), 'npm')
	assert.equal(classifyInstallKind('github:design-10/dsh-wisdom-hall'), 'git')
	assert.equal(classifyInstallKind('https://github.com/design-10/dsh-wisdom-hall#main'), 'git')
	assert.equal(classifyInstallKind('link:../dsh-wisdom-hall'), 'local')
	assert.equal(classifyInstallKind('file:/tmp/pkg.tgz'), 'local')
})

test('detectProfileName 从 profile node_modules 路径解析', () => {
	const home = '/Users/demo'
	const pluginRoot = path.join(home, '.dsh', 'profiles', 'desktop', 'node_modules', FIXED_PACKAGE_NAME)
	assert.equal(detectProfileName(pluginRoot, { homeDir: home }), 'desktop')
	assert.equal(detectProfileName('/tmp/other', { homeDir: home }), '')
})

test('buildManualCommands 生成不含注入字符的固定命令', () => {
	const commands = buildManualCommands({ profile: 'web', targetVersion: '0.2.1', installKind: 'npm' })
	assert.ok(commands.some((item) => item.command === 'dsh plugin --profile web update dsh-wisdom-hall@0.2.1'))
	assert.ok(commands.every((item) => !item.command.includes('rm -rf') && !/\$\(|`/.test(item.command)))
	assert.ok(commands.every((item) => item.command.includes('dsh-wisdom-hall') || item.command.includes('~/.dsh/dsh-wisdom-hall/')))
})

test('classifyUpdateFailure 覆盖超时/权限/网络/宿主受限', () => {
	assert.equal(classifyUpdateFailure({ code: 'ETIMEDOUT' }).code, 'UPDATE_TIMEOUT')
	assert.equal(classifyUpdateFailure({ code: 'EACCES' }).code, 'UPDATE_PERMISSION')
	assert.equal(classifyUpdateFailure({ message: 'getaddrinfo ENOTFOUND registry.npmjs.org' }).code, 'UPDATE_NETWORK')
	const host = classifyUpdateFailure({ status: 403, message: 'desktop management-required' })
	assert.equal(host.code, 'HOST_RESTRICTED')
	assert.match(host.reason, /插件管理/)
	assert.match(host.reason, /卸载/)
	assert.match(host.reason, /添加插件/)
	assert.match(host.reason, /dsh-wisdom-hall/)
	const local = classifyUpdateFailure({ code: 'UNSUPPORTED_INSTALL' })
	assert.match(local.reason, /插件管理/)
	assert.match(local.reason, /重新安装/)
	assert.equal(classifyUpdateFailure({ code: 'UPDATE_BUSY' }).retryable, true)
})

test('createUpdateLock 防重复并发', async () => {
	const lock = createUpdateLock()
	let release
	const first = lock.run(() => new Promise((resolve) => { release = resolve }))
	assert.equal(lock.isBusy(), true)
	let busyError
	try {
		await lock.run(async () => 'nope')
	} catch (error) {
		busyError = error
	}
	assert.equal(busyError?.code, 'UPDATE_BUSY')
	assert.match(String(busyError?.message || ''), /进行中/)
	release('done')
	assert.equal(await first, 'done')
	assert.equal(lock.isBusy(), false)
	assert.equal(await lock.run(async () => 'ok'), 'ok')
})

test('applyPluginUpdate 用 argv 调 dsh，不经 shell，且不改用户资料目录', async () => {
	const home = await mkdtemp(path.join(os.tmpdir(), 'dsh-wh-update-'))
	const profile = 'qr-test'
	const profileDir = path.join(home, '.dsh', 'profiles', profile)
	const pluginRoot = path.join(profileDir, 'node_modules', FIXED_PACKAGE_NAME)
	const userDataDir = path.join(home, '.dsh', FIXED_PACKAGE_NAME)
	await mkdir(pluginRoot, { recursive: true })
	await mkdir(userDataDir, { recursive: true })
	const memoryFile = path.join(userDataDir, 'memories', 'demo.md')
	await mkdir(path.dirname(memoryFile), { recursive: true })
	await writeFile(memoryFile, '# keep me\n', 'utf8')
	await writeFile(path.join(profileDir, 'package.json'), JSON.stringify({
		dependencies: { [FIXED_PACKAGE_NAME]: '0.2.0' },
	}), 'utf8')

	const seen = []
	const result = await applyPluginUpdate({
		packageName: FIXED_PACKAGE_NAME,
		targetVersion: '0.2.1',
		pluginRoot,
		homeDir: home,
		execFileImpl: async (bin, args, options) => {
			seen.push({ bin, args, options })
			return { stdout: 'updated\n', stderr: '' }
		},
	})

	assert.equal(result.ok, true)
	assert.equal(result.restartRequired, true)
	assert.equal(result.preservedUserData, true)
	assert.equal(seen.length, 1)
	assert.equal(seen[0].bin, 'dsh')
	assert.deepEqual(seen[0].args, ['plugin', '--profile', profile, 'update', 'dsh-wisdom-hall@0.2.1'])
	assert.equal(seen[0].options.shell, undefined)
	assert.equal(await readFile(memoryFile, 'utf8'), '# keep me\n')
	await rm(home, { recursive: true, force: true })
})

test('applyPluginUpdate 对 local 安装降级并给出手动命令', async () => {
	const home = await mkdtemp(path.join(os.tmpdir(), 'dsh-wh-update-local-'))
	const profile = 'web'
	const profileDir = path.join(home, '.dsh', 'profiles', profile)
	const pluginRoot = path.join(profileDir, 'node_modules', FIXED_PACKAGE_NAME)
	await mkdir(pluginRoot, { recursive: true })
	await writeFile(path.join(profileDir, 'package.json'), JSON.stringify({
		dependencies: { [FIXED_PACKAGE_NAME]: 'link:/tmp/dsh-wisdom-hall' },
	}), 'utf8')

	let spawned = 0
	const result = await applyPluginUpdate({
		pluginRoot,
		homeDir: home,
		targetVersion: '0.2.1',
		execFileImpl: async () => { spawned += 1; return { stdout: '' } },
	})
	assert.equal(result.ok, false)
	assert.equal(result.failure.code, 'UNSUPPORTED_INSTALL')
	assert.equal(spawned, 0)
	assert.ok(result.manualCommands.some((item) => item.command.includes('dsh plugin --profile web')))
	await rm(home, { recursive: true, force: true })
})

test('applyPluginUpdate 网络失败时返回通俗原因与可复制命令', async () => {
	const home = await mkdtemp(path.join(os.tmpdir(), 'dsh-wh-update-net-'))
	const profile = 'web'
	const profileDir = path.join(home, '.dsh', 'profiles', profile)
	const pluginRoot = path.join(profileDir, 'node_modules', FIXED_PACKAGE_NAME)
	await mkdir(pluginRoot, { recursive: true })
	await writeFile(path.join(profileDir, 'package.json'), JSON.stringify({
		dependencies: { [FIXED_PACKAGE_NAME]: '^0.2.0' },
	}), 'utf8')

	const result = await applyPluginUpdate({
		pluginRoot,
		homeDir: home,
		targetVersion: '0.2.1',
		execFileImpl: async () => {
			const error = new Error('getaddrinfo ENOTFOUND registry.npmjs.org')
			error.code = 'ENOTFOUND'
			throw error
		},
	})
	assert.equal(result.ok, false)
	assert.equal(result.failure.code, 'UPDATE_NETWORK')
	assert.match(result.failure.reason, /连不上|网络|镜像/)
	assert.ok(result.manualCommands[0].command.includes('dsh-wisdom-hall@0.2.1'))
	await rm(home, { recursive: true, force: true })
})

test('readInstallContext 读取隔离 profile，不触碰真实安装', async () => {
	const home = await mkdtemp(path.join(os.tmpdir(), 'dsh-wh-ctx-'))
	const profile = 'sandbox'
	const profileDir = path.join(home, '.dsh', 'profiles', profile)
	const pluginRoot = path.join(profileDir, 'node_modules', FIXED_PACKAGE_NAME)
	await mkdir(pluginRoot, { recursive: true })
	await writeFile(path.join(profileDir, 'package.json'), JSON.stringify({
		dependencies: { [FIXED_PACKAGE_NAME]: 'github:design-10/dsh-wisdom-hall' },
	}), 'utf8')
	const ctx = await readInstallContext({ pluginRoot, homeDir: home })
	assert.equal(ctx.profile, profile)
	assert.equal(ctx.installKind, 'git')
	assert.equal(ctx.canAutoUpdate, true)
	await rm(home, { recursive: true, force: true })
})
