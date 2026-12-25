import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

const source = await readFile(new URL('../client.js', import.meta.url), 'utf8')

function loadClient({ pick, fetch, effects = false, sessionStorage, localStorage, matchMedia, timers } = {}) {
	let client
	let index = 0
	let effectIndex = 0
	const state = []
	const effectSlots = []
	let scheduled = []
	const pendingTimers = new Map()
	let nextTimerId = 1
	const react = {
		Fragment: Symbol.for('react.fragment'),
		createElement: (type, props, ...children) => ({ type, props, children }),
		useEffect(callback, deps) {
			if (!effects) return
			const slot = effectIndex++
			const previous = effectSlots[slot]
			if (!previous || !deps || deps.some((value, i) => value !== previous.deps?.[i])) {
				scheduled.push(() => { previous?.cleanup?.(); effectSlots[slot] = { deps, cleanup: callback() } })
			}
		},
		useRef(current) {
			const slot = index++
			if (!(slot in state)) state[slot] = { current }
			return state[slot]
		},
		useState(initial) {
			const position = index++
			if (!(position in state)) state[position] = typeof initial === 'function' ? initial() : initial
			return [state[position], (next) => { state[position] = typeof next === 'function' ? next(state[position]) : next }]
		},
	}
	const window = {
		sessionStorage,
		localStorage,
		matchMedia,
		__DSH_DIRECTORY_PICKER__: pick && { pick },
		__ModuleLoader__: { load: ({ factory }) => { client = factory(() => react) } },
	}
	runInNewContext(source.replace("return { name: 'dsh-wisdom-hall'", "return { AddMaster, App, Doors, HomeAskEngine, FeedbackPanel, CouncilHall, MasterDesk, MasterProfile, TranscriptViewer, DeleteConversationButton, NuwaDoor, Roster, StorageSettings, SystemSettings, EmbeddedChat, HallIcon, ThemeToggle, AppearancePicker, OnboardingWizard, WebSearchToggle, Modal, shouldAutoOpen, readThemeMode, resolveTheme, nuwaRule, styledPrompt, startMasterSession, startCouncilSession, generationSnapshot, conversationMessages, conversationDraft, rememberPage, sendConversationMessage, setHost: function(ctx) { hostCtx = ctx; }, name: 'dsh-wisdom-hall'"), {
		window,
		fetch,
		setTimeout: (fn, ms) => {
			if (!timers) return 1
			const id = nextTimerId++
			pendingTimers.set(id, { fn, ms })
			return id
		},
		clearTimeout: (id) => { pendingTimers.delete(id) },
		setInterval: () => 2,
		clearInterval() {},
	})
	return {
		render(name, props) { index = 0; effectIndex = 0; return client[name](props) },
		invoke(name, ...args) { return client[name](...args) },
		css: () => client.CSS,
		runTimers() {
			const entries = [...pendingTimers.entries()]
			pendingTimers.clear()
			for (const [, entry] of entries) entry.fn()
		},
		timerCount() { return pendingTimers.size },
		async flushEffects() { const tasks = scheduled; scheduled = []; tasks.forEach((run) => run()); await new Promise((resolve) => setImmediate(resolve)) },
		unmount() { effectSlots.forEach((effect) => effect.cleanup?.()); effectSlots.length = 0; state.length = 0; scheduled = []; pendingTimers.clear() },
	}
}

function matches(node, predicate) {
	if (Array.isArray(node)) return node.flatMap((child) => matches(child, predicate))
	if (!node || typeof node !== 'object') return []
	return [...(predicate(node) ? [node] : []), ...matches(node.children, predicate)]
}

test('使用反馈面板显示作者个人微信二维码与 GitHub Issues 入口', () => {
	const client = loadClient()
	const tree = client.render('FeedbackPanel')
	const image = matches(tree, (node) => node.type === 'img')[0]
	assert.match(image.props.src, /^data:image\/jpeg;base64,/)
	assert.match(image.props.alt, /作者个人微信二维码/)
	const issue = matches(tree, (node) => node.type === 'a' && node.props.href.includes('/issues'))[0]
	assert.equal(issue.props.target, '_blank')
	assert.match(issue.children[0], /GitHub Issues/)
})

test('详情页领域入口位于移除左侧，默认选中当前领域并只保存一个领域', async () => {
	const calls = []
	let changed
	const master = { id: 'jung', name: '荣格', domain: 'psyche', domains: ['psyche'] }
	const client = loadClient({ fetch: async (route, request) => {
		const body = JSON.parse(request.body); calls.push({ route, body })
		return { ok: true, json: async () => ({ person: { ...master, domains: body.domains } }) }
	} })
	const props = { master, overview: { domains: [{ id: 'psyche', name: '心理' }, { id: 'cultivation', name: '修身' }, { id: 'craft', name: '创新' }] }, onStateChanged(person) { changed = person } }
	const render = () => client.render('MasterDesk', props)
	const tools = matches(render(), (n) => n.props?.className === 'dsh-wh-master-tools')[0]
	assert.equal(tools.children[0].props['aria-label'], '调整大师领域')
	assert.equal(tools.children[1].props['aria-label'], '移除大师')
	assert.equal(tools.children[1].props.className, 'dsh-wh-icon-button is-danger')
	tools.children[0].props.onClick()
	const radio = (value) => matches(render(), (n) => n.type === 'input' && n.props.type === 'radio' && n.props.value === value)[0]
	assert.equal(radio('psyche').props.checked, true)
	assert.equal(radio('cultivation').props.checked, false)
	radio('cultivation').props.onChange({ target: { checked: true } })
	await matches(render(), (n) => n.children?.[0] === '保存领域')[0].props.onClick()
	assert.deepEqual(calls, [{ route: '/api/dsh-wisdom-hall/master-domains', body: { id: 'jung', domains: ['cultivation'] } }])
	assert.deepEqual(Array.from(changed.domains), ['cultivation'])
})

test('多师议事按大师唯一领域筛选', () => {
	const client = loadClient()
	const props = { domains: [{ id: 'wealth', name: '财富' }], people: [{ id: 'jung', name: '荣格', domain: 'wealth', domains: ['wealth'] }] }
	const render = () => client.render('CouncilHall', props)
	matches(render(), (n) => n.props?.['aria-label'] === '领域')[0].props.onChange({ target: { value: 'wealth' } })
	assert.equal(matches(render(), (n) => n.props?.className?.startsWith('dsh-wh-council-person')).length, 1)
})

test('删除图标先二次确认，取消不提交，确认过程中禁止重复提交', async () => {
	const client = loadClient()
	let writes = 0
	let complete
	const props = { title: '测试对话', onConfirm: () => { writes++; return new Promise((resolve) => { complete = resolve }) } }
	const render = () => client.render('DeleteConversationButton', props)
	const icon = () => matches(render(), (n) => n.props?.['aria-label'] === '删除对话：测试对话')[0]
	assert.equal(icon().children[0].type, 'svg')
	icon().props.onClick()
	assert.equal(writes, 0)
	matches(render(), (n) => n.children?.[0] === '取消')[0].props.onClick()
	assert.equal(matches(render(), (n) => n.props?.title === '删除对话' && n.props.onClose).length, 0)
	assert.equal(writes, 0)
	icon().props.onClick()
	const confirm = matches(render(), (n) => n.children?.[0] === '确认删除')[0]
	const request = confirm.props.onClick()
	confirm.props.onClick()
	assert.equal(writes, 1)
	assert.equal(matches(render(), (n) => n.children?.[0] === '删除中…')[0].props.disabled, true)
	complete(); await request
	assert.equal(matches(render(), (n) => n.props?.title === '删除对话' && n.props.onClose).length, 0)
})

test('删除失败时保留确认弹窗和错误，可重试；详情页移除承接新对话入口', async () => {
	const client = loadClient()
	const props = { title: '原对话', onConfirm: async () => { throw new Error('保存失败') } }
	const render = () => client.render('DeleteConversationButton', props)
	matches(render(), (n) => n.props?.['aria-label'] === '删除对话：原对话')[0].props.onClick()
	await matches(render(), (n) => n.children?.[0] === '确认删除')[0].props.onClick()
	assert.ok(matches(render(), (n) => n.props?.title === '删除对话' && n.props.onClose).length)
	assert.equal(matches(render(), (n) => n.props?.role === 'alert')[0].children[0], '保存失败')
	assert.equal(matches(render(), (n) => n.children?.[0] === '确认删除')[0].props.disabled, false)
	const viewer = loadClient().render('TranscriptViewer', { transcript: { sessionId: 'test', title: '原对话', messages: [], dshExists: true, archiveAbsPath: '/tmp/very/long/path/archive.md' }, onDelete() {} })
	assert.equal(matches(viewer, (n) => n.children?.[0] === '承接本次开新对话').length, 0)
	assert.equal(matches(viewer, (n) => n.children?.[0] === '移到已删除').length, 0)
	assert.equal(matches(viewer, (n) => n.props?.onConfirm).length, 1)
	const resumeBtn = matches(viewer, (n) => n.props?.['aria-label'] === '回到原会话续聊')[0]
	assert.ok(resumeBtn)
	assert.equal(resumeBtn.children?.[0], '继续此对话')
	assert.equal(resumeBtn.props.className, 'dsh-wh-btn is-gold')
	const fileLink = matches(viewer, (n) => n.props?.className === 'dsh-wh-file-link')[0]
	assert.ok(fileLink)
	assert.equal(fileLink.props.title, '/tmp/very/long/path/archive.md')
	assert.doesNotMatch(JSON.stringify(viewer), /已保存 \/tmp\/very\/long\/path\/archive\.md/)
})

test('大师详情完成资料目录选择后不出现资料位置更新提示', async () => {
	const client = loadClient({ effects: true, fetch: async () => ({ ok: true, json: async () => ({ ok: true,
		domains: [{ id: 'psyche', name: '心智' }], people: [{ id: 'jung', name: '荣格', domain: 'psyche' }],
		topicsMigration: { candidates: ['/tmp/old'], destination: '/tmp/new' },
	}) }) })
	client.invoke('rememberPage', { view: 'master', masterId: 'jung', domainId: 'psyche' })
	client.render('App'); await client.flushEffects()
	const migration = matches(client.render('App'), (n) => n.props?.pending?.destination === '/tmp/new')[0]
	migration.props.onSaved({ topicsRoot: '/tmp/new', hallDir: '/tmp/new/智囊团' }, 'keep')
	const tree = client.render('App')
	assert.doesNotMatch(JSON.stringify(tree), /资料位置已更新/)
	assert.equal(matches(tree, (n) => n.props?.className === 'dsh-wh-notice' && n.props.role === 'status').length, 0)
	client.unmount()
})

test('系统设置展示三种风格并持久保存选择，同时保留文件夹设置', async () => {
	let saved = 'balanced'
	const writes = []
	const client = loadClient({ effects: true, fetch: async (_route, request) => {
		if (request.body) { writes.push(JSON.parse(request.body)); saved = writes.at(-1).replyStyle }
		return { ok: true, json: async () => ({ ok: true, replyStyle: saved }) }
	} })
	let selected
	const props = { directory: '/tmp/records', onStyleSaved(value) { selected = value }, onDirectorySaved() {} }
	const render = () => client.render('SystemSettings', props)
	render(); await client.flushEffects()
	const radios = () => matches(render(), (n) => n.type === 'input' && n.props.type === 'radio')
	assert.equal(radios().length, 3)
	assert.equal(radios().find((n) => n.props.checked).props.value, 'balanced')
	assert.match(JSON.stringify(render()), /简明扼要/)
	assert.match(JSON.stringify(render()), /深入分析/)
	await radios().find((n) => n.props.value === 'detailed').props.onChange()
	assert.equal(selected, 'detailed')
	assert.equal(radios().find((n) => n.props.checked).props.value, 'detailed')
	assert.deepEqual(writes, [{ replyStyle: 'detailed' }])
	assert.ok(matches(render(), (n) => n.props?.directory === '/tmp/records').length)
	client.unmount()
})

test('系统设置支持手动检查更新并展示新版本升级指引，首页收到更新后显示可关闭提示条', async () => {
	const routes = []
	const client = loadClient({ effects: true, fetch: async (route) => {
		routes.push(route)
		if (route.includes('/update-check')) {
			return { ok: true, json: async () => ({ ok: true, currentVersion: '0.2.0', latestVersion: '0.2.1', hasUpdate: true, releaseUrl: 'https://github.com/Yvonnewll/dsh-wisdom-hall/releases/tag/v0.2.1', offline: false, canAutoUpdate: true, manualCommands: [{ label: '手动', command: 'dsh plugin --profile web update dsh-wisdom-hall@0.2.1' }] }) }
		}
		if (route.includes('/overview')) {
			return { ok: true, json: async () => ({ ok: true, domains: [{ id: 'psyche', name: '心智' }], people: [] }) }
		}
		return { ok: true, json: async () => ({ ok: true, replyStyle: 'balanced', version: '0.2.0' }) }
	} })
	client.render('App'); await client.flushEffects()
	const hallTree = client.render('App')
	assert.equal(matches(hallTree, (n) => n.props?.className === 'dsh-wh-update-banner').length, 1)
	assert.equal(matches(hallTree, (n) => n.props?.className === 'dsh-wh-update-dot').length, 1)
	assert.ok(matches(hallTree, (n) => n.type === 'button' && n.children?.[0] === '立即更新').length >= 1)
	matches(hallTree, (n) => n.props?.['aria-label'] === '关闭新版本提示')[0].props.onClick()
	assert.equal(matches(client.render('App'), (n) => n.props?.className === 'dsh-wh-update-banner').length, 0)
	client.unmount()

	const settingsClient = loadClient({ effects: true, fetch: async (route) => {
		routes.push(route)
		if (route.includes('/update-check?force=1')) {
			return { ok: true, json: async () => ({ ok: true, currentVersion: '0.2.0', latestVersion: '0.2.1', hasUpdate: true, releaseUrl: 'https://github.com/Yvonnewll/dsh-wisdom-hall/releases/tag/v0.2.1', offline: false, canAutoUpdate: true, manualCommands: [{ label: '手动', command: 'dsh plugin --profile web update dsh-wisdom-hall@0.2.1' }] }) }
		}
		return { ok: true, json: async () => ({ ok: true, replyStyle: 'balanced', version: '0.2.0' }) }
	} })
	const renderSettings = () => settingsClient.render('SystemSettings', { directory: '/tmp/records', onStyleSaved() {}, onDirectorySaved() {} })
	renderSettings(); await settingsClient.flushEffects()
	await matches(renderSettings(), (n) => n.type === 'button' && n.children?.[0] === '检查更新')[0].props.onClick()
	const text = JSON.stringify(renderSettings())
	assert.match(text, /发现新版本 v0\.2\.1/)
	assert.match(text, /dsh-wisdom-hall/)
	assert.doesNotMatch(text, /可在此一键更新/)
	assert.ok(matches(renderSettings(), (n) => n.type === 'button' && n.children?.[0] === '立即更新').length >= 1)
	assert.ok(routes.some((route) => route.endsWith('/update-check?force=1')))
	settingsClient.unmount()
})

