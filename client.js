/* 智囊团 — 侧栏「智囊团」：五域门牌 → 大师个人案头（历史对话 / 沉淀笔记 / 长期记忆卡 / 跨会话新对话）+ 历史对话。 */
window.__ModuleLoader__.load({
	id: 'dsh-wisdom-hall',
	factory: function (require) {
		'use strict';

		var React = require('react');
		var h = React.createElement;
		var useState = React.useState;
		var useEffect = React.useEffect;
		var useRef = React.useRef;

		var PANEL_ID = 'wisdom-hall';
		var API_BASE = '/api/dsh-wisdom-hall';
		var AVATAR_BASE = API_BASE + '/avatar?id=';
		var DOOR_BASE = API_BASE + '/door?id=';
		var hostCtx = null;
		var REPLY_STYLES = [
			{ id: 'concise', name: '简明扼要', description: '直接给结论、关键理由和下一步。', instruction: '直接给出结论，保留最关键的理由与下一步，避免长篇铺垫。' },
			{ id: 'balanced', name: '均衡问答', description: '解释主要原因，结合必要示例和建议。', instruction: '先给结论，再解释主要原因；必要时结合具体例子，提供可执行的建议，篇幅适中。' },
			{ id: 'detailed', name: '详细讲解-深入分析', description: '分层讲解背景、判断依据、方案取舍和行动步骤。', instruction: '充分讲解必要的背景与概念，说明判断依据和前提条件，按需对比不同方案、风险与适用条件，最后给出具体行动步骤。分层展开、避免重复，简单问题无需刻意拉长。' },
		];
		function replyStyle(value) { return REPLY_STYLES.find(function (item) { return item.id === value; }) || REPLY_STYLES[1]; }
		function replyStyleRule(value) {
			var style = replyStyle(value);
			return '【智囊团回复偏好 · ' + style.id + '】\n本次回答采用「' + style.name + '」。' + style.instruction
				+ '保持当前大师的思考视角和语言特点。这项设置优先于 Skill 中一般性的篇幅偏好；用户当次明确要求的篇幅和格式优先。\n【回复偏好结束】';
		}
		async function styledPrompt(text, opening) {
			var settings;
			try { settings = await api('/settings'); }
			catch (_) { throw new Error('无法读取系统设置，请重新加载 Harness 的插件服务后重试。'); }
			var rule = replyStyleRule(settings.replyStyle);
			return opening ? text + '\n\n' + rule : rule + '\n\n' + text;
		}
		function userMessageText(text) {
			return text.replace(/^【智囊团回复偏好 · (?:concise|balanced|detailed)】\n[\s\S]*?\n【回复偏好结束】\n\n/, '');
		}
		var lastPage = null;
		var PAGE_KEY = 'dsh-wisdom-hall:last-page:v1';
		function readPage() {
			if (lastPage) return lastPage;
			try {
				var saved = JSON.parse(window.sessionStorage.getItem(PAGE_KEY));
				if (saved && ['hall', 'domain', 'master', 'conversation', 'archive', 'council', 'add'].includes(saved.view)
					&& (saved.view !== 'conversation' || saved.conversation && typeof saved.conversation.sessionId === 'string')) return saved;
			} catch (_) {}
			return {};
		}
		function rememberPage(page) {
			lastPage = page;
			try { window.sessionStorage.setItem(PAGE_KEY, JSON.stringify(page)); } catch (_) {}
		}
		var AGENT_MODES = [
			{ id: 'standard', name: 'DeepSeek' },
			{ id: 'aio-codex', name: 'Codex' },
			{ id: 'aio-cursor', name: 'Cursor' },
			{ id: 'aio-claude-code', name: 'Claude Code' },
		];

		function normalizeAgentPreset(value) {
			return AGENT_MODES.some(function (mode) { return mode.id === value; }) ? value : 'standard';
		}

		function agentModeName(value) {
			var found = AGENT_MODES.filter(function (mode) { return mode.id === value; })[0];
			return found ? found.name : (value || 'DeepSeek');
		}

		function api(path, options) {
			var init = options || {};
			var request = {
				method: init.method || 'GET',
				headers: { accept: 'application/json' },
			};
			if (init.body !== undefined) {
				request.headers['content-type'] = 'application/json';
				request.body = JSON.stringify(init.body);
			}
			return fetch(API_BASE + path, request).then(function (response) {
				return response.json().catch(function () { return {}; }).then(function (payload) {
					if (!response.ok || payload.ok === false) {
						var message = payload.error && payload.error.message
							? payload.error.message
							: '请求失败（' + response.status + '）';
						var error = new Error(message);
						error.status = response.status;
						throw error;
					}
					return payload;
				});
			});
		}

		function personById(id, people) {
			var list = people || [];
			for (var i = 0; i < list.length; i += 1) {
				if (list[i] && list[i].id === id) return list[i];
			}
			return null;
		}

		function domainForPerson(personId, people, domains) {
			var list = domains || [];
			for (var i = 0; i < list.length; i += 1) {
				if ((list[i].people || []).indexOf(personId) >= 0) return list[i];
			}
			var item = personById(personId, people);
			if (!item) return null;
			for (var j = 0; j < list.length; j += 1) {
				if (list[j].id === item.domain) return list[j];
			}
			return null;
		}

		function peopleFor(domain) {
			return (domain && domain.people || []).slice();
		}
		function masterDomains(person) {
			return Array.isArray(person.domains) ? person.domains : [person.domain, person.also].filter(Boolean);
		}

		function formatTimeLabel(ms) {
			if (!ms) return '';
			var d = new Date(ms);
			if (Number.isNaN(d.getTime())) return '';
			var pad = function (n) { return String(n).padStart(2, '0'); };
			return pad(d.getHours()) + ':' + pad(d.getMinutes());
		}

		function todayShort() {
			var d = new Date();
			var pad = function (n) { return String(n).padStart(2, '0'); };
			return pad(d.getMonth() + 1) + '-' + pad(d.getDate());
		}

		// ─── Icons & Portraits ───────────────────────────────────────────────────

		function HallIcon(props) {
			var size = props.size || 18;
			var ink = props.active ? '#e4d2a8' : 'currentColor';
			return h(
				'svg',
				{ width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true' },
				h('rect', { x: 4.1, y: 2.3, width: 15.8, height: 19.4, rx: 2.1, stroke: ink, strokeWidth: 1.3 }),
				h('path', {
					d: 'M6.5 5.1V3.9H7.7M17.5 3.9h1.2V5.1M18.7 18.9v1.2H17.5M6.5 20.1H5.3V18.9',
					stroke: ink,
					strokeWidth: 0.75,
					strokeLinecap: 'square',
				}),
				h('path', { d: 'M7.4 16.6c1-3.6 8.2-3.6 9.2 0', stroke: ink, strokeWidth: 0.8, fill: 'none' }),
				h('circle', { cx: 8.5, cy: 15.1, r: 1.25, stroke: ink, strokeWidth: 0.8 }),
				h('circle', { cx: 12, cy: 12.4, r: 1.55, stroke: ink, strokeWidth: 0.8 }),
				h('circle', { cx: 15.5, cy: 15.1, r: 1.25, stroke: ink, strokeWidth: 0.8 }),
				h('circle', { cx: 8.5, cy: 15.1, r: 0.35, fill: ink }),
				h('circle', { cx: 12, cy: 12.4, r: 0.42, fill: ink }),
				h('circle', { cx: 15.5, cy: 15.1, r: 0.35, fill: ink }),
			);
		}

		function Portrait(props) {
			var item = props.person;
			var failedState = useState(false);
			var failed = failedState[0];
			var setFailed = failedState[1];
			useEffect(function () { setFailed(false); }, [item && item.id]);
			if (!failed && item && item.id !== 'nuwa') {
				var custom = item.source && item.source.type !== 'bundled';
				var url = AVATAR_BASE + encodeURIComponent(item.id) + (custom ? '&custom=' + encodeURIComponent(item.skill) : '') + '&v=4';
				return h('img', {
					className: 'dsh-wh-face',
					src: !props.large && !custom ? url + '&size=256' : url,
					loading: props.large ? 'eager' : 'lazy',
					decoding: 'async',
					alt: '',
					draggable: false,
					onError: function () { setFailed(true); },
				});
			}
			return h(InkFace, { person: item });
		}

		function InkFace(props) {
			var item = props.person;
			var clip = 'wh-clip-' + item.id;
			return h(
				'svg',
				{ className: 'dsh-wh-face', viewBox: '0 0 200 200', 'aria-hidden': 'true' },
				h('defs', null, h('clipPath', { id: clip }, h('circle', { cx: 100, cy: 100, r: 96 }))),
				h(
					'g',
					{ clipPath: 'url(#' + clip + ')' },
					h('rect', { width: 200, height: 200, fill: '#f3e6cf' }),
					h('path', { d: collarPath(item.collar), fill: item.robe }),
					h('path', { d: 'M86 126c2 22 26 22 28 0l6 48H80z', fill: item.skin }),
					h('ellipse', { cx: 100, cy: 92, rx: 36, ry: 42, fill: item.skin }),
					hairNodes(item),
					beardNodes(item),
					h('path', { d: 'M78 90c6 4 10 4 14 0M108 90c6 4 10 4 14 0', fill: 'none', stroke: '#3a2a22', strokeWidth: 1.4, strokeLinecap: 'round' }),
					h('path', { d: 'M99 96c2 8 2 8 0 14', fill: 'none', stroke: '#6a5344', strokeWidth: 1.2, strokeLinecap: 'round' }),
					h('path', { d: 'M90 118c6 6 14 6 20 0', fill: 'none', stroke: '#6a4034', strokeWidth: 1.3, strokeLinecap: 'round' }),
					item.collar === 'suit' || item.collar === 'jacket' ? h('path', { d: 'M74 78h-8M126 80h10', stroke: item.hairInk, strokeWidth: 1.2, opacity: 0.35 }) : null,
					glassesNode(item),
				),
				h('circle', { cx: 100, cy: 100, r: 96, fill: 'none', stroke: '#8c6a3e', strokeWidth: 3 }),
			);
		}

		function collarPath(collar) {
			if (collar === 'robe') return 'M18 210c18-62 40-78 82-78s64 16 82 78';
			if (collar === 'toga') return 'M10 200c30-70 28-96 90-78 40 12 70 8 96 40v70H10z';
			if (collar === 'turtleneck') return 'M46 168c8-36 22-48 54-48s46 12 54 48v50H46z';
			if (collar === 'jacket') return 'M24 210c16-58 34-74 76-74s60 16 76 74';
			return 'M28 210c14-64 32-86 72-86s58 22 72 86';
		}

		function hairNodes(item) {
			var ink = item.hairInk;
			if (item.hair === 'bald') return h('path', { d: 'M70 78c6-28 54-30 64-2', fill: 'none', stroke: ink, strokeWidth: 3, opacity: 0.35 });
			if (item.hair === 'balding') return h('path', { d: 'M64 96c0-34 18-52 36-52 14 0 28 10 34 32 2 18-8 16-14 6-8-18-22-22-30-8-6 12-8 20-26 22z', fill: ink });
			if (item.hair === 'cropped' || item.hair === 'short') return h('path', { d: 'M64 98c2-40 22-58 36-58s34 16 36 52c-8 8-18 10-36 10s-30-4-36-4z', fill: ink });
			if (item.hair === 'white') return h('path', { d: 'M62 102c0-46 24-64 38-64s40 18 40 56c-10 12-22 14-40 14s-30-2-38-6z', fill: '#efe8dc' });
			if (item.hair === 'waved') return h('path', { d: 'M58 108c2-36 10-62 28-70 16-6 30 4 40 22 8 16 16 18 22 28-14 16-30 20-52 16-16-2-28-4-38 4z', fill: ink });
			if (item.hair === 'wavy') return h('path', { d: 'M60 104c4-42 20-60 40-60 18 0 34 16 40 46-12 8-8 16-20 12 2-16-8-28-20-28s-22 12-24 28c-10 2-14-6-16 2z', fill: ink });
			if (item.hair === 'topknot') {
				return h('g', null, h('path', { d: 'M66 104c2-36 20-52 34-52s32 14 34 48c-8 6-20 8-34 8s-26-2-34-4z', fill: ink }), h('circle', { cx: 100, cy: 42, r: 9, fill: ink }));
			}
			if (item.hair === 'long') return h('path', { d: 'M62 110c0-48 20-70 38-70s38 20 38 62c6 20 8 40 4 62-16-20-24-24-42-24s-28 6-42 28c-2-20 0-40 4-58z', fill: ink });
			if (item.hair === 'roman') return h('path', { d: 'M66 100c2-28 16-44 34-44s32 14 34 40c-4 4-14 2-18-6-4 10-12 12-16 4-4 10-14 10-18 0-4 8-12 8-16 6z', fill: ink });
			return h('path', { d: 'M64 100c2-42 20-58 36-58s36 16 38 54c-6-8-16-4-20 4-6-12-16-12-20 0-6-10-16-10-20 2-4-6-10-6-14-2z', fill: ink });
		}

		function beardNodes(item) {
			var ink = item.hairInk;
			if (item.beard === 'none') return null;
			if (item.beard === 'mustache') return h('path', { d: 'M86 114c6 4 8 4 14 0M100 114c6 4 8 4 14 0', fill: 'none', stroke: ink, strokeWidth: 1.6, strokeLinecap: 'round' });
			if (item.beard === 'stubble') return h('path', { d: 'M80 112c4 16 12 24 20 24s16-8 20-24', fill: 'none', stroke: ink, strokeWidth: 1, opacity: 0.45 });
			if (item.beard === 'thin') return h('path', { d: 'M96 120c2 14 6 20 4 28', fill: 'none', stroke: ink, strokeWidth: 1.4, strokeLinecap: 'round' });
			if (item.beard === 'short') return h('path', { d: 'M78 112c6 22 14 30 22 30s16-8 22-30', fill: ink, opacity: 0.9 });
			if (item.beard === 'full') return h('path', { d: 'M74 108c4 34 16 48 26 48s22-14 26-48c-8 10-16 12-26 12s-18-2-26-12z', fill: '#d9d3c8' });
			if (item.beard === 'long') return h('path', { d: 'M84 114c2 28 8 46 16 52 8-6 14-24 16-52-6 8-12 10-16 10s-12-2-16-10z', fill: ink });
			return null;
		}

		function glassesNode(item) {
			if (!item.glasses) return null;
			return h('g', { fill: 'none', stroke: '#2a2118', strokeWidth: 1.4 }, h('circle', { cx: 86, cy: 90, r: 10 }), h('circle', { cx: 114, cy: 90, r: 10 }), h('path', { d: 'M96 90h8' }));
		}

		// ─── Safe Lightweight Markdown Renderer ──────────────────────────────────

		function renderInline(text) {
			var parts = [];
			var regex = /(\*\*[^*]+\*\*|`[^`]+`|\[\[[^\]]+\]\])/g;
			var lastIndex = 0;
			var match;
			var key = 0;
			while ((match = regex.exec(text)) !== null) {
				if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
				var token = match[0];
				if (token.startsWith('**') && token.endsWith('**')) {
					parts.push(h('strong', { key: 'b' + key++ }, token.slice(2, -2)));
				} else if (token.startsWith('`') && token.endsWith('`')) {
					parts.push(h('code', { key: 'c' + key++ }, token.slice(1, -1)));
				} else if (token.startsWith('[[') && token.endsWith(']]')) {
					parts.push(h('span', { key: 'w' + key++, className: 'dsh-wh-wikilink' }, token.slice(2, -2)));
				}
				lastIndex = regex.lastIndex;
			}
			if (lastIndex < text.length) parts.push(text.slice(lastIndex));
			return parts.length > 0 ? parts : text;
		}

		function MarkdownBody(props) {
			var lines = String(props.text || '').replace(/\r\n/g, '\n').split('\n');
			var nodes = [];
			var listItems = [];
			var listType = '';
			var paraLines = [];
			var key = 0;

			function flushPara() {
				if (paraLines.length === 0) return;
				nodes.push(h('p', { key: 'p' + key++ }, renderInline(paraLines.join(' '))));
				paraLines = [];
			}
			function flushList() {
				if (listItems.length === 0) return;
				nodes.push(h(listType || 'ul', { key: 'l' + key++ }, listItems));
				listItems = [];
				listType = '';
			}

			for (var i = 0; i < lines.length; i += 1) {
				var line = lines[i];
				var trimmed = line.trim();
				if (!trimmed) {
					flushPara();
					flushList();
					continue;
				}
				if (/^---+$/.test(trimmed)) {
					flushPara();
					flushList();
					nodes.push(h('hr', { key: 'hr' + key++ }));
					continue;
				}
				var hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
				if (hMatch) {
					flushPara();
					flushList();
					var lvl = Math.min(4, hMatch[1].length);
					nodes.push(h('h' + Math.max(2, lvl), { key: 'h' + key++ }, renderInline(hMatch[2])));
					continue;
				}
				if (trimmed.startsWith('> ')) {
					flushPara();
					flushList();
					nodes.push(h('blockquote', { key: 'q' + key++ }, renderInline(trimmed.slice(2))));
					continue;
				}
				var ulMatch = trimmed.match(/^[-*•]\s+(.+)$/);
				if (ulMatch) {
					flushPara();
					if (listType && listType !== 'ul') flushList();
					listType = 'ul';
					listItems.push(h('li', { key: 'li' + key++ }, renderInline(ulMatch[1])));
					continue;
				}
				var olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
				if (olMatch) {
					flushPara();
					if (listType && listType !== 'ol') flushList();
					listType = 'ol';
					listItems.push(h('li', { key: 'li' + key++ }, renderInline(olMatch[1])));
					continue;
				}
				flushList();
				paraLines.push(trimmed);
			}
			flushPara();
			flushList();

			return h('div', { className: 'dsh-wh-md' }, nodes);
		}

		function AgentModePicker(props) {
			return h(
				'label',
				{ className: 'dsh-wh-mode-picker' },
				h('span', null, '回答模型'),
				h('select', {
					className: 'dsh-wh-select',
					value: props.value,
					disabled: props.disabled,
					onChange: function (event) { props.onChange(event.target.value); },
				}, AGENT_MODES.map(function (mode) {
					return h('option', { key: mode.id, value: mode.id }, mode.name);
				})),
			);
		}

		function isSubmitEnter(event) {
			var native = event.nativeEvent || {};
			return event.key === 'Enter' && !event.shiftKey && !event.repeat
				&& !event.isComposing && !native.isComposing && event.keyCode !== 229 && native.keyCode !== 229;
		}

		function directoryPicker() {
			var desktop = window.__DSH_DIRECTORY_PICKER__;
			if (desktop && typeof desktop.pick === 'function') return function () { return desktop.pick(); };
			var workspace = hostCtx && (typeof hostCtx.get === 'function' ? hostCtx.get('uiWorkspace') : hostCtx.uiWorkspace);
			if (workspace && typeof workspace.pickDirectory === 'function') return function () { return workspace.pickDirectory(); };
			return function () { return api('/storage-pick', { method: 'POST', body: {} }).then(function (payload) { return payload.directory || null; }); };
		}

		function StorageSettings(props) {
			var savingState = useState(false);
			var saving = savingState[0];
			var setSaving = savingState[1];
			var noticeState = useState('');
			var notice = noticeState[0];
			var setNotice = noticeState[1];
			var pick = directoryPicker();

			function save(directory) {
				if (!directory.trim()) return Promise.resolve();
				setSaving(true);
				setNotice('');
				return api('/storage', { method: 'POST', body: { transcriptsDir: directory.trim() } })
					.then(function (payload) {
						setNotice('对话记录将保存到：' + payload.transcriptsDir);
						props.onSaved(payload.transcriptsDir);
					})
					.catch(function (error) { setNotice('保存失败：' + (error.message || error)); })
					.then(function () { setSaving(false); });
			}

			async function choose() {
				if (!pick || saving) return;
				setSaving(true);
				setNotice('');
				try {
					var selected = await pick();
					if (selected) await save(selected);
				} catch (error) {
					setNotice('无法打开文件夹选择器，请重试。' + (error.message || ''));
				} finally {
					setSaving(false);
				}
			}

			return h(
				'div',
				{ className: 'dsh-wh-storage' },
				h('strong', null, '对话记录保存位置'),
				h('p', null, '每场对话保存为一个 Markdown 文件。更换位置后仍可读取原有记录。'),
				h('div', { className: 'dsh-wh-storage-row' },
					h('button', { type: 'button', className: 'dsh-wh-input dsh-wh-path', title: props.directory, onClick: choose, disabled: saving || !pick }, props.directory || '选择本机文件夹'),
					h('button', { type: 'button', className: 'dsh-wh-primary', disabled: saving || !pick, onClick: choose }, saving ? '保存中…' : '选择文件夹'),
				),
				!pick ? h('p', { role: 'status' }, '文件夹选择器尚未就绪，请重新打开插件后重试。') : null,
				notice ? h('p', { className: 'dsh-wh-notice', role: 'status' }, notice) : null,
			);
		}

		function SystemSettings(props) {
			var [style, setStyle] = useState(replyStyle(props.replyStyle).id);
			var [loading, setLoading] = useState(true);
			var [saving, setSaving] = useState(false);
			var [notice, setNotice] = useState('');
			useEffect(function () {
				var cancelled = false;
				api('/settings').then(function (settings) { if (!cancelled) setStyle(replyStyle(settings.replyStyle).id); })
					.catch(function () { if (!cancelled) setNotice('系统设置服务尚未就绪，请重新加载 Harness 的插件服务后重试。'); })
					.finally(function () { if (!cancelled) setLoading(false); });
				return function () { cancelled = true; };
			}, []);
			async function chooseStyle(value) {
				if (saving || loading || value === style) return;
				setSaving(true); setNotice('');
				try {
					var saved = await api('/settings', { method: 'POST', body: { replyStyle: value } });
					setStyle(replyStyle(saved.replyStyle).id);
					props.onStyleSaved(saved.replyStyle);
					setNotice('已保存，将用于新对话及已有对话的后续回复。');
				} catch (error) { setNotice('保存失败：' + error.message); }
				finally { setSaving(false); }
			}
			return h('div', { className: 'dsh-wh-settings' },
				h('fieldset', { className: 'dsh-wh-style-settings', disabled: loading || saving },
					h('legend', null, '回答风格'),
					h('p', null, '默认使用均衡问答。设置持续生效；当次提问中明确指定的要求优先。'),
					REPLY_STYLES.map(function (item) { return h('label', { key: item.id, className: 'dsh-wh-style-option' },
						h('input', { type: 'radio', name: 'dsh-wh-reply-style', value: item.id, checked: style === item.id, onChange: function () { return chooseStyle(item.id); } }),
						h('span', null, h('strong', null, item.name), h('small', null, item.description))); })),
				loading || saving || notice ? h('p', { role: 'status', className: 'dsh-wh-notice' }, loading ? '正在读取设置…' : saving ? '正在保存…' : notice) : null,
				h(StorageSettings, { directory: props.directory, onSaved: props.onDirectorySaved }));
		}

		function Modal(props) {
			var ref = useRef(null);
			useEffect(function () {
				var previous = document.activeElement;
				var dialog = ref.current;
				if (dialog && !dialog.open) dialog.showModal();
				return function () {
					if (dialog && dialog.open) dialog.close();
					if (previous && previous.isConnected) previous.focus();
				};
			}, []);
			return h('dialog', { ref: ref, className: 'dsh-wh-modal', 'aria-labelledby': 'dsh-wh-modal-title',
				onCancel: function (event) { event.preventDefault(); props.onClose(); },
				onClick: function (event) {
					if (event.target !== event.currentTarget) return;
					var box = event.currentTarget.getBoundingClientRect();
					if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) props.onClose();
				} },
				h('div', { className: 'dsh-wh-modal-heading' }, h('h2', { id: 'dsh-wh-modal-title' }, props.title),
					h('button', { type: 'button', className: 'dsh-wh-link', 'aria-label': '关闭弹窗', onClick: props.onClose }, '×')),
				props.children);
		}

		function TopicsMigration(props) {
			var [selected, setSelected] = useState(props.pending.candidates[0]);
			var [saving, setSaving] = useState(false);
			var [error, setError] = useState('');
			async function choose(action) {
				setSaving(true);
				setError('');
				try {
					var result = await api('/topics-migration', { method: 'POST', body: { action: action, source: selected } });
					props.onSaved(result, action);
				} catch (err) {
					setError(err.message);
				} finally {
					setSaving(false);
				}
			}
			return h('section', { className: 'dsh-wh-storage', 'aria-label': '旧资料目录' },
				h('strong', null, '发现旧的智囊团资料'),
				h('p', null, '请选择以后保存笔记和记忆卡的位置。旧对话仍可查看。复制时保留原文件和新目录中的同名文件。'),
				h('select', { className: 'dsh-wh-select', 'aria-label': '旧资料目录', value: selected, disabled: saving, onChange: function (e) { setSelected(e.target.value); } },
					props.pending.candidates.map(function (dir) { return h('option', { key: dir, value: dir }, dir); })),
				h('p', null, '新默认目录：' + props.pending.destination),
				h('div', { className: 'dsh-wh-filter-row' },
					h('button', { type: 'button', className: 'dsh-wh-primary', disabled: saving, onClick: function () { return choose('keep'); } }, '继续使用旧目录'),
					h('button', { type: 'button', className: 'dsh-wh-btn', disabled: saving, onClick: function () { return choose('copy'); } }, '复制资料到新目录'),
					h('button', { type: 'button', className: 'dsh-wh-btn', disabled: saving, onClick: function () { return choose('new'); } }, '从新目录开始')),
				error ? h('p', { role: 'alert', className: 'dsh-wh-error' }, error) : null);
		}

		function DeleteConversationButton(props) {
			var [open, setOpen] = useState(false);
			var [busy, setBusy] = useState(false);
			var [error, setError] = useState('');
			var pending = useRef(false);
			async function confirmDelete() {
				if (pending.current || props.disabled) return;
				pending.current = true;
				setBusy(true); setError('');
				try { await props.onConfirm(); setOpen(false); }
				catch (err) { setError(err.message || '删除失败，请重试。'); }
				finally { pending.current = false; setBusy(false); }
			}
			return h('div', { className: 'dsh-wh-delete-control', onClick: function (event) { event.stopPropagation(); } },
				h('button', { type: 'button', className: 'dsh-wh-icon-button is-danger', title: '删除对话',
					'aria-label': '删除对话' + (props.title ? '：' + props.title : ''), disabled: busy || props.disabled,
					onClick: function () { if (!busy && !props.disabled) { setError(''); setOpen(true); } } },
					h('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, 'aria-hidden': true },
						h('path', { d: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7', strokeLinecap: 'round', strokeLinejoin: 'round' }))),
				open ? h(Modal, { title: '删除对话', onClose: function () { if (!pending.current) setOpen(false); } },
					h('p', null, '确认删除' + (props.title ? '《' + props.title + '》' : '这场对话') + '？删除后不会带入新对话前情，可在「历史对话」的「已删除」中恢复。'),
					error ? h('p', { className: 'dsh-wh-error', role: 'alert' }, error) : null,
					h('div', { className: 'dsh-wh-actions' },
						h('button', { type: 'button', className: 'dsh-wh-btn', disabled: busy, onClick: function () { setOpen(false); } }, '取消'),
						h('button', { type: 'button', className: 'dsh-wh-btn is-danger', disabled: busy, onClick: confirmDelete }, busy ? '删除中…' : '确认删除'))) : null);
		}


		function App() {
			var restored = readPage();
			var viewState = useState(restored.view || 'hall');
			var view = viewState[0];
			var setView = viewState[1];

			var domainState = useState(restored.domainId || null);
			var domainId = domainState[0];
			var setDomainId = domainState[1];

			var masterIdState = useState(restored.masterId || '');
			var masterId = masterIdState[0];
			var setMasterId = masterIdState[1];

			var deskTargetState = useState(restored.deskTarget || { tab: 'sessions', sessionId: '', notePath: '' });
			var deskTarget = deskTargetState[0];
			var setDeskTarget = deskTargetState[1];

			var overviewState = useState({
				domains: [],
				people: [],
				counts: {},
				sessions: [],
				notes: [],
				skillsDir: '',
				rosterFile: '',
				topicsRoot: '',
				hallDir: '',
				transcriptsDir: '',
				memoriesDir: '',
				syncedCount: 0,
				storageError: '',
			});
			var overview = overviewState[0];
			var setOverview = overviewState[1];
			var [topicsNotice, setTopicsNotice] = useState('');

			var overviewStatusState = useState('loading');
			var overviewStatus = overviewStatusState[0];
			var setOverviewStatus = overviewStatusState[1];

			var conversationState = useState(restored.conversation || null);
			var activeConversation = conversationState[0];
			var setActiveConversation = conversationState[1];

			var busyState = useState('');
			var busyId = busyState[0];
			var setBusyId = busyState[1];

			var syncingState = useState(false);
			var syncing = syncingState[0];
			var setSyncing = syncingState[1];

			var agentModeState = useState(normalizeAgentPreset(restored.agentPreset));
			var agentPreset = agentModeState[0];
			var setAgentPreset = agentModeState[1];
			var storageOpenState = useState(false);
			var storageOpen = storageOpenState[0];
			var setStorageOpen = storageOpenState[1];

			var errorState = useState('');
			var error = errorState[0];
			var setError = errorState[1];

			var refreshState = useState(0);
			var refresh = refreshState[0];
			var setRefresh = refreshState[1];
			var [deletedSession, setDeletedSession] = useState(null);
			var [restoring, setRestoring] = useState(false);
			useEffect(function () {
				rememberPage({ view: view, domainId: domainId, masterId: masterId, deskTarget: deskTarget,
					conversation: activeConversation, agentPreset: agentPreset });
			}, [view, domainId, masterId, deskTarget, activeConversation, agentPreset]);

			function setSessionDeleted(sessionId, deleted) {
				return api('/session-delete', { method: 'POST', body: { sessionId: sessionId, deleted: deleted } })
					.then(function () { setRefresh(function (v) { return v + 1; }); });
			}

			function undoDelete() {
				setRestoring(true);
				setSessionDeleted(deletedSession, false).then(function () { setDeletedSession(null); })
					.catch(function (err) { setError(err.message); })
					.finally(function () { setRestoring(false); });
			}

			function loadOverview(forceSync) {
				if (forceSync) setSyncing(true);
				setOverviewStatus(function (status) { return status === 'ready' ? 'ready' : 'loading'; });
				return api(forceSync ? '/sync' : '/overview', forceSync ? { method: 'POST', body: {} } : undefined)
					.then(function (data) {
					if (!data || !data.ok || !Array.isArray(data.domains) || data.domains.length === 0) throw new Error('智囊团概览没有返回领域名册。');
						setOverview(data);
						setOverviewStatus('ready');
					})
					.catch(function (primaryError) {
						return api('/roster').then(function (r) {
							if (!r || !r.ok) throw new Error('名册接口没有返回数据。');
							setOverview(function (prev) { return Object.assign({}, prev, r); });
							setOverviewStatus('ready');
						}).catch(function (fallbackError) {
							setOverviewStatus('error');
							setError('智囊团加载失败：' + (fallbackError.message || primaryError.message || '请稍后重试。'));
						});
					})
					.then(function () {
						if (forceSync) setSyncing(false);
					});
			}

			useEffect(function () {
				loadOverview(false);
			}, [refresh]);

			var domain = null;
			(overview.domains || []).forEach(function (item) {
				if (item.id === domainId) domain = item;
			});

			var managed = overview.managed || [];
			var masterRecord = managed.find(function (item) { return item.person.id === masterId; });
			var [historicMaster, setHistoricMaster] = useState(null);
			var activeMaster = masterId ? personById(masterId, overview.people) || (masterRecord && masterRecord.person)
				|| (historicMaster && historicMaster.id === masterId ? historicMaster : null) : null;
			useEffect(function () {
				if (view !== 'master' || !masterId || activeMaster || overviewStatus !== 'ready') return;
				var cancelled = false;
				api('/master?id=' + encodeURIComponent(masterId)).then(function (payload) { if (!cancelled) setHistoricMaster(payload.master); })
					.catch(function (err) { if (!cancelled) setError(err.message); });
				return function () { cancelled = true; };
			}, [view, masterId, activeMaster, overviewStatus]);

			function openMasterDesk(id, target) {
				setError('');
				var currentDomain = domain && (domain.people || []).indexOf(id) >= 0 ? domain : null;
				var targetDomain = currentDomain && currentDomain.id;
				if (!currentDomain) {
					var foundDom = domainForPerson(id, overview.people, overview.domains);
					if (foundDom) targetDomain = foundDom.id;
				}
				setDomainId(targetDomain || null);
				setMasterId(id);
				setDeskTarget(target || { tab: 'sessions', sessionId: '', notePath: '' });
				setView('master');
				if (!personById(id, overview.people) && !managed.some(function (entry) { return entry.person.id === id; })) {
					api('/master?id=' + encodeURIComponent(id)).then(function (payload) { setHistoricMaster(payload.master); })
						.catch(function (err) { setError(err.message); });
				}
			}

			function openInstalledMaster(person) {
				setHistoricMaster(person);
				if (person.active !== false) setOverview(function (prev) { return Object.assign({}, prev, { people: (prev.people || []).concat(person) }); });
				setDomainId(person.domain);
				setMasterId(person.id);
				setDeskTarget({ tab: 'sessions', sessionId: '', notePath: '' });
				setActiveConversation(null);
				setView('master');
				setRefresh(function (value) { return value + 1; });
			}

			function goHall() {
				setError('');
				setDomainId(null);
				setMasterId('');
				setView('hall');
				setRefresh(refresh + 1);
			}

			function goDomain(id) {
				setError('');
				setDomainId(id);
				setMasterId('');
				setView('domain');
				setRefresh(refresh + 1);
			}

			function goArchive() {
				setError('');
				setView('archive');
				setRefresh(refresh + 1);
			}

			function enterConversation(sessionId, details) {
				var options = details || {};
				var archived = (overview.sessions || []).filter(function (item) { return item.sessionId === sessionId; })[0] || {};
				var masterIdForChat = options.masterId || archived.masterId || '';
				var master = personById(masterIdForChat, overview.people) || personById(masterIdForChat, overview.helpers);
				setError('');
				setActiveConversation({
					sessionId: sessionId,
					title: options.title || archived.title || (options.isCouncil || archived.isCouncil ? '多师议事' : '智囊团对话'),
					masterId: masterIdForChat,
					masterName: options.masterName || archived.masterName || (master && master.name) || '',
					participantNames: options.participantNames || archived.participantNames || [],
					agentPreset: options.agentPreset || archived.agentPreset || 'standard',
					initialQuestion: options.initialQuestion || '',
					isCouncil: Boolean(options.isCouncil || archived.isCouncil),
					returnView: options.returnView || (view === 'conversation' ? 'hall' : view),
				});
				setView('conversation');
			}

			function closeConversation() {
				var returnView = activeConversation && activeConversation.returnView;
				setActiveConversation(null);
				setError('');
				setView(returnView && returnView !== 'conversation' ? returnView : 'hall');
			}

			function goBack() {
				if (view === 'conversation') {
					closeConversation();
				} else if (view === 'master' && domain) {
					goDomain(domain.id);
				} else {
					goHall();
				}
			}

			var containerClass = 'dsh-wh' + (view === 'hall' ? ' is-hall' : ' is-room') + (view === 'master' ? ' is-master-page' : '') + (view === 'conversation' ? ' is-conversation' : '');
			var pageActions = h('div', { className: 'dsh-wh-actions' },
				view !== 'archive'
					? h('button', { type: 'button', className: 'dsh-wh-btn', onClick: goArchive }, '历史对话')
					: h('button', { type: 'button', className: 'dsh-wh-btn', disabled: syncing, onClick: function () { loadOverview(true); } }, syncing ? '刷新中…' : '刷新本地记录'),
				view === 'hall' ? h('button', { type: 'button', className: 'dsh-wh-btn is-gold', onClick: function () { setError(''); setView('council'); } }, '多师议事') : null,
				h('button', { type: 'button', className: 'dsh-wh-btn', onClick: function () { setStorageOpen(true); } }, '系统设置'));

			return h(
				'div',
				{ className: containerClass },
				h('style', null, CSS),
				h('div', { className: 'dsh-wh-page-heading' + (view === 'master' || view === 'conversation' ? ' is-pinned' : '') },
				view !== 'hall' ? h('nav', { className: 'dsh-wh-navigation', 'aria-label': '全局导航' },
					h('button', { type: 'button', className: 'dsh-wh-icon-button', 'aria-label': '返回上一页', title: '返回上一页', onClick: goBack },
						h('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, 'aria-hidden': true },
							h('path', { d: 'M15 5l-7 7 7 7M8 12h13', strokeLinecap: 'round', strokeLinejoin: 'round' }))),
					h('button', { type: 'button', className: 'dsh-wh-nav-home', onClick: goHall }, '智囊团'),
					(view === 'master' || view === 'conversation') && domain ? h(React.Fragment, null,
						h('span', { 'aria-hidden': true }, '/'),
						h('button', { type: 'button', className: 'dsh-wh-nav-domain', onClick: function () { goDomain(domain.id); } }, domain.name)) : null
				) : null,
				h(
					'header',
					{ className: 'dsh-wh-top' + (view === 'master' ? ' is-master' : '') },
					h(
						'div',
						null,
						view !== 'hall'
							? h(
									'p',
									{ className: 'dsh-wh-kicker' },
								view === 'council' ? '智囊团 · 议事' : (view === 'conversation' ? '智囊团 · 对话' : (view === 'master' && domain ? '智囊团 · ' + domain.name : '智囊团')),
								)
							: null,
						h(
							'h1',
							{ key: view + ':' + (domainId || '') + ':' + (masterId || '') },
							view === 'hall'
								? '智囊团'
								: view === 'domain' && domain
									? domain.name
									: view === 'master' && activeMaster
										? activeMaster.name
									: view === 'council'
										? '多师议事'
											: view === 'add' ? '女娲炼师'
										: view === 'conversation' && activeConversation
											? (activeConversation.isCouncil ? '多师议事' : (activeConversation.masterName || '专家对话'))
											: '历史对话',
						),
					),
					view !== 'hall' ? pageActions : null,
				),
				),
				view === 'hall' ? h('div', { className: 'dsh-wh-toolbar', role: 'group', 'aria-label': '智囊团工具栏' },
					h(AgentModePicker, { value: agentPreset, onChange: setAgentPreset, disabled: Boolean(busyId) }),
					pageActions) : null,
			storageOpen
				? h(Modal, { title: '系统设置', onClose: function () { setStorageOpen(false); } },
					h(SystemSettings, { directory: overview.transcriptsDir, replyStyle: overview.replyStyle,
						onStyleSaved: function (style) { setOverview(function (prev) { return Object.assign({}, prev, { replyStyle: style }); }); },
						onDirectorySaved: function (directory) {
					setOverview(function (prev) { return Object.assign({}, prev, { transcriptsDir: directory, storageError: '' }); });
					setRefresh(function (value) { return value + 1; });
				} }))
				: null,
				overview.topicsMigration ? h(TopicsMigration, { pending: overview.topicsMigration, onSaved: function (result, action) {
					setOverview(function (prev) { return Object.assign({}, prev, { topicsMigration: null, topicsRoot: result.topicsRoot }); });
					setTopicsNotice(action === 'copy' ? '已复制 ' + result.copied + ' 份资料，保留 ' + result.skipped + ' 份同名文件。' : '');
					setRefresh(function (value) { return value + 1; });
				} }) : null,
				topicsNotice && view === 'hall' ? h('p', { className: 'dsh-wh-notice', role: 'status' }, topicsNotice) : null,
				error && !(view === 'hall' && overviewStatus === 'error') ? h('p', { className: 'dsh-wh-error', role: 'alert' }, error) : null,
					deletedSession ? h('div', { className: 'dsh-wh-toast' },
						h('span', { role: 'status' }, '对话已移到「已删除」。'),
						h('button', { type: 'button', className: 'dsh-wh-btn', disabled: restoring, onClick: undoDelete }, '撤销'),
						h('button', { type: 'button', className: 'dsh-wh-link', 'aria-label': '关闭提示', onClick: function () { setDeletedSession(null); } }, '×')
					) : null,
			overview.storageError ? h('p', { className: 'dsh-wh-error', role: 'status' }, overview.storageError + '。聊天仍可继续，可在「系统设置」更换对话保存文件夹。') : null,
				view === 'hall' && overviewStatus === 'loading'
					? h(HallLoading, null)
					: null,
				view === 'hall' && overviewStatus === 'error'
					? h(HallLoadError, { message: error, onRetry: function () { setError(''); loadOverview(false); } })
					: null,
				view === 'hall' && overviewStatus === 'ready'
				? h('div', { className: 'dsh-wh-hall-content' },
					h(Doors, {
							domains: overview.domains || [],
							busyId: busyId,
							counts: overview.counts || {},
							onOpen: goDomain,
							onNuwa: function () {
									setError('');
									setView('add');
							},
							onNuwaImport: function () {
									setError('');
									setView('add');
							},
			}),
			)
					: null,
					view === 'add' ? h(AddMaster, {
						domains: overview.domains || [],
						agentPreset: agentPreset,
						onChangeAgentPreset: setAgentPreset,
						busy: Boolean(busyId),
						onNuwa: function (tier, request) {
							enterNuwa(overview, agentPreset, tier, request, setBusyId, setError, function (sessionId) {
								enterConversation(sessionId, { masterId: 'nuwa', masterName: '女娲', agentPreset: agentPreset, returnView: 'add',
									initialQuestion: '提炼' + request.name + (request.purpose ? '：' + request.purpose : '') });
							});
						},
						onInstalled: openInstalledMaster,
					}) : null,
				view === 'domain' && domain
					? h(Roster, {
							domain: domain,
							people: overview.people || [],
							domains: overview.domains || [],
							counts: overview.counts || {},
							onSelectMaster: function (item) { openMasterDesk(item.id); },
						})
					: null,
				view === 'council'
					? h(CouncilHall, {
							domains: overview.domains || [],
							people: overview.people || [],
							busy: busyId === 'council',
							agentPreset: agentPreset,
							onChangeAgentPreset: setAgentPreset,
							onStart: function (opts) {
								var selected = (overview.people || []).filter(function (item) { return opts.participantIds.indexOf(item.id) >= 0; });
							startCouncilSession(selected, overview, Object.assign({}, opts, { agentPreset: agentPreset }), setBusyId, setError, function (sessionId) {
									enterConversation(sessionId, {
										isCouncil: true,
										title: '多师议事',
										participantNames: selected.map(function (item) { return item.name; }),
										initialQuestion: opts.topic.trim(),
										agentPreset: agentPreset,
									});
								});
							},
						})
					: null,
				view === 'master' && activeMaster
					? h(MasterDesk, {
							key: activeMaster.id,
							master: activeMaster,
							overview: overview,
							initialTarget: deskTarget,
							onTargetChange: function (target) {
								setDeskTarget(function (previous) { return previous.tab === target.tab && previous.sessionId === target.sessionId && previous.notePath === target.notePath ? previous : target; });
							},
							busyId: busyId,
							agentPreset: agentPreset,
							onChangeAgentPreset: setAgentPreset,
							onStartSession: function (opts) {
								startMasterSession(activeMaster, overview, Object.assign({}, opts, { agentPreset: agentPreset }), setBusyId, setError, function (sessionId) {
									enterConversation(sessionId, {
										masterId: activeMaster.id,
										masterName: activeMaster.name,
										initialQuestion: opts.topic || '',
										agentPreset: agentPreset,
									});
								});
							},
							onResumeSession: function (sessionId) {
								enterConversation(sessionId, { masterId: activeMaster.id, masterName: activeMaster.name });
							},
								refresh: refresh,
								onRemoved: function () { goHall(); },
								onStateChanged: function (person) {
									setHistoricMaster(person);
									var selectedDomains = masterDomains(person);
									if (selectedDomains.indexOf(domainId) < 0) setDomainId(selectedDomains[0] || null);
									setOverview(function (prev) { return Object.assign({}, prev, {
										people: (prev.people || []).filter(function (item) { return item.id !== person.id; }).concat(person.active !== false && !person.removed ? [person] : []),
										domains: (prev.domains || []).map(function (domain) { return Object.assign({}, domain, { people: (domain.people || []).filter(function (id) { return id !== person.id; })
											.concat(person.active !== false && !person.removed && selectedDomains.indexOf(domain.id) >= 0 ? [person.id] : []) }); }),
										managed: (prev.managed || []).map(function (entry) { return entry.person.id === person.id ? Object.assign({}, entry, { person: person, active: person.active }) : entry; }),
									}); });
									setRefresh(function (value) { return value + 1; });
								},
								onDelete: function (sessionId) {
									return setSessionDeleted(sessionId, true).then(function () { setDeletedSession(sessionId); });
								},
							onDataChanged: function () {
								setRefresh(function (v) { return v + 1; });
							},
						})
					: null,
				view === 'archive'
					? h(ArchiveHall, {
							overview: overview,
							onOpenSession: function (session) {
								if (session.isCouncil) enterConversation(session.sessionId, { isCouncil: true, title: session.title, participantNames: session.participantNames });
								else openMasterDesk(session.masterId, { tab: 'sessions', sessionId: session.sessionId, notePath: '' });
							},
							onOpenNote: function (note) {
								openMasterDesk(note.masterId, { tab: 'notes', sessionId: '', notePath: note.path });
							},
							onResumeSession: function (sessionId) {
								enterConversation(sessionId, {});
							},
								onSetSessionDeleted: function (sessionId, deleted) {
										return setSessionDeleted(sessionId, deleted)
											.then(function () { setDeletedSession(deleted ? sessionId : null); })
										.catch(function (err) { setError(err.message || '更新对话状态失败'); if (deleted) throw err; });
								},
						})
					: null,
				view === 'conversation' && activeConversation
					? h(EmbeddedChat, {
							key: activeConversation.sessionId,
							conversation: activeConversation,
							busy: Boolean(busyId),
							domains: overview.domains || [],
							onInstalled: openInstalledMaster,
							onSend: function (text) { return sendConversationMessage(activeConversation.sessionId, text); },
							onSaved: function () { setRefresh(function (value) { return value + 1; }); },
						})
					: null,
			);
		}

		// ─── Hall Doors & Domain Roster ──────────────────────────────────────────

		function Doors(props) {
			return h(
				'div',
				{ className: 'dsh-wh-doors' },
				(props.domains || []).map(function (domain, index) {
					return h(Door, { key: domain.id, domain: domain, index: index, onOpen: props.onOpen });
				}).concat(h(NuwaDoor, { key: 'nuwa', index: (props.domains || []).length, pending: props.busyId === 'nuwa', onOpen: props.onNuwa, onImport: props.onNuwaImport })),
			);
		}

		function HallLoading() {
			return h(
				'div',
				{ className: 'dsh-wh-hall-state', role: 'status', 'aria-live': 'polite' },
				h('span', { className: 'dsh-wh-hall-state-seal', 'aria-hidden': 'true' }, '智'),
				h('span', null, '正在载入领域名册…'),
			);
		}

		function HallLoadError(props) {
			return h(
				'div',
				{ className: 'dsh-wh-hall-state is-error', role: 'alert' },
				h('span', null, props.message || '名册暂时没有载入。'),
				h('button', { type: 'button', className: 'dsh-wh-btn is-gold', onClick: props.onRetry }, '重新载入'),
			);
		}

		function NuwaDoor(props) {
			var failedState = useState(false);
			var failed = failedState[0];
			var setFailed = failedState[1];
			return h(
				'div',
				{
					className: 'dsh-wh-door is-nuwa' + (failed ? ' is-plain' : '') + (props.pending ? ' is-busy' : ''),
					style: { '--wh-tint': '#e4d2a8', animationDelay: props.index * 120 + 'ms' },
				},
				failed ? null : h('img', {
					className: 'dsh-wh-door-art dsh-wh-nuwa-image',
					src: DOOR_BASE + encodeURIComponent('nuwa') + '&v=2',
					alt: '',
					draggable: false,
					onError: function () { setFailed(true); },
				}),
				h('span', { className: 'dsh-wh-door-shade' }),
				h('button', {
					type: 'button',
					className: 'dsh-wh-door-hit',
					'aria-label': '女娲炼师：导入已有 Skill 或提炼大师',
					disabled: props.pending,
					onClick: props.onOpen,
				}),
				h(
					'span',
					{ className: 'dsh-wh-door-copy' },
					h('span', { className: 'dsh-wh-seal' }, '造'),
					h('span', { className: 'dsh-wh-door-name' }, '女娲炼师'),
					h('span', { className: 'dsh-wh-nuwa-tagline' }, '导入已有 Skill · 女娲提炼'),
				),
				h('button', {
					type: 'button',
					className: 'dsh-wh-nuwa-import',
					disabled: props.pending,
					onClick: props.onImport,
				}, '导入已有 Skill'),
			);
		}

		function Door(props) {
			var domain = props.domain;
			var failedState = useState(false);
			var failed = failedState[0];
			var setFailed = failedState[1];
			return h(
				'button',
				{
					type: 'button',
					className: 'dsh-wh-door' + (failed ? ' is-plain' : ''),
					style: { '--wh-tint': domain.tint, animationDelay: props.index * 120 + 'ms' },
					onClick: function () { props.onOpen(domain.id); },
				},
				failed
					? null
					: h('img', {
							className: 'dsh-wh-door-art' + (domain.id === 'wealth' ? ' is-wealth-bright' : ''),
							src: DOOR_BASE + encodeURIComponent(domain.id) + '&v=4',
							alt: '',
							draggable: false,
							onError: function () { setFailed(true); },
						}),
				h('span', { className: 'dsh-wh-door-shade' }),
				h('span', { className: 'dsh-wh-door-frame' }),
				h(
					'span',
					{ className: 'dsh-wh-door-copy' },
					h('span', { className: 'dsh-wh-seal' }, domain.seal),
					h('span', { className: 'dsh-wh-door-name' }, domain.name),
				),
			);
		}

		function readFileBase64(file) {
			return new Promise(function (resolve, reject) {
				var reader = new FileReader();
				reader.onerror = function () { reject(new Error('无法读取 ' + file.name)); };
				reader.onload = function () { resolve(String(reader.result).split(',')[1]); };
				reader.readAsDataURL(file);
			});
		}

		function titleFromSkill(name) {
			var base = String(name || '').replace(/-perspective$/i, '').replace(/[-_]+/g, ' ').trim();
			return (base || '导入大师').slice(0, 24);
		}

		function shortHash(value) {
			var hash = 0;
			var text = String(value || '');
			for (var i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
			return hash.toString(36).slice(0, 6);
		}

		function importForm(info, domains, localPath) {
			domains = domains || [];
			var draft = info.draft || {};
			var profile = draft.profile || {};
			function plain(value, max) { return typeof value === 'string' ? value.trim().slice(0, max) : ''; }
			function list(value) { return Array.isArray(value) ? value.filter(function (part) { return typeof part === 'string'; }).join('\n') : ''; }
			var summary = plain(info.description, 100);
			var domain = domains.some(function (item) { return item.id === draft.domain; }) ? draft.domain : '';
			if (!domain) domain = (domains.find(function (item) { return item.id === 'craft'; }) || domains[0] || {}).id || '';
			var also = domains.some(function (item) { return item.id === draft.also; }) ? draft.also : '';
			if (also === domain) also = '';
			var id = plain(draft.id, 48);
			if (!/^[a-z0-9-]{2,48}$/.test(id)) {
				id = String(info.name || 'imported').toLowerCase().replace(/-perspective$/, '').replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
			}
			if (!/^[a-z0-9-]{2,48}$/.test(id)) id = 'imported-' + shortHash(localPath || info.name || 'skill');
			var name = plain(draft.name, 24) || plain(info.heading, 24) || titleFromSkill(info.name);
			return {
				id: id,
				name: name,
				who: plain(draft.who, 80) || summary.slice(0, 80), helps: plain(draft.helps, 100) || summary, line: plain(draft.line, 64),
				domain: domain, also: also,
				overview: plain(profile.overview, 360) || plain(info.overview, 360),
				goodAt: list(profile.goodAt) || list(info.topics), examples: list(profile.questionExamples),
				method: plain(profile.method, 160), boundaries: plain(profile.boundaries, 160),
				source: 'imported', origin: localPath || '', version: '',
			};
		}

		function splitLines(value) {
			return (value || '').split(/\r?\n/).map(function (line) { return line.trim(); }).filter(Boolean);
		}

		function personFromImport(info, domains, localPath) {
			var form = importForm(info, domains, localPath);
			return {
				id: form.id, skill: info.name, name: form.name, who: form.who, helps: form.helps, line: form.line,
				domain: form.domain, also: form.also, source: { type: 'imported' },
				profile: { overview: form.overview, goodAt: splitLines(form.goodAt), questionExamples: splitLines(form.examples),
					method: form.method, boundaries: form.boundaries },
			};
		}

		function AddMaster(props) {
			var localState = useState(props.localImport || null);
			var local = localState[0];
			var setLocal = localState[1];
			var [method, setMethod] = useState('import');
			var [tier, setTier] = useState('快速');
			var [distillName, setDistillName] = useState('');
			var [distillPurpose, setDistillPurpose] = useState('');
			var [fileChoiceOpen, setFileChoiceOpen] = useState(false);
			var [pickerNotice, setPickerNotice] = useState('');
			var folderInputRef = useRef(null);
			var zipInputRef = useRef(null);
			var [bundle, setBundle] = useState(local ? { localPath: local.path, previewDigest: local.digest } : null);
			var [inspection, setInspection] = useState(local ? local.info : null);
			var [busy, setBusy] = useState(false);
			var [error, setError] = useState('');
			var [pathDraft, setPathDraft] = useState(props.localImport ? props.localImport.path : '');
			var [pending, setPending] = useState(null);
			var [scan, setScan] = useState({ open: false, busy: false, candidates: [], roots: [], error: '' });
			var [scanQuery, setScanQuery] = useState('');
			var [confirmation, setConfirmation] = useState(null);
			var [activateNow, setActivateNow] = useState(false);
			var [reviewed, setReviewed] = useState(false);
			var confirmationRef = useRef(null);
			useEffect(function () {
				if (confirmation && confirmationRef.current) confirmationRef.current.focus();
			}, [confirmation]);

			function resetLocal() {
				setLocal(null);
				setBundle(null);
				setInspection(null);
				setScan(function (prev) { return Object.assign({}, prev, { open: false }); });
				setPending(null);
				setConfirmation(null);
			}

			function cancelLocal() {
				if (typeof props.onCancel === 'function') props.onCancel();
				else resetLocal();
			}

			function reviewImport(info, payload, origin) {
				setReviewed(false);
				setActivateNow(false);
				setConfirmation({ info: info, payload: payload, origin: origin });
			}

			async function installImported() {
				if (busy || !confirmation || !reviewed) return;
				var info = confirmation.info;
				var origin = confirmation.origin;
				setError('');
				setBusy(true);
				try {
					var result = await api('/master-install', { method: 'POST', body: Object.assign({}, confirmation.payload, {
						person: personFromImport(info, props.domains, origin), avatar: '', confirmed: true, activate: activateNow,
						source: 'imported', origin: origin || '', version: info.version || '',
					}) });
					props.onInstalled(result.person);
				} catch (err) {
					setError(err.message || '安装失败。');
				} finally {
					setBusy(false);
				}
			}

			function acceptLocal(result) {
				setPending(null);
				reviewImport(result.info, { localPath: result.path, previewDigest: result.digest }, result.path);
			}

			function installCurrentLocal() {
				if (!local) return;
				reviewImport(local.info, { localPath: local.path, previewDigest: local.digest }, local.path);
			}

			function installUploaded() {
				if (!inspection || !bundle) return;
				reviewImport(inspection, bundle, '');
			}

			function acceptProbe(result) {
				if (result.verdict === 'direct-import') setPending({ kind: 'direct', result: result });
				else if (result.verdict === 'multiple') setPending({ kind: 'multiple', result: result });
				else setPending({ kind: result.verdict || 'empty', result: result });
			}

			async function chooseLocalSource() {
				if (busy) return;
				setBusy(true);
				setError('');
				setPickerNotice('');
				try {
					var result = await api('/master-pick', { method: 'POST', body: {} });
					if (result.cancelled) return;
					setPathDraft(result.path || '');
					resetLocal();
					acceptProbe(result);
				} catch (err) {
					if ([403, 404, 405, 501].includes(err.status)) {
						setFileChoiceOpen(true);
						setPickerNotice('已切换到文件选择，请选择 Skill 文件夹或 ZIP 文件。');
					}
					else setError(err.message);
				} finally {
					setBusy(false);
				}
			}

			async function probePath(value) {
				var target = String(value || '').trim();
				if (!target || busy) return;
				setBusy(true);
				setError('');
				setPending(null);
				setConfirmation(null);
				setLocal(null);
				setBundle(null);
				setInspection(null);
				setScan(function (prev) { return Object.assign({}, prev, { open: false }); });
				try {
					var result = await api('/master-probe', { method: 'POST', body: { path: target } });
					acceptProbe(result);
				} catch (err) {
					setError(err.message || '无法检查这个路径。');
				} finally {
					setBusy(false);
				}
			}

			async function scanLocalSkills() {
				if (busy || scan.busy) return;
				setScan(function (prev) { return Object.assign({}, prev, { open: true, busy: true, error: '' }); });
				try {
					var result = await api('/master-scan', { method: 'POST', body: {} });
					setScan({ open: true, busy: false, candidates: result.candidates || [], roots: result.roots || [], error: '' });
				} catch (err) {
					setScan(function (prev) { return Object.assign({}, prev, { open: true, busy: false, error: err.message || '扫描失败。' }); });
				}
			}

			async function inspect(event, zipped) {
				var chosen = Array.from(event.target.files || []);
				event.target.value = '';
				if (!chosen.length) return;
				setBusy(true);
				setError('');
				setLocal(null);
				setPending(null);
				try {
					var files = chosen.filter(function (file) { return file.name !== '.DS_Store'; });
					if (files.length > 256 || files.reduce(function (sum, file) { return sum + file.size; }, 0) > 8 * 1024 * 1024) {
						throw new Error('请选择不超过 8 MB、256 个文件的 Skill。');
					}
					var upload = zipped ? { zip: await readFileBase64(files[0]) } : { files: await Promise.all(files.map(async function (file) {
						return { name: file.webkitRelativePath, data: await readFileBase64(file) };
					})) };
					var info = (await api('/master-preview', { method: 'POST', body: upload })).info;
					setBundle(upload);
					setInspection(info);
				} catch (err) {
					setError(err.message || '无法读取 Skill。');
				} finally {
					setBusy(false);
				}
			}

			var scanCandidates = (scan.candidates || []).filter(function (candidate) {
				var query = scanQuery.trim().toLowerCase();
				if (!query) return true;
				return (candidate.name + ' ' + (candidate.description || '') + ' ' + candidate.path).toLowerCase().indexOf(query) >= 0;
			});

			function pendingPanel() {
				if (!pending) return null;
				var result = pending.result || {};
				if (pending.kind === 'direct') {
					var info = result.info || {};
					var files = info.files || [];
					return h('section', { className: 'dsh-wh-local-check', 'aria-label': '本地 Skill 检查结果' },
						h('span', { className: 'dsh-wh-kicker' }, '检查结果'),
						h('h3', null, '可以加入当前智囊团'),
						h('p', null, h('strong', null, info.name || '这个 Skill'), ' 可直接复用，共 ' + files.length + ' 个文件。'),
						info.description ? h('p', { className: 'dsh-wh-local-desc' }, info.description) : null,
						h('details', { className: 'dsh-wh-opening' },
							h('summary', null, '查看这个 Skill 的开头'),
							h('pre', { className: 'dsh-wh-pre' }, String(info.preview || '').slice(0, 1200))),
						h('p', { className: 'dsh-wh-local-note' }, '加入只复制已有资料，不调用模型，也不消耗 token 重新生成大师卡片。'),
						h('p', { className: 'dsh-wh-local-note' }, '缺少人物信息或头像时会自动使用简卡。'),
						info.warnings && info.warnings.length ? h('div', { className: 'dsh-wh-local-warnings' },
							info.warnings.map(function (warning) { return h('p', { key: warning }, warning); })) : null,
						h('div', { className: 'dsh-wh-actions' },
							h('button', { type: 'button', className: 'dsh-wh-primary', disabled: busy, onClick: function () { acceptLocal(result); } }, '审阅并导入'),
							h('button', { type: 'button', className: 'dsh-wh-btn', disabled: busy, onClick: function () { setPending(null); } }, '取消')));
				}
				if (pending.kind === 'multiple') {
					return h('section', { className: 'dsh-wh-local-check', 'aria-label': '多个 Skill 候选' },
						h('span', { className: 'dsh-wh-kicker' }, '需要指定一个'),
						h('h3', null, '这个目录里有多个 Skill'),
						h('p', null, result.reason || '请选择要导入的那一个。'),
						h('div', { className: 'dsh-wh-scan-list' }, (result.candidates || []).map(function (candidate) {
							return h('button', { key: candidate, type: 'button', className: 'dsh-wh-scan-item', disabled: busy,
								onClick: function () { setPathDraft(candidate); probePath(candidate); } },
								h('span', { className: 'dsh-wh-scan-name' }, candidate.split('/').pop()),
								h('span', { className: 'dsh-wh-scan-path' }, candidate));
						})),
						h('button', { type: 'button', className: 'dsh-wh-btn', disabled: busy, onClick: function () { setPending(null); } }, '返回'));
				}
				if (pending.kind === 'needs-distillation') {
					var sources = result.sources || [];
					return h('section', { className: 'dsh-wh-local-check', 'aria-label': '资料目录检查结果' },
						h('span', { className: 'dsh-wh-kicker' }, '需要提炼'),
						h('h3', null, '这是资料，不是可直接安装的 Skill'),
						h('p', null, result.reason || '目录里没有 SKILL.md，不能直接放入智囊团。'),
						h('p', { className: 'dsh-wh-local-note' }, '它可以作为女娲的调研素材；提炼会调用模型并消耗 token，和直接导入不同。'),
						sources.length ? h('div', { className: 'dsh-wh-local-sources' },
							sources.slice(0, 8).map(function (source) { return h('p', { key: source.path }, (source.title || source.relative || source.path)); }),
							sources.length > 8 ? h('p', null, '另有 ' + (sources.length - 8) + ' 个文件…') : null) : null,
						h('button', { type: 'button', className: 'dsh-wh-btn', disabled: busy, onClick: function () { setPending(null); } }, '返回'));
				}
				return h('section', { className: 'dsh-wh-local-check', 'aria-label': '路径检查结果' },
					h('span', { className: 'dsh-wh-kicker' }, '不能直接导入'),
					h('h3', null, result.verdict === 'empty' ? '这个路径里没有可用资料' : '这个 Skill 需要先修正'),
					h('p', null, result.reason || '请检查路径或 Skill 结构后重试。'),
					h('button', { type: 'button', className: 'dsh-wh-btn', disabled: busy, onClick: function () { setPending(null); } }, '返回'));
			}

			function scanPanel() {
				if (!scan.open) return null;
				return h('section', { className: 'dsh-wh-scan', 'aria-label': '本地 Skill 扫描结果' },
					h('div', { className: 'dsh-wh-filter-row' },
						h('strong', null, '本地已有 Skill'),
						h('span', { className: 'dsh-wh-scan-count' }, scan.candidates.length + ' 个'),
						h('button', { type: 'button', className: 'dsh-wh-link', disabled: scan.busy, onClick: scanLocalSkills }, scan.busy ? '扫描中…' : '重新扫描')),
					h('p', { className: 'dsh-wh-scan-roots' }, scan.roots.length ? '已扫描：' + scan.roots.join(' · ') : '正在查找 ~/.agents/skills、~/.claude/skills 与智囊团 Skill 仓库…'),
					h('input', { className: 'dsh-wh-input', 'aria-label': '筛选本地 Skill', placeholder: '筛选名称、说明或路径', value: scanQuery,
						onChange: function (event) { setScanQuery(event.target.value); } }),
					scan.error ? h('p', { className: 'dsh-wh-error', role: 'alert' }, scan.error) : null,
					scan.busy ? h('p', { className: 'dsh-wh-scan-empty' }, '正在读取本地 Skill 名称和说明，不调用模型…') :
						(scanCandidates.length ? h('div', { className: 'dsh-wh-scan-list' }, scanCandidates.slice(0, 80).map(function (candidate) {
							return h('button', { key: candidate.path, type: 'button', className: 'dsh-wh-scan-item' + (candidate.installed ? ' is-installed' : ''),
								disabled: busy || candidate.installed, onClick: function () { setPathDraft(candidate.path); probePath(candidate.path); } },
								h('span', { className: 'dsh-wh-scan-name' }, candidate.name, candidate.hidden ? h('em', null, '隐藏') : null, candidate.installed ? h('em', null, '已在团中') : null),
								h('span', { className: 'dsh-wh-scan-desc' }, candidate.description || (/\.zip$/i.test(candidate.path) ? 'ZIP 包，点击检查后确认' : '点击检查是否可以导入')),
								h('span', { className: 'dsh-wh-scan-path' }, candidate.path));
						})) : h('p', { className: 'dsh-wh-scan-empty' }, '没有找到可直接导入的 Skill。可以粘贴路径再试。')));
			}

			return h('section', { className: 'dsh-wh-add' },
				local ? h('div', { className: 'dsh-wh-filter-row' },
					h('strong', { role: 'status' }, '已识别本地 Skill，可直接复用'),
					h('button', { type: 'button', className: 'dsh-wh-link', disabled: busy, onClick: cancelLocal }, '关闭导入')
				) : h('div', { className: 'dsh-wh-filter-row' },
					h('button', { type: 'button', className: 'dsh-wh-chip' + (method === 'import' ? ' is-on' : ''), 'aria-pressed': method === 'import',
						onClick: function () { setMethod('import'); } }, '导入已有 Skill'),
					h('button', { type: 'button', className: 'dsh-wh-chip' + (method === 'nuwa' ? ' is-on' : ''), 'aria-pressed': method === 'nuwa',
						onClick: function () { setMethod('nuwa'); } }, '使用女娲提炼')),
				method === 'nuwa' ? h('div', { className: 'dsh-wh-composer' },
					h('p', null, '女娲会研究资料并提炼新 Skill，消耗随档位和模型而变。生成草稿后可返回此页导入。'),
					h('label', { className: 'dsh-wh-form-field' }, '想提炼的大师',
						h('input', { className: 'dsh-wh-input', 'aria-label': '想提炼的大师', maxLength: 100, value: distillName,
							placeholder: '例如：卡帕西、王阳明', disabled: props.busy,
							onChange: function (event) { setDistillName(event.target.value); } })),
					h('label', { className: 'dsh-wh-form-field' }, '希望这位大师帮助你做什么（选填）',
						h('textarea', { className: 'dsh-wh-textarea', rows: 3, 'aria-label': '提炼需求', maxLength: 2000, value: distillPurpose,
							disabled: props.busy, onChange: function (event) { setDistillPurpose(event.target.value); } })),
					h(AgentModePicker, { value: props.agentPreset, onChange: props.onChangeAgentPreset, disabled: props.busy }),
					h('label', { className: 'dsh-wh-form-field' }, '调研档位', h('select', { className: 'dsh-wh-select', value: tier,
						onChange: function (event) { setTier(event.target.value); } },
						h('option', null, '快速'), h('option', null, '标准'), h('option', null, '深度'))),
					h('button', { type: 'button', className: 'dsh-wh-primary', disabled: props.busy || !distillName.trim(),
						onClick: function () { return props.onNuwa(tier, { name: distillName.trim(), purpose: distillPurpose.trim() }); } }, props.busy ? '正在准备…' : '开始提炼')) :
					h('div', { className: 'dsh-wh-composer' },
						h('div', { className: 'dsh-wh-import-lead' },
							h('strong', null, '直接复用，不重新生成'),
							h('p', null, '插件在本机检查并复制现有 Skill。导入后可在大师详情页启用。')),
						local ? h('p', { className: 'dsh-wh-local-path' }, '当前：' + local.path) : h('section', { className: 'dsh-wh-import-method', 'aria-label': '方法一：粘贴路径' },
							h('h3', null, '方法一：粘贴路径'),
							h('p', { className: 'dsh-wh-import-hint' }, '复制已有 Skill 文件夹、SKILL.md 或 ZIP 的本机路径，粘贴到下方后点击「检查路径」。检查通过后审阅正文，再确认导入。'),
							h('div', { className: 'dsh-wh-filter-row' },
								h('input', { className: 'dsh-wh-input', 'aria-label': '已有 Skill 路径', placeholder: '粘贴路径，如 ~/.agents/skills/buffett-perspective',
									value: pathDraft, onClick: function (event) { event.currentTarget.select(); },
									onChange: function (event) { setPathDraft(event.target.value); },
									onKeyDown: function (event) { if (isSubmitEnter(event)) { event.preventDefault(); probePath(pathDraft); } } }),
								h('button', { type: 'button', className: 'dsh-wh-primary', disabled: busy || !pathDraft.trim(), onClick: function () { probePath(pathDraft); } }, busy ? '检查中…' : '检查路径'),
								h('button', { type: 'button', className: 'dsh-wh-btn', disabled: busy || scan.busy, onClick: scanLocalSkills }, scan.busy ? '扫描中…' : '扫描本地 Skill')),
							h('p', { className: 'dsh-wh-import-hint' }, '支持绝对路径、~/ 路径、隐藏目录、SKILL.md 或 ZIP；也可以直接扫描本机已有的 Skill。')),
						local ? h('div', { className: 'dsh-wh-actions' },
							h('button', { type: 'button', className: 'dsh-wh-primary', disabled: busy, onClick: installCurrentLocal }, '审阅并导入')) : null,
						local ? null : h('section', { className: 'dsh-wh-import-method', 'aria-label': '方法二：从本机选择' },
							h('h3', null, '方法二：从本机选择'),
							h('p', { className: 'dsh-wh-import-hint' }, '不确定路径时，点击下方按钮选择包含 SKILL.md 的文件夹，或选择 Skill ZIP 包。选择后检查内容，审阅并确认导入。'),
							h('button', { type: 'button', className: 'dsh-wh-btn', disabled: busy, onClick: chooseLocalSource }, '从本机选择'),
							pickerNotice ? h('p', { className: 'dsh-wh-notice', role: 'status' }, pickerNotice) : null,
							h('input', { ref: folderInputRef, hidden: true, type: 'file', webkitdirectory: '', tabIndex: -1, disabled: busy, onChange: function (event) { setFileChoiceOpen(false); inspect(event, false); } }),
							h('input', { ref: zipInputRef, hidden: true, type: 'file', accept: '.zip', tabIndex: -1, disabled: busy, onChange: function (event) { setFileChoiceOpen(false); inspect(event, true); } })),
						fileChoiceOpen ? h(Modal, { title: '从本机选择', onClose: function () { setFileChoiceOpen(false); } },
							h('p', null, '选择要导入的 Skill 来源。'),
							h('div', { className: 'dsh-wh-actions' },
								h('button', { type: 'button', className: 'dsh-wh-btn', onClick: function () { folderInputRef.current.click(); } }, '选择文件夹'),
								h('button', { type: 'button', className: 'dsh-wh-btn', onClick: function () { zipInputRef.current.click(); } }, '选择 ZIP 文件'))) : null,
						pendingPanel(),
						local ? null : scanPanel(),
						inspection ? h('details', { className: 'dsh-wh-opening' },
							h('summary', null, '检查结果 · /' + inspection.name + ' · ' + inspection.files.length + ' 个文件' + (inspection.warnings.length ? ' · 有提示' : '')),
							inspection.warnings.map(function (warning) { return h('p', { key: warning }, warning); }),
							h('pre', { className: 'dsh-wh-pre' }, inspection.files.join('\n')),
							h('pre', { className: 'dsh-wh-pre' }, inspection.preview)) : null,
						inspection && !local ? h('div', { className: 'dsh-wh-actions' },
							h('button', { type: 'button', className: 'dsh-wh-primary', disabled: busy, onClick: installUploaded }, '审阅并导入')) : null,
						confirmation ? h('section', { className: 'dsh-wh-local-check', tabIndex: -1, ref: confirmationRef, 'aria-label': '导入前核对' },
							h('h3', null, '导入前核对'),
							h('p', null, '第三方 Skill 会给模型提供指令，可能改变回答或要求调用工具。只启用来源可信、内容已核对的 Skill。'),
							(confirmation.info.signals || []).length ? h('ul', { className: 'dsh-wh-local-warnings' }, confirmation.info.signals.map(function (signal) {
								var labels = { 'external-links': '外部链接', 'outside-bundle': '目录外引用', tools: '工具或命令', 'overriding-instructions': '可能覆盖原有指令' };
								return h('li', { key: signal }, labels[signal] || signal);
							})) : null,
							h('details', { className: 'dsh-wh-opening', open: true }, h('summary', null, '查看 SKILL.md'),
								h('pre', { className: 'dsh-wh-pre' }, confirmation.info.preview),
								confirmation.info.previewTruncated ? h('p', null, '预览仅显示正文前段。请在本地核对全文后继续。') : null),
							h('label', null, h('input', { type: 'checkbox', checked: reviewed, disabled: busy, onChange: function (event) { setReviewed(event.target.checked); } }), '我已核对来源与内容'),
							h('label', null, h('input', { type: 'checkbox', checked: activateNow, disabled: busy, onChange: function (event) { setActivateNow(event.target.checked); } }), '导入后立即启用'),
							h('div', { className: 'dsh-wh-actions' },
								h('button', { type: 'button', className: 'dsh-wh-primary', disabled: busy || !reviewed, onClick: installImported }, '确认导入'),
								h('button', { type: 'button', className: 'dsh-wh-btn', disabled: busy, onClick: function () { setConfirmation(null); } }, '取消'))) : null),

				error ? h('p', { className: 'dsh-wh-error', role: 'alert' }, error) : null,
				h('span', { role: 'status' }, busy ? '正在处理 Skill…' : '')
			);
		}

		function MasterProfile(props) {
			var profile = props.person.profile || {};
			function list(title, values) {
				return values && values.length ? h('div', null, h('strong', null, title),
					h('ul', null, values.map(function (value, index) { return h('li', { key: index }, value); }))) : null;
			}
			return h('div', { className: 'dsh-wh-profile' },
				profile.overview ? h('p', null, profile.overview) : null,
				list('擅长解答', profile.goodAt),
				list('你可以问', profile.questionExamples));
		}

		function sourceLabel(person) {
			var type = person.source && person.source.type;
			if (type === 'imported') return '导入 · 未验证';
			if (type === 'nuwa') return '女娲提炼 · 未验证';
			return person.source && person.source.validation === 'model-blind' ? '内置 · 模型盲评' : '内置 · 有验证记录';
		}

		function placeCardPreview(event) {
			var card = event.currentTarget;
			var wrap = card && card.parentElement;
			var preview = wrap && wrap.querySelector('.dsh-wh-card-preview');
			if (!preview) return;
			var rect = card.getBoundingClientRect();
			var viewportWidth = window.innerWidth || 1280;
			var viewportHeight = window.innerHeight || 800;
			var width = preview.offsetWidth || 380;
			var height = preview.offsetHeight || 320;
			var gap = 14;
			var margin = 16;
			var left = rect.right + gap;
			var side = 'right';
			if (left + width > viewportWidth - margin) {
				left = rect.left - width - gap;
				side = 'left';
			}
			if (left < margin) {
				left = Math.max(margin, Math.min(rect.left, viewportWidth - width - margin));
				side = left < rect.left ? 'left' : 'right';
			}
			var panelTop = rect.top + rect.height / 2 - height / 2;
			panelTop = Math.max(margin, Math.min(panelTop, viewportHeight - height - margin));
			preview.style.setProperty('--wh-preview-left', left + 'px');
			preview.style.setProperty('--wh-preview-top', panelTop + 'px');
			preview.dataset.side = side;
		}

		function Roster(props) {
			var ids = peopleFor(props.domain);
			var counts = props.counts || {};
			return h(
				'div',
				{ className: 'dsh-wh-grid' },
				ids.map(function (id, index) {
					var item = personById(id, props.people);
					if (!item) return null;
					var stat = counts[id];
					var badgeParts = [];
					if (stat && stat.sessions > 0) badgeParts.push(stat.sessions + ' 场对话');
					if (stat && stat.notes > 0) badgeParts.push(stat.notes + ' 篇笔记');
					var profile = item.profile || {};
					var previewId = 'dsh-wh-profile-' + props.domain.id + '-' + id;
					return h('div', { className: 'dsh-wh-card-wrap', key: props.domain.id + ':' + id }, h(
						'button',
						{
							type: 'button',
							className: 'dsh-wh-card',
						'aria-describedby': previewId,
							style: { animationDelay: index * 70 + 'ms' },
							onClick: function () { props.onSelectMaster(item); },
							onMouseEnter: placeCardPreview,
							onFocus: placeCardPreview,
							onKeyDown: function (event) {
								if (event.key === 'Escape') event.currentTarget.parentElement.classList.add('is-preview-dismissed');
							},
							onBlur: function (event) { event.currentTarget.parentElement.classList.remove('is-preview-dismissed'); },
							onMouseLeave: function (event) { event.currentTarget.parentElement.classList.remove('is-preview-dismissed'); },
						},
						h('span', { className: 'dsh-wh-medallion' }, h(Portrait, { person: item })),
						h('span', { className: 'dsh-wh-name' }, item.name),
						h('span', { className: 'dsh-wh-card-description' }, h('strong', null, '他是谁：'), item.who || '这位大师的背景资料还在整理。'),
						h('span', { className: 'dsh-wh-card-description' }, h('strong', null, '能帮你：'), item.helps || '从他的思路提供一个分析角度。'),
						h('span', { className: 'dsh-wh-stat dsh-wh-card-counts', 'aria-hidden': badgeParts.length ? undefined : true }, badgeParts.join(' · ')),
					), h('span', { className: 'dsh-wh-sr-only', id: previewId }, [profile.overview || item.who, sourceLabel(item)].filter(Boolean).join(' · ')),
					h('div', { className: 'dsh-wh-card-preview', 'aria-hidden': 'true' },
						h('strong', null, item.name), h('p', null, profile.overview || item.who || ''),
						profile.goodAt && profile.goodAt.length ? h('p', null, '擅长　' + profile.goodAt.join('、')) : null,
						profile.questionExamples && profile.questionExamples.length ? h('p', null, '例如　' + profile.questionExamples[0]) : null,
						h('p', { className: 'dsh-wh-preview-source' }, sourceLabel(item))
						), h('details', { className: 'dsh-wh-touch-detail' },
						h('summary', null, '预览' + item.name), h(MasterProfile, { person: item }),
						h('p', { className: 'dsh-wh-preview-source' }, sourceLabel(item))));
				}),
			);
		}

		function CouncilHall(props) {
			var selectedState = useState([]);
			var selected = selectedState[0];
			var setSelected = selectedState[1];
			var topicState = useState('');
			var topic = topicState[0];
			var setTopic = topicState[1];
			var maxParticipants = 4;
			var [query, setQuery] = useState('');
			var [domainFilter, setDomainFilter] = useState('');

			function togglePerson(id) {
				setSelected(function (current) {
					if (current.indexOf(id) >= 0) return current.filter(function (item) { return item !== id; });
					if (current.length >= maxParticipants) return current;
					return current.concat(id);
				});
			}

			var nameQuery = query.trim().toLowerCase();
			var members = (props.people || []).filter(function (item) {
				return (!domainFilter || masterDomains(item).indexOf(domainFilter) >= 0)
					&& (!nameQuery || item.name.toLowerCase().includes(nameQuery));
			});
			var results = members.length ? h(
						'div',
						{ className: 'dsh-wh-council-grid' },
						members.map(function (item) {
							var isSelected = selected.indexOf(item.id) >= 0;
							var limitReached = selected.length >= maxParticipants && !isSelected;
							return h(
								'button',
								{
									type: 'button',
									key: item.id,
									className: 'dsh-wh-council-person' + (isSelected ? ' is-selected' : ''),
									'aria-pressed': isSelected,
									disabled: props.busy || limitReached,
									onClick: function () { togglePerson(item.id); },
								},
								h('span', { className: 'dsh-wh-council-face' }, h(Portrait, { person: item })),
								h('span', { className: 'dsh-wh-council-copy' },
									h('strong', null, item.name),
									h('span', null, item.who || '大师背景简介。'),
									h('span', null, '能帮你：' + (item.helps || item.line || '从他的思路提供一个分析角度。')),
								),
								isSelected ? h('span', { className: 'dsh-wh-council-mark', 'aria-hidden': 'true' }, '✓') : null,
							);
						}),
					) : h('p', { className: 'dsh-wh-empty', role: 'status' }, '没有符合条件的大师。 ',
						h('button', { type: 'button', className: 'dsh-wh-link', onClick: function () { setQuery(''); setDomainFilter(''); } }, '清空筛选'));

			var selectedNames = selected.map(function (id) { return personById(id, props.people); }).filter(Boolean);
			var canStart = selected.length >= 2 && selected.length <= maxParticipants && topic.trim().length > 0 && !props.busy;
			function startCouncil() {
				if (!canStart) return;
				return props.onStart({ participantIds: selected, topic: topic.trim() });
			}

			return h(
				'div',
				{ className: 'dsh-wh-council' },
				h('p', { className: 'dsh-wh-council-lead' }, '选 2–4 位大师，让他们围绕同一个问题分别判断、互相质疑，最后整理共识与分歧。议事会在同一个新会话中展开。'),
				h('h2', { className: 'dsh-wh-council-heading' }, '选择议事成员　·　' + selected.length + ' / ' + maxParticipants),
				h('div', { className: 'dsh-wh-filter-row' },
					h('input', { type: 'search', className: 'dsh-wh-input', 'aria-label': '姓名', placeholder: '搜索大师姓名', value: query, onChange: function (e) { setQuery(e.target.value); } }),
					h('select', { className: 'dsh-wh-select', 'aria-label': '领域', value: domainFilter, onChange: function (e) { setDomainFilter(e.target.value); } },
						h('option', { value: '' }, '全部领域'),
						(props.domains || []).map(function (domain) { return h('option', { value: domain.id, key: domain.id }, domain.name); })),
				),
				selectedNames.length ? h('div', { className: 'dsh-wh-filter-row', 'aria-label': '已选议事成员' }, selectedNames.map(function (item) {
					return h('button', { type: 'button', className: 'dsh-wh-chip dsh-wh-selected-person is-on', key: item.id, disabled: props.busy, 'aria-label': '移除' + item.name, onClick: function () { togglePerson(item.id); } },
						h('span', { className: 'dsh-wh-mini-face' }, h(Portrait, { person: item })), item.name, ' ×');
				})) : null,
				results,
				h(
					'div',
					{ className: 'dsh-wh-council-composer' },
					h(AgentModePicker, { value: props.agentPreset, onChange: props.onChangeAgentPreset, disabled: props.busy }),
					h('label', { className: 'dsh-wh-council-label', htmlFor: 'dsh-wh-council-topic' }, '要讨论的问题'),
					h('textarea', {
						id: 'dsh-wh-council-topic',
						className: 'dsh-wh-textarea',
						rows: 4,
						maxLength: 4000,
						placeholder: '写下你正在权衡的决定、现状与希望得到的建议…',
						title: 'Enter 开始议事，Shift+Enter 换行',
						value: topic,
						disabled: props.busy,
						onChange: function (event) { setTopic(event.target.value); },
						onKeyDown: function (event) {
							if (isSubmitEnter(event)) { event.preventDefault(); return startCouncil(); }
						},
					}),
					h(
						'div',
						{ className: 'dsh-wh-council-footer' },
						h('span', { className: 'dsh-wh-ctx-hint' }, '每位大师会以各自的 Skill 提供视角；主持汇总会标明分歧与推断。'),
						h('button', { type: 'button', className: 'dsh-wh-primary', disabled: !canStart, onClick: startCouncil }, props.busy ? '议事准备中…' : '开启多师议事'),
					),
				),
			);
		}

		// ─── Master Personal Desk (个人案头) ─────────────────────────────────────

		function MasterDesk(props) {
			var master = props.master;
			var [domainsOpen, setDomainsOpen] = useState(false);
			var [domainDraft, setDomainDraft] = useState([]);
			var [domainsSaving, setDomainsSaving] = useState(false);
			var [domainsError, setDomainsError] = useState('');
			var domainsPending = useRef(false);
			var availableDomains = props.overview && props.overview.domains || [];
			var assignedDomains = masterDomains(master);
			var domainNames = assignedDomains.map(function (id) { return (availableDomains.find(function (domain) { return domain.id === id; }) || {}).name || id; });
			async function saveDomains() {
				if (domainsPending.current) return;
				domainsPending.current = true; setDomainsSaving(true); setDomainsError('');
				try {
					var result = await api('/master-domains', { method: 'POST', body: { id: master.id, domains: domainDraft } });
					props.onStateChanged(result.person);
					setDomainsOpen(false);
				} catch (err) { setDomainsError(err.status === 404 ? '领域设置接口尚未加载，请重新加载 Harness 插件服务后重试。' : err.message); }
				finally { domainsPending.current = false; setDomainsSaving(false); }
			}
			var [removeOpen, setRemoveOpen] = useState(false);
			var [masterBusy, setMasterBusy] = useState(false);
			var [masterError, setMasterError] = useState('');

			async function changeMaster(action) {
				setMasterBusy(true);
				setMasterError('');
				try {
					if (action === 'enable') {
						var activated = await api('/master-state', { method: 'POST', body: { id: master.id, active: true } });
						props.onStateChanged(activated.entry.person);
					} else {
						var result = await api('/master-remove', { method: 'POST', body: { id: master.id, removed: action === 'remove' } });
						if (action === 'remove') props.onRemoved();
						else props.onStateChanged(result.person);
					}
					setRemoveOpen(false);
				} catch (err) {
					setMasterError(err.message);
				} finally {
					setMasterBusy(false);
				}
			}
			var initial = props.initialTarget || { tab: 'sessions', sessionId: '', notePath: '' };

			var deskState = useState({ status: 'loading', error: '', data: null });
			var desk = deskState[0];
			var setDesk = deskState[1];

			var tabState = useState(initial.tab || 'sessions');
			var tab = tabState[0];
			var setTab = tabState[1];

			var selectedSessionIdState = useState(initial.sessionId || '');
			var selectedSessionId = selectedSessionIdState[0];
			var setSelectedSessionId = selectedSessionIdState[1];

			var transcriptState = useState({ loading: false, error: '', data: null });
			var transcript = transcriptState[0];
			var setTranscript = transcriptState[1];

			var selectedNotePathState = useState(initial.notePath || '');
			var selectedNotePath = selectedNotePathState[0];
			var setSelectedNotePath = selectedNotePathState[1];
			useEffect(function () {
				if (props.onTargetChange) props.onTargetChange({ tab: tab, sessionId: selectedSessionId, notePath: selectedNotePath });
			}, [tab, selectedSessionId, selectedNotePath]);

			var noteDetailState = useState({ loading: false, error: '', data: null });
			var noteDetail = noteDetailState[0];
			var setNoteDetail = noteDetailState[1];

			// New conversation composer & cross-session memory selection
			var topicState = useState('');
			var topic = topicState[0];
			var setTopic = topicState[1];

			var includeMemoryState = useState(false);
			var includeMemory = includeMemoryState[0];
			var setIncludeMemory = includeMemoryState[1];

			var pinnedNotesState = useState([]);
			var pinnedNotes = pinnedNotesState[0];
			var setPinnedNotes = pinnedNotesState[1];

			var pinnedSessionsState = useState([]);
			var pinnedSessions = pinnedSessionsState[0];
			var setPinnedSessions = pinnedSessionsState[1];

			// Memory card editor
			var memoryDraftState = useState('');
			var memoryDraft = memoryDraftState[0];
			var setMemoryDraft = memoryDraftState[1];
			var memorySavingState = useState(false);
			var memorySaving = memorySavingState[0];
			var setMemorySaving = memorySavingState[1];
			var memoryNoticeState = useState('');
			var memoryNotice = memoryNoticeState[0];
			var setMemoryNotice = memoryNoticeState[1];

			// Inline rename for selected session
			var renamingState = useState(false);
			var renaming = renamingState[0];
			var setRenaming = renamingState[1];
			var renameDraftState = useState('');
			var renameDraft = renameDraftState[0];
			var setRenameDraft = renameDraftState[1];
			var [deleting, setDeleting] = useState('');
			var [deleteError, setDeleteError] = useState('');

			function deleteSession(id) {
				if (deleting) return;
				setDeleting(id);
				setDeleteError('');
				return props.onDelete(id).then(function () {
					setPinnedSessions(function (ids) { return ids.filter(function (item) { return item !== id; }); });
					setDesk(function (prev) {
						if (!prev.data) return prev;
						return Object.assign({}, prev, { data: Object.assign({}, prev.data, {
							sessions: prev.data.sessions.filter(function (item) { return item.sessionId !== id; }),
						}) });
					});
					setSelectedSessionId(function (selected) { return selected === id ? '' : selected; });
				}).catch(function (err) { setDeleteError(err.message || '删除失败'); throw err; })
					.finally(function () { setDeleting(''); });
			}

			function fetchDesk() {
				return api('/master?id=' + encodeURIComponent(master.id))
					.then(function (payload) {
						setDesk({ status: 'ready', error: '', data: payload });
						setMemoryDraft(payload.memory && payload.memory.content ? payload.memory.content : '');
						var sessions = payload.sessions || [];
						var notes = payload.notes || [];
						setSelectedSessionId(function (selected) {
							return sessions.some(function (session) { return session.sessionId === selected; })
								? selected : (sessions.length ? sessions[0].sessionId : '');
						});
						if (!selectedNotePath && notes.length > 0) {
							setSelectedNotePath(notes[0].path);
						}
					})
					.catch(function (err) {
						setDesk({ status: 'error', error: err.message || '加载案头失败', data: null });
					});
			}

			useEffect(function () {
				fetchDesk();
			}, [master.id, props.refresh]);

			useEffect(function () {
				if (!selectedSessionId) {
					setTranscript({ loading: false, error: '', data: null });
					return;
				}
				var cancelled = false;
				setTranscript({ loading: true, error: '', data: null });
				setRenaming(false);
				api('/transcript?id=' + encodeURIComponent(selectedSessionId))
					.then(function (payload) {
						if (!cancelled) setTranscript({ loading: false, error: '', data: payload.transcript });
					})
					.catch(function (err) {
						if (!cancelled) setTranscript({ loading: false, error: err.message || '读取对话失败', data: null });
					});
				return function () { cancelled = true; };
			}, [selectedSessionId]);

			useEffect(function () {
				if (!selectedNotePath) {
					setNoteDetail({ loading: false, error: '', data: null });
					return;
				}
				var cancelled = false;
				setNoteDetail({ loading: true, error: '', data: null });
				api('/note?path=' + encodeURIComponent(selectedNotePath))
					.then(function (payload) {
						if (!cancelled) setNoteDetail({ loading: false, error: '', data: payload.note });
					})
					.catch(function (err) {
						if (!cancelled) setNoteDetail({ loading: false, error: err.message || '读取笔记失败', data: null });
					});
				return function () { cancelled = true; };
			}, [selectedNotePath]);

			function togglePinnedNote(path) {
				setPinnedNotes(function (prev) {
					return prev.indexOf(path) >= 0 ? prev.filter(function (p) { return p !== path; }) : prev.concat([path]);
				});
			}

			function togglePinnedSession(sid) {
				setPinnedSessions(function (prev) {
					return prev.indexOf(sid) >= 0 ? prev.filter(function (id) { return id !== sid; }) : prev.concat([sid]);
				});
			}

			function saveMemory() {
				setMemorySaving(true);
				setMemoryNotice('');
				api('/memory', { method: 'POST', body: { masterId: master.id, content: memoryDraft } })
					.then(function (payload) {
						setDesk(function (prev) {
							if (!prev.data) return prev;
							return Object.assign({}, prev, { data: Object.assign({}, prev.data, { memory: payload.memory }) });
						});
						setMemoryNotice('已保存到：' + payload.memory.absPath);
						props.onDataChanged();
					})
					.catch(function (err) {
						setMemoryNotice('保存失败：' + (err.message || err));
					})
					.then(function () {
						setMemorySaving(false);
					});
			}

			function saveSessionRename() {
				if (!transcript.data) return;
				var nextTitle = renameDraft.trim();
				if (!nextTitle) { setRenaming(false); return; }
				api('/session-meta', {
					method: 'POST',
					body: { sessionId: transcript.data.sessionId, masterId: master.id, title: nextTitle },
				}).then(function () {
					setRenaming(false);
					fetchDesk();
					setTranscript(function (prev) {
						if (!prev.data) return prev;
						return Object.assign({}, prev, { data: Object.assign({}, prev.data, { title: nextTitle }) });
					});
					props.onDataChanged();
				}).catch(function () {
					setRenaming(false);
				});
			}

			var data = desk.data;
			var sessions = data ? (data.sessions || []) : [];
			var notes = data ? (data.notes || []) : [];
			var memory = data ? data.memory : null;
			var hasMemoryContent = Boolean(memory && memory.content && memory.content.trim());
			var isStarting = props.busyId === master.id;
			function startSession() {
				if (isStarting || master.active === false || master.removed) return;
				return props.onStartSession({
					topic: topic.trim(),
					includeMemory: includeMemory && hasMemoryContent,
					notePaths: pinnedNotes,
					sessionIds: pinnedSessions,
				});
			}

			return h(
				'div',
				{ className: 'dsh-wh-desk' },
				masterError ? h('p', { role: 'alert', className: 'dsh-wh-error' }, masterError) : null,
				domainsOpen ? h(Modal, { title: '调整大师领域', onClose: function () { if (!domainsPending.current) setDomainsOpen(false); } },
					h('p', null, '勾选希望展示' + master.name + '的领域，可同时选择多个领域。'),
					h('fieldset', { className: 'dsh-wh-domain-options', disabled: domainsSaving }, h('legend', null, '所在领域'),
						availableDomains.map(function (domain) { return h('label', { key: domain.id, className: 'dsh-wh-check' },
							h('input', { type: 'checkbox', value: domain.id, checked: domainDraft.indexOf(domain.id) >= 0, onChange: function (event) {
								var checked = event.target.checked;
								setDomainDraft(function (current) { return checked ? current.indexOf(domain.id) < 0 ? current.concat(domain.id) : current : current.filter(function (id) { return id !== domain.id; }); });
							} }), domain.name); })),
					!domainDraft.length ? h('p', { className: 'dsh-wh-notice' }, '未选择领域时，可从历史对话或多师议事找到该大师。') : null,
					domainsError ? h('p', { role: 'alert', className: 'dsh-wh-error' }, domainsError) : null,
					h('div', { className: 'dsh-wh-actions' },
						h('button', { type: 'button', className: 'dsh-wh-btn', disabled: domainsSaving, onClick: function () { setDomainsOpen(false); } }, '取消'),
						h('button', { type: 'button', className: 'dsh-wh-primary', disabled: domainsSaving, onClick: saveDomains }, domainsSaving ? '保存中…' : '保存领域'))) : null,
				removeOpen ? h(Modal, { title: '移除' + master.name, onClose: function () { if (!masterBusy) setRemoveOpen(false); } },
					h('p', null, '移除后将从智囊团与多师议事的选人列表中隐藏。对话、笔记、记忆卡和原始 Skill 会保留。'),
					masterError ? h('p', { role: 'alert', className: 'dsh-wh-error' }, masterError) : null,
					h('div', { className: 'dsh-wh-actions' },
						h('button', { type: 'button', className: 'dsh-wh-btn', disabled: masterBusy, onClick: function () { setRemoveOpen(false); } }, '取消'),
						h('button', { type: 'button', className: 'dsh-wh-btn is-danger', disabled: masterBusy, onClick: function () { return changeMaster('remove'); } }, '确认移除'))) : null,
				// 顶部案头名片 + 新开对话面板
				h(
					'section',
					{ className: 'dsh-wh-hero' },
					h(
						'div',
						{ className: 'dsh-wh-hero-id' },
						h('span', { className: 'dsh-wh-medallion is-lg' }, h(Portrait, { person: master, large: true })),
						h(
							'div',
							{ className: 'dsh-wh-hero-meta' },
							h('p', { className: 'dsh-wh-hero-line' }, master.line || '点击下方开始一场对话。'),
								h('p', { className: 'dsh-wh-hero-summary' }, master.who || ''),
								h('p', { className: 'dsh-wh-hero-summary is-help' }, h('strong', null, '能帮你：'), master.helps || '从他的思路提供一个分析角度。'),
							h(
								'p',
								{ className: 'dsh-wh-hero-counts' },
									sessions.length + ' 场对话 · ' + notes.length + ' 篇沉淀笔记' + (sourceLabel(master) ? ' · ' + sourceLabel(master) : ''),
							),
						),
						h('div', { className: 'dsh-wh-master-tools' },
							h('button', { type: 'button', className: 'dsh-wh-btn dsh-wh-domain-picker', title: domainNames.join('、') || '未分类', 'aria-label': '调整大师领域', disabled: masterBusy || domainsSaving,
								onClick: function () { setDomainDraft(assignedDomains.slice()); setDomainsError(''); setDomainsOpen(true); } },
								'所在领域：' + (domainNames.length > 2 ? domainNames[0] + '等' + domainNames.length + '个领域' : domainNames.join('、') || '未分类')),
							master.removed ? h('button', { type: 'button', className: 'dsh-wh-btn', disabled: masterBusy, onClick: function () { return changeMaster('restore'); } }, '恢复大师') :
							h('button', { type: 'button', className: 'dsh-wh-link is-danger', disabled: masterBusy, onClick: function () { setRemoveOpen(true); } }, '移除大师'),
							!master.removed && master.active === false ? h('button', { type: 'button', className: 'dsh-wh-btn', disabled: masterBusy,
								onClick: function () { return changeMaster('enable'); } }, '启用大师') : null),
						),
					master.profile && master.profile.overview ? h('details', { className: 'dsh-wh-master-profile' },
						h('summary', null, '关于' + master.name), h(MasterProfile, { person: master })) : null,
				),
				h(
					'section',
					{ className: 'dsh-wh-question-block', 'aria-label': '开始与大师对话' },
					h('h2', null, '向' + master.name + '请教'),
						h(AgentModePicker, { value: props.agentPreset, onChange: props.onChangeAgentPreset, disabled: isStarting }),
						h(
							'div',
							{ className: 'dsh-wh-composer-row' },
							h('input', {
								type: 'text',
								className: 'dsh-wh-input',
								placeholder: '本次想请教的议题（选填，例如：职业取舍 / 投资边界）',
								title: '按 Enter 开启新对话',
								maxLength: 50,
								value: topic,
								onChange: function (e) { setTopic(e.target.value); },
								onKeyDown: function (event) {
									if (isSubmitEnter(event)) { event.preventDefault(); return startSession(); }
								},
							}),
							h(
								'button',
								{
									type: 'button',
									className: 'dsh-wh-primary',
									disabled: isStarting || master.active === false || master.removed,
									onClick: startSession,
								},
								isStarting ? '正在请入座…' : '开启新对话',
							),
						),
						(hasMemoryContent || pinnedNotes.length > 0 || pinnedSessions.length > 0) ? h(
							'div',
							{ className: 'dsh-wh-ctx-bar' },
							hasMemoryContent ? h(
								'label',
								{ className: 'dsh-wh-check' },
								h('input', {
									type: 'checkbox',
									checked: includeMemory && hasMemoryContent,
									disabled: !hasMemoryContent,
									onChange: function (e) { setIncludeMemory(e.target.checked); },
								}),
								h('span', null, '带入长期记忆卡'),
							) : null,
							pinnedNotes.length > 0 || pinnedSessions.length > 0
								? h(
										'span',
										{ className: 'dsh-wh-ctx-pills' },
										'已挂载前情：' +
											(pinnedSessions.length ? pinnedSessions.length + ' 场对话' : '') +
											(pinnedSessions.length && pinnedNotes.length ? ' · ' : '') +
											(pinnedNotes.length ? pinnedNotes.length + ' 篇笔记' : ''),
										h(
											'button',
											{
												type: 'button',
												className: 'dsh-wh-link',
												onClick: function () { setPinnedNotes([]); setPinnedSessions([]); },
											},
											'清空',
										),
									)
								: null,
						) : null,
					),

				// 案头三页签
				h(
					'nav',
					{ className: 'dsh-wh-tabs', role: 'tablist' },
					h(
						'button',
						{ type: 'button', className: 'dsh-wh-tab' + (tab === 'sessions' ? ' is-on' : ''), onClick: function () { setTab('sessions'); } },
						'历史对话（' + sessions.length + '）',
					),
					h(
						'button',
						{ type: 'button', className: 'dsh-wh-tab' + (tab === 'notes' ? ' is-on' : ''), onClick: function () { setTab('notes'); } },
						'沉淀笔记（' + notes.length + '）',
					),
					h(
						'button',
						{ type: 'button', className: 'dsh-wh-tab' + (tab === 'memory' ? ' is-on' : ''), onClick: function () { setTab('memory'); } },
						'长期记忆卡' + (hasMemoryContent ? ' · 已建' : ''),
					),
				),

			desk.status === 'loading' ? h('p', { className: 'dsh-wh-empty' }, '正在整理案头记录…') : null,
				desk.status === 'error' ? h('p', { className: 'dsh-wh-error' }, desk.error) : null,
					deleteError ? h('p', { className: 'dsh-wh-error', role: 'alert' }, deleteError) : null,

				// Tab 1: 历史对话
				desk.status === 'ready' && tab === 'sessions'
					? sessions.length === 0
						? h('div', { className: 'dsh-wh-empty-box' }, '还没有和 ' + master.name + ' 的对话记录。在上方点击「开启新对话」，记录会保存到所选的本地文件夹。')
						: h(
								'div',
								{ className: 'dsh-wh-split' },
								h(
									'div',
									{ className: 'dsh-wh-list' },
									sessions.map(function (s) {
										var active = s.sessionId === selectedSessionId;
										var pinned = pinnedSessions.indexOf(s.sessionId) >= 0;
										return h(
											'div',
											{
												key: s.sessionId,
												className: 'dsh-wh-item' + (active ? ' is-active' : ''),
												onClick: function () { setSelectedSessionId(s.sessionId); },
											},
											h(
												'div',
												{ className: 'dsh-wh-item-head' },
												h('strong', { className: 'dsh-wh-item-title' }, s.title || '开场对话'),
												h('span', { className: 'dsh-wh-item-date' }, s.updatedAt || s.createdAt),
											),
											s.preview ? h('p', { className: 'dsh-wh-item-preview' }, s.preview) : null,
											h(
												'div',
												{ className: 'dsh-wh-item-foot' },
												h('span', { className: 'dsh-wh-tag' }, s.turns + ' 轮'),
												h('span', { className: 'dsh-wh-tag' }, s.dshExists ? '可续聊' : '本地归档'),
												h(
													'button',
													{
														type: 'button',
														className: 'dsh-wh-pin' + (pinned ? ' is-on' : ''),
														onClick: function (e) {
															e.stopPropagation();
															togglePinnedSession(s.sessionId);
														},
													},
													pinned ? '✓ 已带入前情' : '+ 带入前情',
												),
											),
										);
									}),
								),
								h(
									'div',
									{ className: 'dsh-wh-reader' },
									transcript.loading
										? h('p', { className: 'dsh-wh-empty' }, '正在读取完整对话…')
										: transcript.error
											? h('p', { className: 'dsh-wh-error' }, transcript.error)
											: transcript.data
												? h(TranscriptViewer, {
														transcript: transcript.data,
														master: master,
														renaming: renaming,
														renameDraft: renameDraft,
														onStartRename: function () {
															setRenameDraft(transcript.data.title || '');
															setRenaming(true);
														},
														onChangeRename: setRenameDraft,
														onSaveRename: saveSessionRename,
														onCancelRename: function () { setRenaming(false); },
														onResume: function () { props.onResumeSession(transcript.data.sessionId); },
														onDelete: function () { return deleteSession(transcript.data.sessionId); },
														deleting: Boolean(deleting),
													})
												: h('p', { className: 'dsh-wh-empty' }, '从左侧选择一场对话阅读。'),
								),
							)
					: null,

				// Tab 2: 沉淀笔记
				desk.status === 'ready' && tab === 'notes'
					? notes.length === 0
						? h('div', { className: 'dsh-wh-empty-box' }, '目前还没有归属 ' + master.name + ' 的沉淀笔记。对话后点击「整理成笔记」，检查草稿并确认保存。')
						: h(
								'div',
								{ className: 'dsh-wh-split' },
								h(
									'div',
									{ className: 'dsh-wh-list' },
									notes.map(function (n) {
										var active = n.path === selectedNotePath;
										var pinned = pinnedNotes.indexOf(n.path) >= 0;
										return h(
											'div',
											{
												key: n.path,
												className: 'dsh-wh-item' + (active ? ' is-active' : ''),
												onClick: function () { setSelectedNotePath(n.path); },
											},
											h(
												'div',
												{ className: 'dsh-wh-item-head' },
												h('strong', { className: 'dsh-wh-item-title' }, n.title),
												h('span', { className: 'dsh-wh-item-date' }, n.updated || n.created),
											),
											n.summary ? h('p', { className: 'dsh-wh-item-preview' }, n.summary) : null,
											h(
												'div',
												{ className: 'dsh-wh-item-foot' },
												h('span', { className: 'dsh-wh-tag' }, '主题：' + n.topicName),
												h(
													'button',
													{
														type: 'button',
														className: 'dsh-wh-pin' + (pinned ? ' is-on' : ''),
														onClick: function (e) {
															e.stopPropagation();
															togglePinnedNote(n.path);
														},
													},
													pinned ? '✓ 已带入前情' : '+ 带入前情',
												),
											),
										);
									}),
								),
								h(
									'div',
									{ className: 'dsh-wh-reader' },
									noteDetail.loading
										? h('p', { className: 'dsh-wh-empty' }, '正在打开笔记…')
										: noteDetail.error
											? h('p', { className: 'dsh-wh-error' }, noteDetail.error)
											: noteDetail.data
												? h(
														'div',
														{ className: 'dsh-wh-doc' },
														h(
															'div',
															{ className: 'dsh-wh-reader-top' },
															h(
																'div',
																null,
																h('h2', { className: 'dsh-wh-reader-title' }, noteDetail.data.title),
																h('p', { className: 'dsh-wh-reader-path' }, 'topics/' + noteDetail.data.path + ' · 更新于 ' + noteDetail.data.updated),
															),
															h(
																'div',
																{ className: 'dsh-wh-reader-btns' },
																h(
																	'button',
																	{
																		type: 'button',
																		className: 'dsh-wh-btn is-gold',
																		disabled: isStarting,
																		onClick: function () {
																			props.onStartSession({
																				topic: '续议：' + noteDetail.data.title,
																				includeMemory: hasMemoryContent,
																				notePaths: [noteDetail.data.path],
																				sessionIds: [],
																			});
																		},
																	},
																	'基于此笔记继续追问',
																),
															),
														),
														h(MarkdownBody, { text: noteDetail.data.body }),
													)
												: h('p', { className: 'dsh-wh-empty' }, '从左侧选择一篇笔记阅读。'),
								),
							)
					: null,

				// Tab 3: 长期记忆卡
				desk.status === 'ready' && tab === 'memory'
					? h(
							'div',
							{ className: 'dsh-wh-memory-box' },
							h(
								'div',
								{ className: 'dsh-wh-reader-top' },
								h(
									'div',
									null,
									h('h2', { className: 'dsh-wh-reader-title' }, master.name + ' · 长期记忆卡'),
									h(
										'p',
										{ className: 'dsh-wh-reader-path' },
										'资料文件：' + (memory ? memory.absPath : '智囊团/memories/' + master.name + '.md') +
											(memory && memory.updated ? ' · 更新于 ' + memory.updated : ''),
									),
								),
								h(
									'div',
									{ className: 'dsh-wh-reader-btns' },
									!memoryDraft.trim()
										? h(
												'button',
												{
													type: 'button',
													className: 'dsh-wh-btn',
													onClick: function () {
														setMemoryDraft('## 我的当前处境与背景\n- \n\n## 已达成的关键共识\n- \n\n## 待继续推演的问题\n- \n');
													},
												},
												'填入建议模板',
											)
										: null,
									h(
										'button',
										{ type: 'button', className: 'dsh-wh-primary', disabled: memorySaving, onClick: saveMemory },
										memorySaving ? '保存中…' : '保存记忆卡',
									),
								),
							),
							h(
								'p',
								{ className: 'dsh-wh-ctx-hint' },
								'开启新对话并勾选「带入长期记忆卡」时，这里的内容会作为前情注入给 ' + master.name + '。普通问答不会自动修改记忆卡。',
							),
							h('textarea', {
								className: 'dsh-wh-textarea',
								rows: 14,
								placeholder: '写下希望 ' + master.name + ' 长期记住的背景、过往判断或未解问题…',
								value: memoryDraft,
								onChange: function (e) { setMemoryDraft(e.target.value); },
							}),
							memoryNotice ? h('p', { className: 'dsh-wh-notice' }, memoryNotice) : null,
						)
					: null,
			);
		}

		function TranscriptViewer(props) {
			var t = props.transcript;
			var messages = t.messages || [];
			var openingMsg = null;
			var dialogue = [];
			messages.forEach(function (m) {
				if (m.role === 'user' && m.isOpening && !openingMsg) openingMsg = m;
				else dialogue.push(m);
			});
			var titleContent = props.archiveOnly
				? h(
						'div',
						{ className: 'dsh-wh-title-row' },
						h('h2', { className: 'dsh-wh-reader-title' }, t.title || '多师议事'),
						h('button', { type: 'button', className: 'dsh-wh-link', onClick: props.onClose }, '关闭阅读'),
					)
				: props.renaming
					? h(
							'div',
							{ className: 'dsh-wh-rename-row' },
							h('input', {
								type: 'text',
								className: 'dsh-wh-input',
								value: props.renameDraft,
								maxLength: 50,
								onChange: function (e) { props.onChangeRename(e.target.value); },
								onKeyDown: function (e) {
									if (e.key === 'Enter') props.onSaveRename();
									if (e.key === 'Escape') props.onCancelRename();
								},
							}),
							h('button', { type: 'button', className: 'dsh-wh-btn is-gold', onClick: props.onSaveRename }, '保存'),
							h('button', { type: 'button', className: 'dsh-wh-btn', onClick: props.onCancelRename }, '取消'),
						)
					: h(
							'div',
							{ className: 'dsh-wh-title-row' },
							h('h2', { className: 'dsh-wh-reader-title' }, t.title || '开场对话'),
							h('button', { type: 'button', className: 'dsh-wh-link', onClick: props.onStartRename }, '改名'),
						);

			return h(
				'div',
				{ className: 'dsh-wh-doc' },
				h(
					'div',
					{ className: 'dsh-wh-reader-top' },
					h(
						'div',
						{ style: { minWidth: 0, flex: 1 } },
						titleContent,
						h(
							'p',
							{ className: 'dsh-wh-reader-path' },
							t.createdAt + ' · ' + t.turns + ' 轮 · ' + agentModeName(t.agentPreset) + (t.archiveAbsPath ? ' · 已保存 ' + t.archiveAbsPath : ''),
						),
					),
					props.archiveOnly ? null : h(
						'div',
						{ className: 'dsh-wh-reader-btns' },
						t.dshExists
							? h('button', { type: 'button', className: 'dsh-wh-primary', onClick: props.onResume }, '回到原会话续聊')
							: null,
						props.onDelete ? h(DeleteConversationButton, { key: t.sessionId, title: t.title || '开场对话', disabled: props.deleting, onConfirm: props.onDelete }) : null,
					),
				),
				openingMsg
					? h(
							'details',
							{ className: 'dsh-wh-opening' },
							h('summary', null, '查看开场设定与上下文'),
							h('pre', { className: 'dsh-wh-pre' }, openingMsg.text),
						)
					: null,
				dialogue.length === 0
					? h('p', { className: 'dsh-wh-empty' }, '这场对话只有开场设定，尚未正式提问。')
					: h(
							'div',
							{ className: 'dsh-wh-chat' },
							dialogue.map(function (msg, idx) {
								var isUser = msg.role === 'user';
								return h(
									'article',
									{ key: msg.id || idx, className: 'dsh-wh-msg ' + (isUser ? 'is-user' : 'is-master') },
									h(
										'header',
										{ className: 'dsh-wh-msg-head' },
										h('span', { className: 'dsh-wh-msg-who' }, isUser ? '我' : (msg.speaker || props.master.name)),
										msg.time ? h('span', { className: 'dsh-wh-msg-time' }, formatTimeLabel(msg.time)) : null,
									),
									h(MarkdownBody, { text: msg.text }),
								);
							}),
						),
			);
		}

		// ─── Global Archive (历史对话) ──────────────────────────────────────────────

		function ArchiveHall(props) {
			var kindState = useState('all'); // 'all' | 'sessions' | 'notes' | 'deleted'
			var kind = kindState[0];
			var setKind = kindState[1];

			var filterMasterState = useState('');
			var filterMaster = filterMasterState[0];
			var setFilterMaster = filterMasterState[1];

			var queryState = useState('');
			var query = queryState[0];
			var setQuery = queryState[1];

			var readingState = useState(null);
			var readingSession = readingState[0];
			var setReadingSession = readingState[1];
			var readingDataState = useState({ loading: false, error: '', data: null });
			var readingData = readingDataState[0];
			var setReadingData = readingDataState[1];

			function openSession(s) {
				if (s.isCouncil && !s.dshExists) {
					setReadingSession(s);
					return;
				}
				props.onOpenSession(s);
			}

			useEffect(function () {
				if (!readingSession) {
					setReadingData({ loading: false, error: '', data: null });
					return;
				}
				var cancelled = false;
				setReadingData({ loading: true, error: '', data: null });
				api('/transcript?id=' + encodeURIComponent(readingSession.sessionId))
					.then(function (payload) {
						if (!cancelled) setReadingData({ loading: false, error: '', data: payload.transcript });
					})
					.catch(function (err) {
						if (!cancelled) setReadingData({ loading: false, error: err.message || '读取议事归档失败', data: null });
					});
				return function () { cancelled = true; };
			}, [readingSession && readingSession.sessionId]);

			var sessions = props.overview.sessions || [];
			var deletedSessions = props.overview.deletedSessions || [];
			var notes = props.overview.notes || [];

			// Build list of masters that have records
			var masterMap = {};
			sessions.forEach(function (s) { masterMap[s.masterId] = s.masterName; });
			deletedSessions.forEach(function (s) { masterMap[s.masterId] = s.masterName; });
			notes.forEach(function (n) { masterMap[n.masterId] = n.masterName; });
			var masterOptions = Object.keys(masterMap).map(function (id) { return { id: id, name: masterMap[id] }; });

			var q = query.trim().toLowerCase();
			var combined = [];
			if (kind === 'all' || kind === 'sessions' || kind === 'deleted') {
				(kind === 'deleted' ? deletedSessions : sessions).forEach(function (s) {
					if (filterMaster && s.masterId !== filterMaster) return;
					if (q && (String(s.title) + ' ' + String(s.preview) + ' ' + String(s.masterName) + ' ' + (s.participantNames || []).join(' ')).toLowerCase().indexOf(q) < 0) return;
					combined.push({ kind: 'session', sortMs: s.updatedAtMs || 0, date: s.updatedAt || s.createdAt, data: s });
				});
			}
			if (kind === 'all' || kind === 'notes') {
				notes.forEach(function (n) {
					if (filterMaster && n.masterId !== filterMaster) return;
					if (q && (String(n.title) + ' ' + String(n.summary) + ' ' + String(n.masterName) + ' ' + String(n.topicName)).toLowerCase().indexOf(q) < 0) return;
					combined.push({ kind: 'note', sortMs: n.updatedMs || 0, date: n.updated || n.created, data: n });
				});
			}
			combined.sort(function (a, b) { return b.sortMs - a.sortMs; });

			return h(
				'div',
				{ className: 'dsh-wh-archive' },
				h(
					'p',
					{ className: 'dsh-wh-archive-lead' },
						'可按对话或笔记筛选，也能搜索并按大师查看。删除的对话可在「已删除」中恢复；Harness 会话和本地记录文件会保留。',
				),
				readingSession
					? h(
							'div',
							{ className: 'dsh-wh-reader' },
							readingData.data
								? h(TranscriptViewer, {
											transcript: readingData.data,
											master: { name: '多师议事' },
											archiveOnly: true,
											onClose: function () { setReadingSession(null); },
										})
								: h(
										'div',
										null,
										h(
											'div',
											{ className: 'dsh-wh-reader-top' },
											h('strong', { className: 'dsh-wh-reader-title' }, readingSession.title || '多师议事'),
											h('button', { type: 'button', className: 'dsh-wh-link', onClick: function () { setReadingSession(null); } }, '关闭阅读'),
										),
										readingData.error
											? h('p', { className: 'dsh-wh-error' }, readingData.error)
											: h('p', { className: 'dsh-wh-empty' }, '正在读取议事归档…'),
									)
						)
					: null,
				h(
					'div',
					{ className: 'dsh-wh-toolbar' },
					h('input', {
						type: 'search',
						className: 'dsh-wh-input',
						placeholder: '搜索大师、议题或笔记摘要…',
						value: query,
						onChange: function (e) { setQuery(e.target.value); },
					}),
					h(
						'div',
						{ className: 'dsh-wh-filter-group' },
						h('button', { type: 'button', className: 'dsh-wh-chip' + (kind === 'all' ? ' is-on' : ''), onClick: function () { setKind('all'); } }, '全部（' + (sessions.length + notes.length) + '）'),
						h('button', { type: 'button', className: 'dsh-wh-chip' + (kind === 'sessions' ? ' is-on' : ''), onClick: function () { setKind('sessions'); } }, '对话（' + sessions.length + '）'),
						h('button', { type: 'button', className: 'dsh-wh-chip' + (kind === 'notes' ? ' is-on' : ''), onClick: function () { setKind('notes'); } }, '笔记（' + notes.length + '）'),
						h('button', { type: 'button', className: 'dsh-wh-chip' + (kind === 'deleted' ? ' is-on' : ''), onClick: function () { setKind('deleted'); } }, '已删除（' + deletedSessions.length + '）'),
					),
					h(
						'select',
						{
							className: 'dsh-wh-select',
							value: filterMaster,
							onChange: function (e) { setFilterMaster(e.target.value); },
						},
						h('option', { value: '' }, '全部人物'),
						masterOptions.map(function (m) {
							return h('option', { key: m.id, value: m.id }, m.name);
						}),
					),
				),
				combined.length === 0
					? h('div', { className: 'dsh-wh-empty-box' }, '没有符合条件的记录。')
					: h(
							'div',
							{ className: 'dsh-wh-timeline' },
							combined.map(function (entry) {
								if (entry.kind === 'session') {
									var s = entry.data;
									return h(
										'div',
										{ key: 's:' + s.sessionId, className: 'dsh-wh-row-card' },
										h(
											'button',
											{ type: 'button', className: 'dsh-wh-row-main', onClick: function () { openSession(s); } },
											h(
												'div',
								{ className: 'dsh-wh-row-head' },
								h(
									'div',
									{ className: 'dsh-wh-row-context' },
									h('span', { className: 'dsh-wh-badge is-session' }, s.isCouncil ? '议事' : '对话'),
									h('span', { className: 'dsh-wh-badge-master' }, s.masterName),
										s.agentPreset && s.agentPreset !== 'standard' ? h('span', { className: 'dsh-wh-tag' }, agentModeName(s.agentPreset)) : null,
									s.deletedAt ? h('span', { className: 'dsh-wh-tag' }, '已删除') : null,
									s.isCouncil && s.participantNames && s.participantNames.length
										? h('span', { className: 'dsh-wh-tag' }, s.participantNames.join(' · '))
										: null,
								),
								h('span', { className: 'dsh-wh-item-date' }, entry.date),
											),
							h('strong', { className: 'dsh-wh-item-title' }, s.title || '开场对话'),
											s.preview ? h('p', { className: 'dsh-wh-item-preview' }, s.preview) : null,
										),
										h(
											'div',
											{ className: 'dsh-wh-row-ops' },
											s.dshExists && !s.deletedAt
												? h(
														'button',
														{
															type: 'button',
															className: 'dsh-wh-btn is-gold',
														onClick: function () { props.onResumeSession(s.sessionId); },
														},
														'续聊',
													)
												: null,
											!s.deletedAt
												? h('button', { type: 'button', className: 'dsh-wh-btn', onClick: function () { openSession(s); } }, '阅读')
												: h('button', { type: 'button', className: 'dsh-wh-btn is-gold', onClick: function () { props.onSetSessionDeleted(s.sessionId, false); } }, '恢复'),
											!s.deletedAt
												? h(DeleteConversationButton, { title: s.title || s.masterName, onConfirm: function () { return props.onSetSessionDeleted(s.sessionId, true); } })
												: null,
										),
									);
								}
								var n = entry.data;
								return h(
									'div',
									{ key: 'n:' + n.path, className: 'dsh-wh-row-card' },
									h(
										'button',
										{ type: 'button', className: 'dsh-wh-row-main', onClick: function () { props.onOpenNote(n); } },
										h(
											'div',
							{ className: 'dsh-wh-row-head' },
							h(
								'div',
								{ className: 'dsh-wh-row-context' },
								h('span', { className: 'dsh-wh-badge is-note' }, '笔记'),
								h('span', { className: 'dsh-wh-badge-master' }, n.masterName),
							),
											h('span', { className: 'dsh-wh-item-date' }, entry.date),
										),
						h('strong', { className: 'dsh-wh-item-title' }, n.title),
										n.summary ? h('p', { className: 'dsh-wh-item-preview' }, n.summary) : null,
									),
									h(
										'div',
										{ className: 'dsh-wh-row-ops' },
										h('span', { className: 'dsh-wh-tag' }, n.topicName),
										h('button', { type: 'button', className: 'dsh-wh-btn', onClick: function () { props.onOpenNote(n); } }, '打开'),
									),
								);
							}),
						),
			);
		}

		// ─── Session Actions ─────────────────────────────────────────────────────

		async function startCouncilSession(participants, overview, opts, setBusyId, setError, onOpenConversation) {
			var selected = Array.isArray(participants) ? participants.filter(function (item) { return item && item.skill; }) : [];
			var topic = String(opts && opts.topic || '').trim();
			if (selected.length < 2 || selected.length > 4) {
				setError('多师议事需要选择 2–4 位大师。');
				return;
			}
			if (!topic) {
				setError('先写下要讨论的问题。');
				return;
			}

			setBusyId('council');
			setError('');
			var sessions = hostCtx && hostCtx.sessions;
			if (!sessions || typeof sessions.create !== 'function') {
				setBusyId('');
				setError('会话服务还没就绪。重启一次 DeepSeek Harness 后再点。');
				return;
			}

			var sessionId = '';
			var participantIds = selected.map(function (item) { return item.id; });
			var participantNames = selected.map(function (item) { return item.name; });
			var agentPreset = normalizeAgentPreset(opts && opts.agentPreset);
			try {
				sessionId = await sessions.create({ agentPreset: agentPreset });
				var session = sessionRecord(sessions, sessionId);
				if (!session || typeof session.prompt !== 'function') throw new Error('会话已建立，但还不能送出第一句。');
				if (onOpenConversation) onOpenConversation(sessionId);

				var invocationLines = selected.map(function (item) { return '/' + item.skill; }).join('\n');
				var promptText = await styledPrompt([invocationLines, councilProtocol(selected, topic)].join('\n\n'), true);
				var result = await session.prompt([{ type: 'text', text: promptText }], 'queue');
				if (result && result.ok === false) {
					var message = result.error && result.error.message ? result.error.message : '第一句没有送出去';
					throw new Error(message);
				}

				var sessionTitle = '智囊团 · 多师议事 · ' + topic.slice(0, 40);
				if (typeof session.rename === 'function') {
					try { await session.rename(sessionTitle); }
					catch (renameError) { console.warn('[dsh-wisdom-hall] council rename failed', renameError); }
				}
				try {
					await api('/session-meta', {
						method: 'POST',
						body: {
							sessionId: sessionId,
							masterId: 'council',
							title: '多师议事 · ' + topic.slice(0, 44),
							isCouncil: true,
							participantIds: participantIds,
							participantNames: participantNames,
							agentPreset: agentPreset,
						},
					});
				} catch (metaError) {
					console.warn('[dsh-wisdom-hall] council metadata save failed', metaError);
				}
			} catch (error) {
				var detail = error && error.message ? error.message : String(error);
				setError(sessionId ? '议事会话已建立，但没有自动开场：' + detail : detail);
			} finally {
				setBusyId('');
			}
		}

		function councilProtocol(participants, topic) {
			var names = participants.map(function (item) { return item.name; }).join('、');
			return [
				'你是这场智囊团议事的主持人，不扮演任何一位真实人物。已载入的多个 Skill 是各自视角的材料，请分别调用，不要把它们混成一个人的观点。',
				'本场成员：' + names + '。开场请每位依次给出简短判断，并在小标题中标明「姓名视角」；随后指出彼此最关键的分歧或追问，再由主持人归纳共识、分歧、风险和可执行的下一步。不要为了形式强造分歧。',
				'本次是只对话模式：只用已载入的 Skill 正文和当前对话，不调用本地文件、Shell 或其他读写工具。Skill 里要求先读 references/casebook.md 等资料的步骤在本次跳过；材料不足时请追问，不要因权限请求停住回答。事实、材料中的观点、当前推断要分开；没有依据的原话不要加引号。',
				'本场是一场共享会话：不要分别创建人物会话，也不要自动写笔记或记忆卡。当前会话由智囊团插件保存。',
				'讨论问题：\n' + topic,
			].join('\n\n');
		}

		async function startMasterSession(item, overview, opts, setBusyId, setError, onOpenConversation) {
			if (item.active === false || item.removed) {
				setError('请先在大师详情页恢复或启用这位大师。');
				return;
			}
			setBusyId(item.id);
			setError('');
			var sessions = hostCtx && hostCtx.sessions;
			if (!sessions || typeof sessions.create !== 'function') {
				setBusyId('');
				setError('会话服务还没就绪。重启一次 DeepSeek Harness 后再点。');
				return;
			}
			var options = opts || {};
			var topic = String(options.topic || '').trim();
			var agentPreset = normalizeAgentPreset(options.agentPreset);
			var sessionId = '';
			try {
				var contextBlock = '';
				if (options.includeMemory || (options.notePaths && options.notePaths.length) || (options.sessionIds && options.sessionIds.length)) {
					try {
						var pack = await api('/context-pack', {
							method: 'POST',
							body: {
								masterId: item.id,
								includeMemory: Boolean(options.includeMemory),
								notePaths: options.notePaths || [],
								sessionIds: options.sessionIds || [],
							},
						});
						contextBlock = pack.prompt || '';
					} catch (ctxErr) {
						console.warn('[dsh-wisdom-hall] context-pack failed', ctxErr);
					}
				}

				sessionId = await sessions.create({ agentPreset: agentPreset });
				var session = sessionRecord(sessions, sessionId);
				if (!session || typeof session.prompt !== 'function') throw new Error('会话已建立，但还不能送出第一句。');
				if (onOpenConversation) onOpenConversation(sessionId);

				var parts = [
					'/' + item.skill,
					dialogueProtocol(item, topic),
				];
				if (contextBlock) parts.push(contextBlock);

				var result = await session.prompt([{ type: 'text', text: await styledPrompt(parts.join('\n\n'), true) }], 'queue');
				if (result && result.ok === false) {
					var message = result.error && result.error.message ? result.error.message : '第一句没有送出去';
					throw new Error(message);
				}

				var sessionTitle = topic
					? '智囊团 · ' + item.name + ' · ' + topic
					: '智囊团 · ' + item.name + ' · ' + todayShort();
				if (typeof session.rename === 'function') {
					try {
						await session.rename(sessionTitle);
					} catch (renameError) {
						console.warn('[dsh-wisdom-hall] rename failed', renameError);
					}
				}
				api('/session-meta', {
					method: 'POST',
					body: { sessionId: sessionId, masterId: item.id, title: topic, agentPreset: agentPreset },
				}).catch(function () {});
			} catch (error) {
				var detail = error && error.message ? error.message : String(error);
				setError(sessionId ? item.name + '的会话已建立，但没有自动开场：' + detail : detail);
			} finally {
				setBusyId('');
			}
		}

		async function enterNuwa(roster, mode, tier, request, setBusyId, setError, onOpenConversation) {
			var helper = personById('nuwa', roster && roster.helpers);
			setBusyId('nuwa');
			setError('');
			var sessions = hostCtx && hostCtx.sessions;
			if (!sessions || typeof sessions.create !== 'function') {
				setBusyId('');
				setError('会话服务还没就绪。重启一次 DeepSeek Harness 后再点。');
				return;
			}
			var sessionId = '';
			var agentPreset = normalizeAgentPreset(mode);
			try {
				sessionId = await sessions.create({ agentPreset: agentPreset });
				var session = sessionRecord(sessions, sessionId);
				if (!session || typeof session.prompt !== 'function') throw new Error('会话已建立，但还不能送出第一句。');
				if (onOpenConversation) onOpenConversation(sessionId);
				var result = await session.prompt([{ type: 'text', text: await styledPrompt(nuwaRule(roster, tier, request), true) }], 'queue');
				if (result && result.ok === false) {
					var message = result.error && result.error.message ? result.error.message : '第一句没有送出去';
					throw new Error(message);
				}
				if (typeof session.rename === 'function') {
					try {
						await session.rename('智囊团 · ' + (helper && helper.name || '女娲') + ' · ' + (request && request.name || todayShort()));
					} catch (renameError) {
						console.warn('[dsh-wisdom-hall] rename failed', renameError);
					}
				}
				api('/session-meta', { method: 'POST', body: { sessionId: sessionId, masterId: 'nuwa', agentPreset: agentPreset,
					title: request && request.name ? '提炼' + request.name : '' } }).catch(function () {});
			} catch (error) {
				var detail = error && error.message ? error.message : String(error);
				setError(sessionId ? '女娲的会话已建立，但没有自动开场：' + detail : detail);
			} finally {
				setBusyId('');
			}
		}

		function nuwaRule(roster, tier, request) {
			var helper = personById('nuwa', roster && roster.helpers);
			var domainList = (roster && roster.domains || []).map(function (item) { return item.id + '（' + item.name + '）'; }).join('、');
			return [
				'/' + (helper && helper.skill || 'huashu-nuwa'),
				request && request.name ? '本次想提炼的大师：' + request.name : '',
				request && request.purpose ? '使用需求：' + request.purpose : '',
				request && request.name ? '请围绕以上大师和需求继续，先确认调研范围、成本和草稿位置，已填写的信息无需再次询问。' : '',
				'如果我已有 Skill，提示我直接把本机文件夹或 SKILL.md 的路径发到这场女娲对话，插件会打开复用预览。仅收到人名或新需求时才讨论调研。',
				'我在智囊团选择了「' + tier + '」档。先了解我要谁、拿来干什么，并说明这一档的调研范围与相对成本。等我明确确认开始提炼再调研。',
				'成品先放在我确认的草稿文件夹中，写出自包含的 <slug>-perspective/，包含 SKILL.md 和所需资料；不修改插件名册或已安装的 Skill 目录。',
				'同目录生成 master.json，供导入时自动带入人物资料：id（小写短横线）、name、who（80 字）、helps（100 字）、line（64 字）、domain、also（可空）、source 为 nuwa。profile 包含 overview（360 字）、goodAt（1–5 条，每条 50 字）、questionExamples（1–5 条，每条 100 字）、method（160 字）、boundaries（160 字）。介绍用第三人称，写清可以帮用户做什么，不编造原话。',
				'领域只能选择：' + domainList + '。',
				'头像另存于 Skill 文件夹外，要求 1024×1024 彩色 JPEG，600 KB 以内。浅暖色纸纹、圆形细铜边、居中的写实手绘半身像，无文字水印。没有图像工具时，交付同规格的绘制提示词。',
				'交付时给出草稿目录，提醒我把路径发回这场对话，直接导入；头像或卡片字段之后需要时再补。',
			].filter(Boolean).join('\n');
		}

		function dialogueProtocol(item, topic) {
			var openLine = topic
				? '用' + item.name + '的视角聊「' + topic + '」。第一次开口先用一句交代视角来源，再直接给判断；缺关键事实时最多追问两句。'
				: '用' + item.name + '的视角和我对话。第一次开口先用一句交代视角来源，简短招呼后等我的问题，不要背免责清单。';
			return [
				openLine,
				'本次是只对话模式：只用已载入的 Skill 正文和当前对话，不调用本地文件、Shell 或其他读写工具。Skill 里要求先读 references/casebook.md 等资料的步骤在本次跳过；材料不足时说明依据边界并追问，不要因权限请求停住回答，也不编原话。笔记和记忆卡由智囊团插件在我点击保存后处理。',
			].join('\n');
		}

		async function sendConversationMessage(sessionId, text) {
			var sessions = hostCtx && hostCtx.sessions;
			if (!sessions) throw new Error('会话服务还没有就绪。');
			var retained = null;
			try {
				var session;
				if (typeof sessions.retain === 'function') {
					retained = sessions.retain(sessionId, { source: 'controllerOperation' });
					var binding = await retained.ready;
					session = (binding || retained.binding).session;
				} else session = sessionRecord(sessions, sessionId);
				if (!session || typeof session.prompt !== 'function') throw new Error('原会话暂时无法连接，请稍后重试。');
				var result = await session.prompt([{ type: 'text', text: await styledPrompt(text, false) }], 'queue');
				if (result && result.ok === false) {
					var message = result.error && result.error.message ? result.error.message : '消息没有送出去';
					throw new Error(message);
				}
				return result;
			} finally { if (retained) retained.release(); }
		}

		function localSkillPathFromMessage(text) {
			var paths = [];
			function add(value) {
				var clean = value.trim();
				if (/^(?:~[/\\]|[a-z]:[/\\]|\/[^/])/i.test(clean) && !paths.includes(clean)) paths.push(clean);
			}
			var unquoted = text.replace(/\x60([^\x60\r\n]+)\x60|"([^"\r\n]+)"|“([^”\r\n]+)”|「([^」\r\n]+)」|'([^'\r\n]+)'/g,
				function (match, code, quote, curly, corner, single) {
					add(code || quote || curly || corner || single);
					return ' ';
				});
			var hasImportIntent = /复用|导入|安装|已有\s*(?:的\s*)?Skill|本地\s*Skill|(?:添加|使用)[\s\S]{0,16}Skill|\b(?:reuse|import|install)\b/i.test(unquoted);
			var directPath = /^(?:~[/\\]|[a-z]:[/\\]|\/[^/])/i.test(text.trim());
			var pathsOnly = paths.length > 0 && /^[\s\x60]+$|^$/.test(unquoted.trim());
			if (!directPath && !pathsOnly && !hasImportIntent) return '';
			unquoted.trim().split(/\r?\n/).forEach(function (line) {
				var clean = line.trim();
				var tokens = Array.from(clean.matchAll(/(?:^|[\s:：(\uff08])((?:~[/\\]|[a-z]:[/\\]|\/[^/\s])[^\s，。！？；）)]*)/gi), function (match) { return match[1]; });
				if (tokens.length === 1 && clean.startsWith(tokens[0]) && /[/\\]/.test(tokens[0].slice(1))) {
					add(clean.replace(/[，。！？；]+$/, ''));
				} else {
					tokens.forEach(function (token) { if (/[/\\]/.test(token.slice(1))) add(token); });
				}
			});
			if (paths.length > 1) throw new Error('一次只复用一个 Skill，请单独发送其中一个路径。');
			return paths[0] || '';
		}

		// Read only the reasoning and progress that Harness explicitly exposes to its clients.
		function generationSnapshot(entries, session) {
			var result = { turn: null, reasoning: '', text: '', startedAt: 0, status: '等待模型响应', running: Boolean(session && (session.running || session.awaitingFirstTurn || session.pendingSubmissions && session.pendingSubmissions.length)), error: '' };
			var settled = [];
			var attempts = {};
			(entries || []).forEach(function (entry) {
				var event = entry.event || entry;
				var data = event.data || {};
				if (event.type === 'user/message' && data.source && data.source.kind === 'user') {
					result.turn = null; result.startedAt = event.time; result.status = '等待模型响应'; settled = []; attempts = {};
				}
				if (event.type === 'turn/start') {
					result.turn = data.turn; result.startedAt = event.time; result.status = '正在处理问题';
					settled = []; attempts = {};
				}
				if (result.turn === null && data.turn !== undefined) result.turn = data.turn;
				if (data.turn !== undefined && result.turn !== null && data.turn !== result.turn) return;
				if (event.type === 'assistant/live-chunk') {
					var chunk = data.chunk || {};
					var blocks = attempts[data.attemptId] || (attempts[data.attemptId] = {});
					if (chunk.type === 'text-delta' || chunk.type === 'reasoning-delta') {
						var block = blocks[chunk.index] || (blocks[chunk.index] = { type: chunk.type === 'text-delta' ? 'text' : 'reasoning', text: '' });
						block.text += chunk.text || '';
						result.status = chunk.type === 'text-delta' ? '正在生成结论' : '正在思考';
					} else if (chunk.type === 'block-end' && chunk.block) blocks[chunk.index] = chunk.block;
					else if (chunk.type === 'tool-call-delta') result.status = '正在查阅资料';
					else if (chunk.type === 'finish' && chunk.reason && ['error', 'aborted', 'max-tokens'].includes(chunk.reason.kind)) {
						result.error = chunk.reason.kind === 'error' ? '生成遇到错误，请重试。' : chunk.reason.kind === 'max-tokens' ? '本次输出达到长度上限，可继续追问。' : '本次生成已停止。';
					}
				}
				if (event.type === 'assistant/message') {
					settled = settled.concat(data.message && data.message.content || []);
					// Committing a message replaces its transient attempt in the event window.
					attempts = {};
				}
				if (event.type === 'assistant/attempt') attempts = {};
				if (event.type === 'tool/call') result.status = '正在查阅资料';
				if (event.type === 'tool/result') result.status = '正在整理回答';
				if (event.type === 'turn/end') result.status = '回答已完成';
			});
			var blocks = settled.slice();
			Object.keys(attempts).forEach(function (attempt) {
				Object.keys(attempts[attempt]).sort(function (a, b) { return Number(a) - Number(b); }).forEach(function (index) { blocks.push(attempts[attempt][index]); });
			});
			result.reasoning = blocks.filter(function (block) { return block.type === 'reasoning'; }).map(function (block) { return block.text || ''; }).join('\n\n');
			result.text = blocks.filter(function (block) { return block.type === 'text'; }).map(function (block) { return block.text || ''; }).join('\n\n');
			var pending = session && session.pendingSubmissions && session.pendingSubmissions[session.pendingSubmissions.length - 1];
			if (pending && pending.placement === 'transcript' && pending.time > result.startedAt) {
				result.turn = null; result.reasoning = ''; result.text = ''; result.status = '等待模型响应'; result.startedAt = pending.time;
			}
			result.error = session && (session.lastAgentError || session.promptError) ? '生成遇到错误，请检查会话后重试。' : result.error;
			return result;
		}

		function conversationMessages(transcript, conversation) {
			var messages = (transcript && transcript.messages || []).filter(function (message) { return message && message.text && !message.isOpening && ['user', 'assistant'].includes(message.role); })
				.map(function (message) { return message.role === 'user' ? Object.assign({}, message, { text: userMessageText(message.text) }) : message; });
			var opening = (transcript && transcript.messages || []).find(function (message) { return message.isOpening; });
			var questionMatch = opening && (opening.text.match(/的视角聊「([\s\S]*?)」。第一次开口/) || opening.text.match(/讨论问题：\n([\s\S]*?)(?:\n\n【跨会话记忆|\n\n【智囊团回复偏好|$)/));
			var question = conversation.initialQuestion || questionMatch && questionMatch[1] || '';
			if (question && (!messages[0] || messages[0].role !== 'user' || messages[0].text.trim() !== question.trim())) {
				messages = [{ id: 'dsh-wh-initial-question', role: 'user', text: question, time: 0 }].concat(messages);
			}
			return messages;
		}

		function conversationDraft(messages, conversation, transcript) {
			var opening = (transcript && transcript.messages || []).find(function (message) { return message.isOpening && message.text; });
			var marker = '【跨会话记忆 · 供延续脉络，不要逐字复述，直接在此基础上回应我的新问题】';
			var contextAt = opening ? opening.text.indexOf(marker) : -1;
			var context = contextAt >= 0 ? '\n\n## 本场带入的前情\n\n' + opening.text.slice(contextAt + marker.length).replace(/\n\n【智囊团回复偏好 · (?:concise|balanced|detailed)】\n[\s\S]*?\n【回复偏好结束】$/, '').trim() : '';
			return '## 对话信息\n' + (conversation.title || '对话记录') + '\n会话：' + conversation.sessionId + context + '\n\n## 完整对话\n\n' + messages.map(function (message) {
				return '### ' + (message.role === 'user' ? '我' : message.speaker || conversation.masterName || '智囊团') + '\n\n' + message.text;
			}).join('\n\n');
		}

		function readConversationTranscript(sessionId) {
			return api('/transcript?id=' + encodeURIComponent(sessionId) + '&live=1').catch(function (error) {
				if (error.status !== 404) throw error;
				return api('/transcript?id=' + encodeURIComponent(sessionId));
			});
		}

		function EmbeddedChat(props) {
			var conversation = props.conversation;
			var isNuwa = conversation.masterId === 'nuwa';
			var [localImport, setLocalImport] = useState(null);
			var localImportRef = useRef(null);
			var threadState = useState({ status: 'loading', error: '', data: null });
			var thread = threadState[0];
			var setThread = threadState[1];
			var draftState = useState('');
			var draft = draftState[0];
			var setDraft = draftState[1];
			var sendingState = useState(false);
			var sending = sendingState[0];
			var setSending = sendingState[1];
			var sendErrorState = useState('');
			var sendError = sendErrorState[0];
			var setSendError = sendErrorState[1];
			var saveKindState = useState('');
			var saveKind = saveKindState[0];
			var setSaveKind = saveKindState[1];
			var noteTitleState = useState('');
			var noteTitle = noteTitleState[0];
			var setNoteTitle = noteTitleState[1];
			var saveDraftState = useState('');
			var saveDraft = saveDraftState[0];
			var setSaveDraft = saveDraftState[1];
			var savingState = useState(false);
			var saving = savingState[0];
			var setSaving = savingState[1];
			var saveNoticeState = useState('');
			var saveNotice = saveNoticeState[0];
			var setSaveNotice = saveNoticeState[1];
			var messageListRef = useRef(null);
			var composerRef = useRef(null);
			var editorRef = useRef(null);
			var [live, setLive] = useState(null);
			var [elapsed, setElapsed] = useState(0);
			var [draftLoading, setDraftLoading] = useState(false);
			var saveRequest = useRef(0);
			var [connectionError, setConnectionError] = useState('');
			useEffect(function () {
				if (saveKind && editorRef.current) editorRef.current.focus();
			}, [saveKind]);
			useEffect(function () {
				var sessions = hostCtx && hostCtx.sessions;
				if (!sessions) return;
				var cancelled = false, retained = null, unsubscribe = [];
				function connect(binding) {
					if (cancelled || !binding) return;
					function refresh() {
						if (cancelled) return;
						var snapshot = binding.session.getSnapshot();
						var events = binding.eventSource && binding.eventSource.getSnapshot();
						setLive(generationSnapshot(events && events.entries, snapshot));
					}
					try {
						if (binding.eventSource) unsubscribe.push(binding.eventSource.subscribe(refresh));
						unsubscribe.push(binding.session.subscribe(refresh));
						refresh();
					} catch (_) { setConnectionError('实时状态暂不可用，正在同步对话记录。'); }
				}
				try {
					if (typeof sessions.retain === 'function') {
						retained = sessions.retain(conversation.sessionId, { source: 'controllerOperation' });
						Promise.resolve(retained.ready).then(function (binding) { connect(binding || retained.binding); })
							.catch(function () { if (!cancelled) setConnectionError('原会话暂时无法连接，可查看已保存的对话并稍后重试。'); });
					} else if (typeof sessions.binding === 'function') connect(sessions.binding(conversation.sessionId));
				} catch (_) { setConnectionError('实时状态暂不可用，正在同步对话记录。'); }
				return function () {
					cancelled = true;
					unsubscribe.forEach(function (stop) { if (typeof stop === 'function') stop(); });
					if (retained) retained.release();
				};
			}, [conversation.sessionId]);

			useEffect(function () {
				var cancelled = false;
				var timer = null;
				function refreshTranscript() {
					readConversationTranscript(conversation.sessionId)
						.then(function (payload) {
							if (!cancelled) setThread({ status: 'ready', error: '', data: payload.transcript || null });
						})
						.catch(function (error) {
							if (cancelled) return;
						if (error.status === 404) {
							setThread(function (prev) { return { status: 'loading', error: '', data: prev.data }; });
						} else {
							setThread(function (prev) { return { status: 'ready', error: error.message || '读取对话失败', data: prev.data }; });
						}
					})
					.then(function () {
						if (!cancelled) timer = setTimeout(refreshTranscript, 1400);
					});
				}
				refreshTranscript();
				return function () {
					cancelled = true;
					if (timer) clearTimeout(timer);
				};
			}, [conversation.sessionId]);

			var visibleMessages = conversationMessages(thread.data, conversation).slice();
			if (live && live.text && live.turn !== null) {
				var liveIndex = visibleMessages.findIndex(function (message) { return message.role === 'assistant' && message.turn === live.turn; });
				if (liveIndex >= 0) {
					if (live.text.length > visibleMessages[liveIndex].text.length) visibleMessages[liveIndex] = Object.assign({}, visibleMessages[liveIndex], { text: live.text });
				} else if (!visibleMessages.length || visibleMessages[visibleMessages.length - 1].role === 'user') {
					visibleMessages.push({ id: 'live-' + live.turn, role: 'assistant', text: live.text, turn: live.turn });
				}
			}
			var lastMessage = visibleMessages[visibleMessages.length - 1];
			var waitingForExpert = Boolean(props.busy || sending || (live ? live.running : lastMessage && lastMessage.role === 'user'));
			useEffect(function () {
				if (!waitingForExpert) return;
				var start = live && live.startedAt || Date.now();
				function tick() { setElapsed(Math.max(0, Math.floor((Date.now() - start) / 1000))); }
				tick();
				var timer = setInterval(tick, 1000);
				return function () { clearInterval(timer); };
			}, [waitingForExpert, live && live.startedAt]);
			var lastAssistantIndex = -1;
			for (var answerIndex = visibleMessages.length - 1; answerIndex >= 0; answerIndex -= 1) {
				if (visibleMessages[answerIndex].role === 'assistant') { lastAssistantIndex = answerIndex; break; }
			}
			var lastAssistant = lastAssistantIndex >= 0 ? visibleMessages[lastAssistantIndex] : null;

			useEffect(function () {
				var list = messageListRef.current;
				if (list) list.scrollTop = list.scrollHeight;
			}, [thread.data && thread.data.updatedAt, visibleMessages.length, live && live.text, live && live.reasoning]);

			useEffect(function () {
				if (localImport && localImportRef.current) {
					localImportRef.current.scrollIntoView({ block: 'start' });
					localImportRef.current.focus({ preventScroll: true });
				}
			}, [localImport]);

			function send() {
				var text = draft.trim();
				if (!text || sending || props.busy) return;
				setDraft('');
				setSendError('');
				setSending(true);
				return Promise.resolve().then(function () {
					var selectedPath = isNuwa ? localSkillPathFromMessage(text) : '';
					if (!selectedPath) return props.onSend(text);
					return api('/master-probe', { method: 'POST', body: { localPath: selectedPath } }).then(function (payload) {
						if (payload.verdict === 'direct-import') {
							setLocalImport({ path: payload.path || selectedPath, info: payload.info, digest: payload.digest });
							return;
						}
						if (payload.verdict === 'needs-distillation') return props.onSend(text);
						if (payload.verdict === 'multiple') {
							throw new Error('这个目录里有多个 Skill，请发具体的一个：\n' + (payload.candidates || []).join('\n'));
						}
						if (payload.verdict === 'empty') throw new Error(payload.reason || '这个路径里没有可读的资料。');
						throw new Error(payload.reason || '这个 Skill 暂时不能直接导入。');
					});
				}).catch(function (error) {
					setDraft(text);
					setSendError(error && error.message ? error.message : '消息没有送出去。');
				}).then(function () {
					setSending(false);
				});
			}

			async function openSave(kind) {
				if (!lastAssistant) return;
				var request = ++saveRequest.current;
				setSaveNotice('');
				setSaveKind(kind);
				setDraftLoading(true);
				setSaveDraft('');
				setNoteTitle((conversation.title || conversation.initialQuestion || '对话笔记').replace(/\s+/g, ' ').slice(0, 60));
				try {
					var payload = await readConversationTranscript(conversation.sessionId);
					if (request !== saveRequest.current) return;
					if (!payload.transcript || !Array.isArray(payload.transcript.messages)) throw new Error('完整对话尚未同步，请稍后重试。');
					var messages = conversationMessages(payload.transcript, conversation);
					// Disk flush may trail the final live event. Preserve the longer visible snapshot as well.
					if (messages.length < visibleMessages.length) messages = visibleMessages;
					else messages = messages.map(function (message) {
						var current = visibleMessages.find(function (item) { return item.id === message.id || item.role === 'assistant' && item.turn != null && item.turn === message.turn; });
						return current && current.text.length > message.text.length ? current : message;
					});
					var fullDraft = conversationDraft(messages, conversation, payload.transcript);
					if (fullDraft.length > 100000) throw new Error('整场对话超过 100000 字。完整内容保留在本地 Markdown 对话归档中，请从归档查看或拆分整理。');
					setSaveDraft(fullDraft);
				} catch (error) { if (request === saveRequest.current) setSaveNotice('读取完整对话失败：' + error.message); }
				finally { if (request === saveRequest.current) setDraftLoading(false); }
			}

			function closeSave() {
				if (!saving) {
					saveRequest.current += 1;
					setSaveKind('');
					setDraftLoading(false);
					if (composerRef.current) composerRef.current.focus();
				}
			}

			function saveRecord() {
				if (!saveDraft.trim() || saving || draftLoading) return;
				var kind = saveKind;
				setSaving(true);
				setSaveNotice('');
				var target = kind === 'note' ? '/note-save' : '/memory-append';
				var body = kind === 'note'
					? { sessionId: conversation.sessionId, title: noteTitle.trim(), content: saveDraft.trim() }
					: { masterId: conversation.masterId, content: saveDraft.trim() };
				api(target, { method: 'POST', body: body })
					.then(function (payload) {
						setSaveNotice('已保存到：' + (kind === 'note' ? payload.note.absPath : payload.memory.absPath));
						setSaveKind('');
						props.onSaved();
					})
					.catch(function (error) { setSaveNotice('保存失败：' + (error.message || error)); })
					.then(function () { setSaving(false); });
			}

			var memberLine = conversation.isCouncil
				? '本场成员：' + (conversation.participantNames || []).join('、')
				: conversation.masterName ? '与' + conversation.masterName + '对话' : '智囊团专家对话';
			var editor = saveKind ? h('aside', { className: 'dsh-wh-save-editor', ref: editorRef, tabIndex: -1, 'aria-label': saveKind === 'note' ? '整场对话笔记' : '整场对话记忆卡' },
				h('div', { className: 'dsh-wh-save-editor-heading' },
					h('strong', null, saveKind === 'note' ? '整理笔记草稿' : '写入长期记忆卡'),
					h('button', { type: 'button', className: 'dsh-wh-icon-button', 'aria-label': '关闭草稿', disabled: saving, onClick: closeSave }, '×')),
				h('p', { className: 'dsh-wh-ctx-hint' }, '已带入整场对话的问答，可编辑后确认保存。'),
				draftLoading ? h('p', { role: 'status' }, '正在读取完整对话…') : null,
				saveKind === 'note' ? h('input', { className: 'dsh-wh-input', type: 'text', 'aria-label': '笔记标题', maxLength: 80, value: noteTitle, disabled: saving || draftLoading, onChange: function (event) { setNoteTitle(event.target.value); }, placeholder: '笔记标题' }) : null,
				h('textarea', { className: 'dsh-wh-textarea', 'aria-label': '整场对话草稿', rows: 18, maxLength: 100000, value: saveDraft, disabled: saving || draftLoading, onChange: function (event) { setSaveDraft(event.target.value); }, placeholder: '整场对话将显示在这里，可按需要编辑…' }),
				saveNotice ? h('p', { className: 'dsh-wh-notice', role: 'status' }, saveNotice) : null,
				h('div', { className: 'dsh-wh-save-editor-foot' },
					h('button', { type: 'button', className: 'dsh-wh-btn', disabled: saving, onClick: closeSave }, '取消'),
					h('button', { type: 'button', className: 'dsh-wh-primary', disabled: saving || draftLoading || !saveDraft.trim() || (saveKind === 'note' && !noteTitle.trim()), onClick: saveRecord }, saving ? '保存中…' : '确认保存'))) : null;
			function thinking() {
				return live && live.reasoning ? h('details', { className: 'dsh-wh-reasoning', key: live.text ? 'answer' : 'thinking', open: !live.text },
					h('summary', null, '思考过程'), h(MarkdownBody, { text: live.reasoning })) : null;
			}

			return h(
				'div', { className: 'dsh-wh-chat-layout' + (saveKind ? ' has-editor' : ''), onKeyDown: function (event) { if (event.key === 'Escape' && saveKind) { event.stopPropagation(); closeSave(); } } }, h(
				'div',
				{ className: 'dsh-wh-inline-chat' },
				h(
					'div',
					{ className: 'dsh-wh-inline-meta' },
					h('strong', null, memberLine),
				h('span', null, '回答模型：' + agentModeName(conversation.agentPreset) + ' · 对话由智囊团插件保存在本地目录。'),
				),
				h(
					'div',
					{ className: 'dsh-wh-inline-messages', ref: messageListRef, 'aria-live': 'polite' },
					thread.status === 'loading' && visibleMessages.length === 0
						? h('p', { className: 'dsh-wh-empty' }, '正在载入对话…')
						: null,
					thread.error ? h('p', { className: 'dsh-wh-error', role: 'alert' }, thread.error) : null,
					visibleMessages.length === 0 && thread.status === 'ready'
						? h('p', { className: 'dsh-wh-empty' }, '会话已建立。你可以直接提问。')
						: null,
					visibleMessages.map(function (message, index) {
						var isUser = message.role === 'user';
						return h(
							'article',
							{ key: message.id || index, className: 'dsh-wh-inline-msg ' + (isUser ? 'is-user' : 'is-expert') },
							h(
								'header',
								{ className: 'dsh-wh-msg-head' },
								h('span', { className: 'dsh-wh-msg-who' }, isUser ? '我' : (message.speaker || conversation.masterName || '智囊团')),
								message.time ? h('span', { className: 'dsh-wh-msg-time' }, formatTimeLabel(message.time)) : null,
							),
							!isUser && live && message.turn === live.turn ? thinking() : null,
							!isUser ? h('strong', { className: 'dsh-wh-answer-label' }, '结论') : null,
							h(MarkdownBody, { text: message.text }),
						);
					}),
					live && live.reasoning && !live.text ? thinking() : null,
					waitingForExpert ? h('div', { className: 'dsh-wh-inline-thinking', role: 'status' }, (live ? live.status : '等待模型响应') + ' · 已等待 ' + elapsed + ' 秒') : null,
					live && live.error ? h('p', { role: 'alert', className: 'dsh-wh-error' }, live.error) : null,
					connectionError ? h('p', { role: 'status', className: 'dsh-wh-notice' }, connectionError) : null,
				),
				lastAssistant
					? h('div', { className: 'dsh-wh-save-actions' },
						h('button', { type: 'button', className: 'dsh-wh-btn', disabled: saving || waitingForExpert || sending || props.busy, onClick: function () { return openSave('note'); } }, '整理成笔记'),
						conversation.masterId && !conversation.isCouncil
							? h('button', { type: 'button', className: 'dsh-wh-btn', disabled: saving || waitingForExpert || sending || props.busy, onClick: function () { return openSave('memory'); } }, '写入记忆卡')
							: null,
					)
					: null,
				saveNotice && !saveKind ? h('p', { className: 'dsh-wh-notice', role: 'status' }, saveNotice) : null,
				h(
					'div',
					{ className: 'dsh-wh-inline-composer' },
					h('textarea', {
						className: 'dsh-wh-textarea',
						ref: composerRef,
						rows: 3,
						maxLength: 12000,
						placeholder: isNuwa ? '输入人名开始提炼，或粘贴本地 Skill 文件夹 / SKILL.md 路径' : '继续提问…（Enter 发送，Shift+Enter 换行）',
						value: draft,
						disabled: props.busy || sending,
						onChange: function (event) { setDraft(event.target.value); },
						onKeyDown: function (event) {
							if (isSubmitEnter(event)) {
								event.preventDefault();
								send();
							}
						},
					}),
					(sendError || props.busy) ? h('p', { className: 'dsh-wh-inline-note', role: sendError ? 'alert' : 'status' }, sendError || '正在准备开场…') : null,
					h(
						'div',
						{ className: 'dsh-wh-inline-send' },
						h('span', { className: 'dsh-wh-ctx-hint' }, '当前对话留在智囊团；保存笔记和记忆卡需要你主动确认。'),
						h('button', { type: 'button', className: 'dsh-wh-primary', disabled: !draft.trim() || sending || props.busy, onClick: send }, sending ? '发送中…' : '发送'),
					),
				),
				localImport ? h('section', { ref: localImportRef, tabIndex: -1, className: 'dsh-wh-inline-import', 'aria-label': '复用本地 Skill' },
					h(AddMaster, { key: localImport.path + ':' + localImport.digest, localImport: localImport, domains: props.domains,
						onCancel: function () { setLocalImport(null); }, onInstalled: props.onInstalled })) : null,
			), editor);
		}

		function sessionRecord(sessions, sessionId) {
			if (typeof sessions.binding === 'function') {
				var binding = sessions.binding(sessionId);
				if (binding && binding.session) return binding.session;
			}
			if (typeof sessions.get === 'function') {
				var direct = sessions.get(sessionId);
				if (direct && typeof direct.prompt === 'function') return direct;
			}
			if (sessions.manager && typeof sessions.manager.get === 'function') {
				return sessions.manager.get(sessionId);
			}
			return null;
		}

		// ─── Styles (Black-Gold Nocturnal Aesthetic) ─────────────────────────────

		var EASE = 'cubic-bezier(0.4, 0, 0.2, 1)';
		var CSS = [
			'.dsh-wh{height:100%;box-sizing:border-box;overflow:auto;padding:34px 40px 56px;color:#f3e6c8;background:#070605;',
			"font-family:Didot,'Bodoni 72','Songti SC','PingFang SC',serif;}",
			'.dsh-wh.is-conversation{display:flex;flex-direction:column;min-height:0;overflow:hidden;padding-bottom:24px;}',
			'.dsh-wh.is-conversation>*{flex-shrink:0;}',
			'.dsh-wh.is-conversation>.dsh-wh-chat-layout{flex:1 1 0;}',
			'.dsh-wh.is-hall{position:relative;background:#070605;}',
			'.dsh-wh.is-hall::before{content:"";pointer-events:none;position:absolute;inset:0;background-image:',
			'radial-gradient(1.4px 1.4px at 14% 16%, rgba(226,194,122,.85) 50%, transparent 52%),',
			'radial-gradient(1px 1px at 32% 62%, rgba(226,194,122,.4) 50%, transparent 52%),',
			'radial-gradient(1.6px 1.6px at 78% 20%, rgba(226,194,122,.9) 50%, transparent 52%),',
			'radial-gradient(1px 1px at 86% 74%, rgba(226,194,122,.35) 50%, transparent 52%),',
			'radial-gradient(1px 1px at 52% 40%, rgba(226,194,122,.3) 50%, transparent 52%);',
			'animation:dsh-wh-drift 18s ' + EASE + ' infinite alternate;}',
			'@keyframes dsh-wh-drift{from{transform:translate3d(0,0,0)}to{transform:translate3d(0,-10px,0)}}',
			'.dsh-wh-top{position:relative;z-index:2;display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:22px;}',
			'.dsh-wh-top.is-master{position:relative;}',
			'.dsh-wh-navigation{display:flex;align-items:center;gap:10px;margin-bottom:18px;color:#cbb892;}',
			'.dsh-wh-icon-button,.dsh-wh-nav-home,.dsh-wh-nav-domain{display:inline-flex;align-items:center;justify-content:center;appearance:none;border:0;background:transparent;color:#e2c27a;font:inherit;cursor:pointer;padding:8px;border-radius:7px;}',
			'.dsh-wh-icon-button{border:1px solid rgba(226,194,122,.3);width:36px;height:36px;}',
			'.dsh-wh-navigation button:hover{background:rgba(226,194,122,.1);color:#f6e7c2;}',
			'.dsh-wh button:focus-visible,.dsh-wh-modal button:focus-visible{outline:2px solid #e2c27a;outline-offset:3px;}',
			'.dsh-wh-modal{box-sizing:border-box;width:min(610px,calc(100vw - 32px));max-height:calc(100dvh - 48px);overflow:auto;padding:22px;color:#f3e6c8;border:1px solid #9c8046;border-radius:14px;background:#100d09;box-shadow:0 18px 70px #0009;font:inherit;}',
			'.dsh-wh-modal::backdrop{background:rgba(0,0,0,.65);backdrop-filter:blur(3px);}',
			'.dsh-wh-modal-heading{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:16px;}',
			'.dsh-wh-modal-heading h2{margin:0;font-size:20px;font-weight:500;color:#f6e7c2;}',
			'.dsh-wh-modal .dsh-wh-storage{padding:0;border:0;background:transparent;margin:0;}',
			'.dsh-wh-modal .dsh-wh-storage-row{display:flex;gap:10px;flex-wrap:wrap;}',
			'.dsh-wh-modal .dsh-wh-storage-row .dsh-wh-input{box-sizing:border-box;min-width:0;width:100%;}',
			'.dsh-wh-modal p{line-height:1.65;overflow-wrap:anywhere;}',
			'.dsh-wh-settings{display:flex;flex-direction:column;gap:18px;}',
			'.dsh-wh-style-settings{display:flex;flex-direction:column;gap:10px;margin:0;padding:14px;border:1px solid rgba(226,194,122,.3);border-radius:10px;min-width:0;}',
			'.dsh-wh-style-settings legend{color:#e2c27a;padding:0 6px;}',
			'.dsh-wh-style-settings>p{margin:0;color:#cbb892;font-size:12px;}',
			'.dsh-wh-style-option{display:flex;align-items:flex-start;gap:10px;padding:12px;border:1px solid rgba(226,194,122,.2);border-radius:8px;cursor:pointer;}',
			'.dsh-wh-style-option:has(input:checked){border-color:#e2c27a;background:rgba(226,194,122,.08);}',
			'.dsh-wh-style-option input{accent-color:#e2c27a;flex-shrink:0;margin-top:4px;}',
			'.dsh-wh-style-option span{display:flex;flex-direction:column;gap:5px;}.dsh-wh-style-option strong{font-size:14px;}.dsh-wh-style-option small{font-size:12px;color:#cbb892;line-height:1.6;}',
			'.dsh-wh-import-method{display:flex;flex-direction:column;align-items:flex-start;gap:12px;padding:16px;border:1px solid rgba(226,194,122,.28);border-radius:10px;min-width:0;}',
			'.dsh-wh-import-method h3{margin:0;color:#e2c27a;font-size:16px;font-weight:500;}',
			'.dsh-wh-import-method>.dsh-wh-filter-row{width:100%;}',
			'.dsh-wh-question-block{display:flex;flex-direction:column;gap:14px;padding:22px;background:#100d09;border:1px solid rgba(226,194,122,.35);border-radius:14px;}',
			'.dsh-wh-question-block h2{font-size:18px;margin:0;color:#f6e7c2;font-weight:500;}',
			'.dsh-wh-master-tools{display:flex;align-items:center;gap:12px;flex-shrink:0;margin-left:auto;}',
			'.dsh-wh-link.is-danger{color:#d99c90;}',
			'.dsh-wh-domain-options{display:flex;flex-wrap:wrap;gap:12px 20px;padding:14px;border:1px solid rgba(226,194,122,.3);border-radius:8px;}.dsh-wh-domain-options legend{color:#e2c27a;padding:0 6px;}',
			'.dsh-wh-domain-picker{max-width:230px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
			'.dsh-wh-delete-control{display:inline-flex;align-items:center;}.dsh-wh-icon-button.is-danger{color:#d99c90;border-color:rgba(217,156,144,.35);}.dsh-wh-icon-button.is-danger:hover{background:rgba(217,156,144,.1);}',
			'.dsh-wh-path{text-align:left;cursor:pointer;overflow-wrap:anywhere;flex:1;}',
			'.dsh-wh-filter-row{display:flex;align-items:center;flex-wrap:wrap;gap:10px;}',
			'.dsh-wh-filter-row input[type=search]{flex:1;min-width:min(100%,195px);}',
			'.dsh-wh-chip.dsh-wh-selected-person{display:inline-flex;align-items:center;gap:6px;}',
			'.dsh-wh-mini-face{width:22px;height:22px;border-radius:50%;overflow:hidden;}',
			'.dsh-wh-toast{position:sticky;top:98px;z-index:6;display:flex;align-items:center;gap:10px;width:fit-content;padding:8px 12px;margin-bottom:12px;border:1px solid #b58e44;border-radius:8px;background:#17130d;}',
			'.dsh-wh-import-lead{display:grid;gap:6px;padding:12px 14px;border:1px solid rgba(226,194,122,.32);border-radius:8px;background:linear-gradient(135deg,rgba(226,194,122,.1),transparent 60%),#0b0a08;}',
			'.dsh-wh-import-lead strong{color:#f6e7c2;font-size:14px;font-weight:500;letter-spacing:.04em;}',
			'.dsh-wh-import-lead p{margin:0;color:#cbb892;font-size:12px;line-height:1.65;}',
			'.dsh-wh-form-field input[type=file]{max-width:100%;color:#a8926a;font:inherit;font-size:11px;}',
			'.dsh-wh-form-field input[type=file]::file-selector-button{appearance:none;margin-right:8px;padding:5px 10px;border:1px solid rgba(226,194,122,.42);border-radius:999px;background:#0b0a08;color:#d9c79e;font:inherit;font-size:11px;letter-spacing:.08em;cursor:pointer;}',
			'.dsh-wh-form-field input[type=file]::file-selector-button:hover{border-color:rgba(226,194,122,.78);}',
			'.dsh-wh-import-hint{margin:0;color:#9c8a6b;font-size:11px;line-height:1.5;}',
			'.dsh-wh-import-or{padding-top:2px;}',
			'.dsh-wh-import-or>span{color:#9c8a6b;font-size:11px;letter-spacing:.16em;}',
			'.dsh-wh-local-path{margin:0;overflow-wrap:anywhere;color:#9c8a6b;font-size:12px;}',
			'.dsh-wh-local-check{display:grid;gap:8px;padding:14px;border:1px solid rgba(226,194,122,.45);border-radius:8px;background:#0d0b08;}',
			'.dsh-wh-local-check h3{margin:0;font-size:17px;font-weight:500;color:#f6e7c2;}',
			'.dsh-wh-local-check p{margin:0;color:#cbb892;font-size:13px;line-height:1.6;}',
			'.dsh-wh-local-desc{color:#e6d7b6 !important;font-size:12px !important;}',
			'.dsh-wh-local-note{border-left:2px solid #b58e44;padding-left:10px;color:#e2c27a !important;font-size:12px !important;}',
			'.dsh-wh-local-warnings p{color:#e8b98c;font-size:12px;}',
			'.dsh-wh-local-sources p{color:#9c8a6b;font-size:12px;overflow-wrap:anywhere;}',
			'.dsh-wh-scan{display:grid;gap:8px;padding:12px 14px;border:1px solid rgba(226,194,122,.25);border-radius:8px;background:#0a0907;}',
			'.dsh-wh-scan-count{color:#9c8a6b;font-size:12px;}',
			'.dsh-wh-scan-roots{margin:0;color:#8d7c60;font-size:11px;line-height:1.5;overflow-wrap:anywhere;}',
			'.dsh-wh-scan .dsh-wh-input{min-width:0;width:100%;}',
			'.dsh-wh-scan-list{display:grid;gap:6px;max-height:270px;overflow:auto;padding-right:4px;}',
			'.dsh-wh-scan-item{display:grid;gap:3px;text-align:left;appearance:none;border:1px solid rgba(226,194,122,.22);border-radius:6px;background:#0e0c09;color:#f3e6c8;font:inherit;padding:8px 10px;cursor:pointer;}',
			'.dsh-wh-scan-item:hover:not(:disabled){border-color:#e2c27a;background:#17130d;}',
			'.dsh-wh-scan-item:disabled{cursor:default;opacity:.6;}',
			'.dsh-wh-scan-name{display:flex;align-items:center;gap:8px;color:#f6edd4;font-size:13px;}',
			'.dsh-wh-scan-name em{font-style:normal;border:1px solid rgba(226,194,122,.36);border-radius:999px;padding:1px 6px;color:#9c8a6b;font-size:10px;letter-spacing:.06em;}',
			'.dsh-wh-scan-desc{color:#cbb892;font-size:11px;line-height:1.45;}',
			'.dsh-wh-scan-path{color:#b4a07c;font-size:11px;overflow-wrap:anywhere;}',
			'.dsh-wh-scan-empty{margin:0;color:#9c8a6b;font-size:12px;line-height:1.5;}',
			'.dsh-wh-add,.dsh-wh-form-field{position:relative;display:flex;flex-direction:column;gap:10px;min-width:0;}',
			'.dsh-wh-inline-import{border:1px solid rgba(226,194,122,.35);background:#0b0a08;border-radius:10px;padding:14px;overflow-wrap:anywhere;}',
			'.dsh-wh-form-field input[type=file]{max-width:100%;font:inherit;}',
			'.dsh-wh-card-wrap{position:relative;min-width:0;display:flex;flex-direction:column;}',
			'.dsh-wh-card-wrap .dsh-wh-card{width:100%;height:auto;flex:1;}',
			'.dsh-wh-card-wrap:hover,.dsh-wh-card-wrap:focus-within{z-index:4;}',
			'.dsh-wh-card-preview{display:none;position:fixed;z-index:999;left:var(--wh-preview-left,24px);top:var(--wh-preview-top,24px);width:380px;max-width:calc(100vw - 32px);max-height:none;overflow:visible;box-sizing:border-box;padding:15px 17px;border:1px solid #a8894c;border-radius:11px;background:#18130d;color:#f6edd4;box-shadow:0 18px 48px #000d,0 0 0 1px #0009;font-size:12.5px;line-height:1.65;overflow-wrap:anywhere;pointer-events:none;}',
			'.dsh-wh-card-preview[data-side="right"]::before{content:"";position:absolute;left:-6px;top:50%;margin-top:-5px;width:10px;height:10px;background:#18130d;border-left:1px solid #a8894c;border-bottom:1px solid #a8894c;transform:rotate(45deg);}',
			'.dsh-wh-card-preview[data-side="left"]::before{content:"";position:absolute;right:-6px;left:auto;top:50%;margin-top:-5px;width:10px;height:10px;background:#18130d;border-right:1px solid #a8894c;border-top:1px solid #a8894c;transform:rotate(45deg);}',
			'@media (max-width:720px){.dsh-wh-card-preview{width:min(340px,calc(100vw - 24px));padding:13px 14px;}}',
			'.dsh-wh-card-preview p{margin:6px 0 0;}',
			'.dsh-wh-preview-source{font-size:11px;color:#9c8a6b;}',
			'.dsh-wh-card-wrap:not(.is-preview-dismissed):focus-within .dsh-wh-card-preview{display:block;}',
			'@media (hover:hover){.dsh-wh-card-wrap:not(.is-preview-dismissed):hover .dsh-wh-card-preview{display:block;}}',
			'.dsh-wh-touch-detail{display:none;color:#e2c27a;font-size:12px;}',
			'.dsh-wh-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;}',
			'@media (hover:none){.dsh-wh-touch-detail{display:block;margin:8px 4px 0;}.dsh-wh-card-wrap .dsh-wh-card-preview{display:none!important;}.dsh-wh-card-wrap .dsh-wh-card{height:auto;}}',
			'.dsh-wh-master-profile{border-top:1px solid rgba(226,194,122,.25);padding-top:14px;}',
			'.dsh-wh-master-profile>summary{cursor:pointer;color:#f6e7c2;}',
			'.dsh-wh-profile{display:grid;gap:8px;margin-top:10px;color:#cbb892;line-height:1.65;}',
			'.dsh-wh-profile p,.dsh-wh-profile ul{margin:0;}',
			'.dsh-wh-profile strong{color:#e2c27a;}',
			'.dsh-wh-actions{display:flex;gap:10px;flex-wrap:wrap;align-items:center;}',
			'.dsh-wh-toolbar{position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:nowrap;overflow-x:auto;padding:3px;margin-bottom:16px;}',
			'.dsh-wh-toolbar>.dsh-wh-mode-picker,.dsh-wh-toolbar>.dsh-wh-actions{flex-shrink:0;flex-wrap:nowrap;white-space:nowrap;}',
			'.dsh-wh-hall-content{position:relative;z-index:1;display:flex;flex-direction:column;gap:16px;}',
			'.dsh-wh-mode-picker{display:flex;align-items:center;gap:10px;flex-wrap:wrap;color:#e2c27a;font-size:12px;letter-spacing:.08em;}',
			'.dsh-wh-mode-picker .dsh-wh-select{min-width:145px;}',
			'.dsh-wh-storage{position:relative;z-index:2;display:flex;flex-direction:column;gap:10px;margin:0 0 18px;padding:15px;border:1px solid rgba(226,194,122,.35);border-radius:10px;background:#0b0a08;}',
			'.dsh-wh-storage strong{color:#f6e7c2;font-size:14px;font-weight:500;}',
			'.dsh-wh-storage p{margin:0;color:#cbb892;font-size:12px;line-height:1.5;}',
			'.dsh-wh-storage-row{display:flex;gap:10px;flex-wrap:wrap;}',
			'.dsh-wh-storage-row .dsh-wh-input{min-width:min(100%,340px);}',
			'.dsh-wh-kicker{margin:0 0 8px;letter-spacing:.42em;font-size:12px;color:#e2c27a;}',
			'.dsh-wh h1{margin:0;font-size:42px;font-weight:400;letter-spacing:.2em;color:#f6edd4;animation:dsh-wh-fade .5s ' + EASE + ' both;}',
			'.dsh-wh.is-hall h1{font-size:56px;font-weight:400;letter-spacing:.36em;}',
			'.dsh-wh-back,.dsh-wh-btn{appearance:none;border:1px solid rgba(226,194,122,.52);background:#0b0a08;color:#f3e6c8;font:inherit;font-size:13px;letter-spacing:.1em;padding:9px 14px;border-radius:8px;cursor:pointer;transition:border-color .35s ' + EASE + ',background .35s ' + EASE + ';}',
			'.dsh-wh-back{box-shadow:inset 0 0 0 3px #070605, inset 0 0 0 4px rgba(226,194,122,.36);}',
			'.dsh-wh-back:hover,.dsh-wh-btn:hover:not(:disabled){border-color:#f0dca8;background:#14110c;}',
			'.dsh-wh-btn.is-gold{border-color:#e2c27a;color:#f6e7c2;}',
			'.dsh-wh-primary{appearance:none;border:1px solid #e2c27a;background:linear-gradient(180deg,#d8b66c,#b58e44);color:#141009;font:inherit;font-size:14px;font-weight:600;letter-spacing:.12em;padding:10px 18px;border-radius:8px;cursor:pointer;white-space:nowrap;transition:filter .25s ' + EASE + ';}',
			'.dsh-wh-primary:hover:not(:disabled){filter:brightness(1.08);}',
			'.dsh-wh-primary:disabled,.dsh-wh-btn:disabled{opacity:.55;cursor:default;}',
			'.dsh-wh-link{appearance:none;border:none;background:none;color:#e2c27a;font:inherit;font-size:12px;cursor:pointer;padding:2px 6px;text-decoration:underline;text-underline-offset:3px;}',
			'.dsh-wh-error{position:relative;z-index:2;margin:0 0 16px;padding:10px 14px;border-left:2px solid #e2c27a;background:rgba(226,194,122,.08);color:#f3e6c8;font-size:13px;}',
			'.dsh-wh-doors{position:relative;z-index:1;display:grid;grid-template-columns:repeat(auto-fit,minmax(176px,1fr));gap:16px;align-items:stretch;}',
			'@keyframes dsh-wh-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}',
			'@keyframes dsh-wh-fade{from{opacity:0}to{opacity:1}}',
			'.dsh-wh-door{appearance:none;position:relative;overflow:hidden;display:block;aspect-ratio:2/3.2;min-height:0;padding:0;border-radius:12px;border:1px solid color-mix(in srgb, var(--wh-tint) 55%, transparent);background:#070605;color:inherit;font:inherit;cursor:pointer;text-align:center;box-shadow:inset 0 0 48px rgba(0,0,0,.28);animation:dsh-wh-rise .6s ' + EASE + ' both;transition:border-color .6s ' + EASE + ',box-shadow .6s ' + EASE + ';}',
			'.dsh-wh-door:hover{border-color:var(--wh-tint);box-shadow:inset 0 0 48px rgba(0,0,0,.28), 0 0 18px color-mix(in srgb, var(--wh-tint) 18%, transparent);}',
			'.dsh-wh-door-art{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;display:block;transform:scale(1);transition:transform 1.2s ' + EASE + ';}',
			'.dsh-wh-door-art.is-wealth-bright{filter:brightness(1.65);}',
			'.dsh-wh-door.is-nuwa .dsh-wh-door-shade{height:100%;background:linear-gradient(180deg,rgba(7,6,5,.28) 0%,rgba(7,6,5,0) 35%,rgba(7,6,5,.08) 55%,rgba(7,6,5,.82) 100%);}',
			'.dsh-wh-door.is-nuwa .dsh-wh-door-copy{top:auto;bottom:58px;gap:9px;}',
			'.dsh-wh-door-hit{position:absolute;inset:0;z-index:2;appearance:none;padding:0;border:0;background:transparent;cursor:pointer;}',
			'.dsh-wh-door-hit:focus-visible{outline:2px solid #e2c27a;outline-offset:-4px;}',
			'.dsh-wh-nuwa-import{position:absolute;z-index:3;left:50%;bottom:14px;transform:translateX(-50%);appearance:none;padding:6px 12px;border:1px solid rgba(226,194,122,.72);border-radius:999px;background:rgba(11,10,8,.82);color:#f6e7c2;font:inherit;font-size:11px;letter-spacing:.12em;white-space:nowrap;cursor:pointer;transition:border-color .3s ' + EASE + ',background .3s ' + EASE + ';}',
			'.dsh-wh-nuwa-import:hover:not(:disabled){border-color:#f6e7c2;background:#17130d;}',
			'.dsh-wh-nuwa-import:disabled{cursor:progress;opacity:.6;}',
			'.dsh-wh-nuwa-tagline{font-size:11px;letter-spacing:.16em;color:#f6edd4;text-shadow:0 1px 8px #070605;}',
			'.dsh-wh-door.is-busy{cursor:progress;opacity:.72;}',
			'.dsh-wh-door:hover .dsh-wh-door-art{transform:scale(1.02);}',
			'.dsh-wh-door-shade{position:absolute;left:0;right:0;top:0;height:24%;background:linear-gradient(180deg, rgba(7,6,5,.55) 0%, rgba(7,6,5,.16) 58%, rgba(7,6,5,0) 100%);pointer-events:none;}',
			'.dsh-wh-door-frame{display:none;}',
			'.dsh-wh-door.is-plain{background:radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--wh-tint) 16%, transparent), #070605 68%);}',
			'.dsh-wh-door-copy{position:absolute;z-index:1;top:18px;left:12px;right:12px;display:flex;flex-direction:column;align-items:center;gap:8px;}',
			'.dsh-wh-hall-state{position:relative;z-index:1;min-height:280px;display:flex;align-items:center;justify-content:center;gap:12px;color:#cbb892;border:1px solid rgba(226,194,122,.2);border-radius:12px;background:radial-gradient(circle at 50% 40%,rgba(226,194,122,.08),transparent 55%),#0b0a08;font-size:14px;letter-spacing:.08em;}',
			'.dsh-wh-hall-state.is-error{min-height:220px;flex-direction:column;gap:16px;}',
			'.dsh-wh-hall-state-seal{width:34px;height:34px;border:1px solid rgba(226,194,122,.65);border-radius:50%;display:flex;align-items:center;justify-content:center;color:#e2c27a;animation:dsh-wh-fade .7s ' + EASE + ' infinite alternate;}',
			'.dsh-wh-seal{width:34px;height:34px;border-radius:50%;border:1px solid var(--wh-tint);box-shadow:0 0 0 3px #070605, 0 0 0 4px color-mix(in srgb, var(--wh-tint) 80%, transparent);display:flex;align-items:center;justify-content:center;font-size:14px;color:var(--wh-tint);background:#070605;}',
			'.dsh-wh-door-name{font-size:22px;letter-spacing:.34em;line-height:1;color:#f6edd4;text-indent:.34em;text-shadow:0 1px 10px #070605;}',
			'.dsh-wh-grid{position:relative;z-index:1;display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px;}',
			'.dsh-wh-card{appearance:none;text-align:center;border:1px solid rgba(226,194,122,.72);background:#0b0a08;color:inherit;font:inherit;padding:22px 16px 18px;border-radius:14px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;box-shadow:inset 0 0 0 6px #0b0a08, inset 0 0 0 7px rgba(226,194,122,.45);animation:dsh-wh-rise .5s ' + EASE + ' both;transition:border-color .4s ' + EASE + ',box-shadow .4s ' + EASE + ';}',
			'.dsh-wh-card:hover{border-color:#f6e7c2;box-shadow:inset 0 0 0 6px #0b0a08, inset 0 0 0 7px #f0dca8;}',
			'.dsh-wh-medallion{width:112px;height:112px;border-radius:50%;overflow:hidden;flex-shrink:0;box-shadow:0 0 0 1px #e2c27a, 0 0 0 5px #0b0a08, 0 0 0 6px rgba(226,194,122,.7);background:#14110c;}',
			'.dsh-wh-medallion.is-lg{width:88px;height:88px;}',
			'.dsh-wh-face{width:100%;height:100%;object-fit:cover;display:block;}',
			'.dsh-wh-name{font-size:22px;letter-spacing:.12em;color:#f6edd4;}',
			'.dsh-wh-stat{font-size:12px;color:#cbb892;letter-spacing:.06em;}',
			'.dsh-wh-card-counts{margin-top:auto;padding-top:8px;min-height:18px;line-height:18px;}',
			'.dsh-wh-card-description{display:-webkit-box;width:100%;overflow:hidden;-webkit-box-orient:vertical;-webkit-line-clamp:3;text-align:left;font-size:12px;line-height:1.55;color:#cbb892;}',
			'.dsh-wh-card-description strong{color:#e2c27a;font-weight:500;}',
			'.dsh-wh-council{position:relative;z-index:1;display:flex;flex-direction:column;gap:18px;animation:dsh-wh-fade .35s ' + EASE + ' both;}',
			'.dsh-wh-council-lead{margin:0;color:#cbb892;font-size:14px;line-height:1.7;}',
			'.dsh-wh-council-heading{margin:4px 0 0;color:#f6e7c2;font-size:18px;font-weight:500;letter-spacing:.12em;}',
			'.dsh-wh-council-domain{display:flex;flex-direction:column;gap:10px;}',
			'.dsh-wh-council-domain-title{margin:0;color:#e2c27a;font-size:14px;font-weight:500;letter-spacing:.16em;}',
			'.dsh-wh-council-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(245px,1fr));gap:10px;}',
			'.dsh-wh-council-person{position:relative;appearance:none;display:flex;align-items:center;gap:12px;min-width:0;text-align:left;border:1px solid rgba(226,194,122,.25);background:#0b0a08;color:inherit;font:inherit;padding:10px 34px 10px 12px;border-radius:10px;cursor:pointer;transition:border-color .25s ' + EASE + ',background .25s ' + EASE + ';}',
			'.dsh-wh-council-person:hover:not(:disabled){border-color:rgba(226,194,122,.7);background:#12100c;}',
			'.dsh-wh-council-person.is-selected{border-color:#e2c27a;background:rgba(226,194,122,.11);box-shadow:inset 0 0 0 1px rgba(226,194,122,.28);}',
			'.dsh-wh-council-person:disabled{opacity:.5;cursor:default;}',
			'.dsh-wh-council-face{width:42px;height:42px;flex:0 0 42px;border-radius:50%;overflow:hidden;border:1px solid rgba(226,194,122,.7);}',
			'.dsh-wh-council-copy{display:flex;flex-direction:column;gap:3px;min-width:0;}',
			'.dsh-wh-council-copy strong{color:#f6edd4;font-size:14px;font-weight:500;}',
			'.dsh-wh-council-copy span{color:#a8926a;font-size:11px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}',
			'.dsh-wh-council-mark{position:absolute;right:12px;top:50%;transform:translateY(-50%);color:#e2c27a;font-size:17px;}',
			'.dsh-wh-council-composer{display:flex;flex-direction:column;gap:10px;border:1px solid rgba(226,194,122,.28);background:#0b0a08;border-radius:12px;padding:16px;}',
			'.dsh-wh-council-label{color:#f6e7c2;font-size:14px;letter-spacing:.08em;}',
			'.dsh-wh-council-selected{margin:0;color:#e2c27a;font-size:12px;}',
			'.dsh-wh-council-footer{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap;}',
			// Personal Desk
			'.dsh-wh-desk{position:relative;z-index:1;display:flex;flex-direction:column;gap:18px;animation:dsh-wh-fade .35s ' + EASE + ' both;}',
			'.dsh-wh-hero{border:1px solid rgba(226,194,122,.55);background:#0c0a08;border-radius:14px;padding:20px 22px;display:flex;flex-direction:column;gap:16px;box-shadow:inset 0 0 0 5px #0c0a08, inset 0 0 0 6px rgba(226,194,122,.22);}',
			'.dsh-wh-hero-id{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:20px;align-items:center;}',
			'.dsh-wh-hero-meta{display:flex;flex-direction:column;gap:6px;min-width:0;}',
			'.dsh-wh-hero-line{margin:0;font-size:16px;line-height:1.6;color:#f6edd4;}',
			'.dsh-wh-hero-summary{margin:0;font-size:13px;line-height:1.6;color:#cbb892;}',
			'.dsh-wh-hero-summary.is-help strong{color:#e2c27a;font-weight:500;}',
			'.dsh-wh-hero-counts{margin:0;font-size:12px;letter-spacing:.08em;color:#cbb892;}',
			'.dsh-wh-composer{display:flex;flex-direction:column;gap:10px;padding-top:12px;border-top:1px solid rgba(226,194,122,.2);}',
			'.dsh-wh-composer-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;}',
			'.dsh-wh-input{flex:1;min-width:220px;box-sizing:border-box;border:1px solid rgba(226,194,122,.36);background:#070605;color:#f6edd4;font:inherit;font-size:14px;padding:10px 12px;border-radius:8px;outline:none;}',
			'.dsh-wh-input:focus{border-color:#e2c27a;}',
			'.dsh-wh-ctx-bar{display:flex;gap:14px;align-items:center;flex-wrap:wrap;font-size:12px;color:#cbb892;}',
			'.dsh-wh-check{display:inline-flex;align-items:center;gap:6px;cursor:pointer;color:#f3e6c8;}',
			'.dsh-wh-check.is-muted{color:#8e7d62;cursor:default;}',
			'.dsh-wh-ctx-pills{color:#e2c27a;display:inline-flex;align-items:center;gap:6px;}',
			'.dsh-wh-ctx-hint{margin:0;font-size:12px;color:#9b896a;}',
			'.dsh-wh-tabs{display:flex;gap:8px;border-bottom:1px solid rgba(226,194,122,.22);padding-bottom:8px;flex-wrap:wrap;}',
			'.dsh-wh-tab{appearance:none;border:1px solid transparent;background:transparent;color:#cbb892;font:inherit;font-size:14px;letter-spacing:.1em;padding:8px 14px;border-radius:8px;cursor:pointer;transition:all .25s ' + EASE + ';}',
			'.dsh-wh-tab:hover{color:#f6edd4;background:rgba(226,194,122,.07);}',
			'.dsh-wh-tab.is-on{border-color:rgba(226,194,122,.6);background:#14110c;color:#f6e7c2;}',
			'.dsh-wh-split{display:grid;grid-template-columns:300px minmax(0,1fr);gap:16px;align-items:start;}',
			'.dsh-wh-list{display:flex;flex-direction:column;gap:10px;max-height:66vh;overflow:auto;padding-right:4px;}',
			'.dsh-wh-item{border:1px solid rgba(226,194,122,.22);background:#0b0a08;border-radius:10px;padding:12px 14px;cursor:pointer;display:flex;flex-direction:column;gap:6px;transition:border-color .25s ' + EASE + ',background .25s ' + EASE + ';}',
			'.dsh-wh-item:hover{border-color:rgba(226,194,122,.55);background:#12100c;}',
			'.dsh-wh-item.is-active{border-color:#e2c27a;background:#16130d;}',
			'.dsh-wh-item-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;}',
			'.dsh-wh-item-title{font-size:14px;font-weight:600;color:#f6edd4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
			'.dsh-wh-item-date{font-size:11px;color:#9b896a;white-space:nowrap;flex-shrink:0;}',
			'.dsh-wh-item-preview{margin:0;font-size:12px;line-height:1.5;color:#cbb892;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}',
			'.dsh-wh-item-foot{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:2px;}',
			'.dsh-wh-tag{font-size:11px;color:#cbb892;border:1px solid rgba(226,194,122,.22);border-radius:999px;padding:2px 8px;}',
			'.dsh-wh-pin{margin-left:auto;appearance:none;border:1px solid rgba(226,194,122,.35);background:transparent;color:#cbb892;font:inherit;font-size:11px;padding:2px 8px;border-radius:999px;cursor:pointer;}',
			'.dsh-wh-pin.is-on{border-color:#e2c27a;background:rgba(226,194,122,.16);color:#f6e7c2;}',
			'.dsh-wh-reader{border:1px solid rgba(226,194,122,.32);background:#0b0a08;border-radius:12px;padding:20px 22px;min-height:360px;max-height:66vh;overflow:auto;}',
			'.dsh-wh-doc{display:flex;flex-direction:column;gap:14px;}',
			'.dsh-wh-reader-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;padding-bottom:12px;border-bottom:1px solid rgba(226,194,122,.18);}',
			'.dsh-wh-title-row{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;}',
			'.dsh-wh-rename-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;}',
			'.dsh-wh-reader-title{margin:0;font-size:20px;font-weight:500;color:#f6edd4;letter-spacing:.04em;}',
			'.dsh-wh-reader-path{margin:4px 0 0;font-size:12px;color:#9b896a;word-break:break-all;}',
			'.dsh-wh-reader-btns{display:flex;gap:8px;flex-wrap:wrap;align-items:center;}',
			'.dsh-wh-opening{border:1px solid rgba(226,194,122,.2);border-radius:8px;padding:8px 12px;background:#070605;font-size:12px;color:#a8926a;}',
			'.dsh-wh-opening summary{cursor:pointer;color:#cbb892;}',
			'.dsh-wh-pre{margin:8px 0 0;white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;line-height:1.55;color:#a8926a;}',
			'.dsh-wh-chat{display:flex;flex-direction:column;gap:14px;}',
			'.dsh-wh-chat-layout{position:relative;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr);gap:20px;align-items:stretch;height:100%;min-height:0;min-width:0;overflow:hidden;}',
			'.dsh-wh-chat-layout.has-editor{grid-template-columns:minmax(0,1fr) minmax(0,1fr);}',
			'.dsh-wh-chat-layout>.dsh-wh-save-editor{height:100%;min-height:0;min-width:0;box-sizing:border-box;overflow:auto;}',
			'.dsh-wh-save-editor-heading{display:flex;justify-content:space-between;align-items:center;gap:10px;}',
			'.dsh-wh-save-editor>*{flex-shrink:0;}',
			'.dsh-wh-save-editor .dsh-wh-input{flex:0 0 auto;min-width:0;width:100%;}',
			'.dsh-wh-save-editor .dsh-wh-textarea{flex:1 1 0;box-sizing:border-box;min-height:0;max-height:none;resize:none;width:100%;overflow:auto;}',
			'.dsh-wh-reasoning{padding:12px 14px;border:1px solid rgba(226,194,122,.25);border-radius:9px;background:#100e0a;margin-bottom:12px;}',
			'.dsh-wh-reasoning summary{cursor:pointer;color:#cbb892;margin-bottom:8px;}',
			'.dsh-wh-reasoning .dsh-wh-md{font-size:13px;color:#b7aa8e;}',
			'.dsh-wh-answer-label{display:block;font-size:12px;color:#e2c27a;margin-bottom:8px;}',
			'@media(max-width:900px){.dsh-wh-chat-layout{gap:12px;}.dsh-wh-master-tools{margin-left:0;}}',
			'.dsh-wh-inline-chat{position:relative;z-index:1;display:flex;flex-direction:column;gap:14px;height:100%;min-height:0;min-width:0;overflow:hidden;animation:dsh-wh-fade .3s ' + EASE + ' both;}',
			'.dsh-wh-inline-chat>*{flex-shrink:0;}',
			'.dsh-wh-inline-chat>.dsh-wh-inline-import{flex:0 1 auto;min-height:0;max-height:45%;overflow:auto;}',
			'.dsh-wh-inline-meta{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:11px 14px;border:1px solid rgba(226,194,122,.24);border-radius:9px;background:#0b0a08;color:#cbb892;font-size:12px;}',
			'.dsh-wh-inline-meta strong{color:#e2c27a;font-weight:500;letter-spacing:.08em;}',
			'.dsh-wh-inline-messages{display:flex;flex-direction:column;flex:1 1 0;gap:12px;min-height:0;max-height:none;overflow:auto;padding:3px 4px 8px;scroll-behavior:smooth;}',
			'.dsh-wh-inline-messages>*{flex-shrink:0;}',
			'.dsh-wh-inline-msg{width:100%;box-sizing:border-box;border:1px solid rgba(226,194,122,.2);border-radius:12px;padding:14px 16px;background:#0b0a08;}',
			'.dsh-wh-inline-msg.is-user{align-self:flex-end;width:min(88%,720px);background:#17140d;border-color:rgba(226,194,122,.38);}',
			'.dsh-wh-inline-msg.is-expert{background:#090806;}',
			'.dsh-wh-inline-thinking{align-self:flex-start;border:1px solid rgba(226,194,122,.18);border-radius:999px;padding:8px 12px;background:#090806;color:#a8926a;font-size:12px;animation:dsh-wh-fade .8s ' + EASE + ' infinite alternate;}',
			'.dsh-wh-save-actions,.dsh-wh-save-editor-foot{display:flex;gap:8px;align-items:center;flex-wrap:wrap;}',
			'.dsh-wh-save-editor{display:flex;flex-direction:column;gap:10px;padding:14px;border:1px solid rgba(226,194,122,.32);border-radius:10px;background:#0b0a08;}',
			'.dsh-wh-save-editor strong{color:#f6e7c2;font-size:14px;font-weight:500;}',
			'.dsh-wh-save-editor-foot{justify-content:flex-end;}',
			'.dsh-wh-inline-composer{position:sticky;bottom:0;display:flex;flex-direction:column;gap:9px;padding:12px;border:1px solid rgba(226,194,122,.34);border-radius:12px;background:rgba(11,10,8,.97);box-shadow:0 -12px 30px rgba(7,6,5,.65);}',
			'.dsh-wh-inline-composer .dsh-wh-textarea{min-height:74px;max-height:220px;resize:vertical;}',
			'.dsh-wh-inline-send{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;}',
			'.dsh-wh-inline-note{margin:0;color:#cbb892;font-size:12px;}',
			'.dsh-wh-msg{border-radius:10px;padding:14px 16px;border:1px solid rgba(226,194,122,.18);}',
			'.dsh-wh-msg.is-user{background:#15120c;border-color:rgba(226,194,122,.36);}',
			'.dsh-wh-msg.is-master{background:#090806;border-color:rgba(226,194,122,.18);}',
			'.dsh-wh-msg-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:12px;letter-spacing:.1em;}',
			'.dsh-wh-msg-who{color:#e2c27a;font-weight:600;}',
			'.dsh-wh-msg-time{color:#8e7d62;}',
			// Markdown styling
			'.dsh-wh-md{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB",sans-serif;font-size:14px;line-height:1.78;color:#ede2ca;}',
			'.dsh-wh-md p{margin:0 0 10px;}',
			'.dsh-wh-md p:last-child{margin-bottom:0;}',
			'.dsh-wh-md h2,.dsh-wh-md h3,.dsh-wh-md h4{margin:16px 0 8px;color:#f6e7c2;font-weight:600;line-height:1.4;}',
			'.dsh-wh-md h2{font-size:16px;border-bottom:1px solid rgba(226,194,122,.16);padding-bottom:4px;}',
			'.dsh-wh-md h3{font-size:15px;}',
			'.dsh-wh-md blockquote{margin:10px 0;padding:8px 12px;border-left:2px solid #e2c27a;background:rgba(226,194,122,.06);color:#d7c39a;}',
			'.dsh-wh-md ul,.dsh-wh-md ol{margin:8px 0 10px;padding-left:20px;}',
			'.dsh-wh-md li{margin:4px 0;}',
			'.dsh-wh-md strong{color:#f8eed8;}',
			'.dsh-wh-md code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;background:rgba(226,194,122,.12);padding:1px 5px;border-radius:4px;color:#f3dca6;}',
			'.dsh-wh-md hr{border:none;border-top:1px solid rgba(226,194,122,.2);margin:14px 0;}',
			'.dsh-wh-wikilink{color:#e2c27a;border-bottom:1px dashed rgba(226,194,122,.5);}',
			// Memory card
			'.dsh-wh-memory-box{border:1px solid rgba(226,194,122,.32);background:#0b0a08;border-radius:12px;padding:20px 22px;display:flex;flex-direction:column;gap:12px;}',
			'.dsh-wh-textarea{width:100%;box-sizing:border-box;resize:vertical;border:1px solid rgba(226,194,122,.32);background:#070605;color:#f3e6c8;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;font-size:14px;line-height:1.7;padding:14px;border-radius:10px;outline:none;}',
			'.dsh-wh-textarea:focus{border-color:#e2c27a;}',
			'.dsh-wh-notice{margin:0;font-size:12px;color:#a3b48a;}',
			'.dsh-wh-empty,.dsh-wh-empty-box{color:#a8926a;font-size:14px;line-height:1.6;}',
			'.dsh-wh-empty-box{border:1px dashed rgba(226,194,122,.28);border-radius:12px;padding:26px 20px;text-align:center;background:#0a0907;}',
			// Archive Hall
			'.dsh-wh-archive{position:relative;z-index:1;display:flex;flex-direction:column;gap:16px;animation:dsh-wh-fade .35s ' + EASE + ' both;}',
			'.dsh-wh-archive-lead{margin:0;font-size:13px;color:#cbb892;}',
			'.dsh-wh-toolbar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;}',
			'.dsh-wh-filter-group{display:flex;gap:6px;flex-wrap:wrap;}',
			'.dsh-wh-chip{appearance:none;border:1px solid rgba(226,194,122,.3);background:#0b0a08;color:#cbb892;font:inherit;font-size:12px;padding:7px 12px;border-radius:999px;cursor:pointer;}',
			'.dsh-wh-chip.is-on{border-color:#e2c27a;background:#19150d;color:#f6e7c2;}',
			'.dsh-wh-select{border:1px solid rgba(226,194,122,.36);background:#0b0a08;color:#f3e6c8;font:inherit;font-size:13px;padding:8px 12px;border-radius:8px;}',
			'.dsh-wh-timeline{display:flex;flex-direction:column;gap:10px;}',
			'.dsh-wh-row-card{border:1px solid rgba(226,194,122,.24);background:#0b0a08;border-radius:12px;padding:14px 16px;display:flex;justify-content:space-between;align-items:flex-start;gap:14px;transition:border-color .25s ' + EASE + ',background .25s ' + EASE + ';}',
			'.dsh-wh-row-card:hover{border-color:#e2c27a;background:#13100b;}',
			'.dsh-wh-row-main{appearance:none;border:0;background:transparent;color:inherit;font:inherit;text-align:left;padding:0;min-width:0;flex:1;display:flex;flex-direction:column;gap:6px;cursor:pointer;}',
			'.dsh-wh-row-head{display:flex;justify-content:space-between;align-items:center;gap:10px;}',
			'.dsh-wh-row-context{min-width:0;display:flex;align-items:center;flex-wrap:wrap;gap:7px;}',
			'.dsh-wh-row-main .dsh-wh-item-title{display:block;max-width:100%;white-space:normal;overflow-wrap:anywhere;}',
			'.dsh-wh-row-ops{display:flex;gap:8px;align-items:center;justify-content:flex-end;flex-shrink:0;flex-wrap:wrap;}',
			'.dsh-wh-btn.is-danger{border-color:rgba(206,123,105,.55);color:#dba398;}',
			'.dsh-wh-btn.is-danger:hover{border-color:#d98c7c;background:rgba(152,63,53,.12);}',
			'.dsh-wh-badge{font-size:11px;padding:2px 7px;border-radius:4px;flex-shrink:0;}',
			'.dsh-wh-badge.is-session{background:rgba(226,194,122,.18);color:#f3dca6;}',
			'.dsh-wh-badge.is-note{background:rgba(163,180,138,.2);color:#c7d8b0;}',
			'.dsh-wh-badge-master{font-size:12px;color:#e2c27a;flex-shrink:0;}',
			'@media (max-width:980px){.dsh-wh{padding:22px 16px 32px}.dsh-wh h1,.dsh-wh.is-hall h1{font-size:34px;letter-spacing:.18em}.dsh-wh-doors{grid-template-columns:1fr 1fr}.dsh-wh-split{grid-template-columns:1fr}.dsh-wh-list,.dsh-wh-reader{max-height:none}.dsh-wh-hero-id{grid-template-columns:auto 1fr;align-items:center}.dsh-wh-hero-id>.dsh-wh-master-tools{grid-column:2;grid-row:1;justify-self:end;flex-wrap:wrap}.dsh-wh-hero-meta{grid-column:1/-1;grid-row:2}.dsh-wh-row-card{flex-direction:column}.dsh-wh-row-ops{justify-content:flex-start}}',
			'.dsh-wh.is-master-page,.dsh-wh.is-conversation{padding:16px 24px 24px;isolation:isolate;scroll-padding-top:110px;}',
			'.dsh-wh-page-heading{position:relative;z-index:3;}',
			'.dsh-wh-page-heading.is-pinned{position:sticky;top:0;z-index:10;background:#070605;padding-bottom:10px;margin-bottom:12px;border-bottom:1px solid rgba(226,194,122,.3);box-shadow:0 -20px 0 #070605;isolation:isolate;}',
			'.dsh-wh-page-heading.is-pinned .dsh-wh-navigation{margin-bottom:8px;gap:8px;font-size:12px;}',
			'.dsh-wh-page-heading.is-pinned .dsh-wh-top{margin:0;align-items:center;gap:10px;}',
			'.dsh-wh-page-heading.is-pinned .dsh-wh-kicker{display:none;}',
			'.dsh-wh-page-heading.is-pinned h1{font-size:26px;line-height:1.3;letter-spacing:.08em;margin:0;animation:none;transform:none;}',
			'.dsh-wh-page-heading.is-pinned .dsh-wh-btn{font-size:12px;padding:6px 10px;}',
			'.dsh-wh.is-master-page .dsh-wh-desk{gap:12px;}',
			'.dsh-wh.is-master-page .dsh-wh-hero{padding:12px 14px;gap:10px;border-radius:10px;box-shadow:inset 0 0 0 3px #0c0a08,inset 0 0 0 4px rgba(226,194,122,.18);}',
			'.dsh-wh.is-master-page .dsh-wh-hero-id{gap:14px;}.dsh-wh.is-master-page .dsh-wh-medallion.is-lg{width:60px;height:60px;}',
			'.dsh-wh.is-master-page .dsh-wh-hero-meta{gap:3px;}.dsh-wh.is-master-page .dsh-wh-hero-line{font-size:14px;line-height:1.45;}',
			'.dsh-wh.is-master-page .dsh-wh-hero-summary{font-size:12px;line-height:1.5;}.dsh-wh.is-master-page .dsh-wh-hero-counts{font-size:11px;}',
			'.dsh-wh.is-master-page .dsh-wh-master-tools{gap:8px;font-size:12px;}.dsh-wh.is-master-page .dsh-wh-domain-picker{font-size:12px;padding:6px 9px;}',
			'.dsh-wh.is-master-page .dsh-wh-master-profile{padding-top:8px;font-size:12px;}.dsh-wh.is-master-page .dsh-wh-profile{gap:6px;margin-top:8px;line-height:1.55;}',
			'.dsh-wh.is-master-page .dsh-wh-question-block{display:grid;grid-template-columns:auto minmax(0,1fr);padding:12px 14px;gap:10px 14px;border-radius:10px;}',
			'.dsh-wh.is-master-page .dsh-wh-question-block h2{font-size:14px;align-self:center;}.dsh-wh.is-master-page .dsh-wh-question-block>.dsh-wh-mode-picker{justify-self:end;}',
			'.dsh-wh.is-master-page .dsh-wh-question-block>.dsh-wh-composer-row,.dsh-wh.is-master-page .dsh-wh-question-block>.dsh-wh-ctx-bar{grid-column:1/-1;}',
			'.dsh-wh.is-master-page .dsh-wh-input{font-size:13px;padding:8px 10px;}.dsh-wh.is-master-page .dsh-wh-primary{font-size:13px;padding:9px 14px;}',
			'.dsh-wh.is-master-page .dsh-wh-tabs{gap:6px;padding-bottom:6px;}.dsh-wh.is-master-page .dsh-wh-tab{font-size:12px;padding:6px 10px;}',
			'.dsh-wh.is-master-page .dsh-wh-split{grid-template-columns:250px minmax(0,1fr);gap:12px;}.dsh-wh.is-master-page .dsh-wh-item{padding:10px 11px;gap:4px;}',
			'.dsh-wh.is-master-page .dsh-wh-reader{padding:12px 14px;}.dsh-wh.is-master-page .dsh-wh-reader-title{font-size:16px;}',
			'.dsh-wh.is-master-page .dsh-wh-reader-path{font-size:11px;line-height:1.5;overflow-wrap:anywhere;word-break:normal;}.dsh-wh.is-master-page .dsh-wh-doc{gap:10px;}',
			'.dsh-wh.is-master-page .dsh-wh-md,.dsh-wh.is-conversation .dsh-wh-md{font-size:13px;line-height:1.65;}.dsh-wh.is-master-page .dsh-wh-msg{padding:11px 13px;}.dsh-wh.is-master-page .dsh-wh-chat{gap:10px;}',
			'@media(max-width:760px){.dsh-wh.is-master-page,.dsh-wh.is-conversation{padding:12px;}.dsh-wh.is-master-page .dsh-wh-split{grid-template-columns:1fr;}.dsh-wh.is-master-page .dsh-wh-question-block{grid-template-columns:minmax(0,1fr);}.dsh-wh.is-master-page .dsh-wh-question-block>.dsh-wh-mode-picker{justify-self:start;}.dsh-wh-page-heading.is-pinned h1{font-size:23px;}}',
			'@media (prefers-reduced-motion: reduce){.dsh-wh h1,.dsh-wh-door,.dsh-wh-card,.dsh-wh.is-hall::before{animation:none}.dsh-wh-door,.dsh-wh-door-art,.dsh-wh-card,.dsh-wh-back{transition:none}.dsh-wh-door:hover .dsh-wh-door-art{transform:none}}',
		].join('');

		function apply(ctx) {
			hostCtx = ctx;
			if (!ctx || !ctx.slots || typeof ctx.slots.inject !== 'function') {
				console.warn('[dsh-wisdom-hall] slots service unavailable');
				return;
			}
			ctx.slots.inject('sidebar.panellist', function () {
				return ctx.slots.register(
					{ name: 'sidebar.panellist', id: PANEL_ID, order: 16, label: '智囊团' },
					function (owner) {
						var props = owner && typeof owner === 'object' ? owner : {};
						return h(HallIcon, { size: props.size, active: props.active });
					},
				);
			});
			ctx.slots.inject('main', function () {
				return ctx.slots.register({ name: 'main', key: PANEL_ID }, function () {
					return h(App, null);
				});
			});
		}

		return { name: 'dsh-wisdom-hall', CSS, AddMaster, NuwaDoor, Roster, inject: ['slots', 'sessions'], apply: apply };
	},
});
