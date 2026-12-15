/**
 * M2 定向修复验收：浅色/深色五域卡满铺截图 + 新手引导偏好选择零 undefined。
 * Playwright 装在系统临时目录，截图写入 topics/智囊团/outputs/m2-preview/。
 */
import { createServer } from 'node:http'
import { mkdtempSync, rmSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const roster = JSON.parse(readFileSync(path.join(root, 'roster.json'), 'utf8'))
const outDir = path.join(
	os.homedir(),
	"Documents/00 Yvonne'home/topics/智囊团/outputs/m2-preview",
)
mkdirSync(outDir, { recursive: true })

let clientSource = readFileSync(path.join(root, 'client.js'), 'utf8')
clientSource = clientSource.replace(
	"return { name: 'dsh-wisdom-hall', CSS, AddMaster, NuwaDoor, Roster, inject: ['slots', 'sessions'], apply: apply };",
	"return { name: 'dsh-wisdom-hall', CSS, App, ThemeToggle, AppearancePicker, SystemSettings, OnboardingWizard, readThemeMode, resolveTheme, inject: ['slots', 'sessions'], apply: apply };",
)

const domainsJson = JSON.stringify(roster.domains || [])
const peopleJson = JSON.stringify((roster.people || []).map((person) => ({
	id: person.id,
	name: person.name,
	domain: person.domain,
	seal: person.seal,
	line: person.line,
	active: person.active !== false,
	removed: false,
	helper: false,
	source: person.source || { validation: 'recorded' },
})))

const harnessHtml = `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"/><title>wisdom-m2-fix</title>
<style>html,body,#root{margin:0;min-height:100%;}body{background:#111;font-family:serif}</style>
</head>
<body>
<div id="root"></div>
<script crossorigin src="https://unpkg.com/react@18.3.1/umd/react.development.js"></script>
<script crossorigin src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.development.js"></script>
<script>
window.__SMOKE__ = { consoleErrors: [], pageErrors: [] };
window.addEventListener('error', function (e) {
  window.__SMOKE__.pageErrors.push(String((e && e.message) || e));
});
window.addEventListener('unhandledrejection', function (e) {
  window.__SMOKE__.pageErrors.push(String((e && e.reason) || e));
});
(function () {
  var orig = console.error;
  console.error = function () {
    var text = Array.prototype.slice.call(arguments).map(String).join(' ');
    if (!/Download the React DevTools|ReactDOM.render is no longer supported|Warning:/.test(text)) {
      window.__SMOKE__.consoleErrors.push(text);
    }
    return orig.apply(console, arguments);
  };
})();
window.__ROSTER__ = { domains: ${domainsJson}, people: ${peopleJson} };
window.__nativeFetch = window.fetch.bind(window);
window.fetch = async function (url, init) {
  var u = String(url);
  var method = (init && init.method) || 'GET';
  var body = null;
  try { body = init && init.body ? JSON.parse(init.body) : null; } catch (_) {}
  function ok(data) { return { ok: true, status: 200, json: async function () { return data; } }; }
  if (u.indexOf('/door') >= 0) {
    var idMatch = u.match(/[?&]id=([^&]+)/);
    var id = idMatch ? decodeURIComponent(idMatch[1]) : '';
    var themeMatch = u.match(/[?&]theme=([^&]+)/);
    var theme = themeMatch ? decodeURIComponent(themeMatch[1]) : '';
    var vMatch = u.match(/[?&]v=([^&]+)/);
    var doorUrl = '/door?id=' + encodeURIComponent(id);
    if (theme) doorUrl += '&theme=' + encodeURIComponent(theme);
    if (vMatch) doorUrl += '&v=' + encodeURIComponent(vMatch[1]);
    return window.__nativeFetch(doorUrl);
  }
  if (u.indexOf('/update-check') >= 0) return ok({ ok: true, hasUpdate: false });
  if (u.indexOf('/settings') >= 0) {
    if (method === 'POST' && body && body.themeMode) {
      localStorage.setItem('dsh-wisdom-hall:theme:v1', body.themeMode);
    }
    var theme = localStorage.getItem('dsh-wisdom-hall:theme:v1') || 'dark';
    return ok({
      ok: true, version: '0.2.0', replyStyle: 'balanced', transcriptsDir: '/tmp/smoke',
      themeMode: theme,
      onboarding: { schemaVersion: 1, onboardingCompleted: true, skippedAt: '', habitProfile: { q1:'', q2:'', q3:'', freeIssue:'' }, recommendedMasters: [] }
    });
  }
  var theme2 = localStorage.getItem('dsh-wisdom-hall:theme:v1') || 'dark';
  return ok({
    ok: true, version: '0.2.0',
    domains: window.__ROSTER__.domains,
    people: window.__ROSTER__.people,
    sessions: [], deletedSessions: [],
    topicsMigration: null, themeMode: theme2, replyStyle: 'balanced',
    transcriptsDir: '/tmp/smoke', notes: [], skillsDir: '', rosterFile: '',
    topicsRoot: '', hallDir: '', memoriesDir: '', syncedCount: 0, storageError: '',
    onboarding: { schemaVersion: 1, onboardingCompleted: true, skippedAt: '', habitProfile: { q1:'', q2:'', q3:'', freeIssue:'' }, recommendedMasters: [] }
  });
};
window.__ModuleLoader__ = {
  load: function (mod) {
    window.__WH__ = mod.factory(function (name) {
      if (name === 'react') return window.React;
      throw new Error('unexpected ' + name);
    });
  }
};
</script>
<script src="/client.js"></script>
<script>
(function () {
  var React = window.React;
  var ReactDOM = window.ReactDOM;
  var WH = window.__WH__;
  var style = document.createElement('style');
  style.textContent = WH.CSS || '';
  document.head.appendChild(style);
  var rootApi = null;
  function ensureRoot() {
    var host = document.getElementById('root');
    host.innerHTML = '';
    var node = document.createElement('div');
    host.appendChild(node);
    rootApi = ReactDOM.createRoot(node);
    return rootApi;
  }
  window.__smokeMountApp = function () {
    ensureRoot().render(React.createElement(WH.App));
  };
  window.__smokeMountOnboarding = function (step) {
    function Host() {
      var mode = React.useState(localStorage.getItem('dsh-wisdom-hall:theme:v1') || 'light');
      var styleState = React.useState('balanced');
      var draft = React.useState({ q1: 'decision_work', q2: 'direct_critique', q3: 'concrete_blocker', freeIssue: '项目太多不知先砍哪个' });
      return React.createElement('div', { className: 'dsh-wh', 'data-theme-mode': mode[0], 'data-theme': mode[0] === 'light' ? 'light' : 'dark' },
        React.createElement(WH.OnboardingWizard, {
          themeMode: mode[0],
          onThemeModeChange: function (m) { mode[1](m); localStorage.setItem('dsh-wisdom-hall:theme:v1', m); },
          replyStyle: styleState[0],
          onReplyStyleChange: function (v) { styleState[1](v); },
          directory: '/tmp/smoke',
          onDirectorySaved: function () {},
          storageError: '',
          overview: { people: window.__ROSTER__.people, domains: window.__ROSTER__.domains },
          draft: draft[0],
          onDraftChange: function (next) { draft[1](next); },
          onDismiss: function () {},
          onComplete: async function () { return {}; },
          onOpenChat: async function () {},
          hasSavedProfile: false,
          initialStep: step || 2,
        }));
    }
    ensureRoot().render(React.createElement(Host));
  };
  window.__smokeReady = true;
})();
</script>
</body>
</html>`

async function ensurePlaywright(tmp) {
	let r = spawnSync('npm', ['init', '-y'], { cwd: tmp, encoding: 'utf8' })
	if (r.status !== 0) throw new Error('npm init failed: ' + r.stderr)
	r = spawnSync('npm', ['install', 'playwright@1.49.1', '--no-save', '--no-package-lock'], {
		cwd: tmp,
		encoding: 'utf8',
		timeout: 180000,
	})
	if (r.status !== 0) throw new Error('install playwright failed: ' + (r.stderr || r.stdout))
	r = spawnSync(process.execPath, [path.join(tmp, 'node_modules/playwright/cli.js'), 'install', 'chromium'], {
		cwd: tmp,
		encoding: 'utf8',
		timeout: 300000,
	})
	if (r.status !== 0) {
		r = spawnSync('npx', ['playwright', 'install', 'chromium'], { cwd: tmp, encoding: 'utf8', timeout: 300000 })
		if (r.status !== 0) throw new Error('chromium install failed: ' + (r.stderr || r.stdout))
	}
	return pathToFileURL(path.join(tmp, 'node_modules/playwright/index.mjs')).href
}

function contentType(filePath) {
	if (filePath.endsWith('.js')) return 'application/javascript; charset=utf-8'
	if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg')) return 'image/jpeg'
	if (filePath.endsWith('.webp')) return 'image/webp'
	if (filePath.endsWith('.png')) return 'image/png'
	return 'application/octet-stream'
}

function startServer() {
	return new Promise((resolve) => {
		const server = createServer((req, res) => {
			const url = new URL(req.url || '/', 'http://127.0.0.1')
			if (url.pathname === '/client.js') {
				res.writeHead(200, { 'Content-Type': contentType('.js') })
				res.end(clientSource)
				return
			}
			if (url.pathname === '/door' || url.pathname === '/door-asset' || url.pathname.endsWith('/door')) {
				const id = url.searchParams.get('id') || ''
				const isLight = url.searchParams.get('theme') === 'light'
				const file = isLight
					? path.join(root, 'assets', 'doors-light', id + '.webp')
					: path.join(root, 'assets', 'doors', id + '.webp')
				if (!existsSync(file)) {
					res.writeHead(404)
					res.end('missing')
					return
				}
				res.writeHead(200, {
					'Content-Type': contentType(file),
					'Cache-Control': 'no-store',
				})
				res.end(readFileSync(file))
				return
			}
			res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
			res.end(harnessHtml)
		})
		server.listen(0, '127.0.0.1', () => resolve(server))
	})
}

function assert(cond, msg) {
	if (!cond) throw new Error(msg)
}

const tmp = mkdtempSync(path.join(os.tmpdir(), 'wisdom-m2-fix-'))
let server
try {
	console.log('准备 Playwright…', tmp)
	const pwUrl = await ensurePlaywright(tmp)
	const playwright = await import(pwUrl)
	server = await startServer()
	const port = server.address().port
	const browser = await playwright.chromium.launch({ headless: true })
	const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
	const consoleErrors = []
	const pageErrors = []
	page.on('console', (msg) => {
		if (msg.type() === 'error') consoleErrors.push(msg.text())
	})
	page.on('pageerror', (err) => pageErrors.push(String(err)))

	await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'domcontentloaded', timeout: 60000 })
	await page.waitForFunction(() => window.__smokeReady === true && window.__WH__ && window.__WH__.App, null, { timeout: 60000 })

	async function assertNoUndefined() {
		const text = await page.evaluate(() => document.body.innerText || '')
		assert(!/\bundefined\b/.test(text), 'DOM 出现字面量 undefined：' + text.slice(0, 400))
	}

	async function waitDoorsSettled() {
		await page.waitForSelector('.dsh-wh-door-art', { timeout: 20000 })
		await page.waitForFunction(() => {
			const doors = [...document.querySelectorAll('.dsh-wh-door')]
			const imgs = [...document.querySelectorAll('.dsh-wh-door-art')]
			if (doors.length < 6 || imgs.length < 6) return false
			const imgsOk = imgs.every((img) => img.complete && img.naturalWidth > 0)
			const doorsOk = doors.every((door) => {
				const st = getComputedStyle(door)
				return parseFloat(st.opacity) >= 0.99 && (st.transform === 'none' || st.transform === 'matrix(1, 0, 0, 1, 0, 0)')
			})
			return imgsOk && doorsOk
		}, null, { timeout: 20000 })
	}

	async function assertDoorsCover(theme) {
		await waitDoorsSettled()
		const report = await page.evaluate(() => {
			return [...document.querySelectorAll('.dsh-wh-door')].filter((door) => !door.classList.contains('is-nuwa')).map((door) => {
				const img = door.querySelector('.dsh-wh-door-art')
				const doorBox = door.getBoundingClientRect()
				const imgBox = img.getBoundingClientRect()
				const src = img && img.getAttribute('src') || ''
				const idMatch = src.match(/[?&]id=([^&]+)/)
				const themeMatch = src.match(/[?&]theme=([^&]+)/)
				const bg = getComputedStyle(door).backgroundColor
				return {
					id: idMatch ? decodeURIComponent(idMatch[1]) : '',
					domain: door.getAttribute('data-domain') || '',
					srcTheme: themeMatch ? decodeURIComponent(themeMatch[1]) : '',
					src,
					doorW: doorBox.width,
					doorH: doorBox.height,
					imgW: imgBox.width,
					imgH: imgBox.height,
					naturalWidth: img.naturalWidth,
					naturalHeight: img.naturalHeight,
					naturalRatio: Number((img.naturalWidth / img.naturalHeight).toFixed(4)),
					opacity: parseFloat(getComputedStyle(door).opacity),
					leftGap: imgBox.left - doorBox.left,
					topGap: imgBox.top - doorBox.top,
					rightGap: doorBox.right - imgBox.right,
					bottomGap: doorBox.bottom - imgBox.bottom,
					objectFit: getComputedStyle(img).objectFit,
					filter: getComputedStyle(img).filter,
					transform: getComputedStyle(img).transform,
					isPlain: door.classList.contains('is-plain'),
					bg,
					metaDisplay: getComputedStyle(door.querySelector('.dsh-wh-door-meta') || document.createElement('span')).display,
				}
			})
		})
		assert(report.length === 5, theme + ' 领域卡数量应为 5，实际 ' + report.length)
		for (const item of report) {
			assert(item.naturalWidth > 0 && item.naturalHeight > 0, theme + ' ' + item.id + ' 图片未加载')
			assert(!item.isPlain, theme + ' ' + item.id + ' 不应落入 is-plain 降级态')
			assert(item.opacity >= 0.99, theme + ' ' + item.id + ' 卡片入场动画未完成: opacity=' + item.opacity)
			assert(Math.abs(item.naturalRatio - 0.625) <= 0.01, theme + ' ' + item.id + ' 原图宽高比偏离 2:3.2 (0.625): ' + item.naturalRatio)
			assert(!/matrix\(1\.2|matrix\(1\.3/.test(item.transform || ''), theme + ' ' + item.id + ' 不应再强放大: ' + item.transform)
			assert(Math.abs(item.imgW - item.doorW) <= 2.5, theme + ' ' + item.id + ' 宽度未对齐容器: ' + JSON.stringify(item))
			assert(Math.abs(item.imgH - item.doorH) <= 2.5, theme + ' ' + item.id + ' 高度未对齐容器: ' + JSON.stringify(item))
			assert(Math.abs(item.leftGap) <= 2.5 && Math.abs(item.topGap) <= 2.5 && Math.abs(item.rightGap) <= 2.5 && Math.abs(item.bottomGap) <= 2.5,
				theme + ' ' + item.id + ' 有露边缝: ' + JSON.stringify(item))
			if (theme === 'light') {
				assert(item.srcTheme === 'light', theme + ' ' + item.id + ' src 应带 theme=light: ' + item.src)
				assert(item.objectFit === 'fill', theme + ' ' + item.id + ' object-fit 应为 fill: ' + item.objectFit)
				assert(item.filter === 'none', theme + ' ' + item.id + ' filter 应为 none: ' + item.filter)
				assert(item.metaDisplay === 'flex', theme + ' ' + item.id + ' 浅色 meta 应显示')
				// 宣纸底不应再是纯黑门牌
				assert(!/^rgb\(\s*0,\s*0,\s*0\s*\)$/.test(item.bg) && !/^rgba\(\s*0,\s*0,\s*0,\s*1\s*\)$/.test(item.bg),
					theme + ' ' + item.id + ' 仍为黑底: ' + item.bg)
			} else {
				assert(item.srcTheme === '', theme + ' ' + item.id + ' 深色 src 不应带 theme: ' + item.src)
				assert(item.objectFit === 'cover', theme + ' ' + item.id + ' object-fit 应为 cover: ' + item.objectFit)
				assert(item.metaDisplay === 'none', theme + ' ' + item.id + ' 深色 meta 应隐藏')
			}
		}
		const nuwa = await page.evaluate(() => {
			const door = document.querySelector('.dsh-wh-door.is-nuwa')
			if (!door) return null
			const img = door.querySelector('.dsh-wh-door-art')
			const title = door.querySelector('.dsh-wh-door-name')
			const tagline = door.querySelector('.dsh-wh-nuwa-tagline')
			const seal = door.querySelector('.dsh-wh-seal')
			const shade = door.querySelector('.dsh-wh-door-shade')
			const importBtn = door.querySelector('.dsh-wh-nuwa-import')
			const st = getComputedStyle(door)
			return {
				src: (img && img.getAttribute('src')) || '',
				naturalWidth: img ? img.naturalWidth : 0,
				naturalHeight: img ? img.naturalHeight : 0,
				complete: img ? img.complete : false,
				isPlain: door.classList.contains('is-plain'),
				bg: st.backgroundImage,
				borderColor: st.borderTopColor,
				titleColor: title ? getComputedStyle(title).color : '',
				taglineColor: tagline ? getComputedStyle(tagline).color : '',
				sealBorder: seal ? getComputedStyle(seal).borderTopColor : '',
				sealColor: seal ? getComputedStyle(seal).color : '',
				sealBg: seal ? getComputedStyle(seal).backgroundColor : '',
				shade: shade ? getComputedStyle(shade).backgroundImage : '',
				importBg: importBtn ? getComputedStyle(importBtn).backgroundColor : '',
				importColor: importBtn ? getComputedStyle(importBtn).color : '',
			}
		})
		assert(nuwa, theme + ' 缺少女娲门牌')
		assert(nuwa.complete && nuwa.naturalWidth > 0 && nuwa.naturalHeight > 0, theme + ' 女娲图片未加载')
		assert(!nuwa.isPlain, theme + ' 女娲不应落入 is-plain 降级态')
		assert(Math.abs(Number((nuwa.naturalWidth / nuwa.naturalHeight).toFixed(4)) - 0.625) <= 0.01, theme + ' 女娲原图宽高比偏离 0.625')
		assert(/[?&]id=nuwa(&|$)/.test(nuwa.src), theme + ' 女娲 src 应指向 nuwa: ' + nuwa.src)
		if (theme === 'light') {
			assert(/theme=light/.test(nuwa.src) && /[?&]v=3(&|$)/.test(nuwa.src), 'light 女娲 src 应为 theme=light&v=3: ' + nuwa.src)
			assert(nuwa.borderColor === 'rgb(200, 176, 128)', 'light 女娲边框应为 #c8b080: ' + nuwa.borderColor)
			assert(/rgb\(245, 239, 228\)/.test(nuwa.bg), 'light 女娲卡片背景应为浅色宣纸渐变: ' + nuwa.bg)
			assert(nuwa.titleColor === 'rgb(58, 42, 18)', 'light 女娲标题应为 #3a2a12: ' + nuwa.titleColor)
			assert(nuwa.taglineColor === 'rgb(107, 73, 16)', 'light 女娲副标应为 #6b4910: ' + nuwa.taglineColor)
			assert(nuwa.sealBorder === 'rgb(139, 98, 29)', 'light 女娲印徽边框应为 #8b621d: ' + nuwa.sealBorder)
			assert(nuwa.sealColor === 'rgb(107, 73, 16)', 'light 女娲印徽文字应为 #6b4910: ' + nuwa.sealColor)
			assert(nuwa.sealBg === 'rgb(250, 243, 227)', 'light 女娲印徽底色应为 #faf3e3: ' + nuwa.sealBg)
			assert(/rgba\(248, 240, 222, 0\.96\)/.test(nuwa.shade), 'light 女娲底部遮罩应为浅色渐变: ' + nuwa.shade)
			assert(/rgba\(251, 248, 241, 0\.94\)/.test(nuwa.importBg), 'light 女娲导入按钮背景错误: ' + nuwa.importBg)
			assert(nuwa.importColor === 'rgb(125, 86, 24)', 'light 女娲导入按钮文字应为 #7d5618: ' + nuwa.importColor)
		} else {
			assert(!/theme=/.test(nuwa.src) && /[?&]v=8(&|$)/.test(nuwa.src), 'dark 女娲 src 应为深色 &v=8: ' + nuwa.src)
			assert(/rgba\(7, 6, 5, 0\.84\)/.test(nuwa.shade), 'dark 女娲遮罩应保持深色原样: ' + nuwa.shade)
		}
		return { doors: report, nuwa }
	}

	// 1) 浅色大厅
	await page.evaluate(() => localStorage.setItem('dsh-wisdom-hall:theme:v1', 'light'))
	await page.evaluate(() => window.__smokeMountApp())
	await page.waitForSelector('.dsh-wh[data-theme="light"] .dsh-wh-door-art', { timeout: 20000 })
	await waitDoorsSettled()
	await page.waitForTimeout(150)
	await assertNoUndefined()
	const lightReport = await assertDoorsCover('light')
	const lightPath = path.join(outDir, 'fix-01-light-domains.png')
	await page.locator('.dsh-wh-doors').screenshot({ path: lightPath })
	const lightNuwaPath = path.join(outDir, 'fix-04-light-nuwa.png')
	await page.locator('.dsh-wh-door.is-nuwa').screenshot({ path: lightNuwaPath })

	// 2) 深色大厅
	await page.locator('.dsh-wh-theme-switch [aria-label="深色"]').click()
	await page.waitForSelector('.dsh-wh[data-theme="dark"] .dsh-wh-door-art', { timeout: 15000 })
	await waitDoorsSettled()
	await page.waitForTimeout(150)
	await assertNoUndefined()
	const darkReport = await assertDoorsCover('dark')
	const darkPath = path.join(outDir, 'fix-02-dark-domains.png')
	await page.locator('.dsh-wh-doors').screenshot({ path: darkPath })
	const darkNuwaPath = path.join(outDir, 'fix-05-dark-nuwa.png')
	await page.locator('.dsh-wh-door.is-nuwa').screenshot({ path: darkNuwaPath })

	// 3) 新手引导偏好选择 + 推荐结果
	consoleErrors.length = 0
	pageErrors.length = 0
	await page.evaluate(() => localStorage.setItem('dsh-wisdom-hall:theme:v1', 'light'))
	await page.evaluate(() => window.__smokeMountOnboarding(2))
	await page.waitForSelector('.dsh-wh-onboarding-step2', { timeout: 15000 })
	const stepText = await page.locator('.dsh-wh-onboarding-step.is-current .dsh-wh-step-text').innerText()
	assert(stepText === '偏好选择', 'Step2 标题应为偏好选择，实际：' + stepText)
	const qTitles = await page.locator('.dsh-wh-onboard-q-title').allTextContents()
	assert(qTitles.length === 3, '偏好题应为 3')
	for (const title of qTitles) {
		assert(!/undefined/.test(title), '题目标题含 undefined：' + title)
		assert(/单选，可不选/.test(title), '题目标题缺后缀：' + title)
	}
	await assertNoUndefined()
	await page.getByRole('button', { name: /查看推荐大师|下一步/ }).click()
	await page.waitForSelector('.dsh-wh-onboarding-step3', { timeout: 15000 })
	await page.waitForSelector('.dsh-wh-recommend-card', { timeout: 15000 })
	await assertNoUndefined()
	const bodyText = await page.evaluate(() => document.body.innerText || '')
	assert(!/\bundefined\b/.test(bodyText), '推荐页仍有 undefined')
	assert(!/偏好轻诊断/.test(bodyText), '页面仍有偏好轻诊断')
	const prefsPath = path.join(outDir, 'fix-03-onboarding-prefs.png')
	await page.locator('.dsh-wh-onboarding').screenshot({ path: prefsPath })

	const filteredConsole = consoleErrors.filter((t) => !/Download the React DevTools|Warning:/.test(t))
	assert(filteredConsole.length === 0, 'console error: ' + filteredConsole.join(' | '))
	assert(pageErrors.length === 0, 'pageerror: ' + pageErrors.join(' | '))

	await browser.close()
	writeFileSync(path.join(outDir, 'fix-door-cover-report.json'), JSON.stringify({ lightReport, darkReport }, null, 2))
	console.log(JSON.stringify({
		ok: true,
		shots: [lightPath, darkPath, lightNuwaPath, darkNuwaPath, prefsPath],
		consoleErrors: filteredConsole.length,
		pageErrors: pageErrors.length,
	}, null, 2))
} finally {
	if (server) server.close()
	rmSync(tmp, { recursive: true, force: true })
}