test('一键更新：宿主降级到插件后端，成功后提示待重启；失败展示可复制手动命令', async () => {
	const calls = []
	const client = loadClient({
		effects: true,
		fetch: async (route, init) => {
			calls.push({ route, method: init?.method || 'GET', body: init?.body })
			if (String(route).includes('/dsh-market/')) {
				return { ok: false, status: 404, json: async () => ({}) }
			}
			if (String(route).includes('/update-apply') && init?.method === 'POST') {
				return {
					ok: true,
					json: async () => ({
						ok: true,
						status: 'succeeded',
						restartRequired: true,
						installedVersion: '0.2.1',
						preservedUserData: true,
						manualCommands: [{ label: '手动', command: 'dsh plugin --profile web update dsh-wisdom-hall@0.2.1' }],
					}),
				}
			}
			if (String(route).includes('/update-check')) {
				return {
					ok: true,
					json: async () => ({
						ok: true,
						currentVersion: '0.2.0',
						latestVersion: '0.2.1',
						hasUpdate: true,
						canAutoUpdate: true,
						manualCommands: [{ label: '手动', command: 'dsh plugin --profile web update dsh-wisdom-hall@0.2.1' }],
					}),
				}
			}
			return { ok: true, json: async () => ({ ok: true, replyStyle: 'balanced', version: '0.2.0' }) }
		},
	})
	const props = {
		directory: '/tmp/records',
		updateInfo: {
			ok: true,
			currentVersion: '0.2.0',
			latestVersion: '0.2.1',
			hasUpdate: true,
			canAutoUpdate: true,
			manualCommands: [{ label: '手动', command: 'dsh plugin --profile web update dsh-wisdom-hall@0.2.1' }],
		},
		onStyleSaved() {},
		onDirectorySaved() {},
		onUpdateInfo() {},
	}
	const render = () => client.render('SystemSettings', props)
	render(); await client.flushEffects()
	await matches(render(), (n) => n.type === 'button' && n.children?.[0] === '立即更新')[0].props.onClick()
	await new Promise((resolve) => setImmediate(resolve))
	await new Promise((resolve) => setImmediate(resolve))
	const after = JSON.stringify(render())
	assert.match(after, /更新成功|待重新加载|重新加载/)
	assert.ok(calls.some((item) => String(item.route).includes('/update-apply') && item.method === 'POST'))
	client.unmount()

	const failClient = loadClient({
		effects: true,
		fetch: async (route, init) => {
			if (String(route).includes('/dsh-market/')) return { ok: false, status: 404, json: async () => ({}) }
			if (String(route).includes('/update-apply') && init?.method === 'POST') {
				return {
					ok: false,
					status: 500,
					json: async () => ({
						ok: false,
						status: 'failed',
						failure: { code: 'UPDATE_NETWORK', reason: '暂时连不上 npm / 镜像源。请检查网络后重试，或改用下方手动命令。' },
						manualCommands: [{ label: '手动', command: 'dsh plugin --profile web update dsh-wisdom-hall@0.2.1' }],
					}),
				}
			}
			if (String(route).includes('/update-apply')) {
				return {
					ok: true,
					json: async () => ({
						ok: true,
						status: 'failed',
						manualCommands: [{ label: '手动', command: 'dsh plugin --profile web update dsh-wisdom-hall@0.2.1' }],
					}),
				}
			}
			return { ok: true, json: async () => ({ ok: true, replyStyle: 'balanced', version: '0.2.0' }) }
		},
	})
	const failProps = {
		directory: '/tmp/records',
		updateInfo: {
			ok: true,
			currentVersion: '0.2.0',
			latestVersion: '0.2.1',
			hasUpdate: true,
			manualCommands: [{ label: '手动', command: 'dsh plugin --profile web update dsh-wisdom-hall@0.2.1' }],
		},
		onStyleSaved() {},
		onDirectorySaved() {},
	}
	const renderFail = () => failClient.render('SystemSettings', failProps)
	renderFail(); await failClient.flushEffects()
	await matches(renderFail(), (n) => n.type === 'button' && n.children?.[0] === '立即更新')[0].props.onClick()
	await new Promise((resolve) => setImmediate(resolve))
	await new Promise((resolve) => setImmediate(resolve))
	const failText = JSON.stringify(renderFail())
	assert.match(failText, /连不上|镜像源|更新失败/)
	assert.match(failText, /dsh plugin --profile web update dsh-wisdom-hall@0\.2\.1/)
	assert.match(failText, /打开电脑的「终端」/)
	assert.match(failText, /粘贴到终端窗口/)
	assert.doesNotMatch(failText, /用 Harness CLI 更新到指定版本/)
	assert.ok(matches(renderFail(), (n) => n.type === 'button' && n.children?.[0] === '一键复制').length >= 1)
	failClient.unmount()
})

