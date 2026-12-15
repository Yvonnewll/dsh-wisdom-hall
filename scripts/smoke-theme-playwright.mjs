/**
 * 无头 Playwright 烟雾：默认 dark；顶栏/设置/引导 Step1 仅「深色/浅色」；切换与刷新持久化；0 console error / 0 pageerror。
 * Playwright 装在系统临时目录，不写入插件仓库。
 */
import { createServer } from 'node:http'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
let clientSource = readFileSync(path.join(root, 'client.js'), 'utf8')
clientSource = clientSource.replace(
	"return { name: 'dsh-wisdom-hall', CSS, AddMaster, NuwaDoor, Roster, inject: ['slots', 'sessions'], apply: apply };",
	"return { name: 'dsh-wisdom-hall', CSS, App, ThemeToggle, AppearancePicker, SystemSettings, OnboardingWizard, readThemeMode, resolveTheme, inject: ['slots', 'sessions'], apply: apply };",
)

const harnessHtml = `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"/><title>wisdom-theme-smoke</title>
<style>html,body,#root{margin:0;min-height:100%;}body{font-family:serif}</style>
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
    // React 18 开发态噪音过滤
    if (!/Download the React DevTools|ReactDOM.render is no longer supported|Warning:/.test(text)) {
      window.__SMOKE__.consoleErrors.push(text);
    }
    return orig.apply(console, arguments);
  };
})();
window.fetch = async function (url, init) {
  var u = String(url);
  var method = (init && init.method) || 'GET';
  var body = null;
  try { body = init && init.body ? JSON.parse(init.body) : null; } catch (_) {}
  function ok(data) { return { ok: true, status: 200, json: async function () { return data; } }; }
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
    domains: [{ id: 'psyche', name: '心理' }],
    people: [], sessions: [{ sessionId: 's1', title: '已有' }], deletedSessions: [],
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
  window.__smokeMountSettings = function () {
    function Host() {
      var mode = React.useState(localStorage.getItem('dsh-wisdom-hall:theme:v1') || 'dark');
      return React.createElement('div', { className: 'dsh-wh', 'data-theme-mode': mode[0], 'data-theme': mode[0] },
        React.createElement(WH.SystemSettings, {
          themeMode: mode[0],
          onThemeModeChange: function (m) { mode[1](m); localStorage.setItem('dsh-wisdom-hall:theme:v1', m); },
          replyStyle: 'balanced',
          version: '0.2.0',
          transcriptsDir: '/tmp/smoke',
          onboarding: { schemaVersion: 1, onboardingCompleted: true, skippedAt: '', habitProfile: { q1:'', q2:'', q3:'', freeIssue:'' }, recommendedMasters: [] },
          updateInfo: { ok: true, hasUpdate: false },
        }));
    }
    ensureRoot().render(React.createElement(Host));
  };
  window.__smokeMountOnboarding = function () {
    function Host() {
      var mode = React.useState(localStorage.getItem('dsh-wisdom-hall:theme:v1') || 'dark');
      var style = React.useState('balanced');
      return React.createElement('div', { className: 'dsh-wh', 'data-theme-mode': mode[0], 'data-theme': mode[0] },
        React.createElement(WH.OnboardingWizard, {
          themeMode: mode[0],
          onThemeModeChange: function (m) { mode[1](m); localStorage.setItem('dsh-wisdom-hall:theme:v1', m); },
          replyStyle: style[0],
          onReplyStyleChange: function (v) { style[1](v); },
          directory: '/tmp/smoke',
          onDirectorySaved: function () {},
          storageError: '',
          overview: { people: [] },
          draft: { q1: '', q2: '', q3: '', freeIssue: '' },
          onDraftChange: function () {},
          onDismiss: function () {},
          onSaveProfile: async function () { return {}; },
          onOpenChat: async function () {},
          hasSavedProfile: false,
          initialStep: 1,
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

function startServer() {
	return new Promise((resolve) => {
		const server = createServer((req, res) => {
			if (req.url === '/client.js') {
				res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' })
				res.end(clientSource)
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

const tmp = mkdtempSync(path.join(os.tmpdir(), 'wisdom-pw-'))
let server
try {
	console.log('准备 Playwright…', tmp)
	const pwUrl = await ensurePlaywright(tmp)
	const playwright = await import(pwUrl)
	server = await startServer()
	const port = server.address().port
	const browser = await playwright.chromium.launch({ headless: true })
	const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
	const consoleErrors = []
	const pageErrors = []
	page.on('console', (msg) => {
		if (msg.type() === 'error') consoleErrors.push(msg.text())
	})
	page.on('pageerror', (err) => pageErrors.push(String(err)))

	await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'domcontentloaded', timeout: 60000 })
	await page.waitForFunction(() => window.__smokeReady === true && window.__WH__ && window.__WH__.App, null, { timeout: 60000 })

	await page.evaluate(() => localStorage.removeItem('dsh-wisdom-hall:theme:v1'))
	await page.evaluate(() => window.__smokeMountApp())
	await page.waitForSelector('.dsh-wh[data-theme-mode]', { timeout: 20000 })
	assert(await page.getAttribute('.dsh-wh', 'data-theme-mode') === 'dark', '首次默认应为 dark')
	assert(await page.getAttribute('.dsh-wh', 'data-theme') === 'dark', '首次 data-theme 应为 dark')

	const topLabels = await page.locator('.dsh-wh-theme-switch [role="radio"]').evaluateAll((nodes) =>
		nodes.map((n) => n.getAttribute('aria-label') || n.getAttribute('title') || ''))
	assert(topLabels.length === 2, '顶栏 radio 应为 2，实际 ' + topLabels.length + '：' + topLabels.join(','))
	assert(topLabels.includes('深色') && topLabels.includes('浅色'), '顶栏缺深色/浅色：' + topLabels.join(','))
	assert(!topLabels.some((t) => /跟随系统/.test(t)), '顶栏含跟随系统')
	const pageText = await page.locator('body').innerText()
	assert(!/跟随系统/.test(pageText), '页面文本含跟随系统')

	await page.evaluate(() => window.__smokeMountSettings())
	await page.waitForSelector('.dsh-wh-theme-cards', { timeout: 15000 })
	let cards = await page.locator('.dsh-wh-theme-card-label').allTextContents()
	assert(cards.length === 2, '设置主题卡应为 2：' + cards.join('|'))
	assert(cards.every((t) => /深色|浅色/.test(t)) && !cards.some((t) => /跟随系统/.test(t)), '设置主题文案异常')

	await page.evaluate(() => window.__smokeMountOnboarding())
	await page.waitForSelector('.dsh-wh-onboarding-step1 .dsh-wh-theme-cards', { timeout: 15000 })
	cards = await page.locator('.dsh-wh-onboarding-step1 .dsh-wh-theme-card-label').allTextContents()
	assert(cards.length === 2, '引导 Step1 主题卡应为 2：' + cards.join('|'))
	assert(!cards.some((t) => /跟随系统/.test(t)), '引导含跟随系统')

	await page.locator('.dsh-wh-onboarding-step1 .dsh-wh-theme-card', { hasText: '浅色' }).click()
	await page.waitForTimeout(150)
	assert(await page.evaluate(() => localStorage.getItem('dsh-wisdom-hall:theme:v1')) === 'light', '浅色未写入 localStorage')

	await page.reload({ waitUntil: 'domcontentloaded' })
	await page.waitForFunction(() => window.__smokeReady === true, null, { timeout: 60000 })
	await page.evaluate(() => window.__smokeMountApp())
	await page.waitForSelector('.dsh-wh[data-theme-mode="light"]', { timeout: 20000 })
	assert(await page.getAttribute('.dsh-wh', 'data-theme') === 'light', '刷新后应保持 light')

	await page.locator('.dsh-wh-theme-switch [aria-label="深色"]').click()
	await page.waitForTimeout(200)
	assert(await page.evaluate(() => localStorage.getItem('dsh-wisdom-hall:theme:v1')) === 'dark', '深色未持久化')
	await page.reload({ waitUntil: 'domcontentloaded' })
	await page.waitForFunction(() => window.__smokeReady === true, null, { timeout: 60000 })
	await page.evaluate(() => window.__smokeMountApp())
	await page.waitForSelector('.dsh-wh[data-theme-mode="dark"]', { timeout: 20000 })

	const bag = await page.evaluate(() => window.__SMOKE__)
	const allConsole = [...consoleErrors, ...(bag.consoleErrors || [])].filter((t) => !/Download the React DevTools|ReactDOM.render is no longer supported/.test(t))
	const allPage = [...pageErrors, ...(bag.pageErrors || [])]
	assert(allConsole.length === 0, 'console error: ' + allConsole.join(' | '))
	assert(allPage.length === 0, 'pageerror: ' + allPage.join(' | '))

	await browser.close()
	console.log('Playwright theme smoke OK')
} finally {
	if (server) await new Promise((r) => server.close(r))
	try { rmSync(tmp, { recursive: true, force: true }) } catch (_) {}
}