test('一键更新：宿主不允许时展示插件管理更新与重装引导', async () => {
	const client = loadClient({
		effects: true,
		fetch: async (route, init) => {
			if (String(route).includes('/dsh-market/')) return { ok: false, status: 404, json: async () => ({}) }
			if (String(route).includes('/update-apply') && init?.method === 'POST') {
				return {
					ok: false,
					status: 500,
					json: async () => ({
						ok: false,
						status: 'failed',
						failure: { code: 'HOST_RESTRICTED', reason: '当前宿主不允许插件自动更新（常见于桌面版受管环境）。请打开 Harness「插件管理」找到「智囊团」点「更新」；若没有「更新」按钮，请先卸载「智囊团」，再点「添加插件」重新安装（推荐输入包名 dsh-wisdom-hall）。' },
						manualCommands: [{ label: '终端', command: 'dsh plugin --profile web update dsh-wisdom-hall@0.4.1' }],
					}),
				}
			}
			return { ok: true, json: async () => ({ ok: true, replyStyle: 'balanced', version: '0.4.0' }) }
		},
	})
	const props = {
		directory: '/tmp/records',
		updateInfo: {
			ok: true,
			currentVersion: '0.4.0',
			latestVersion: '0.4.1',
			hasUpdate: true,
			canAutoUpdate: true,
			manualCommands: [{ label: '终端', command: 'dsh plugin --profile web update dsh-wisdom-hall@0.4.1' }],
		},
		onStyleSaved() {},
		onDirectorySaved() {},
		onUpdateInfo() {},
	}
	const render = () => client.render('SystemSettings', props)
	render(); await client.flushEffects()
	await matches(render(), (n) => n.type === 'button' && n.children?.[0] === '立即更新')[0].props.onClick()
	await new Promise((resolve) => setImmediate(resolve))
	await new Promise((resolve) => setImmediate(resolve))
	const tree = render()
	const text = JSON.stringify(tree)
	assert.match(text, /插件管理/)
	assert.match(text, /卸载/)
	assert.match(text, /添加插件/)
	assert.match(text, /无需命令行/)
	assert.match(text, /github\.com\/Yvonnewll\/dsh-wisdom-hall#main/)
	assert.match(text, /\.dsh\/dsh-wisdom-hall/)
	assert.doesNotMatch(text, /可在此一键更新/)
	const copies = matches(tree, (n) => n.type === 'button' && n.children?.[0] === '一键复制')
	const commands = copies.map((n) => n.props['data-command'])
	assert.ok(commands.includes('dsh-wisdom-hall'))
	assert.ok(commands.includes('https://github.com/Yvonnewll/dsh-wisdom-hall#main'))
	assert.doesNotMatch(text, /dsh plugin --profile/)
	client.unmount()
})

test('风格切换用于同一会话后续回复，显示和草稿只保留用户问题', async () => {
	let style = 'concise'
	const prompts = []
	const client = loadClient({ fetch: async () => ({ ok: true, json: async () => ({ replyStyle: style }) }) })
	client.invoke('setHost', { sessions: { binding: () => ({ session: { prompt: async (content) => { prompts.push(content[0].text); return { ok: true } } } }) } })
	await client.invoke('sendConversationMessage', 'existing-session', '请分析这个选择')
	style = 'detailed'
	await client.invoke('sendConversationMessage', 'existing-session', '再谈谈其他方案')
	assert.match(prompts[0], /简明扼要/)
	assert.match(prompts[1], /深入分析/)
	assert.match(prompts[1], /用户当次明确要求/)
	const conversation = { sessionId: 'existing-session' }
	const visible = client.invoke('conversationMessages', { messages: [{ role: 'user', text: prompts[1] }] }, conversation)
	assert.equal(visible[0].text, '再谈谈其他方案')
	assert.doesNotMatch(client.invoke('conversationDraft', visible, conversation), /回复偏好/)
})

test('新建单人和多师会话均带入系统回复风格，保留 Skill 调用开头', async () => {
	const prompts = []
	const client = loadClient({ fetch: async (route) => ({ ok: true, json: async () => route.endsWith('/settings') ? { replyStyle: 'detailed' } : { ok: true } }) })
	client.invoke('setHost', { sessions: { create: async () => 'new-session', binding: () => ({ session: { prompt: async (content) => { prompts.push(content[0].text); return { ok: true } } } }) } })
	const first = { id: 'jung', name: '荣格', skill: 'jung-perspective' }
	const second = { id: 'adler', name: '阿德勒', skill: 'adler-perspective' }
	const overview = {
		skillsDir: '/Users/demo/.dsh/profiles/desktop/node_modules/dsh-wisdom-hall/skills',
		customSkillsDir: '/Users/demo/.dsh/dsh-wisdom-hall/skills',
	}
	const errors = []
	await client.invoke('startMasterSession', first, overview, { topic: '我的议题' }, () => {}, (error) => { if (error) errors.push(error) })
	await client.invoke('startCouncilSession', [first, second], overview, { topic: '共享议题' }, () => {}, (error) => { if (error) errors.push(error) })
	assert.deepEqual(errors, [])
	assert.equal(prompts.length, 2)
	assert.match(prompts[0], /^\/wisdom-hall jung-perspective\b/)
	assert.match(prompts[1], /^\/wisdom-hall jung-perspective adler-perspective\b/)
	assert.match(prompts[0], /\/Users\/demo\/\.dsh\/profiles\/desktop\/node_modules\/dsh-wisdom-hall\/skills\/wisdom-hall\/masters\/jung-perspective\/SKILL\.md/)
	assert.match(prompts[1], /\/Users\/demo\/\.dsh\/profiles\/desktop\/node_modules\/dsh-wisdom-hall\/skills\/wisdom-hall\/masters\/adler-perspective\/SKILL\.md/)
	for (const prompt of prompts) assert.match(prompt, /不要调用 plugin_manager/)
	for (const prompt of prompts) { assert.match(prompt, /深入分析/) }
	const restored = client.invoke('conversationMessages', { messages: [{ role: 'user', isOpening: true, text: prompts[1] }] }, { sessionId: 'new-session' })
	assert.equal(restored[0].text, '共享议题')
})

test('自定义大师开场提示提供本机自定义 Skill 绝对路径', async () => {
	const prompts = []
	const client = loadClient({ fetch: async (route) => ({ ok: true, json: async () => route.endsWith('/settings') ? { replyStyle: 'balanced' } : { ok: true } }) })
	client.invoke('setHost', { sessions: { create: async () => 'custom-session', binding: () => ({ session: { prompt: async (content) => { prompts.push(content[0].text); return { ok: true } } } }) } })
	const custom = { id: 'custom-1', name: '自定义大师', skill: 'custom-master-perspective', source: { type: 'imported' } }
	await client.invoke('startMasterSession', custom, { skillsDir: '/opt/plugin/skills', customSkillsDir: '/Users/demo/.dsh/dsh-wisdom-hall/skills' }, { topic: '' }, () => {}, () => {})
	assert.equal(prompts.length, 1)
	assert.match(prompts[0], /\/Users\/demo\/\.dsh\/dsh-wisdom-hall\/skills\/custom-master-perspective\/SKILL\.md/)
	assert.match(prompts[0], /不要调用 plugin_manager/)
})

test('本机选择遇到旧服务未知接口时打开文件选择回退，并明确区分两种导入方法', async () => {
	const client = loadClient({ fetch: async () => ({ ok: false, status: 404, json: async () => ({ ok: false, error: { message: '未知接口：POST /api/dsh-wisdom-hall/master-pick' } }) }) })
	const render = () => client.render('AddMaster', { domains: [] })
	for (const label of ['方法一：粘贴路径', '方法二：从本机选择']) assert.equal(matches(render(), (n) => n.props?.['aria-label'] === label).length, 1)
	await matches(render(), (n) => n.type === 'button' && n.children[0] === '从本机选择')[0].props.onClick()
	const modal = matches(render(), (n) => n.props?.title === '从本机选择' && n.props.onClose)[0]
	assert.ok(modal)
	assert.equal(matches(modal, (n) => n.children?.[0] === '选择文件夹').length, 1)
	assert.equal(matches(modal, (n) => n.children?.[0] === '选择 ZIP 文件').length, 1)
	assert.equal(matches(render(), (n) => n.props?.role === 'alert').length, 0)
})

test('议题输入框按 Enter 开始对话，输入法确认和忙碌状态不触发', () => {
	const client = loadClient()
	const requests = []
	const props = { master: { id: 'jung', name: '荣格' }, onStartSession: (request) => requests.push(request) }
	const render = () => client.render('MasterDesk', props)
	const topic = () => matches(render(), (n) => n.type === 'textarea' && n.props?.id === 'dsh-wh-desk-topic')[0]
	topic().props.onChange({ target: { value: '  如何作出选择  ' } })
	const enter = (extra = {}) => topic().props.onKeyDown({ key: 'Enter', preventDefault() {}, ...extra })
	for (const extra of [{ isComposing: true }, { nativeEvent: { isComposing: true } }, { keyCode: 229 }, { repeat: true }, { shiftKey: true }]) enter(extra)
	assert.equal(requests.length, 0)
	enter()
	assert.equal(requests.length, 1)
	assert.deepEqual(JSON.parse(JSON.stringify(requests[0])), { topic: '如何作出选择', includeMemory: false, notePaths: [], sessionIds: [] })
	props.busyId = 'jung'
	enter()
	props.busyId = ''
	props.master.active = false
	enter()
	props.master.active = true
	props.master.removed = true
	enter()
	assert.equal(requests.length, 1)
})

test('发起对话与续聊输入框解除字数限制，超长议题完整送出且标题自动截断', async () => {
	const longTopic = '最近的情况是新技术发布后编码方式生成视频的形式让人对传统工作流产生很大冲击，'.repeat(8)
	const prompts = []
	const renames = []
	const deskInput = matches(loadClient().render('MasterDesk', { master: { id: 'jung', name: '荣格' } }), (n) => n.type === 'textarea' && n.props?.id === 'dsh-wh-desk-topic')[0]
	assert.equal(deskInput.props.maxLength, undefined)
	const councilInput = matches(loadClient().render('CouncilHall', { people: [{ id: 'jung', name: '荣格' }, { id: 'adler', name: '阿德勒' }], domains: [] }), (n) => n.props?.id === 'dsh-wh-council-topic')[0]
	assert.equal(councilInput.props.maxLength, undefined)
	const chatInput = matches(loadClient().render('EmbeddedChat', { conversation: { sessionId: 's-long', masterId: 'jung' } }), (n) => n.type === 'textarea')[0]
	assert.equal(chatInput.props.maxLength, undefined)
	const client = loadClient({ fetch: async () => ({ ok: true, json: async () => ({ ok: true }) }) })
	client.invoke('setHost', {
		sessions: {
			create: async () => 's-long',
			binding: () => ({
				session: {
					prompt: async (parts) => { prompts.push(parts[0].text); return { ok: true } },
					rename: async (title) => { renames.push(title) },
				},
			}),
		},
	})
	await client.invoke('startMasterSession', { id: 'jung', name: '荣格', skill: 'jung-perspective' }, {}, { topic: longTopic }, () => {}, () => {}, () => {})
	assert.equal(prompts.length, 1)
	assert.ok(prompts[0].includes(longTopic))
	assert.equal(renames.length, 1)
	assert.ok(renames[0].length <= 60)
})

test('多师议事按 Enter 提交，Shift+Enter 换行，成员不足或忙碌时不提交', () => {
	const client = loadClient()
	const requests = []
	const props = { people: [{ id: 'jung', name: '荣格' }, { id: 'adler', name: '阿德勒' }], domains: [], onStart: (request) => requests.push(request) }
	const render = () => client.render('CouncilHall', props)
	const topic = () => matches(render(), (n) => n.props?.id === 'dsh-wh-council-topic')[0]
	topic().props.onChange({ target: { value: '讨论职业取舍' } })
	const enter = (extra = {}) => topic().props.onKeyDown({ key: 'Enter', preventDefault() {}, ...extra })
	enter()
	assert.equal(requests.length, 0)
	for (let index = 0; index < 2; index++) matches(render(), (n) => n.props?.className?.startsWith('dsh-wh-council-person'))[index].props.onClick()
	let prevented = false
	enter({ shiftKey: true, preventDefault() { prevented = true } })
	enter({ nativeEvent: { isComposing: true } })
	assert.equal(prevented, false)
	assert.equal(requests.length, 0)
	enter()
	assert.equal(requests[0].topic, '讨论职业取舍')
	assert.equal(requests[0].participantIds.length, 2)
	props.busy = true
	enter()
	assert.equal(requests.length, 1)
})

test('续聊时中文输入法的 Enter 仅确认选字，普通 Enter 才发送', async () => {
	const client = loadClient()
	const sent = []
	const render = () => client.render('EmbeddedChat', { conversation: { sessionId: 'existing', masterId: 'jung' }, onSend: (text) => sent.push(text) })
	const input = () => matches(render(), (n) => n.type === 'textarea')[0]
	input().props.onChange({ target: { value: '继续讨论这个问题' } })
	input().props.onKeyDown({ key: 'Enter', nativeEvent: { isComposing: true }, preventDefault() { assert.fail('输入法确认不应被拦截') } })
	input().props.onKeyDown({ key: 'Enter', shiftKey: true, preventDefault() { assert.fail('换行不应被拦截') } })
	await new Promise((resolve) => setImmediate(resolve))
	assert.equal(sent.length, 0)
	input().props.onKeyDown({ key: 'Enter', preventDefault() {} })
	await new Promise((resolve) => setImmediate(resolve))
	assert.deepEqual(sent, ['继续讨论这个问题'])
})

test('保存位置只选择文件夹，宿主桥接缺失时调用本机选择窗口', async () => {
	const calls = []
	const client = loadClient({ fetch: async (route) => {
		calls.push(route)
		return { ok: true, json: async () => ({ ok: true, cancelled: true }) }
	} })
	const tree = client.render('StorageSettings', { directory: '/tmp/旧位置' })
	assert.equal(matches(tree, (n) => n.type === 'input').length, 0)
	assert.equal(matches(tree, (n) => n.children?.[0] === '手动输入路径').length, 0)
	await matches(tree, (n) => n.children?.[0] === '选择文件夹')[0].props.onClick()
	assert.deepEqual(calls, ['/api/dsh-wisdom-hall/storage-pick'])
})

test('介绍保留擅长问题和示例，移除思考方式和能力边界', () => {
	const client = loadClient()
	const tree = client.render('MasterProfile', { person: { profile: {
		overview: '人物介绍', goodAt: ['问题领域'], questionExamples: ['问题示例'], method: '不再展示的方法', boundaries: '不再展示的边界',
	} } })
	const text = JSON.stringify(tree)
	assert.match(text, /问题示例/)
	assert.doesNotMatch(text, /不再展示/)
})

test('离开插件再打开恢复所在页，模块重载后仍恢复原会话', async () => {
	const storage = new Map()
	const sessionStorage = { getItem: (key) => storage.get(key), setItem: (key, value) => storage.set(key, value) }
	const options = { effects: true, sessionStorage, fetch: async () => ({ ok: true, json: async () => ({ ok: true, domains: [{ id: 'thinking', name: '思考' }], people: [] }) }) }
	const client = loadClient(options)
	let tree = client.render('App')
	matches(tree, (n) => n.type === 'button' && JSON.stringify(n.children).includes('历史对话'))[0].props.onClick()
	tree = client.render('App')
	await client.flushEffects()
	client.unmount()
	assert.equal(matches(client.render('App'), (n) => n.props?.className === 'dsh-wh-navigation').length, 1)
	const conversation = { sessionId: 'original-chat', masterId: 'jung', masterName: '荣格', initialQuestion: '开场的问题', returnView: 'master' }
	client.invoke('rememberPage', { view: 'conversation', conversation, masterId: 'jung', domainId: 'thinking' })
	const reloaded = loadClient(options)
	const chat = matches(reloaded.render('App'), (n) => n.props?.conversation)[0]
	assert.equal(chat.props.conversation.sessionId, 'original-chat')
	assert.equal(chat.props.conversation.initialQuestion, '开场的问题')
})

test('实时思考转为结论，提交后的持久事件不重复，下一轮清空上一轮状态', () => {
	const client = loadClient()
	const entries = [{ type: 'event', event: { type: 'turn/start', time: 1000, data: { turn: 1 } } }]
	function chunk(chunk) { entries.push({ type: 'transient', event: { type: 'assistant/live-chunk', data: { turn: 1, attemptId: 'a', chunk } } }) }
	chunk({ type: 'reasoning-delta', index: 0, text: '已公开的思考' })
	let result = client.invoke('generationSnapshot', entries, { running: true })
	assert.equal(result.reasoning, '已公开的思考')
	assert.equal(result.status, '正在思考')
	chunk({ type: 'text-delta', index: 1, text: '结论' })
	result = client.invoke('generationSnapshot', entries, { running: true })
	assert.equal(result.text, '结论')
	assert.equal(result.status, '正在生成结论')
	entries.push({ event: { type: 'assistant/message', data: { turn: 1, message: { content: [{ type: 'reasoning', text: '已公开的思考' }, { type: 'text', text: '结论' }] } } } })
	assert.equal(client.invoke('generationSnapshot', entries, { running: false }).text, '结论')
	entries.push({ event: { type: 'user/message', time: 4000, data: { source: { kind: 'user' } } } })
	result = client.invoke('generationSnapshot', entries, { running: false, pendingSubmissions: [{}] })
	assert.equal(result.text, '')
	assert.equal(result.reasoning, '')
	assert.equal(result.running, true)
})

test('载入实时事件后先显示思考，结论到达后折叠；离开时取消订阅并释放引用', async () => {
	let entries = [{ event: { type: 'turn/start', time: Date.now(), data: { turn: 2 } } },
		{ type: 'transient', event: { type: 'assistant/live-chunk', data: { turn: 2, attemptId: 'stream', chunk: { type: 'reasoning-delta', index: 0, text: '模型公开返回的思考' } } } }]
	const listeners = new Set()
	let released = 0
	const client = loadClient({ effects: true, fetch: async () => ({ ok: true, json: async () => ({ transcript: { messages: [{ role: 'user', id: 'u2', text: '当前问题' }] } }) }) })
	const binding = { session: { getSnapshot: () => ({ running: true }), subscribe(callback) { listeners.add(callback); return () => listeners.delete(callback) } },
		eventSource: { getSnapshot: () => ({ entries }), subscribe(callback) { listeners.add(callback); return () => listeners.delete(callback) } } }
	client.invoke('setHost', { sessions: { retain: () => ({ ready: Promise.resolve(binding), release() { released++ } }) } })
	const render = () => client.render('EmbeddedChat', { conversation: { sessionId: 'stream-chat', masterId: 'jung' } })
	render(); await client.flushEffects()
	let tree = render()
	assert.equal(matches(tree, (n) => n.props?.className === 'dsh-wh-reasoning')[0].props.open, true)
	assert.equal(matches(tree, (n) => n.props?.className === 'dsh-wh-inline-thinking')[0].children[0].startsWith('正在思考'), true)
	entries = entries.concat({ type: 'transient', event: { type: 'assistant/live-chunk', data: { turn: 2, attemptId: 'stream', chunk: { type: 'text-delta', index: 1, text: '当前结论' } } } })
	listeners.forEach((callback) => callback())
	tree = render()
	assert.equal(matches(tree, (n) => n.props?.className === 'dsh-wh-reasoning')[0].props.open, false)
	assert.equal(matches(tree, (n) => n.props?.text === '当前结论').length, 1)
	client.unmount()
	assert.equal(listeners.size, 0)
	assert.equal(released, 1)
})

test('从历史开场恢复完整议题，并将用户选入的前情一并放入草稿', () => {
	const client = loadClient()
	const transcript = { messages: [
		{ role: 'user', isOpening: true, text: '/jung\n用荣格的视角聊「完整的初始议题」。第一次开口先招呼。\n内部开场约定\n\n【跨会话记忆 · 供延续脉络，不要逐字复述，直接在此基础上回应我的新问题】\n\n### 长期记忆卡\n用户确认的背景' },
		{ role: 'assistant', text: '第一轮回答' }, { role: 'user', text: '进一步追问' }, { role: 'assistant', text: '最终决定' },
	] }
	const conversation = { sessionId: 'old-session', masterName: '荣格' }
	const messages = client.invoke('conversationMessages', transcript, conversation)
	assert.equal(messages[0].text, '完整的初始议题')
	const draft = client.invoke('conversationDraft', messages, conversation, transcript)
	assert.match(draft, /本场带入的前情/)
	assert.match(draft, /用户确认的背景/)
	assert.match(draft, /最终决定/)
	assert.doesNotMatch(draft, /内部开场约定/)
})

test('重新连接会话后发送消息，并在失败时释放会话引用', async () => {
	const client = loadClient({ fetch: async () => ({ ok: true, json: async () => ({ replyStyle: 'balanced' }) }) })
	let released = 0
	let ready = false
	const calls = []
	client.invoke('setHost', { sessions: { retain(id) {
		assert.equal(id, 'old-session')
		return { ready: Promise.resolve().then(() => { ready = true; return { session: { prompt: async (content) => {
			assert.equal(ready, true); calls.push(content[0].text); return { ok: false, error: { message: '模型不可用' } }
		} } } }), release() { released++ } }
	} } })
	await assert.rejects(client.invoke('sendConversationMessage', 'old-session', '继续原来的问题'), /模型不可用/)
	assert.equal(calls.length, 1)
	assert.ok(calls[0].endsWith('继续原来的问题'))
	assert.equal(released, 1)
})

test('笔记与记忆卡均从完整多轮对话生成右侧草稿，并保存整场内容', async () => {
	for (const kind of ['note', 'memory']) {
		const messages = [{ id: 'opening', role: 'user', isOpening: true, text: '/jung\n内部开场' },
			{ id: 'a1', role: 'assistant', text: '第一轮回答' }, { id: 'u2', role: 'user', text: '追问' }, { id: 'a2', role: 'assistant', text: '第二轮回答' }]
		const writes = []
		const client = loadClient({ effects: true, fetch: async (route, request) => {
			if (request?.body) { writes.push({ route, body: JSON.parse(request.body) }); return { ok: true, json: async () => ({ note: { absPath: '/tmp/note.md' }, memory: { absPath: '/tmp/memory.md' } }) } }
			return { ok: true, json: async () => ({ transcript: { messages } }) }
		} })
		const props = { conversation: { sessionId: 'whole-chat', masterId: 'jung', masterName: '荣格', initialQuestion: '开场问题' }, onSaved() {} }
		const render = () => client.render('EmbeddedChat', props)
		render(); await client.flushEffects()
		await matches(render(), (n) => n.children?.[0] === (kind === 'note' ? '整理成笔记' : '写入记忆卡'))[0].props.onClick()
		const tree = render()
		assert.equal(tree.children[1].type, 'aside')
		const editor = matches(tree, (n) => n.props?.['aria-label'] === '整场对话草稿')[0]
		for (const text of ['开场问题', '第一轮回答', '追问', '第二轮回答']) assert.ok(editor.props.value.includes(text))
		assert.doesNotMatch(editor.props.value, /内部开场/)
		await matches(tree, (n) => n.children?.[0] === '确认保存')[0].props.onClick()
		await new Promise((resolve) => setImmediate(resolve))
		assert.equal(writes[0].route, kind === 'note' ? '/api/dsh-wisdom-hall/note-save' : '/api/dsh-wisdom-hall/memory-append')
		assert.equal(writes[0].body.content, editor.props.value)
		client.unmount()
	}
})

test('多师议事只按姓名和领域筛选，并保留已选成员', () => {
	const client = loadClient()
	const props = {
		domains: [{ id: 'wealth', name: '财富' }, { id: 'craft', name: '创新' }],
		people: [{ id: 'buffett', name: '巴菲特', domain: 'wealth', helps: '投资' },
			{ id: 'bezos', name: '贝索斯', domain: 'craft', also: 'wealth', helps: '创新' }],
	}
	const render = () => client.render('CouncilHall', props)
	const people = () => matches(render(), (n) => n.props?.className?.startsWith('dsh-wh-council-person'))
	assert.equal(people().length, 2)
	people()[1].props.onClick()
	const controls = (name) => matches(render(), (n) => n.props?.['aria-label'] === name)[0]
	controls('姓名').props.onChange({ target: { value: '投资' } })
	assert.equal(people().length, 0)
	controls('姓名').props.onChange({ target: { value: '巴菲' } })
	assert.equal(people().length, 1)
	assert.ok(controls('移除贝索斯'))
	controls('领域').props.onChange({ target: { value: 'craft' } })
	assert.equal(people().length, 0)
	controls('姓名').props.onChange({ target: { value: '' } })
	assert.equal(people().length, 1)
	assert.equal(people()[0].props['aria-pressed'], true)
})

test('点击保存路径框使用宿主选择器，取消保留当前路径', async () => {
	const outcomes = [null, '/tmp/新归档']
	const writes = []
	const client = loadClient({
		pick: async () => outcomes.shift(),
		fetch: async (_route, request) => {
			writes.push(JSON.parse(request.body).transcriptsDir)
			return { ok: true, json: async () => ({ transcriptsDir: writes.at(-1) }) }
		},
	})
	let directory = '/tmp/旧归档'
	const render = () => client.render('StorageSettings', { directory, onSaved(next) { directory = next } })
	const pathButton = () => matches(render(), (n) => n.props?.className === 'dsh-wh-input dsh-wh-path')[0]
	await pathButton().props.onClick()
	assert.equal(directory, '/tmp/旧归档')
	assert.equal(writes.length, 0)
	await pathButton().props.onClick()
	assert.deepEqual(writes, ['/tmp/新归档'])
	assert.deepEqual(pathButton().children, ['/tmp/新归档'])
})

test('女娲对话先检查本地路径，普通提问照常发送给模型', async () => {
	const skillPath = '/Users/test/Skill Drafts/andrej-karpathy-perspective/SKILL.md'
	const apiCalls = []
	const modelCalls = []
	const client = loadClient({
		fetch: async (route, request) => {
			apiCalls.push([route, JSON.parse(request.body)])
			return { ok: true, json: async () => ({ ok: true, verdict: 'direct-import', path: skillPath.replace(/\/SKILL\.md$/, ''), info: { name: 'andrej-karpathy-perspective' }, digest: 'test-digest' }) }
		},
	})
	const props = { conversation: { masterId: 'nuwa', sessionId: 'test' }, onSend: (text) => modelCalls.push(text) }
	const render = () => client.render('EmbeddedChat', props)
	function find(predicate) { return matches(render(), predicate)[0] }
	async function send(text) {
		find((node) => node.type === 'textarea').props.onChange({ target: { value: text } })
		await find((node) => node.type === 'button' && node.children[0] === '发送').props.onClick()
	}
	await send('请复用这个 Skill：「' + skillPath + '」')
	assert.deepEqual(apiCalls, [['/api/dsh-wisdom-hall/master-probe', { localPath: skillPath }]])
	assert.equal(modelCalls.length, 0)
	assert.equal(find((node) => node.props?.localImport)?.props.localImport.info.name, 'andrej-karpathy-perspective')
	await send(skillPath)
	assert.deepEqual(apiCalls[1], apiCalls[0])
	await send('帮我研究卡帕西，应该选什么调研档位？')
	await send('请用「/Users/test/interviews/notes.md」作为调研资料。')
	assert.equal(modelCalls.length, 2)
	assert.equal(apiCalls.length, 2)
})

test('不能直接导入的本地路径转给女娲读取，不再卡在预览', async () => {
	const skillPath = '/Users/test/.masters/.persona.md'
	const apiCalls = []
	const modelCalls = []
	const client = loadClient({
		fetch: async (route, request) => {
			apiCalls.push([route, JSON.parse(request.body)])
			return { ok: true, json: async () => ({ ok: true, verdict: 'needs-distillation', path: skillPath, sources: [] }) }
		},
	})
	const props = { conversation: { masterId: 'nuwa', sessionId: 'test' }, onSend: (text) => modelCalls.push(text) }
	const render = () => client.render('EmbeddedChat', props)
	function find(predicate) { return matches(render(), predicate)[0] }
	const text = '请复用这个 Skill：「' + skillPath + '」'
	find((node) => node.type === 'textarea').props.onChange({ target: { value: text } })
	await find((node) => node.type === 'button' && node.children[0] === '发送').props.onClick()
	assert.deepEqual(apiCalls, [['/api/dsh-wisdom-hall/master-probe', { localPath: skillPath }]])
	assert.deepEqual(modelCalls, [text])
})


test('一键扫描本地 Skill 后可直接选择并检查', async () => {
	const requests = []
	const client = loadClient({
		fetch: async (route, request) => {
			requests.push([route, JSON.parse(request.body)])
			if (route.endsWith('/master-scan')) return { ok: true, json: async () => ({
				roots: ['/Users/test/.agents/skills'], candidates: [{ name: 'munger-perspective', description: '逆向思考与认知偏误。', path: '/Users/test/.agents/skills/munger-perspective', hidden: true, installed: false }],
			}) }
			return { ok: true, json: async () => ({ ok: true, verdict: 'direct-import', info: {
				name: 'munger-perspective', description: '逆向思考与认知偏误。', files: ['SKILL.md'], hidden: 0, warnings: [], preview: '# Munger\n\n反过来想。',
			} }) }
		},
	})
	const props = { domains: [{ id: 'wealth', name: '财富' }], people: [], onInstalled() {} }
	const render = () => client.render('AddMaster', props)
	const find = (predicate) => matches(render(), predicate)[0]
	await find((node) => node.type === 'button' && node.children?.[0] === '扫描本地 Skill').props.onClick()
	await new Promise((resolve) => setTimeout(resolve, 0))
	assert.equal(requests[0][0], '/api/dsh-wisdom-hall/master-scan')
	const candidate = find((node) => node.props?.className === 'dsh-wh-scan-item')
	assert.ok(candidate)
	assert.equal(candidate.children[0].children[0], 'munger-perspective')
	await candidate.props.onClick()
	await new Promise((resolve) => setTimeout(resolve, 0))
	assert.deepEqual(requests[1], ['/api/dsh-wisdom-hall/master-probe', { path: '/Users/test/.agents/skills/munger-perspective' }])
	assert.ok(find((node) => node.props?.className === 'dsh-wh-local-check'))
	assert.equal(find((node) => node.props?.className === 'dsh-wh-scan-item'), undefined)
	assert.match(JSON.stringify(render()), /反过来想/)
})

test('女娲卡片的导入入口直接打开本地 Skill 导入面板', () => {
	let opened = 0
	let imported = 0
	const client = loadClient()
	const tree = client.render('NuwaDoor', { index: 0, onOpen() { opened += 1 }, onImport() { imported += 1 } })
	const importButton = matches(tree, (n) => n.props?.className === 'dsh-wh-nuwa-import')[0]
	assert.ok(importButton)
	importButton.props.onClick()
	assert.equal(imported, 1)
	const hit = matches(tree, (n) => n.props?.className === 'dsh-wh-door-hit')[0]
	hit.props.onClick()
	assert.equal(opened, 1)
})

test('女娲提炼输入姓名与需求后带入首轮指令', async () => {
	let requested
	const client = loadClient()
	const props = { domains: [], onNuwa(tier, request) { requested = { tier, request } } }
	const render = () => client.render('AddMaster', props)
	matches(render(), (n) => n.children?.[0] === '使用女娲提炼')[0].props.onClick()
	const field = (label) => matches(render(), (n) => n.props?.['aria-label'] === label)[0]
	field('想提炼的大师').props.onChange({ target: { value: '卡帕西' } })
	field('提炼需求').props.onChange({ target: { value: '帮助判断 AI 产品可靠性' } })
	await matches(render(), (n) => n.children?.[0] === '开始提炼')[0].props.onClick()
	assert.deepEqual(JSON.parse(JSON.stringify(requested)), { tier: '快速', request: { name: '卡帕西', purpose: '帮助判断 AI 产品可靠性' } })
	const prompt = client.invoke('nuwaRule', { domains: [] }, requested.tier, requested.request)
	assert.match(prompt, /本次想提炼的大师：卡帕西/)
	assert.match(prompt, /使用需求：帮助判断 AI 产品可靠性/)
})

test('首页单行三段顶栏（左标题、中领域选师/多师议事、右历史/主题/设置图标）与右下角全局引导和反馈', () => {
	const client = loadClient()
	const render = () => client.render('App')
	const find = (check) => matches(render(), check)[0]
	const buttonText = (node) => {
		if (!node) return ''
		if (typeof node === 'string') return node
		return (node.children || []).map(buttonText).join('')
	}
	assert.equal(find((node) => node.props?.className?.includes('is-hall-actions')), undefined)
	const primaryNav = find((node) => node.props?.className === 'dsh-wh-primary-nav')
	assert.ok(primaryNav)
	assert.deepEqual(primaryNav.children.filter(Boolean).map(buttonText), ['领域选师', '多师议事'])
	assert.ok(primaryNav.children.filter(Boolean).every((node) => matches(node, (n) => n.type === 'svg').length === 1))

	const chrome = find((node) => node.props?.className === 'dsh-wh-chrome')
	assert.ok(chrome)
	const historyBtn = matches(chrome, (node) => node.props?.className?.includes('dsh-wh-history-btn'))[0]
	const themeToggle = matches(chrome, (node) => node.type && node.type.name === 'ThemeToggle')[0]
	const settingsBtn = matches(chrome, (node) => node.props?.className?.includes('dsh-wh-settings-btn'))[0]
	assert.ok(historyBtn && themeToggle && settingsBtn)
	assert.equal(themeToggle.props.iconOnly, true)
	assert.ok(!settingsBtn.props.className.includes('is-accent-outline'))

	// 全局右下角包含「新手引导」与「使用反馈」，均使用无描边 SVG 图标（不使用「群」字）
	const globalFab = find((node) => node.props?.className?.includes('dsh-wh-global-fab'))
	assert.ok(globalFab)
	const guideFab = matches(globalFab, (node) => node.props?.className?.includes('dsh-wh-guide-btn'))[0]
	const feedbackFab = matches(globalFab, (node) => node.props?.className?.includes('dsh-wh-feedback-fab'))[0]
	assert.ok(guideFab && feedbackFab)
	assert.equal(matches(guideFab, (n) => n.type === 'svg').length, 1)
	assert.equal(matches(feedbackFab, (n) => n.type === 'svg').length, 1)
	assert.equal(buttonText(guideFab), '引导')
	assert.equal(buttonText(feedbackFab), '反馈')
	assert.doesNotMatch(JSON.stringify(feedbackFab), /群/)
	assert.equal(matches(globalFab, (n) => n.props?.className?.includes('dsh-wh-feedback-mark')).length, 0)

	// 切换到「多师议事」仍停留在首页（不出现返回导航条，左侧标题保持「智囊团」）
	primaryNav.children.filter(Boolean)[1].props.onClick()
	assert.equal(find((node) => node.props?.['aria-label'] === '全局导航'), undefined)
	assert.equal(buttonText(find((node) => node.type === 'h1')), '智囊团')
	const councilTab = find((node) => node.props?.className === 'dsh-wh-primary-nav').children.filter(Boolean)[1]
	assert.ok(councilTab.props.className.includes('is-active'))
	find((node) => node.props?.className === 'dsh-wh-primary-nav').children.filter(Boolean)[0].props.onClick()

	// 顶部设置图标可打开和关闭系统设置弹窗
	settingsBtn.props.onClick()
	const modal = find((node) => node.props?.title === '系统设置' && node.props.onClose)
	assert.ok(modal)
	modal.props.onClose()
	assert.equal(find((node) => node.props?.title === '系统设置' && node.props.onClose), undefined)

	// 顶部历史图标可进入历史对话，顶部导航可回首页；中段「多师议事」/「领域选师」可直切
	historyBtn.props.onClick()
	assert.ok(find((node) => node.props?.['aria-label'] === '返回上一页'))
	find((node) => node.props?.className === 'dsh-wh-nav-home').props.onClick()
	assert.equal(find((node) => node.props?.['aria-label'] === '全局导航'), undefined)

	// 单图标主题切换控件测试
	let switchedTo = ''
	const iconToggle = loadClient().render('ThemeToggle', { mode: 'dark', iconOnly: true, onChange: (m) => { switchedTo = m } })
	const cycleBtn = matches(iconToggle, (n) => n.props?.className?.includes('dsh-wh-theme-cycle'))[0]
	assert.ok(cycleBtn)
	cycleBtn.props.onClick()
	assert.equal(switchedTo, 'light')
})

test('大师详情先介绍再显示问答区，移除需用户确认', async () => {
	const calls = []
	let removed = false
	const client = loadClient({ fetch: async (route, request) => {
		calls.push([route, JSON.parse(request.body)])
		return { ok: true, json: async () => ({ ok: true, person: { id: 'jung', removed: true } }) }
	} })
	const props = { master: { id: 'jung', name: '荣格', profile: { overview: '分析心理学', goodAt: [], questionExamples: [] } },
		onRemoved() { removed = true } }
	const render = () => client.render('MasterDesk', props)
	const tree = render()
	const heroIndex = tree.children.findIndex((node) => node?.props?.className === 'dsh-wh-hero is-slim')
	const tabsIndex = tree.children.findIndex((node) => node?.props?.className === 'dsh-wh-tabs')
	const archiveIndex = tree.children.findIndex((node) => node?.props?.className === 'dsh-wh-archive-grid')
	const bottomIndex = tree.children.findIndex((node) => node?.props?.className === 'dsh-wh-hall-bottom')
	assert.ok(heroIndex >= 0 && tabsIndex > heroIndex && archiveIndex > tabsIndex && bottomIndex > archiveIndex)
	assert.equal(matches(tree.children[heroIndex], (node) => node.props?.className === 'dsh-wh-composer').length, 0)
	const identity = matches(tree, (node) => node.props?.className === 'dsh-wh-hero-id')[0]
	assert.equal(matches(identity, (node) => node.props?.['aria-label'] === '移除大师').length, 1)
	assert.equal(matches(tree, (node) => node.children?.[0] === '内容反馈').length, 0)
	matches(render(), (node) => node.props?.['aria-label'] === '移除大师')[0].props.onClick()
	assert.equal(calls.length, 0)
	await matches(render(), (node) => node.children[0] === '确认移除')[0].props.onClick()
	assert.deepEqual(calls, [['/api/dsh-wisdom-hall/master-remove', { id: 'jung', removed: true }]])
	assert.equal(removed, true)
})

test('统一的本机选择入口在取消时不触发导入', async () => {
	const calls = []
	const client = loadClient({ fetch: async (route) => {
		calls.push(route)
		return { ok: true, json: async () => ({ ok: true, cancelled: true }) }
	} })
	const render = () => client.render('AddMaster', { domains: [] })
	await matches(render(), (node) => node.type === 'button' && node.children[0] === '从本机选择')[0].props.onClick()
	assert.deepEqual(calls, ['/api/dsh-wisdom-hall/master-pick'])
	assert.equal(matches(render(), (node) => node.props?.['aria-label'] === '导入前核对').length, 0)
})

test('粘贴路径后需审阅确认，默认停用且不要求填写人物表单', async () => {
	const requests = []
	const info = {
		name: 'buffett-perspective', description: '把股票当整家生意看。', files: ['SKILL.md', '.notes.md'], hidden: 1, warnings: [],
		draft: { id: 'buffett', name: '巴菲特', domain: 'wealth', who: '美国投资者。', helps: '看护城河与安全边际。', line: '先看生意。',
			profile: { overview: '长期价值投资。', goodAt: ['护城河'], questionExamples: ['这笔生意值多少？'], method: '看现金流。', boundaries: '不预测短期价格。' } },
	}
	let installed = null
	const client = loadClient({ fetch: async (route, request) => {
		const body = JSON.parse(request.body)
		requests.push({ route, body })
		if (route === '/api/dsh-wisdom-hall/master-probe') {
			return { ok: true, json: async () => ({ ok: true, verdict: 'direct-import', path: '/tmp/.skills/buffett-perspective', digest: 'a'.repeat(64), info }) }
		}
		return { ok: true, json: async () => ({ ok: true, person: { id: body.person.id, name: body.person.name } }) }
	} })
	const props = { domains: [{ id: 'wealth', name: '财富' }], people: [], onInstalled(person) { installed = person } }
	const render = () => client.render('AddMaster', props)
	const input = () => matches(render(), (n) => n.props?.['aria-label'] === '已有 Skill 路径')[0]
	input().props.onChange({ target: { value: '~/.skills/buffett-perspective' } })
	matches(render(), (n) => n.children?.[0] === '检查路径')[0].props.onClick()
	await new Promise((resolve) => setTimeout(resolve, 0))
	assert.deepEqual(requests[0], { route: '/api/dsh-wisdom-hall/master-probe', body: { path: '~/.skills/buffett-perspective' } })
	matches(render(), (n) => n.children?.[0] === '审阅并导入')[0].props.onClick()
	assert.equal(requests.length, 1)
	const confirm = () => matches(render(), (n) => n.children?.[0] === '确认导入')[0]
	assert.equal(confirm().props.disabled, true)
	matches(render(), (n) => n.children?.[1] === '我已核对来源与内容')[0].children[0].props.onChange({ target: { checked: true } })
	assert.equal(confirm().props.disabled, false)
	await confirm().props.onClick()
	await new Promise((resolve) => setTimeout(resolve, 0))
	assert.equal(requests[1].route, '/api/dsh-wisdom-hall/master-install')
	assert.equal(requests[1].body.person.name, '巴菲特')
	assert.equal(requests[1].body.avatar, '')
	assert.equal(requests[1].body.source, 'imported')
	assert.equal(requests[1].body.activate, false)
	assert.deepEqual(installed, { id: 'buffett', name: '巴菲特' })
	assert.equal(matches(render(), (n) => n.children?.[0] === '大师姓名').length, 0)
})

test('HallIcon 去除硬编码浅金色，激活态使用语义变量并兼容宿主侧栏', () => {
	const client = loadClient()
	const activeSvg = client.render('HallIcon', { active: true })
	const idleSvg = client.render('HallIcon', { active: false })
	assert.doesNotMatch(JSON.stringify(activeSvg), /#e4d2a8/i)
	assert.match(JSON.stringify(activeSvg), /var\(--dsh-accent, currentColor\)/)
	assert.match(JSON.stringify(idleSvg), /currentColor/)
})

test('领域门牌按卡片数量与屏幕宽度自适应排布，放大后保持左对齐', () => {
	const client = loadClient()
	const domains = ['psyche', 'cultivation', 'management', 'wealth', 'craft', 'parenting', 'metaphysics']
		.map((id) => ({ id, name: id, seal: '心', line: '说明', tint: '#b096c8' }))
	const tree = client.render('Doors', { domains, people: [], resolvedTheme: 'dark' })
	const strip = matches(tree, (node) => node.props?.className === 'dsh-wh-doors')[0]
	assert.equal(strip.props.style['--wh-door-cols'], 4)
	const doors = strip.children.flat(2).filter(Boolean)
	assert.equal(doors.length, 8)
	for (const door of doors) assert.equal(door.props.width, 'calc((100% - 48px) / 4)')
	const small = loadClient().render('Doors', { domains: domains.slice(0, 2), people: [], resolvedTheme: 'dark' })
	const smallStrip = matches(small, (node) => node.props?.className === 'dsh-wh-doors')[0]
	assert.equal(smallStrip.props.style['--wh-door-cols'], 3)
	const smallDoors = smallStrip.children.flat(2).filter(Boolean)
	assert.equal(smallDoors.length, 3)
	for (const door of smallDoors) assert.equal(door.props.width, 'calc((100% - 32px) / 3)')
})

test('两档主题默认深色；旧 system / 非法 localStorage 静默归一为 dark 并持久化', async () => {
	const store = new Map([['dsh-wisdom-hall:theme:v1', 'system']])
	const localStorage = {
		getItem: (key) => (store.has(key) ? store.get(key) : null),
		setItem: (key, val) => store.set(key, String(val)),
	}
	const matchMedia = (query) => ({
		matches: String(query).includes('max-width') ? false : false,
		addEventListener() {},
		removeEventListener() {},
		addListener() {},
		removeListener() {},
	})
	const client = loadClient({
		effects: true,
		localStorage,
		matchMedia,
		fetch: async (route) => {
			if (route.includes('/overview')) {
				return { ok: true, json: async () => ({ ok: true, version: '0.2.0', domains: [{ id: 'psyche', name: '心理' }], people: [], sessions: [{ sessionId: 's1' }], deletedSessions: [], topicsMigration: null, themeMode: 'dark', onboarding: { schemaVersion: 1, onboardingCompleted: false, skippedAt: '' } }) }
			}
			return { ok: true, json: async () => ({ ok: true, hasUpdate: false }) }
		},
	})
	assert.equal(client.invoke('readThemeMode'), 'dark')
	assert.equal(store.get('dsh-wisdom-hall:theme:v1'), 'dark')
	assert.equal(client.invoke('resolveTheme', 'light'), 'light')
	assert.equal(client.invoke('resolveTheme', 'dark'), 'dark')
	assert.equal(client.invoke('resolveTheme', 'system'), 'dark')

	store.set('dsh-wisdom-hall:theme:v1', 'neon')
	assert.equal(client.invoke('readThemeMode'), 'dark')
	assert.equal(store.get('dsh-wisdom-hall:theme:v1'), 'dark')

	const first = client.render('App')
	assert.equal(first.props['data-theme-mode'], 'dark')
	assert.equal(first.props['data-theme'], 'dark')
	await client.flushEffects()
	assert.equal(store.get('dsh-wisdom-hall:theme:v1'), 'dark')
	client.unmount()

	const ui = loadClient({ localStorage, matchMedia })
	const toggleWide = ui.render('ThemeToggle', { mode: 'dark', onChange() {} })
	const labels = JSON.stringify(toggleWide)
	assert.match(labels, /浅色/)
	assert.match(labels, /深色/)
	assert.doesNotMatch(labels, /跟随系统/)
	assert.equal((labels.match(/"role":"radio"/g) || []).length, 2)

	const picker = ui.render('AppearancePicker', { mode: 'dark', onChange() {} })
	const pickerText = JSON.stringify(picker)
	assert.match(pickerText, /浅色/)
	assert.match(pickerText, /深色/)
	assert.doesNotMatch(pickerText, /跟随系统/)
	assert.equal((pickerText.match(/"role":"radio"/g) || []).length, 2)
})

test('shouldAutoOpen 严格守卫全新用户，老用户/已删历史/待迁移/跳过/高版本均不自动弹', () => {
	const client = loadClient()
	const base = {
		view: 'hall',
		overviewStatus: 'ready',
		source: 'overview',
		sessions: [],
		deletedSessions: [],
		topicsMigration: null,
		onboarding: { schemaVersion: 1, onboardingCompleted: false, skippedAt: '' },
		modal: false,
		busyId: '',
		autoChecked: false,
	}
	assert.equal(client.invoke('shouldAutoOpen', base), true)
	assert.equal(client.invoke('shouldAutoOpen', { ...base, sessions: [{ sessionId: 's1' }] }), false)
	assert.equal(client.invoke('shouldAutoOpen', { ...base, deletedSessions: [{ sessionId: 'd1' }] }), false)
	assert.equal(client.invoke('shouldAutoOpen', { ...base, topicsMigration: { pending: true } }), false)
	assert.equal(client.invoke('shouldAutoOpen', { ...base, source: 'roster' }), false)
	assert.equal(client.invoke('shouldAutoOpen', { ...base, source: 'sync' }), false)
	assert.equal(client.invoke('shouldAutoOpen', { ...base, view: 'master' }), false)
	assert.equal(client.invoke('shouldAutoOpen', { ...base, onboarding: { schemaVersion: 1, onboardingCompleted: true, skippedAt: '' } }), false)
	assert.equal(client.invoke('shouldAutoOpen', { ...base, onboarding: { schemaVersion: 1, onboardingCompleted: false, skippedAt: '2026-12-14T00:00:00.000Z' } }), false)
	assert.equal(client.invoke('shouldAutoOpen', { ...base, onboarding: { schemaVersion: 2, onboardingCompleted: false, skippedAt: '' } }), false)
	assert.equal(client.invoke('shouldAutoOpen', { ...base, autoChecked: true }), false)
})

test('引导 Step 3 deferOpenUntilPrompt 仅在 prompt 成功后切页，失败保留 sessionId 供手动继续', async () => {
	const opened = []
	const errors = []
	const client = loadClient({ fetch: async () => ({ ok: true, json: async () => ({ ok: true, replyStyle: 'balanced' }) }) })
	client.invoke('setHost', {
		sessions: {
			create: async () => 'sess-fail-1',
			get: () => ({
				prompt: async () => ({ ok: false, error: { message: '模型繁忙' } }),
			}),
		},
	})
	await assert.rejects(
		() => client.invoke(
			'startMasterSession',
			{ id: 'munger', name: '芒格', skill: 'munger-perspective' },
			{ replyStyle: 'balanced' },
			{ topic: '测试开场白', deferOpenUntilPrompt: true },
			() => {},
			(msg) => { if (msg) errors.push(msg) },
			(sid) => opened.push(sid),
		),
		(err) => err?.sessionId === 'sess-fail-1' && /模型繁忙/.test(err.message),
	)
	assert.deepEqual(opened, [])
	assert.ok(errors.some((m) => m.includes('模型繁忙')))

	client.invoke('setHost', {
		sessions: {
			create: async () => 'sess-ok-2',
			get: () => ({
				prompt: async () => ({ ok: true }),
				rename: async () => {},
			}),
		},
	})
	await client.invoke(
		'startMasterSession',
		{ id: 'munger', name: '芒格', skill: 'munger-perspective' },
		{ replyStyle: 'balanced' },
		{ topic: '测试开场白', deferOpenUntilPrompt: true },
		() => {},
		() => {},
		(sid) => opened.push(sid),
	)
	assert.deepEqual(opened, ['sess-ok-2'])
})

test('MasterDesk 与 CouncilHall 正确消费预填种子且保持推荐顺序，不自动发送', () => {
	const client = loadClient()
	const people = [
		{ id: 'frankl', name: '弗兰克尔', domain: 'psyche' },
		{ id: 'munger', name: '芒格', domain: 'wealth' },
		{ id: 'covey', name: '柯维', domain: 'cultivation' },
	]
	let started = null
	const councilTree = client.render('CouncilHall', {
		domains: [{ id: 'wealth', name: '财富' }, { id: 'cultivation', name: '修身' }, { id: 'psyche', name: '心理' }],
		people,
		initialParticipantIds: ['munger', 'covey', 'frankl'],
		initialTopic: '请从各自视角指出盲区',
		seedNonce: 101,
		onStart: (opts) => { started = opts },
	})
	const textarea = matches(councilTree, (n) => n.type === 'textarea' && n.props?.id === 'dsh-wh-council-topic')[0]
	assert.equal(textarea.props.value, '请从各自视角指出盲区')
	assert.equal(started, null)
	matches(councilTree, (n) => n.type === 'button' && n.children?.[0] === '开启多师议事')[0].props.onClick()
	assert.deepEqual(Array.from(started.participantIds), ['munger', 'covey', 'frankl'])

	const deskClient = loadClient()
	const deskTree = deskClient.render('MasterDesk', {
		master: { id: 'munger', name: '芒格', domain: 'wealth', domains: ['wealth'] },
		overview: { domains: [{ id: 'wealth', name: '财富' }] },
		deskSeed: { id: 'munger', topic: '反向拆解这个决定', nonce: 202 },
	})
	const input = matches(deskTree, (n) => n.type === 'textarea' && n.props?.id === 'dsh-wh-desk-topic')[0]
	assert.equal(input.props.value, '反向拆解这个决定')
})

test('首页对话引擎：输入问题推荐 1–4 位大师，选 1 位进领域打开大师，选多位进入多师议事', () => {
	const domains = [
		{ id: 'wealth', name: '财富', seal: '财' },
		{ id: 'craft', name: '创新', seal: '器' },
		{ id: 'cultivation', name: '认知', seal: '知' },
		{ id: 'management', name: '管理', seal: '管' },
	]
	const people = [
		{ id: 'steve-jobs', name: '乔布斯', domain: 'craft', who: '产品体验与做减法', helps: '砍掉冗余需求' },
		{ id: 'covey', name: '柯维', domain: 'cultivation', who: '轻重缓急与习惯', helps: '重排优先级' },
		{ id: 'munger', name: '芒格', domain: 'wealth', who: '逆向思考与避坑', helps: '找出决策盲区' },
		{ id: 'drucker', name: '彼得·德鲁克', domain: 'management', who: '管理效能与贡献', helps: '按成果定重点' },
	]
	let singleCall = null
	let startCouncilCall = null
	let councilSetupCall = null
	const client = loadClient()
	const props = {
		domains,
		people,
		onOpenSingle(id, topic) { singleCall = { id, topic } },
		onStartCouncil(ids, topic) { startCouncilCall = { ids, topic } },
		onOpenCouncil(ids, topic) { councilSetupCall = { ids, topic } },
	}
	const render = () => client.render('HomeAskEngine', props)
	const buttonText = (node) => (typeof node === 'string' ? node : (node?.children || []).map(buttonText).join(''))

	const dock = render()
	assert.equal(dock.props.className, 'dsh-wh-ask-dock')
	const textarea = matches(dock, (n) => n.type === 'textarea' && n.props?.id === 'dsh-wh-home-ask-input')[0]
	const question = '手里项目太多不知道先砍哪个功能，团队优先级也很乱'
	textarea.props.onChange({ target: { value: question } })
	matches(render(), (n) => n.type === 'button' && buttonText(n) === '推荐大师')[0].props.onClick()

	const afterRecommend = render()
	const cards = matches(afterRecommend, (n) => n.type === 'button' && n.props?.className?.includes('dsh-wh-ask-card'))
	assert.ok(cards.length >= 2 && cards.length <= 4)
	assert.equal(cards.filter((c) => c.props['aria-pressed']).length, 1)

	// 选 1 位 -> 进入领域内容打开大师
	const singleProceed = matches(afterRecommend, (n) => n.type === 'button' && n.props?.className === 'dsh-wh-primary' && buttonText(n).includes('进入「'))[0]
	assert.ok(singleProceed)
	singleProceed.props.onClick()
	assert.equal(singleCall.id, cards[0].props.key)
	assert.equal(singleCall.topic, question)
	assert.equal(startCouncilCall, null)

	// 再勾选第二位 -> 切换为直接进入多师对话，同时提供微调入口
	cards[1].props.onClick()
	const multiTree = render()
	const councilProceed = matches(multiTree, (n) => n.type === 'button' && n.props?.className === 'dsh-wh-primary' && buttonText(n).includes('进入多师对话'))[0]
	assert.ok(councilProceed)
	councilProceed.props.onClick()
	assert.deepEqual(Array.from(startCouncilCall.ids), [cards[0].props.key, cards[1].props.key])
	assert.equal(startCouncilCall.topic, question)

	const tweakBtn = matches(multiTree, (n) => n.type === 'button' && buttonText(n) === '去议事厅微调')[0]
	assert.ok(tweakBtn)
	tweakBtn.props.onClick()
	assert.deepEqual(Array.from(councilSetupCall.ids), [cards[0].props.key, cards[1].props.key])
})

test('首页对话引擎在 App 内联路由：单人打开大师所属领域案头，多人直接进入多师对话会话', async () => {
	const domains = [
		{ id: 'wealth', name: '财富', seal: '财', tint: '#e4d2a8', people: ['munger'] },
		{ id: 'craft', name: '创新', seal: '器', tint: '#8eb3da', people: ['steve-jobs'] },
	]
	const people = [
		{ id: 'munger', name: '芒格', skill: 'munger-perspective', domain: 'wealth', domains: ['wealth'], who: '逆向思考', helps: '拆盲区' },
		{ id: 'steve-jobs', name: '乔布斯', skill: 'steve-jobs-perspective', domain: 'craft', domains: ['craft'], who: '产品体验', helps: '砍需求' },
	]
	const prompts = []
	const client = loadClient({
		effects: true,
		fetch: async (route) => {
			if (String(route).includes('/overview')) {
				return { ok: true, json: async () => ({ ok: true, domains, people, sessions: [{ sessionId: 's1' }], deletedSessions: [], counts: {}, themeMode: 'dark', onboarding: { schemaVersion: 1, onboardingCompleted: true } }) }
			}
			if (String(route).includes('/master?id=')) {
				return { ok: true, json: async () => ({ ok: true, master: people[0], sessions: [], notes: [], memory: { content: '' } }) }
			}
			if (String(route).includes('/settings')) {
				return { ok: true, json: async () => ({ ok: true, replyStyle: 'balanced' }) }
			}
			return { ok: true, json: async () => ({ ok: true, hasUpdate: false }) }
		},
	})
	client.invoke('setHost', {
		sessions: {
			create: async () => 'council-from-home-1',
			binding: () => ({ session: { prompt: async (content) => { prompts.push(content[0].text); return { ok: true } }, rename: async () => {} } }),
		},
	})
	client.render('App')
	await client.flushEffects()

	const askNode = matches(client.render('App'), (n) => n.type && n.type.name === 'HomeAskEngine')[0]
	assert.ok(askNode)
	// 单人打开 -> 进入所属领域并打开大师案头
	askNode.props.onOpenSingle('munger', '帮我反向检查这个投资决策')
	const masterView = client.render('App')
	assert.ok(matches(masterView, (n) => n.type === 'h1' && n.children?.[0] === '芒格').length >= 1)
	assert.ok(matches(masterView, (n) => n.props?.className === 'dsh-wh-nav-domain' && n.children?.[0] === '财富').length === 1)

	// 多人打开 -> 直接发起多师议事并进入多师对话会话
	await askNode.props.onStartCouncil(['munger', 'steve-jobs'], '产品聚焦与商业风险如何权衡')
	const chatView = client.render('App')
	const embedded = matches(chatView, (n) => n.type && n.type.name === 'EmbeddedChat')[0]
	assert.ok(embedded)
	assert.equal(embedded.props.conversation.sessionId, 'council-from-home-1')
	assert.equal(embedded.props.conversation.isCouncil, true)
	assert.deepEqual(Array.from(embedded.props.conversation.participantNames), ['芒格', '乔布斯'])
	assert.equal(prompts.length, 1)
	assert.match(prompts[0], /^\/wisdom-hall munger-perspective steve-jobs-perspective\b/)

	// 可选微调入口 -> 进入多师议事页并带入种子
	askNode.props.onOpenCouncil(['munger', 'steve-jobs'], '产品聚焦与商业风险如何权衡')
	const councilView = client.render('App')
	const councilNode = matches(councilView, (n) => n.type && n.type.name === 'CouncilHall')[0]
	assert.ok(councilNode)
	assert.deepEqual(Array.from(councilNode.props.initialParticipantIds), ['munger', 'steve-jobs'])
	assert.equal(councilNode.props.initialTopic, '产品聚焦与商业风险如何权衡')
	client.unmount()
})

test('多师议事按领域分组展示小标题，并保持筛选与多选能力', () => {
	const client = loadClient()
	const domains = [
		{ id: 'psyche', name: '心理', seal: '心' },
		{ id: 'wealth', name: '财富', seal: '财' },
		{ id: 'craft', name: '创新', seal: '器' },
	]
	const people = [
		{ id: 'jung', name: '荣格', domain: 'psyche', domains: ['psyche'], who: '分析心理学', helps: '觉察情结' },
		{ id: 'munger', name: '芒格', domain: 'wealth', domains: ['wealth'], who: '逆向思考', helps: '找出盲区' },
		{ id: 'buffett', name: '巴菲特', domain: 'wealth', domains: ['wealth'], who: '价值投资', helps: '看生意质量' },
	]
	const tree = client.render('CouncilHall', { domains, people })
	const sections = matches(tree, (n) => n.type === 'section' && n.props?.className === 'dsh-wh-council-domain')
	assert.equal(sections.length, 2)
	const titles = matches(tree, (n) => n.type === 'h3' && n.props?.className === 'dsh-wh-council-domain-title')
	assert.equal(titles.length, 2)
	assert.match(JSON.stringify(titles[0]), /心理/)
	assert.match(JSON.stringify(titles[1]), /财富/)
	assert.match(JSON.stringify(titles[1]), /2 位/)
})

test('点击领域门牌与大师卡片触发翻牌动效，完成后再进入目标页，且尊重 reduced-motion', () => {
	const domains = [
		{ id: 'wealth', name: '财富', seal: '财', line: '逆向与长期复利', tint: '#e4d2a8', people: ['munger'] },
		{ id: 'psyche', name: '心理', seal: '心', line: '觉察情绪与关系', tint: '#b096c8', people: [] },
	]
	const people = [
		{ id: 'munger', name: '芒格', domain: 'wealth', who: '逆向思考', helps: '避坑', line: '先反过来想。' },
	]

	// 1) 领域门牌翻牌
	const openedDomains = []
	const doorClient = loadClient({ timers: true })
	const renderDoors = () => doorClient.render('Doors', {
		domains,
		people,
		resolvedTheme: 'dark',
		flipDurationMs: 420,
		onOpen(id) { openedDomains.push(id) },
		onNuwa() {},
		onNuwaImport() {},
	})
	const doorNodes = () => matches(renderDoors(), (n) => n.type && n.type.name === 'Door')
	doorNodes()[0].props.onOpen('wealth')
	const flippingTree = renderDoors()
	assert.match(flippingTree.props.className, /\bhas-flipping\b/)
	const wealthDoor = matches(flippingTree, (n) => n.type && n.type.name === 'Door' && n.props.domain.id === 'wealth')[0]
	assert.equal(wealthDoor.props.flipping, true)
	assert.equal(openedDomains.length, 0)
	// 翻牌期间再次点击其他门牌不重复触发
	doorNodes()[1].props.onOpen('psyche')
	doorClient.runTimers()
	assert.deepEqual(openedDomains, ['wealth'])

	// 2) 大师卡片翻牌
	const openedMasters = []
	const rosterClient = loadClient({ timers: true })
	const renderRoster = () => rosterClient.render('Roster', {
		domain: domains[0],
		people,
		counts: {},
		flipDurationMs: 420,
		onSelectMaster(item) { openedMasters.push(item.id) },
	})
	const cardBtn = () => matches(renderRoster(), (n) => n.type === 'button' && n.props?.className?.includes('dsh-wh-card'))[0]
	assert.ok(matches(renderRoster(), (n) => n.props?.className === 'dsh-wh-card-back').length === 1)
	cardBtn().props.onClick()
	const flippingRoster = renderRoster()
	assert.match(flippingRoster.props.className, /\bhas-flipping\b/)
	assert.match(cardBtn().props.className, /\bis-flipping\b/)
	assert.equal(openedMasters.length, 0)
	rosterClient.runTimers()
	assert.deepEqual(openedMasters, ['munger'])

	// 3) prefers-reduced-motion: reduce 立即跳转不等待翻牌定时器
	const reducedOpened = []
	const reducedClient = loadClient({
		timers: true,
		matchMedia: (query) => ({ matches: String(query).includes('prefers-reduced-motion') }),
	})
	const reducedTree = reducedClient.render('Roster', {
		domain: domains[0],
		people,
		counts: {},
		flipDurationMs: 420,
		onSelectMaster(item) { reducedOpened.push(item.id) },
	})
	matches(reducedTree, (n) => n.type === 'button' && n.props?.className?.includes('dsh-wh-card'))[0].props.onClick()
	assert.deepEqual(reducedOpened, ['munger'])
	assert.equal(reducedClient.timerCount(), 0)

	// 4) CSS 包含从右往左 3D 翻牌过渡与无障碍降级
	const css = doorClient.css()
	assert.match(css, /rotateY\(-180deg\)/)
	assert.match(css, /transform-style:preserve-3d/)
	assert.match(css, /backface-visibility:hidden/)
	assert.match(css, /--wh-bottom-dock:calc\(4px \+ env\(safe-area-inset-bottom\)\)/)
	assert.match(css, /\.dsh-wh-ask-dock\{position:sticky;bottom:var\(--wh-bottom-dock\);/)
	assert.match(css, /\.dsh-wh-global-fab\{position:fixed;right:24px;bottom:var\(--wh-bottom-dock\);/)
	assert.match(css, /\.dsh-wh-hall-bottom\{position:sticky;bottom:var\(--wh-bottom-dock\);.*align-items:end;/)
	assert.match(css, /\.dsh-wh-ask-results\{position:absolute;left:0;right:0;bottom:calc\(100% \+ 12px\);/)
})

test('单师对话与多师议事支持按需读取大师扩展资料，取消一律跳过与只对话模式内部提示', async () => {
	const prompts = []
	const client = loadClient({ fetch: async (route) => ({ ok: true, json: async () => route.endsWith('/settings') ? { replyStyle: 'balanced' } : { ok: true } }) })
	client.invoke('setHost', { sessions: { create: async () => 'on-demand-session', binding: () => ({ session: { prompt: async (content) => { prompts.push(content[0].text); return { ok: true } } } }) } })
	const first = { id: 'munger', name: '芒格', skill: 'munger-perspective' }
	const second = { id: 'bezos', name: '贝索斯', skill: 'bezos-perspective' }
	const overview = {
		skillsDir: '/opt/wisdom-hall/skills',
		customSkillsDir: '/Users/demo/.dsh/dsh-wisdom-hall/skills',
	}
	await client.invoke('startMasterSession', first, overview, { topic: '评估是否要重仓这家公司' }, () => {}, () => {})
	await client.invoke('startCouncilSession', [first, second], overview, { topic: '该保守防守还是重注投入？' }, () => {}, () => {})
	assert.equal(prompts.length, 2)

	// 保留 /wisdom-hall 统一入口，取消“只对话模式”和“步骤在本次跳过”
	for (const prompt of prompts) {
		assert.match(prompt, /^\/wisdom-hall /)
		assert.doesNotMatch(prompt, /只对话模式/)
		assert.doesNotMatch(prompt, /步骤在本次跳过/)
		assert.match(prompt, /扩展资料按需读取/)
		assert.match(prompt, /references\//)
		assert.match(prompt, /说明具体局限/)
		assert.match(prompt, /不要调用 plugin_manager/)
	}
	// 单师包含同级 references 目录路径，且不读取无关大师
	assert.match(prompts[0], /\/opt\/wisdom-hall\/skills\/wisdom-hall\/masters\/munger-perspective\/references\//)
	assert.match(prompts[0], /不读取无关大师/)
	// 多师明确不加载未参会大师
	assert.match(prompts[1], /不加载未参会大师/)

	// 路由 Skill 同步更新
	const routerSkill = await readFile(new URL('../skills/wisdom-hall/SKILL.md', import.meta.url), 'utf8')
	assert.doesNotMatch(routerSkill, /默认跳过/)
	assert.match(routerSkill, /按需读取扩展资料/)
	assert.match(routerSkill, /按需读取各成员扩展资料/)
	assert.match(routerSkill, /说明具体局限/)
})

test('系统设置页支持预配置默认回答模型与联网搜索开关，并持久化保存', async () => {
	const writes = []
	const state = { replyStyle: 'balanced', themeMode: 'dark', agentPreset: 'standard', webSearchEnabled: false }
	const client = loadClient({
		effects: true,
		fetch: async (_route, init) => {
			if (init && init.body) {
				const patch = JSON.parse(init.body)
				writes.push(patch)
				Object.assign(state, patch)
			}
			return { ok: true, json: async () => ({ ok: true, ...state }) }
		},
	})
	const render = () => client.render('SystemSettings', { directory: '/tmp/records', onStyleSaved() {}, onDirectorySaved() {} })
	render()
	await client.flushEffects()

	const modelGroup = matches(render(), (n) => n.props?.role === 'radiogroup' && n.props?.['aria-label'] === '默认回答模型')[0]
	assert.ok(modelGroup)
	const codexBtn = matches(modelGroup, (n) => n.type === 'button' && JSON.stringify(n).includes('Codex'))[0]
	await codexBtn.props.onClick()
	const searchSwitch = matches(render(), (n) => n.type && n.type.name === 'WebSearchToggle')[0]
	assert.equal(searchSwitch.props.enabled, false)
	await searchSwitch.props.onChange(true)

	assert.deepEqual(writes, [{ agentPreset: 'aio-codex' }, { webSearchEnabled: true }])
	const updatedSwitch = matches(render(), (n) => n.type && n.type.name === 'WebSearchToggle')[0]
	assert.equal(updatedSwitch.props.enabled, true)
	client.unmount()
})

test('输入框内置回答模型与联网搜索控件，单师/多师/续聊按开关注入策略且不污染历史消息', async () => {
	// 1) HomeAskEngine、MasterDesk、CouncilHall 均在输入框容器内置模型选择器与联网开关
	const domain = { id: 'wealth', name: '财富', seal: '财' }
	const master = { id: 'munger', name: '芒格', skill: 'munger-perspective', domain: 'wealth', domains: ['wealth'] }

	const homeClient = loadClient()
	let homeModel = 'standard'
	let homeSearch = false
	const homeTree = homeClient.render('HomeAskEngine', {
		domains: [domain],
		people: [master],
		agentPreset: homeModel,
		onChangeAgentPreset(v) { homeModel = v },
		webSearchEnabled: homeSearch,
		onChangeWebSearch(v) { homeSearch = v },
	})
	const homeBar = matches(homeTree, (n) => n.props?.className === 'dsh-wh-ask-bar')[0]
	const homeModelPicker = matches(homeBar, (n) => n.type && n.type.name === 'AgentModePicker')[0]
	const homeSearchToggle = matches(homeBar, (n) => n.type && n.type.name === 'WebSearchToggle')[0]
	assert.ok(homeModelPicker && homeModelPicker.props.compact === true)
	assert.ok(homeSearchToggle && homeSearchToggle.props.compact === true)

	const deskClient = loadClient()
	const deskTree = deskClient.render('MasterDesk', {
		master,
		overview: { domains: [domain] },
		agentPreset: 'aio-cursor',
		onChangeAgentPreset() {},
		webSearchEnabled: true,
		onChangeWebSearch() {},
	})
	const deskBottom = matches(deskTree, (n) => n.props?.className === 'dsh-wh-hall-bottom')[0]
	assert.ok(deskBottom)
	const deskBar = matches(deskBottom, (n) => n.props?.className?.includes('dsh-wh-ask-bar'))[0]
	assert.ok(deskBar)
	assert.equal(matches(deskBar, (n) => n.type && n.type.name === 'AgentModePicker')[0].props.value, 'aio-cursor')
	assert.equal(matches(deskBar, (n) => n.type && n.type.name === 'WebSearchToggle')[0].props.enabled, true)

	const councilClient = loadClient()
	const councilTree = councilClient.render('CouncilHall', {
		domains: [domain],
		people: [master],
		agentPreset: 'aio-claude-code',
		onChangeAgentPreset() {},
		webSearchEnabled: false,
		onChangeWebSearch() {},
	})
	const councilFilter = matches(councilTree, (n) => n.props?.className?.includes('dsh-wh-council-filter'))[0]
	assert.ok(councilFilter)
	const filterControls = councilFilter.children.filter(Boolean)
	assert.equal(filterControls[0].type, 'select')
	assert.equal(filterControls[1].type, 'input')
	assert.match(councilClient.css(), /\.dsh-wh-council-filter input\[type=search\]\{flex:0 0 280px;width:280px;/)

	const councilBottom = matches(councilTree, (n) => n.props?.className === 'dsh-wh-hall-bottom')[0]
	assert.ok(councilBottom)
	const councilBar = matches(councilBottom, (n) => n.props?.className?.includes('dsh-wh-ask-bar'))[0]
	assert.ok(councilBar)
	assert.equal(matches(councilBar, (n) => n.type && n.type.name === 'AgentModePicker')[0].props.value, 'aio-claude-code')
	assert.equal(matches(councilBar, (n) => n.type && n.type.name === 'WebSearchToggle')[0].props.enabled, false)

	// 2) EmbeddedChat 在续聊输入栏内置只读模型徽标与可实时切换的联网搜索开关
	const sent = []
	const chatClient = loadClient()
	const renderChat = () => chatClient.render('EmbeddedChat', {
		conversation: { sessionId: 's-chat', masterId: 'munger', masterName: '芒格', agentPreset: 'aio-codex', webSearchEnabled: false },
		onSend: (text, opts) => { sent.push({ text, opts }) },
	})
	const chatTree = renderChat()
	assert.equal(matches(chatTree, (n) => n.props?.className === 'dsh-wh-inline-meta').length, 0)
	assert.doesNotMatch(JSON.stringify(chatTree), /对话由智囊团插件保存在本地目录/)
	const chatComposer = matches(chatTree, (n) => n.props?.className === 'dsh-wh-inline-composer')[0]
	assert.match(JSON.stringify(chatComposer), /Codex/)
	const chatSwitch = matches(chatComposer, (n) => n.type && n.type.name === 'WebSearchToggle')[0]
	assert.equal(chatSwitch.props.enabled, false)
	chatSwitch.props.onChange(true)
	matches(renderChat(), (n) => n.type === 'textarea')[0].props.onChange({ target: { value: '查一下最新财报' } })
	await matches(renderChat(), (n) => n.type === 'button' && n.children?.[0] === '发送')[0].props.onClick()
	assert.deepEqual(JSON.parse(JSON.stringify(sent)), [{ text: '查一下最新财报', opts: { webSearchEnabled: true } }])

	// 3) Prompt 注入随开关切换，且在历史消息显示时完全剥离，不影响女娲提炼
	const prompts = []
	const promptClient = loadClient({
		fetch: async () => ({ ok: true, json: async () => ({ ok: true, replyStyle: 'balanced', webSearchEnabled: false }) }),
	})
	promptClient.invoke('setHost', {
		sessions: {
			create: async () => 's-web-search',
			binding: () => ({ session: { prompt: async (content) => { prompts.push(content[0].text); return { ok: true } }, rename: async () => {} } }),
		},
	})
	await promptClient.invoke('startMasterSession', master, {}, { topic: '评估这家公司', webSearchEnabled: true }, () => {}, () => {})
	await promptClient.invoke('sendConversationMessage', 's-web-search', '继续追问最新动态', { webSearchEnabled: false })
	await promptClient.invoke('sendConversationMessage', 's-web-search', '请联网核对财报', { webSearchEnabled: true })
	assert.match(prompts[0], /联网搜索：已开启/)
	assert.match(prompts[1], /联网搜索：已关闭/)
	assert.match(prompts[2], /联网搜索：已开启/)

	const visible = promptClient.invoke('conversationMessages', {
		messages: [
			{ role: 'user', isOpening: true, text: prompts[0] },
			{ role: 'user', isOpening: false, text: prompts[1] },
			{ role: 'user', isOpening: false, text: prompts[2] },
		],
	}, { sessionId: 's-web-search' })
	assert.deepEqual(Array.from(visible, (m) => m.text), ['评估这家公司', '继续追问最新动态', '请联网核对财报'])
})

test('联网搜索默认开关可反复启停且兼容未重启后端，Switch 控件/精简文案/扁平存储区与统一关闭图标生效', async () => {
	// 1) WebSearchToggle 使用 Switch 轨道+滑块，开启态带 is-on
	const ui = loadClient()
	const offTree = ui.render('WebSearchToggle', { enabled: false, compact: true, onChange() {} })
	const onTree = ui.render('WebSearchToggle', { enabled: true, compact: true, onChange() {} })
	assert.equal(matches(offTree, (n) => n.props?.className === 'dsh-wh-switch-track').length, 1)
	assert.equal(matches(offTree, (n) => n.props?.className === 'dsh-wh-switch-thumb').length, 1)
	assert.equal(matches(onTree, (n) => n.props?.className === 'dsh-wh-switch-track is-on').length, 1)

	// 2) Modal 关闭按钮统一使用 20px SVG 图标与 .dsh-wh-close-btn
	const modalTree = ui.render('Modal', { title: '系统设置', onClose() {} })
	const closeBtn = matches(modalTree, (n) => n.props?.['aria-label'] === '关闭弹窗')[0]
	assert.ok(closeBtn && closeBtn.props.className.includes('dsh-wh-close-btn'))
	const closeSvg = matches(closeBtn, (n) => n.type === 'svg')[0]
	assert.equal(closeSvg.props.width, 20)
	assert.equal(closeSvg.props.height, 20)

	// 3) SystemSettings 去掉多余已保存/默认开启提示，存储区扁平化，开关可连续 开→关→开
	const state = { replyStyle: 'balanced', themeMode: 'dark', agentPreset: 'standard', webSearchEnabled: false }
	const settingsClient = loadClient({
		effects: true,
		fetch: async (_route, init) => {
			if (init && init.body) Object.assign(state, JSON.parse(init.body))
			return { ok: true, json: async () => ({ ok: true, ...state }) }
		},
	})
	const renderSettings = () => settingsClient.render('SystemSettings', { directory: '/tmp/records', onStyleSaved() {}, onDirectorySaved() {} })
	renderSettings()
	await settingsClient.flushEffects()

	const styleRadios = matches(renderSettings(), (n) => n.type === 'input' && n.props?.type === 'radio')
	await styleRadios[2].props.onChange()
	assert.doesNotMatch(JSON.stringify(renderSettings()), /已保存，将用于新对话及已有对话的后续回复/)

	const getToggle = () => matches(renderSettings(), (n) => n.type && n.type.name === 'WebSearchToggle')[0]
	await getToggle().props.onChange(true)
	assert.equal(getToggle().props.enabled, true)
	assert.doesNotMatch(JSON.stringify(renderSettings()), /已默认开启联网搜索，问答页仍可按需单次关闭/)
	await getToggle().props.onChange(false)
	assert.equal(getToggle().props.enabled, false)
	await getToggle().props.onChange(true)
	assert.equal(getToggle().props.enabled, true)

	const storageNode = matches(renderSettings(), (n) => n.type && n.type.name === 'StorageSettings')[0]
	assert.equal(storageNode.props.flat, true)
	assert.equal(storageNode.props.hideTitle, true)
	const flatStorageTree = ui.render('StorageSettings', { directory: '/tmp/records', flat: true, hideTitle: true, onSaved() {} })
	assert.ok(flatStorageTree.props.className.includes('is-flat'))
	assert.doesNotMatch(JSON.stringify(flatStorageTree), /对话记录保存位置/)
	settingsClient.unmount()

	// 4) 即使后端未重启（/overview 无 webSearchEnabled 且 POST /settings 报 bad-settings-patch），App 内开关也不会卡死在关闭态
	const store = new Map()
	const localStorage = {
		getItem: (k) => (store.has(k) ? store.get(k) : null),
		setItem: (k, v) => store.set(k, String(v)),
		removeItem: (k) => store.delete(k),
	}
	const appClient = loadClient({
		effects: true,
		localStorage,
		fetch: async (route, init) => {
			if (route.includes('/overview')) {
				return {
					ok: true,
					json: async () => ({
						ok: true,
						version: '0.5.0',
						replyStyle: 'balanced',
						themeMode: 'dark',
						onboarding: { schemaVersion: 1, onboardingCompleted: true },
						domains: [{ id: 'wealth', name: '财富', seal: '财', people: ['munger'] }],
						people: [{ id: 'munger', name: '芒格', skill: 'munger-perspective', domain: 'wealth' }],
						helpers: [],
						sessions: [],
						deletedSessions: [],
					}),
				}
			}
			if (route.includes('/settings') && init && init.method === 'POST') {
				return { ok: false, status: 400, json: async () => ({ ok: false, error: 'bad-settings-patch', message: '包含不支持的设置字段。' }) }
			}
			return { ok: true, json: async () => ({ ok: true }) }
		},
	})
	const renderApp = () => appClient.render('App')
	renderApp()
	await appClient.flushEffects()
	const settingsBtn = matches(renderApp(), (n) => n.props?.className?.includes('dsh-wh-settings-btn'))[0]
	settingsBtn.props.onClick()
	const getSys = () => matches(renderApp(), (n) => n.type && n.type.name === 'SystemSettings')[0]
	assert.equal(getSys().props.webSearchEnabled, false)
	await getSys().props.onWebSearchChange(true)
	assert.equal(getSys().props.webSearchEnabled, true)
	await getSys().props.onWebSearchChange(false)
	assert.equal(getSys().props.webSearchEnabled, false)
	await getSys().props.onWebSearchChange(true)
	assert.equal(getSys().props.webSearchEnabled, true)
	assert.equal(store.get('dsh-wisdom-hall:web-search:v1'), 'true')
	appClient.unmount()
})

test('大师详情页方案 B：极简名片、四页签自动落点、去重精读与破冰问题直填底部悬浮框', async () => {
	const dupDesc = 'Andrej Karpathy 的思维框架与表达方式。基于 20+ 篇博文、16 段深度访谈、100+ 条 X 帖子的系统蒸馏，提炼 6 个核心心智模型、8 条决策启发式、完整的中文输出适配和经典句式速查。用途：作为你的 AI 与学习思维顾问，从第一性原理拆解复杂系统。'
	const karpathy = {
		id: 'karpathy',
		name: 'Andrej Karpathy',
		domain: 'craft',
		domains: ['craft'],
		custom: true,
		source: { type: 'imported' },
		line: '点击下方开始一场对话。',
		who: dupDesc,
		helps: dupDesc,
		profile: {
			overview: dupDesc,
			goodAt: ['从零构建理解系统', '学习路径与注意力分配'],
			questionExamples: ['我想系统学 LLM，应该按什么顺序从零复现？'],
		},
	}

	// 1) 0 场对话时默认落在「大师档案」，禁显兜底句并去重 who/helps，点击破冰问题直填底部悬浮框
	const zeroClient = loadClient({
		effects: true,
		fetch: async (route) => {
			if (route.includes('/master?id=')) return { ok: true, json: async () => ({ ok: true, sessions: [], notes: [], memory: '' }) }
			return { ok: true, json: async () => ({ ok: true }) }
		},
	})
	const renderZero = () => zeroClient.render('MasterDesk', {
		master: karpathy,
		overview: { domains: [{ id: 'craft', name: '创新' }] },
		agentPreset: 'standard',
		webSearchEnabled: true,
		onChangeAgentPreset() {},
		onChangeWebSearch() {},
	})
	renderZero()
	await zeroClient.flushEffects()
	const zeroTree = renderZero()
	const tabButtons = matches(zeroTree, (n) => n.props?.role === 'tab')
	assert.deepEqual(tabButtons.map((b) => b.children.join('')), ['大师档案', '历史对话（0）', '沉淀笔记（0）', '长期记忆卡'])
	assert.equal(tabButtons[0].props['aria-selected'], true)
	const heroMeta = matches(zeroTree, (n) => n.props?.className === 'dsh-wh-hero-meta')[0]
	assert.ok(heroMeta)
	assert.doesNotMatch(JSON.stringify(heroMeta), /点击下方开始一场对话/)
	assert.match(JSON.stringify(heroMeta), /创新 · 导入 · 未验证/)
	const mainSection = matches(zeroTree, (n) => n.props?.className === 'dsh-wh-archive-main')[0]
	assert.ok(mainSection)
	const mainText = JSON.stringify(mainSection)
	assert.doesNotMatch(mainText, /点击下方开始一场对话/)
	assert.equal(mainText.split('基于 20+ 篇博文').length - 1, 1)

	const chips = matches(zeroTree, (n) => n.props?.className === 'dsh-wh-prompt-chip')
	assert.ok(chips.length >= 1)
	chips[0].props.onClick()
	const topicAfterChip = matches(renderZero(), (n) => n.type === 'textarea' && n.props?.id === 'dsh-wh-desk-topic')[0]
	assert.equal(topicAfterChip.props.value, '我想系统学 LLM，应该按什么顺序从零复现？')
	zeroClient.unmount()

	// 2) 已有对话时默认落在「历史对话」，点击「+ 带入前情」在底部上下文托盘出现可移除芯片，按钮切换为「带前情请教」
	const withHistoryClient = loadClient({
		effects: true,
		fetch: async (route) => {
			if (route.includes('/master?id=')) {
				return {
					ok: true,
					json: async () => ({
						ok: true,
						sessions: [{ sessionId: 's-k1', title: 'Zero to Hero 学习观', date: '2026-12-22', preview: '从零写出来才算真懂', turns: 1, dshExists: true }],
						notes: [],
						memory: { content: '长期记忆：偏爱从零手写验证。', absPath: '/tmp/mem.md' },
					}),
				}
			}
			if (route.includes('/transcript')) {
				return { ok: true, json: async () => ({ ok: true, transcript: { sessionId: 's-k1', title: 'Zero to Hero 学习观', messages: [], dshExists: true, archiveAbsPath: '/tmp/k1.md' } }) }
			}
			return { ok: true, json: async () => ({ ok: true }) }
		},
	})
	const renderHist = () => withHistoryClient.render('MasterDesk', {
		master: karpathy,
		overview: { domains: [{ id: 'craft', name: '创新' }] },
		agentPreset: 'standard',
		webSearchEnabled: false,
		onChangeAgentPreset() {},
		onChangeWebSearch() {},
	})
	renderHist()
	await withHistoryClient.flushEffects()
	const histTree = renderHist()
	const histTabs = matches(histTree, (n) => n.props?.role === 'tab')
	assert.equal(histTabs[1].props['aria-selected'], true)
	assert.equal(matches(histTree, (n) => n.props?.className === 'dsh-wh-ctx-tray').length, 1)
	const attachBtn = matches(histTree, (n) => n.type === 'button' && n.children?.[0] === '+ 带入前情')[0]
	assert.ok(attachBtn)
	attachBtn.props.onClick({ stopPropagation() {} })
	const afterAttach = renderHist()
	assert.equal(matches(afterAttach, (n) => n.props?.className === 'dsh-wh-ctx-chip is-attach').length, 1)
	assert.equal(matches(afterAttach, (n) => n.type === 'button' && n.children?.[0] === '带前情请教').length, 1)
	withHistoryClient.unmount()

	// 3) 长期记忆卡页签去掉「填入建议模板」，空数据及未修改时禁用「保存记忆卡」，编辑后启用，保存后重新禁用
	let savedMem = ''
	const memClient = loadClient({
		effects: true,
		fetch: async (route, init) => {
			if (route.includes('/master?id=')) {
				return { ok: true, json: async () => ({ ok: true, sessions: [], notes: [], memory: savedMem ? { content: savedMem, absPath: '/tmp/mem.md' } : { content: '', absPath: '/tmp/mem.md' } }) }
			}
			if (route.includes('/memory') && init && init.method === 'POST') {
				savedMem = JSON.parse(init.body).content.trim()
				return { ok: true, json: async () => ({ ok: true, memory: { content: savedMem, absPath: '/tmp/mem.md' } }) }
			}
			return { ok: true, json: async () => ({ ok: true }) }
		},
	})
	const renderMem = () => memClient.render('MasterDesk', {
		master: karpathy,
		overview: { domains: [{ id: 'craft', name: '创新' }] },
		onDataChanged() {},
	})
	renderMem()
	await memClient.flushEffects()
	matches(renderMem(), (n) => n.props?.role === 'tab' && n.children?.[0] === '长期记忆卡')[0].props.onClick()
	const memTreeEmpty = renderMem()
	assert.equal(matches(memTreeEmpty, (n) => n.children?.[0] === '填入建议模板').length, 0)
	const getSaveBtn = () => matches(renderMem(), (n) => n.type === 'button' && n.children?.[0] === '保存记忆卡')[0]
	const getMemArea = () => matches(renderMem(), (n) => n.type === 'textarea' && n.props?.rows === 14)[0]
	assert.equal(getSaveBtn().props.disabled, true)
	getMemArea().props.onChange({ target: { value: '   ' } })
	assert.equal(getSaveBtn().props.disabled, true)
	getMemArea().props.onChange({ target: { value: '偏爱从零复现最小系统' } })
	assert.equal(getSaveBtn().props.disabled, false)
	await getSaveBtn().props.onClick()
	await memClient.flushEffects()
	assert.equal(savedMem, '偏爱从零复现最小系统')
	assert.equal(getSaveBtn().props.disabled, true)
	getMemArea().props.onChange({ target: { value: '偏爱从零复现最小系统并验证梯度' } })
	assert.equal(getSaveBtn().props.disabled, false)
	memClient.unmount()
})
