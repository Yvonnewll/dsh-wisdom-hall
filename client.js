/* 智囊团 — 侧栏「智囊团」：七域门牌 → 大师个人案头（历史对话 / 沉淀笔记 / 长期记忆卡 / 跨会话新对话）+ 历史对话。 */
window.__ModuleLoader__.load({
	id: 'dsh-wisdom-hall',
	factory: function (require) {
		'use strict';

		var React = require('react');
		var h = React.createElement;
		var useState = React.useState;
		var useEffect = React.useEffect;
		var useRef = React.useRef;

		/* onboarding:start */

		function createOnboardingKit() {

			const ID_RE = /^[a-z0-9-]{2,48}$/

			const Q1_IDS = ['decision_work', 'career_wealth', 'emotion_relation', 'habit_action', 'meaning_perspective']

			const Q2_IDS = ['gentle_insight', 'direct_critique', 'system_framework', 'cycle_tradeoff']

			const Q3_IDS = ['big_picture', 'concrete_blocker', 'multi_angle']

			const FILLERS = ['munger', 'covey', 'frankl', 'drucker', 'wang-yangming', 'yalom', 'laozi', 'feynman']

			const IRON_TRIANGLE = ['munger', 'covey', 'frankl']

			const DOMAIN_TO_Q1 = {

				psyche: 'emotion_relation',

				cultivation: 'habit_action',

				management: 'decision_work',

				wealth: 'career_wealth',

				craft: 'decision_work',

				parenting: 'emotion_relation',

				metaphysics: 'meaning_perspective',

			}


			const Q1_LABELS = {

				decision_work: '工作与业务抉择',

				career_wealth: '职业路径与财富判断',

				emotion_relation: '情绪内耗与人际关系',

				habit_action: '习惯拖延与落地执行',

				meaning_perspective: '换个大视角看清局势',

			}

			const Q2_DESC = {

				gentle_insight: '温和启发、先看清处境',

				direct_critique: '直接拆盲区、少绕弯',

				system_framework: '结构化拆解、给清晰框架',

				cycle_tradeoff: '拉长周期看风险与取舍',

			}

			const Q3_DESC = {

				big_picture: '先抓大局与原则',

				concrete_blocker: '先拆眼下最卡的具体一步',

				multi_angle: '先对照几种不同看法',

			}

			const Q2_TAGS = {

				gentle_insight: '温和启发',

				direct_critique: '直接拆盲区',

				system_framework: '给系统框架',

				cycle_tradeoff: '看周期与取舍',

			}

			const Q3_TAGS = {

				big_picture: '先抓大局',

				concrete_blocker: '切入具体卡点',

				multi_angle: '对照多种看法',

			}


			const ONBOARDING_QUESTIONS = {

				q1: {

					title: '此刻最想理清哪类事？',

					options: [

						{ id: 'decision_work', label: '工作与业务抉择', hint: '战略取舍、项目推进、带团队、做产品' },

						{ id: 'career_wealth', label: '职业路径与财富判断', hint: '换赛道、个人杠杆、投资风险与长期账' },

						{ id: 'emotion_relation', label: '情绪内耗与人际关系', hint: '焦虑反复、沟通卡壳、自我要求过高' },

						{ id: 'habit_action', label: '习惯拖延与落地执行', hint: '道理都懂动不了、忙但没推进、拆清单' },

						{ id: 'meaning_perspective', label: '换个大视角看清局势', hint: '越用力越拧巴、重新看清得失与原则' },

					],

				},

				q2: {

					title: '你更吃哪种对话方式？',

					options: [

						{ id: 'gentle_insight', label: '温和启发', hint: '先接住处境，慢慢帮我看见盲点' },

						{ id: 'direct_critique', label: '直接拆盲区', hint: '反过来挑刺、戳破自欺，实话直说' },

						{ id: 'system_framework', label: '给系统框架', hint: '拆变量、定边界，给出步骤与结构' },

						{ id: 'cycle_tradeoff', label: '看周期与取舍', hint: '拉长视野算代价，决定做什么、砍什么' },

					],

				},

				q3: {

					title: '聊一件卡住的事，你习惯从哪切入？',

					options: [

						{ id: 'big_picture', label: '先理清大局与底层原则', hint: '方向看准了，再谈具体怎么做' },

						{ id: 'concrete_blocker', label: '先拆眼前最卡的一步', hint: '找一个马上能试的小动作' },

						{ id: 'multi_angle', label: '先听两三种相反看法对照', hint: '避免只顺着一种思路往下钻' },

					],

				},

				freeIssue: {

					label: '或者，用一句话写下你当下最卡的事（选填）',

					placeholder: '例如：手里项目太多不知先砍哪个 / 明知该拒绝却开不了口 / 想换赛道但怕试错成本高',

					hint: '',

				},

			}


			const MATRIX = [

				{

					starterOrder: 1, id: 'frankl',

					q1Primary: 'meaning_perspective', q1Secondary: ['emotion_relation'],

					q2Primary: 'gentle_insight', q2Secondary: ['cycle_tradeoff'],

					q3Primary: 'concrete_blocker', q3Secondary: ['big_picture'],

					keywordGroups: [['意义', '迷茫', '值不值得', '撑不住'], ['困境', '走不了', '没法改', '低谷']],

					reason: '先帮你分清眼下哪些能改、哪些暂时改不了，在难处里找回能走的一步。',

					defaultOpening: '我现在有点卡在目前的处境里，想请你帮我分清哪些能先改、下一步该抓住什么。',

					openingTemplate: '我眼下最卡的事是「{{issue}}」。请帮我分清这里面哪些能先改，哪些暂时改不了，我下一步该做什么？',

				},

				{

					starterOrder: 2, id: 'yalom',

					q1Primary: 'emotion_relation', q1Secondary: ['meaning_perspective'],

					q2Primary: 'gentle_insight', q2Secondary: [],

					q3Primary: 'concrete_blocker', q3Secondary: ['big_picture'],

					keywordGroups: [['关系', '孤独', '失去', '分开', '亲密'], ['沟通', '谈话', '开口', '吵架', '朋友', '伴侣']],

					reason: '把抽象的委屈和回避拉回具体的人际互动，很适合拿来预演一场难开的口。',

					defaultOpening: '有一段关系让我一直很消耗，但不知道怎么开口说清楚，想和你聊聊。',

					openingTemplate: '我眼下卡在「{{issue}}」，感觉背后和人际互动有关，想请你帮我看看此刻真正发生了什么。',

				},

				{

					starterOrder: 3, id: 'horney',

					q1Primary: 'emotion_relation', q1Secondary: ['habit_action'],

					q2Primary: 'direct_critique', q2Secondary: ['gentle_insight'],

					q3Primary: 'concrete_blocker', q3Secondary: ['multi_angle'],

					keywordGroups: [['完美主义', '苛刻', '必须', '应该', '内耗'], ['否定', '讨好', '焦虑', '自责', '不够好']],

					reason: '擅长拆穿“我必须做到完美”的自我施压，帮你松开无谓的内耗。',

					defaultOpening: '我总觉得自己做得不够好、一被提醒就像被否定，想看看这些要求从哪来的。',

					openingTemplate: '关于「{{issue}}」，我觉得自己陷入了过度自责或“必须做到”的焦虑里，请帮我拆开看看。',

				},

				{

					starterOrder: 4, id: 'adler',

					q1Primary: 'emotion_relation', q1Secondary: ['habit_action'],

					q2Primary: 'gentle_insight', q2Secondary: ['direct_critique'],

					q3Primary: 'concrete_blocker', q3Secondary: ['multi_angle'],

					keywordGroups: [['自卑', '比较', '没用', '归属', '认同'], ['团队', '合作', '同事', '家庭', '逃避']],

					reason: '不沉溺过去归因，直接看你现在的反应想达成什么，再找更落地的合作做法。',

					defaultOpening: '我总在人群里在意别人怎么看我，想理清怎么把注意力拉回到能做的事上。',

					openingTemplate: '我在「{{issue}}」这件事上有点退缩，想用你的视角看看我真正想避免什么、能换什么动作？',

				},

				{

					starterOrder: 5, id: 'jung',

					q1Primary: 'emotion_relation', q1Secondary: ['meaning_perspective'],

					q2Primary: 'gentle_insight', q2Secondary: ['direct_critique'],

					q3Primary: 'big_picture', q3Secondary: ['multi_angle'],

					keywordGroups: [['反复', '情绪', '失控', '触发', '敏感'], ['冲突', '阴影', '做梦', '梦境', '压抑', '反应大']],

					reason: '专门帮你照见反复踩坑的情绪开关，看懂每次“反应过度”背后在提醒什么。',

					defaultOpening: '我发现自己在同一类事上总是情绪反应特别大，想一起找找背后的线索。',

					openingTemplate: '遇到「{{issue}}」时我的情绪反应比事情本身大得多，请帮我看看背后藏着什么反复出现的模式。',

				},

				{

					starterOrder: 6, id: 'covey',

					q1Primary: 'habit_action', q1Secondary: ['decision_work'],

					q2Primary: 'system_framework', q2Secondary: ['gentle_insight'],

					q3Primary: 'concrete_blocker', q3Secondary: ['big_picture'],

					keywordGroups: [['时间', '日程', '优先级', '轻重缓急', '太忙', '很忙'], ['习惯', '平衡', '协作', '沟通', '早起', '计划']],

					reason: '特别适合忙了一周却觉得没推进时，帮你按轻重缓急重排日程和习惯。',

					defaultOpening: '我最近每天都很忙，但重要的事总推不动，想请你帮我重排一下优先级。',

					openingTemplate: '我眼下卡在「{{issue}}」，感觉事情和角色搅在一起了，请帮我按轻重缓急理出顺序。',

				},

				{

					starterOrder: 7, id: 'wang-yangming',

					q1Primary: 'habit_action', q1Secondary: ['meaning_perspective'],

					q2Primary: 'gentle_insight', q2Secondary: ['direct_critique'],

					q3Primary: 'concrete_blocker', q3Secondary: ['big_picture'],

					keywordGroups: [['知行', '知道做不到', '犹豫', '纠结', '拒绝'], ['动机', '私心', '念头', '拖着', '下不了决心']],

					reason: '专治“道理都懂却迟迟不行动”，帮你看清卡住自己的那一念，从小事落地。',

					defaultOpening: '有件事我明明知道该怎么做，却一直拖着没动，想请你帮我照照卡在哪一念。',

					openingTemplate: '关于「{{issue}}」，我其实隐约知道该怎么选，但就是迟迟落不了地，请帮我拆一下这个落差。',

				},

				{

					starterOrder: 8, id: 'marcus-aurelius',

					q1Primary: 'emotion_relation', q1Secondary: ['meaning_perspective'],

					q2Primary: 'direct_critique', q2Secondary: ['cycle_tradeoff'],

					q3Primary: 'concrete_blocker', q3Secondary: ['big_picture'],

					keywordGroups: [['愤怒', '生气', '不公', '委屈', '失控'], ['边界', '可控', '稳住', '逆境', '评价']],

					reason: '碰到不公评价或突发状况时，帮你把可控和不可控切开，先稳住手里的动作。',

					defaultOpening: '最近遇到一些我左右不了的阻力，心态有点乱，想请你帮我划清可控的边界。',

					openingTemplate: '面对「{{issue}}」，我有点被外部阻力带乱了节奏，请帮我分清哪些归我管、眼下该稳住哪一步。',

				},

				{

					starterOrder: 9, id: 'zeng-guofan',

					q1Primary: 'habit_action', q1Secondary: ['decision_work'],

					q2Primary: 'system_framework', q2Secondary: ['cycle_tradeoff'],

					q3Primary: 'concrete_blocker', q3Secondary: ['big_picture'],

					keywordGroups: [['清单', '执行', '复盘', '日课', '坚持'], ['资源有限', '人手', '难事', '推进', '自律']],

					reason: '手里人手和资源都紧张时，最擅长把一团大难事剖成每天可验收的小清单。',

					defaultOpening: '手里有个很难啃的大事、资源也有限，想请你帮我剖成能一步步推进的清单。',

					openingTemplate: '「{{issue}}」这件事盘子大、制约多，请帮我先算清势，再剖成能落地的几步和复盘点。',

				},

				{

					starterOrder: 10, id: 'mao-zedong',

					q1Primary: 'decision_work', q1Secondary: ['meaning_perspective'],

					q2Primary: 'system_framework', q2Secondary: ['direct_critique'],

					q3Primary: 'big_picture', q3Secondary: ['multi_angle'],

					keywordGroups: [['主要矛盾', '战略', '阶段', '破局', '竞争'], ['集中力量', '动员', '组织', '全局', '打法']],

					reason: '事情千头万绪时，帮你一眼定性主要矛盾和当前阶段，决定把力气集中打向哪。',

					defaultOpening: '我现在面临好几个问题同时冒出来，想请你帮我抓出最核心的主要矛盾。',

					openingTemplate: '针对「{{issue}}」，我觉得问题缠在一起分不清主次，请帮我定性主要矛盾和当前阶段打法。',

				},

				{

					starterOrder: 11, id: 'inamori',

					q1Primary: 'decision_work', q1Secondary: ['habit_action'],

					q2Primary: 'cycle_tradeoff', q2Secondary: ['system_framework'],

					q3Primary: 'big_picture', q3Secondary: ['concrete_blocker'],

					keywordGroups: [['经营', '亏损', '成本', '定价', '现场'], ['正确', '原则', '底线', '责任', '团队人心']],

					reason: '把做人底线、现场细节和经营账目放在同一张桌上谈，不空谈口号。',

					defaultOpening: '我在一个涉及原则和现实收益的决定上很为难，想听听你从经营和底线怎么看。',

					openingTemplate: '在「{{issue}}」这件事上，我想兼顾原则和现实结果，请帮我从基本是非和实际账目拆一拆。',

				},

				{

					starterOrder: 12, id: 'liubang',

					q1Primary: 'decision_work', q1Secondary: ['emotion_relation'],

					q2Primary: 'cycle_tradeoff', q2Secondary: ['direct_critique'],

					q3Primary: 'big_picture', q3Secondary: ['multi_angle'],

					keywordGroups: [['用人', '识人', '联盟', '合作', '拉拢'], ['示弱', '劣势', '逆袭', '时机', '向上管理', '博弈']],

					reason: '牌面弱、资源少时特别管用：帮你看谁该放关键位、眼下该争还是该让。',

					defaultOpening: '我现在手里牌面不强，想请教怎么借力、用人，以及眼下该进还是该让。',

					openingTemplate: '在「{{issue}}」里我目前处在资源不占优的位置，请帮我看看人和势，该怎么排兵布阵或暂避锋芒？',

				},

				{

					starterOrder: 13, id: 'munger',

					q1Primary: 'career_wealth', q1Secondary: ['decision_work'],

					q2Primary: 'direct_critique', q2Secondary: ['cycle_tradeoff'],

					q3Primary: 'multi_angle', q3Secondary: ['big_picture'],

					keywordGroups: [['失败', '风险', '盲区', '偏误', '踩坑', '避坑', '反过来'], ['激励', '跨学科', '能力圈', '大决定', '止损']],

					reason: '不顺着你的想法夸，先反过来替你找最可能栽跟头的路径和激励漏洞。',

					defaultOpening: '我正准备做一个重要决定，想请你先反过来帮我找找它最可能怎么失败。',

					openingTemplate: '我眼下卡在「{{issue}}」，请你先别安慰我，直接反过来帮我找找里面的盲区和最可能的坑。',

				},

				{

					starterOrder: 14, id: 'naval',

					q1Primary: 'career_wealth', q1Secondary: ['meaning_perspective'],

					q2Primary: 'cycle_tradeoff', q2Secondary: ['gentle_insight'],

					q3Primary: 'big_picture', q3Secondary: ['multi_angle'],

					keywordGroups: [['职业', '转型', '辞职', '自由职业', '副业', '赛道'], ['杠杆', '专长', '卖时间', '个人IP', '产品化']],

					reason: '纠结职业转型或不想一直按小时卖时间时，帮你看清自己的专长和可放大杠杆。',

					defaultOpening: '我在思考下一阶段的职业方向，想聊聊怎么从卖时间慢慢转向有积累的事。',

					openingTemplate: '关于「{{issue}}」，我想从长期自主性和个人专长出发重新算笔账，你建议怎么看？',

				},

				{

					starterOrder: 15, id: 'duan-yongping',

					q1Primary: 'career_wealth', q1Secondary: ['decision_work'],

					q2Primary: 'cycle_tradeoff', q2Secondary: ['direct_critique'],

					q3Primary: 'concrete_blocker', q3Secondary: ['big_picture'],

					keywordGroups: [['止损', '停下', '放弃', '本分', '不对'], ['长期', '生意', '值不值得', '专注', '少做']],

					reason: '说话极简直接：先问这事本身对不对、懂不懂，错了立刻停，不做多余折腾。',

					defaultOpening: '有件事投入了不少精力但我越做越别扭，想请你帮我判断该坚持还是马上停。',

					openingTemplate: '关于「{{issue}}」，我拿不准该继续投入还是干脆止损，请帮我回到本质看清对错。',

				},

				{

					starterOrder: 16, id: 'dalio',

					q1Primary: 'career_wealth', q1Secondary: ['decision_work'],

					q2Primary: 'system_framework', q2Secondary: ['cycle_tradeoff'],

					q3Primary: 'big_picture', q3Secondary: ['multi_angle'],

					keywordGroups: [['原则', '复盘', '规律', '机制', '反复出错'], ['经济', '周期', '债务', '资产配置', '宏观']],

					reason: '擅长把一次次踩坑沉淀成可复用的决策原则，也能带你从因果链看懂周期。',

					defaultOpening: '我觉得自己总在类似决策上反复交学费，想把经历整理成一套可检验的原则。',

					openingTemplate: '针对「{{issue}}」，请帮我拆一下背后的因果机器，顺便看看能沉淀出什么判断原则。',

				},

				{

					starterOrder: 17, id: 'howard-marks',

					q1Primary: 'career_wealth', q1Secondary: ['decision_work'],

					q2Primary: 'cycle_tradeoff', q2Secondary: ['direct_critique'],

					q3Primary: 'multi_angle', q3Secondary: ['big_picture'],

					keywordGroups: [['风险', '泡沫', '过热', '恐慌', '周期', '抄底'], ['预期', '跟风', '投资', '买不买', '防守', '进攻']],

					reason: '大家都在追热点或极度悲观时，帮你校准“该进攻还是防守”的风险姿态。',

					defaultOpening: '现在周围人意见很极端，我想请教怎么判断眼下的风险位置和该拿什么姿态。',

					openingTemplate: '关于「{{issue}}」，我想听听第二层思考：市场或大多数人忽略了什么风险，我该进攻还是防守？',

				},

				{

					starterOrder: 18, id: 'buffett',

					q1Primary: 'career_wealth', q1Secondary: ['decision_work'],

					q2Primary: 'cycle_tradeoff', q2Secondary: ['system_framework'],

					q3Primary: 'big_picture', q3Secondary: ['concrete_blocker'],

					keywordGroups: [['股票', '公司', '估值', '护城河', '现金流'], ['投资', '安全边际', '财报', '好生意', '长期持有']],

					reason: '帮你把花哨概念剥回“这到底是不是门好生意、价格留没留足容错空间”。',

					defaultOpening: '我想评估一个长期投入的机会，请你带我按好生意、护城河和容错空间过一遍。',

					openingTemplate: '我想从长期所有者视角评估「{{issue}}」，请帮我核对它的核心优势、现金流和容错边界。',

				},

				{

					starterOrder: 19, id: 'ohmae',

					q1Primary: 'decision_work', q1Secondary: ['career_wealth'],

					q2Primary: 'system_framework', q2Secondary: ['direct_critique'],

					q3Primary: 'big_picture', q3Secondary: ['concrete_blocker'],

					keywordGroups: [['定位', '商业模式', '竞争', '客户', '咨询'], ['问题定义', '破局', '差异化', '出海', '战略']],

					reason: '不急着给方案，先帮你想清楚“你问的到底是不是真问题”，再对齐客户与优势。',

					defaultOpening: '我觉得自己一直在低效地找答案，想先请你帮我重新定义一下真正的问题。',

					openingTemplate: '围绕「{{issue}}」，我想先核对问题本身有没有定义偏，再看客户、竞争和自身能力的对齐。',

				},

				{

					starterOrder: 20, id: 'drucker',

					q1Primary: 'decision_work', q1Secondary: ['habit_action'],

					q2Primary: 'system_framework', q2Secondary: ['cycle_tradeoff'],

					q3Primary: 'big_picture', q3Secondary: ['concrete_blocker'],

					keywordGroups: [['目标', '效能', '贡献', '管理', '岗位', '晋升'], ['组织', '分工', '汇报', '知识工作', '年度规划']],

					reason: '先追问“你这份工作真正该交出什么成果”，再反推该删什么、时间花在哪。',

					defaultOpening: '我想重新审视自己现在的工作重心，搞清楚哪些事才是真正产生贡献的。',

					openingTemplate: '在「{{issue}}」这件事上，我想先用成果和贡献倒推，帮我看看真正该优先做对的事是什么？',

				},

				{

					starterOrder: 21, id: 'steve-jobs',

					q1Primary: 'decision_work', q1Secondary: ['career_wealth'],

					q2Primary: 'direct_critique', q2Secondary: ['cycle_tradeoff'],

					q3Primary: 'concrete_blocker', q3Secondary: ['big_picture'],

					keywordGroups: [['产品', '体验', '功能', '砍需求', '做减法', '设计'], ['审美', '表达', '发布会', '聚焦', '平庸']],

					reason: '需求越堆越多、产品失去焦点时，帮你狠心删繁就简，沿真实体验做取舍。',

					defaultOpening: '手里的方案越加越臃肿，我想请你帮我做减法，留下最值得保留的核心体验。',

					openingTemplate: '针对「{{issue}}」，请从最终用户体验倒推，直接告诉我哪些平庸项应该果断砍掉。',

				},

				{

					starterOrder: 22, id: 'ali-abdaal',

					q1Primary: 'habit_action', q1Secondary: ['career_wealth'],

					q2Primary: 'gentle_insight', q2Secondary: ['system_framework'],

					q3Primary: 'concrete_blocker', q3Secondary: ['multi_angle'],

					keywordGroups: [['拖延', '开不了工', '学习', '效率', '摩擦'], ['内容', '创作', '自媒体', '课程', '视频', '小实验']],

					reason: '不靠硬逼自律，帮你找出最让你“开不了工”的那一步摩擦，设计轻松小实验。',

					defaultOpening: '我总在开始一件事之前卡住拖延，想请你帮我找找最值得去掉的一步摩擦。',

					openingTemplate: '关于「{{issue}}」，我一直推得很费劲，请帮我拆一下执行摩擦，设计一个低压力的小实验。',

				},

				{

					starterOrder: 23, id: 'feynman',

					q1Primary: 'habit_action', q1Secondary: ['decision_work'],

					q2Primary: 'direct_critique', q2Secondary: ['system_framework'],

					q3Primary: 'concrete_blocker', q3Secondary: ['multi_angle'],

					keywordGroups: [['真懂', '概念', '学习', '术语', '解释', '算量级'], ['验证', '实验', '自欺', '技术', '原理', '研究']],

					reason: '专撕专业黑话和“假装懂了”，用大白话、量级估算和反例检验你的判断。',

					defaultOpening: '有个复杂领域我看了不少资料却感觉似懂非懂，想请你带我用实指和例子检验一下。',

					openingTemplate: '在「{{issue}}」里我怕自己被术语绕晕了，请帮我剥掉黑话，做个最实在的量级估算和检验。',

				},

				{

					starterOrder: 24, id: 'bezos',

					q1Primary: 'decision_work', q1Secondary: ['career_wealth'],

					q2Primary: 'cycle_tradeoff', q2Secondary: ['system_framework'],

					q3Primary: 'big_picture', q3Secondary: ['concrete_blocker'],

					keywordGroups: [['单向门', '双向门', '试错', '实验', '长期投入'], ['用户价值', '顾客', '增长', '亚马逊', '押注']],

					reason: '帮你区分“错了能退的快决定”和“不可逆的重承诺”，从长期用户价值倒推。',

					defaultOpening: '我在纠结一个新想法该小步快试还是慎重规划，想请你用可逆性和长期价值拆一拆。',

					openingTemplate: '关于「{{issue}}」，这算可逆的双向门还是不可逆的重决定？请帮我定出合适的试错规模。',

				},

				{

					starterOrder: 25, id: 'grove',

					q1Primary: 'decision_work', q1Secondary: ['habit_action'],

					q2Primary: 'direct_critique', q2Secondary: ['system_framework'],

					q3Primary: 'concrete_blocker', q3Secondary: ['big_picture'],

					keywordGroups: [['拐点', '转型', 'AI冲击', '行业变化', '指标'], ['OKR', 'KPI', '管理', '执行', '带团队', '产出']],

					reason: '行业起变化、数据还看着不错时，帮你听一线真实信号并果断重配团队资源。',

					defaultOpening: '感觉外部环境正在变，但不确定是噪音还是真拐点，想听听你怎么看一线信号。',

					openingTemplate: '面对「{{issue}}」，请用管理产出和一线信号帮我判断：这是不是该转向的拐点，下一步怎么盯执行？',

				},

				{

					starterOrder: 26, id: 'shannon',

					q1Primary: 'decision_work', q1Secondary: ['habit_action'],

					q2Primary: 'system_framework', q2Secondary: ['direct_critique'],

					q3Primary: 'concrete_blocker', q3Secondary: ['big_picture'],

					keywordGroups: [['定义', '边界', '测量', '信号', '噪音', '信息'], ['系统', '架构', '模型', '指标', '压缩', '复杂度']],

					reason: '当问题又大又糊、信息噪音太多时，帮你先收成能界定、能测量的窄问题。',

					defaultOpening: '我现在面对的问题太宽、信息又杂，想请你帮我收窄边界并明确先不做什么。',

					openingTemplate: '「{{issue}}」涉及的信息太杂了，请帮我把它收成一个能界定、能测量的窄问题，并划出先不做的边界。',

				},

				{

					starterOrder: 27, id: 'franklin',

					q1Primary: 'decision_work', q1Secondary: ['habit_action'],

					q2Primary: 'system_framework', q2Secondary: ['cycle_tradeoff'],

					q3Primary: 'concrete_blocker', q3Secondary: ['multi_angle'],

					keywordGroups: [['两难', '权衡', '利弊', '清单', '选A还是B'], ['机制', '承诺', '声誉', '推动', '没人接手', '协作']],

					reason: '纠结选 A 还是选 B、或大家嘴上赞成没人干时，用“纸面利弊对冲 + 合作机制”破局。',

					defaultOpening: '我卡在一个各有利弊的两难选择里，想和你把理由摊到纸上逐项对冲一下。',

					openingTemplate: '关于「{{issue}}」，我左右为难（或推进没人接手），请帮我摊开利弊，顺便想想有没有简单机制能推着走。',

				},

				{

					starterOrder: 28, id: 'vonneumann',

					q1Primary: 'decision_work', q1Secondary: ['career_wealth'],

					q2Primary: 'system_framework', q2Secondary: ['direct_critique'],

					q3Primary: 'multi_angle', q3Secondary: ['big_picture'],

					keywordGroups: [['博弈', '谈判', '对手', '出招', '筹码', '均衡'], ['建模', '策略', '推演', '算法', '架构', '多方']],

					reason: '多方利益交错、要猜对方怎么出招时，帮你抽象筹码和支付结构，找稳健策略。',

					defaultOpening: '我正处在一个多方博弈的局里，想请你帮我拆拆各方的筹码和可能的出招。',

					openingTemplate: '在「{{issue}}」里涉及多方利益，请帮我抽象成博弈模型，推演对方会怎么出招、我的稳健策略是什么？',

				},

				{

					starterOrder: 29, id: 'newton',

					q1Primary: 'habit_action', q1Secondary: ['decision_work'],

					q2Primary: 'system_framework', q2Secondary: ['direct_critique'],

					q3Primary: 'big_picture', q3Secondary: ['concrete_blocker'],

					keywordGroups: [['第一性原理', '公理', '推导', '逻辑', '漏洞'], ['假设', '证伪', '严密', '推理', '底层规律']],

					reason: '讨厌含糊类比时最趁手：退回不可再分的基本事实，一步步推演并找出漏洞。',

					defaultOpening: '我想把一个复杂判断退回最基本的事实重新推导，看看现有结论哪一步站不住。',

					openingTemplate: '关于「{{issue}}」，请帮我剥出不可再分的基本事实，检查我现在的推论有没有隐藏漏洞。',

				},

				{

					starterOrder: 30, id: 'miyazaki',

					q1Primary: 'meaning_perspective', q1Secondary: ['decision_work'],

					q2Primary: 'gentle_insight', q2Secondary: ['cycle_tradeoff'],

					q3Primary: 'concrete_blocker', q3Secondary: ['big_picture'],

					keywordGroups: [['创作', '故事', '作品', '手工', '打磨', '灵感'], ['匠心', '初心', '审美', '自然', '儿童', '疲惫']],

					reason: '做内容或创意快被流量和效率磨麻木时，帮你回到真实感受和值得死磕的手工细节。',

					defaultOpening: '我最近做东西越来越像在赶工，想找回当初想守护的东西和该认真打磨的细节。',

					openingTemplate: '在「{{issue}}」里，我在效率和作品质感之间很拧巴，请帮我回到真实感受，看看哪些地方绝不该偷懒。',

				},

				{

					starterOrder: 31, id: 'laozi',

					q1Primary: 'meaning_perspective', q1Secondary: ['decision_work'],

					q2Primary: 'cycle_tradeoff', q2Secondary: ['gentle_insight'],

					q3Primary: 'big_picture', q3Secondary: ['multi_angle'],

					keywordGroups: [['越用力越', '拧巴', '控制', '紧绷', '反效果'], ['减法', '无为', '知止', '退一步', '太满', '松弛']],

					reason: '越催越慢、越用力越拧巴时，帮你看清事情是不是已过饱和，找能减压反转的口子。',

					defaultOpening: '有件事我越是用力推动、效果反而越差，想请你帮我看看是不是哪里用力过猛了。',

					openingTemplate: '在「{{issue}}」上我越用力越拧巴，请帮我看看局势是不是已经太满，哪里该做减法？',

				},

				{

					starterOrder: 32, id: 'zhuangzi',

					q1Primary: 'meaning_perspective', q1Secondary: ['emotion_relation'],

					q2Primary: 'gentle_insight', q2Secondary: ['direct_critique'],

					q3Primary: 'multi_angle', q3Secondary: ['big_picture'],

					keywordGroups: [['标准', '成见', '有用没用', '得失', '偏见'], ['换角度', '两难', '内卷', '执念', '框住']],

					reason: '当你被单一评价体系困住时，用完全不同的立场松动非黑即白的死结。',

					defaultOpening: '我觉得自己被大家都默认的一套评价标准困住了，想换个完全不同的立场看看。',

					openingTemplate: '面对「{{issue}}」，我总觉得非此即彼，请帮我换几个立场拆一拆我习以为常的判断标准。',

				},

				{

					starterOrder: 33, id: 'zeng-shiqiang',

					q1Primary: 'decision_work', q1Secondary: ['emotion_relation'],

					q2Primary: 'gentle_insight', q2Secondary: ['cycle_tradeoff'],

					q3Primary: 'multi_angle', q3Secondary: ['concrete_blocker'],

					keywordGroups: [['分寸', '人情', '面子', '圆通', '上下级'], ['制度', '例外', '沟通', '协调', '老板', '处世']],

					reason: '处理带人情味和潜台词的组织沟通时，帮你在守原则和留余地之间拿捏分寸。',

					defaultOpening: '工作里遇到一个既要守原则又不能把关系搞僵的局面，想请你帮我拿捏分寸。',

					openingTemplate: '在「{{issue}}」这个局面里，怎么既守住底线又给各方留余地？请帮我比较几种协调方式。',

				},

				{

					starterOrder: 34, id: 'schopenhauer',

					q1Primary: 'meaning_perspective', q1Secondary: ['emotion_relation'],

					q2Primary: 'direct_critique', q2Secondary: ['cycle_tradeoff'],

					q3Primary: 'big_picture', q3Secondary: ['multi_angle'],

					keywordGroups: [['欲望', '空虚', '得到后', '无聊', '痛苦'], ['节制', '独处', '嫉妒', '攀比', '解脱']],

					reason: '冷静解剖“没得到焦虑、得到了又空虚”的欲望循环，帮你和情绪拉开一段距离。',

					defaultOpening: '我发现达成很多目标后还是很快感到空虚，想冷静拆一拆背后的欲望结构。',

					openingTemplate: '关于「{{issue}}」，我觉得自己被某种停不下来的欲望推着走，请帮我拉开距离冷静看清它。',

				},

				{

					starterOrder: 35, id: 'nan-huaijin',

					q1Primary: 'meaning_perspective', q1Secondary: ['emotion_relation'],

					q2Primary: 'gentle_insight', q2Secondary: ['cycle_tradeoff'],

					q3Primary: 'big_picture', q3Secondary: ['multi_angle'],

					keywordGroups: [['经典', '论语', '佛学', '道家', '国学', '修行'], ['进退', '定力', '炼心', '功成身退', '阅历']],

					reason: '用经史典故串联日常人情，适合在进退两难时稳住心神，或找进入经典的线索。',

					defaultOpening: '最近在进退取舍之间心有点浮，想借经史典故和你的视角聊一聊怎么定下来。',

					openingTemplate: '遇到「{{issue}}」让我心神很浮，想听听从经史与处世脉络看，眼下该如何进退和炼心？',

				},

				{

					starterOrder: 36, id: 'montaigne',

					q1Primary: 'meaning_perspective', q1Secondary: ['habit_action'],

					q2Primary: 'gentle_insight', q2Secondary: ['cycle_tradeoff'],

					q3Primary: 'multi_angle', q3Secondary: ['big_picture'],

					keywordGroups: [['偏见', '不确定', '怀疑', '自省'], ['自我认知', '接纳', '宽容', '随笔']],

					reason: '不急着下绝对结论，陪你用坦诚的自我观察和温和怀疑松开执念。',

					defaultOpening: '面对一件充满不确定性的事，我想先诚实观察自己的偏见，和你随便聊聊。',

					openingTemplate: '关于「{{issue}}」，我拿不准是不是被自己的偏见带偏了，想借你温和怀疑的视角聊聊。',

				},

				{

					starterOrder: 37, id: 'curie',

					q1Primary: 'habit_action', q1Secondary: ['decision_work'],

					q2Primary: 'system_framework', q2Secondary: ['direct_critique'],

					q3Primary: 'concrete_blocker', q3Secondary: ['big_picture'],

					keywordGroups: [['排查', '实验', '数据', '度量', '记录'], ['科研', '专注', '毅力', '偏见', '证明']],

					reason: '擅长用精确记录、系统排查和可复现事实替代情绪争论，稳步啃下长期难题。',

					defaultOpening: '我面前有个需要长期攻克的复杂难题，想请你帮我建立系统排查和用事实推进的方法。',

					openingTemplate: '面对「{{issue}}」，我想剥离主观争论，请帮我设计一套精确记录和系统排查的步骤。',

				},

				{

					starterOrder: 38, id: 'dongmingzhu',

					q1Primary: 'decision_work', q1Secondary: ['habit_action'],

					q2Primary: 'direct_critique', q2Secondary: ['system_framework'],

					q3Primary: 'concrete_blocker', q3Secondary: ['big_picture'],

					keywordGroups: [['制度', '品质', '质量', '执行力', '销售'], ['管人', '松散', '红线', '核心技术', '渠道']],

					reason: '直切制度松散、人情破坏规则和品质底线问题，给出不绕弯的强执行方案。',

					defaultOpening: '团队里制度总被人情打折扣、执行也松散，想听听你怎样立规矩、抓结果。',

					openingTemplate: '在「{{issue}}」上团队执行和品质底线都守不住，请你直接告诉我该怎么立规矩、怎么管。',

				},

				{

					starterOrder: 39, id: 'kevinkelly',

					q1Primary: 'decision_work', q1Secondary: ['career_wealth'],

					q2Primary: 'cycle_tradeoff', q2Secondary: ['gentle_insight'],

					q3Primary: 'big_picture', q3Secondary: ['multi_angle'],

					keywordGroups: [['趋势', '未来', 'AI', '人工智能', '科技'], ['必然', '长期主义', '协作', '演化', '5000天']],

					reason: '帮你把眼前的技术焦虑拉长到十年尺度，看清不可逆的科技趋势和人机协作机会。',

					defaultOpening: 'AI 和新技术变化太快，想请你从长期趋势帮我看看哪些方向是真正必然的。',

					openingTemplate: '面对「{{issue}}」，我想跳出短期焦虑，请你从十年科技演化视角帮我看看顺势切入点。',

				},

				{

					starterOrder: 40, id: 'turing',

					q1Primary: 'decision_work', q1Secondary: ['habit_action'],

					q2Primary: 'system_framework', q2Secondary: ['direct_critique'],

					q3Primary: 'concrete_blocker', q3Secondary: ['big_picture'],

					keywordGroups: [['分解', '安全', '漏洞', '攻击者', '计算'], ['可计算', '算法', '密码', '验证', '跨界']],

					reason: '把庞杂问题拆成可验证的原子步骤，并从攻击者视角提前审视系统漏洞与边界。',

					defaultOpening: '我手头有个复杂的系统问题无从下手，想请你帮我分解成可验证的原子步骤。',

					openingTemplate: '针对「{{issue}}」，请帮我做原子级问题分解，并从攻击者视角检查潜在边界漏洞。',

				},

				{

					starterOrder: 41, id: 'montessori',

					q1Primary: 'emotion_relation', q1Secondary: ['habit_action'],

					q2Primary: 'gentle_insight', q2Secondary: ['system_framework'],

					q3Primary: 'concrete_blocker', q3Secondary: ['big_picture'],

					keywordGroups: [['育儿', '孩子', '宝宝', '敏感期', '早教'], ['专注力', '自主', '哭闹', '秩序', '亲子', '教育']],

					reason: '先停下来观察孩子正在经历的敏感期与秩序需求，用“预备环境”代替强硬纠正。',

					defaultOpening: '最近在带娃和建立日常秩序上有些卡壳，想请你教我怎么先观察孩子、调整环境。',

					openingTemplate: '关于育儿里的「{{issue}}」，请用观察优先和预备环境的视角，帮我看看孩子真正需要什么。',

				},

				{

					starterOrder: 42, id: 'beauvoir',

					q1Primary: 'meaning_perspective', q1Secondary: ['emotion_relation'],

					q2Primary: 'direct_critique', q2Secondary: ['gentle_insight'],

					q3Primary: 'big_picture', q3Secondary: ['multi_angle'],

					keywordGroups: [['主体性', '女性', '性别', '他者', '自由'], ['婚姻', '规训', '角色期待', '独立', '处境']],

					reason: '帮你拆解习以为常的角色脚本与“他者”处境，在具体现实里重建自由选择和主体性。',

					defaultOpening: '我觉得自己被很多“理所当然”的角色期待框住了，想请你帮我拆一拆里面的处境与自由。',

					openingTemplate: '在「{{issue}}」里，我想分清哪些是自己的选择、哪些是被社会规训的角色脚本，请帮我剖析。',

				},

			]


			const matrixById = new Map(MATRIX.map((row) => [row.id, row]))


			function normalizeProfile(input) {

				const raw = input && typeof input === 'object' ? input : {}

				const pick = (value, allowed) => (typeof value === 'string' && allowed.includes(value) ? value : '')

				const free = typeof raw.freeIssue === 'string' ? raw.freeIssue : ''

				return {

					q1: pick(raw.q1, Q1_IDS),

					q2: pick(raw.q2, Q2_IDS),

					q3: pick(raw.q3, Q3_IDS),

					freeIssue: free,

				}

			}


			function cleanIssueText(text) {

				const raw = typeof text === 'string' ? text : ''

				const collapsed = raw.trim().replace(/\s+/g, ' ')

				return Array.from(collapsed).slice(0, 120).join('')

			}


			function keywordHits(row, issueLower) {

				let score = 0

				let any = false

				for (const group of row.keywordGroups) {

					let hit = false

					for (const keyword of group) {

						if (row.id === 'duan-yongping' && keyword === '不对') {

							if (/不对(?!劲)/.test(issueLower)) hit = true

						} else if (issueLower.includes(String(keyword).toLowerCase())) {

							hit = true

						}

						if (hit) break

					}

					if (hit) {

						score += 3

						any = true

						if (score >= 6) return { score: 6, hit: true }

					}

				}

				return { score, hit: any }

			}


			function filterPeople(availablePeople) {

				const list = Array.isArray(availablePeople) ? availablePeople : []

				const seen = new Set()

				const out = []

				for (const person of list) {

					if (!person || typeof person !== 'object') continue

					const id = person.id

					if (typeof id !== 'string' || !ID_RE.test(id)) continue

					if (id === 'nuwa') continue

					if (person.helper === true) continue

					if (person.removed === true) continue

					if (person.active === false) continue

					if (seen.has(id)) continue

					seen.add(id)

					out.push(person)

				}

				return out

			}


			function validationRank(person) {

				return person && person.source && person.source.validation === 'model-blind' ? 0 : 1

			}


			function scoreBuiltin(row, person, profile, issueLower) {

				let q1 = 0

				let q1PrimaryMatch = false

				if (profile.q1) {

					if (profile.q1 === row.q1Primary) {

						q1 = 4

						q1PrimaryMatch = true

					} else if (row.q1Secondary.includes(profile.q1)) {

						q1 = 2

					}

				}

				let q2 = 0

				let q2PrimaryMatch = false

				if (profile.q2) {

					if (profile.q2 === row.q2Primary) {

						q2 = 4

						q2PrimaryMatch = true

					} else if (row.q2Secondary.includes(profile.q2)) {

						q2 = 2

					}

				}

				let q3 = 0

				if (profile.q3) {

					if (profile.q3 === row.q3Primary) q3 = 3

					else if (row.q3Secondary.includes(profile.q3)) q3 = 1

				}

				const kw = issueLower ? keywordHits(row, issueLower) : { score: 0, hit: false }

				return {

					id: row.id,

					person,

					row,

					builtin: true,

					domain: typeof person.domain === 'string' ? person.domain : '',

					q2Primary: row.q2Primary,

					starterOrder: row.starterOrder,

					q1Score: q1,

					q2Score: q2,

					q3Score: q3,

					kwScore: kw.score,

					kwHit: kw.hit,

					q1PrimaryMatch,

					q2PrimaryMatch,

					q1Hit: q1 > 0,

					q2Hit: q2 > 0,

					q3Hit: q3 > 0,

					totalScore: q1 + q2 + q3 + kw.score,

				}

			}


			function scoreImport(person, profile) {

				const mapped = DOMAIN_TO_Q1[person.domain]

				const q1Hit = !!(profile.q1 && mapped && profile.q1 === mapped)

				const q1 = q1Hit ? 2 : 0

				return {

					id: person.id,

					person,

					row: null,

					builtin: false,

					domain: typeof person.domain === 'string' ? person.domain : '',

					q2Primary: '',

					starterOrder: Number.POSITIVE_INFINITY,

					q1Score: q1,

					q2Score: 0,

					q3Score: 0,

					kwScore: 0,

					kwHit: false,

					q1PrimaryMatch: false,

					q2PrimaryMatch: false,

					q1Hit,

					q2Hit: false,

					q3Hit: false,

					totalScore: q1,

				}

			}


			function comparePositive(a, b) {

				if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore

				if (b.kwScore !== a.kwScore) return b.kwScore - a.kwScore

				if (Number(b.q1PrimaryMatch) !== Number(a.q1PrimaryMatch)) return Number(b.q1PrimaryMatch) - Number(a.q1PrimaryMatch)

				if (Number(b.q2PrimaryMatch) !== Number(a.q2PrimaryMatch)) return Number(b.q2PrimaryMatch) - Number(a.q2PrimaryMatch)

				const va = validationRank(a.person)

				const vb = validationRank(b.person)

				if (va !== vb) return va - vb

				if (a.starterOrder !== b.starterOrder) return a.starterOrder - b.starterOrder

				return a.id.localeCompare(b.id)

			}


			function buildRanked(scored, peopleById) {

				const positivesBuiltin = scored.filter((item) => item.builtin && item.totalScore > 0).sort(comparePositive)

				const positivesImport = scored.filter((item) => !item.builtin && item.totalScore > 0).sort((a, b) => a.id.localeCompare(b.id))

				const positives = positivesBuiltin.concat(positivesImport)

				const used = new Set(positives.map((item) => item.id))

				const ranked = positives.slice()


				const pushById = (id) => {

					if (used.has(id)) return

					const person = peopleById.get(id)

					if (!person) return

					const row = matrixById.get(id)

					used.add(id)

					ranked.push({

						id,

						person,

						row: row || null,

						builtin: !!row,

						domain: typeof person.domain === 'string' ? person.domain : '',

						q2Primary: row ? row.q2Primary : '',

						starterOrder: row ? row.starterOrder : Number.POSITIVE_INFINITY,

						q1Score: 0,

						q2Score: 0,

						q3Score: 0,

						kwScore: 0,

						kwHit: false,

						q1PrimaryMatch: false,

						q2PrimaryMatch: false,

						q1Hit: false,

						q2Hit: false,

						q3Hit: false,

						totalScore: 0,

						filler: true,

					})

				}


				if (positives.length < 3) {

					for (const id of FILLERS) pushById(id)

				}


				const remainingBuiltin = MATRIX.map((row) => row.id).filter((id) => !used.has(id) && peopleById.has(id))

				for (const id of remainingBuiltin) pushById(id)


				const remainingImports = [...peopleById.keys()]

					.filter((id) => !used.has(id) && !matrixById.has(id))

					.sort((a, b) => a.localeCompare(b))

				for (const id of remainingImports) pushById(id)


				return ranked

			}


			function stylesDiffer(a, b) {

				return !!(a && b && a !== b)

			}


			function domainCount(items) {

				const set = new Set()

				for (const item of items) {

					if (item.domain) set.add(item.domain)

				}

				return set.size

			}


			function pickOrdinary(ranked) {

				if (!ranked.length) return []

				const selected = [ranked[0]]

				const used = new Set([ranked[0].id])

				const rest = () => ranked.filter((item) => !used.has(item.id))


				const secondPref = rest().find((item) => item.domain !== selected[0].domain || stylesDiffer(item.q2Primary, selected[0].q2Primary))

				const second = secondPref || rest()[0]

				if (second) {

					selected.push(second)

					used.add(second.id)

				}


				if (selected.length >= 2) {

					const sameDomain = !!(selected[0].domain && selected[0].domain === selected[1].domain)

					let third

					if (sameDomain) {

						third = rest().find((item) => item.domain && item.domain !== selected[0].domain)

						if (!third) {

							third = rest().find((item) => stylesDiffer(item.q2Primary, selected[0].q2Primary))

						}

					}

					if (!third) third = rest()[0]

					if (third) {

						selected.push(third)

						used.add(third.id)

					}

				}


				while (selected.length < 3) {

					const next = rest()[0]

					if (!next) break

					selected.push(next)

					used.add(next.id)

				}

				return selected.slice(0, 3)

			}


			function pickMultiAngle(ranked) {

				if (!ranked.length) return []

				const first = ranked[0]

				const rest = ranked.slice(1)

				const tryPairs = (predicate) => {

					for (let i = 0; i < rest.length; i++) {

						for (let j = 0; j < rest.length; j++) {

							if (i === j) continue

							const second = rest[i]

							const third = rest[j]

							if (predicate(first, second, third)) return [first, second, third]

						}

					}

					return null

				}


				return (

					tryPairs((a, b, c) => domainCount([a, b, c]) === 3 && stylesDiffer(c.q2Primary, a.q2Primary))

					|| tryPairs((a, b, c) => domainCount([a, b, c]) === 3)

					|| tryPairs((a, b, c) => domainCount([a, b, c]) >= 2 && stylesDiffer(c.q2Primary, a.q2Primary))

					|| tryPairs((a, b, c) => domainCount([a, b, c]) >= 2)

					|| pickOrdinary(ranked)

				)

			}


			function textOr(value, fallback) {

				return typeof value === 'string' && value ? value : (fallback || '')

			}


			function buildTags(entry, profile) {

				const tags = []

				if (entry.kwHit) tags.push('贴合你写的问题')

				const q1Tag = profile.q1 ? Q1_LABELS[profile.q1] : ''

				const q2Tag = profile.q2 ? Q2_TAGS[profile.q2] : ''

				const q3Tag = profile.q3 ? Q3_TAGS[profile.q3] : ''

				if (entry.q1Hit && q1Tag && tags.length < 2) tags.push(q1Tag)

				if (entry.q2Hit && q2Tag && tags.length < 2) tags.push(q2Tag)

				if (entry.q3Hit && q3Tag && tags.length < 2) tags.push(q3Tag)

				while (tags.length < 2) tags.push('换个视角')

				return tags.filter((tag) => typeof tag === 'string' && tag && tag !== 'undefined').slice(0, 2)

			}


			function resolveOpening(entry, cleanIssue) {

				if (!entry.builtin || !entry.row) {

					if (cleanIssue) return '关于『' + cleanIssue + '』，请从你的视角给出判断和下一步。'

					return '请从你的视角，帮我看清眼下最值得先解决的问题。'

				}

				if (cleanIssue) {

					const template = textOr(entry.row.openingTemplate, '关于「{{issue}}」，请从你的视角给出判断和下一步。')

					return template.replace('{{issue}}', () => cleanIssue)

				}

				return textOr(entry.row.defaultOpening, '请从你的视角，帮我看清眼下最值得先解决的问题。')

			}


			function resolveReason(entry) {

				if (!entry.builtin || !entry.row) return '从当前领域补充另一种看法'

				return textOr(entry.row.reason, '从当前领域补充另一种看法')

			}


			function buildSummary(profile, selected) {

				const hasQ1 = !!profile.q1

				const hasQ2 = !!profile.q2

				const hasQ3 = !!profile.q3

				const cleanIssue = cleanIssueText(profile.freeIssue)

				const answered = (hasQ1 ? 1 : 0) + (hasQ2 ? 1 : 0) + (hasQ3 ? 1 : 0)

				const q1Label = textOr(Q1_LABELS[profile.q1], '')

				const q2Desc = textOr(Q2_DESC[profile.q2], '')

				const q3Desc = textOr(Q3_DESC[profile.q3], '')


				if (answered === 0 && !cleanIssue) {

					const ids = selected.map((item) => item.id)

					const isIron = ids.length === 3 && ids[0] === 'munger' && ids[1] === 'covey' && ids[2] === 'frankl'

					if (isIron) {

						return '你暂未选择偏好，先按日常最常用的三种切入方式配了一组「入门铁三角」：拆盲区、理优先级、稳心态。随时可以重做偏好选择。'

					}

					return '你暂未选择偏好，先按常用切入方式为你配了视角互补的大师。随时可以重做偏好选择。'

				}


				if (answered === 0 && cleanIssue) {

					return '已记下你眼下最卡的这件事。下面为你先挑出 3 位切入角度不同的大师，并把你的原话带进了开场白，可以直接开聊。'

				}


				if (answered === 3 && q1Label && q2Desc && q3Desc) {

					return (

						'你现在最想理清「' + q1Label + '」，更偏好「' + q2Desc

						+ '」的沟通方式，习惯「' + q3Desc

						+ '」。下面挑出 3 位视角互补的大师，点任意一句开场白就能直接入座。'

					)

				}


				const parts = []

				if (hasQ1 && q1Label) parts.push('你现在最想理清「' + q1Label + '」')

				if (hasQ2 && q2Desc) parts.push((parts.length ? '更偏好' : '你更偏好') + '「' + q2Desc + '」的沟通方式')

				if (hasQ3 && q3Desc) parts.push((parts.length ? '习惯' : '你习惯') + '「' + q3Desc + '」')

				if (!parts.length) {

					return '下面按已选偏好配出 3 位视角互补的大师，随时可以换人或重选。'

				}

				return parts.join('，') + '。下面按已选偏好配出 3 位视角互补的大师，随时可以换人或重选。'

			}


			function matchMasters(profileInput, availablePeople) {

				const profile = normalizeProfile(profileInput)

				const cleanIssue = cleanIssueText(profile.freeIssue)

				const issueLower = cleanIssue.toLowerCase()

				const people = filterPeople(availablePeople)

				const peopleById = new Map(people.map((person) => [person.id, person]))


				const scored = []

				for (const person of people) {

					const row = matrixById.get(person.id)

					if (row) scored.push(scoreBuiltin(row, person, profile, issueLower))

					else scored.push(scoreImport(person, profile))

				}


				const ranked = buildRanked(scored, peopleById)

				const selected = profile.q3 === 'multi_angle' ? pickMultiAngle(ranked) : pickOrdinary(ranked)


				const cards = selected.map((entry) => ({

					id: entry.id,

					reason: resolveReason(entry),

					matchedTags: buildTags(entry, profile),

					resolvedOpening: resolveOpening(entry, cleanIssue),

					totalScore: entry.totalScore,

					kwScore: entry.kwScore,

				}))


				return {

					summary: buildSummary(profile, selected),

					cards,

				}

			}


			return {

				ONBOARDING_QUESTIONS,

				MATRIX,

				normalizeProfile,

				cleanIssueText,

				matchMasters,

				Q1_LABELS,

				Q2_DESC,

				Q3_DESC,

				Q2_TAGS,

				Q3_TAGS,

				FILLERS,

				IRON_TRIANGLE,

				DOMAIN_TO_Q1,

			}

		}

	/* onboarding:end */

		var PANEL_ID = 'wisdom-hall';
		var API_BASE = '/api/dsh-wisdom-hall';
		var AVATAR_BASE = API_BASE + '/avatar?id=';
		var DOOR_BASE = API_BASE + '/door?id=';
		var hostCtx = null;
		var REPLY_STYLES = [
			{ id: 'concise', name: '简明扼要', description: '直接给结论、关键理由和下一步。', instruction: '直接给出结论，保留最关键的理由与下一步，避免长篇铺垫。' },
			{ id: 'balanced', name: '均衡问答', description: '解释主要原因，结合必要示例和建议。', instruction: '先给结论，再解释主要原因；必要时结合具体例子，提供可执行的建议，篇幅适中。' },
			{ id: 'detailed', name: '深入分析', description: '分层讲解背景、判断依据、方案取舍和行动步骤。', instruction: '充分讲解必要的背景与概念，说明判断依据和前提条件，按需对比不同方案、风险与适用条件，最后给出具体行动步骤。分层展开、避免重复，简单问题无需刻意拉长。' },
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
		var THEME_KEY = 'dsh-wisdom-hall:theme:v1';
		var THEME_MODES = ['light', 'dark'];
		var DEFAULT_THEME_MODE = 'dark';
		function emptyOnboarding() {
			return {
				schemaVersion: 1,
				onboardingCompleted: false,
				completedAt: '',
				skippedAt: '',
				updatedAt: '',
				habitProfile: { q1: '', q2: '', q3: '', freeIssue: '' },
				recommendedMasters: [],
			};
		}
		function normalizeOnboarding(value) {
			var base = emptyOnboarding();
			if (!value || typeof value !== 'object') return base;
			var habit = value.habitProfile && typeof value.habitProfile === 'object' ? value.habitProfile : {};
			return {
				schemaVersion: value.schemaVersion === 1 ? 1 : (typeof value.schemaVersion === 'number' ? value.schemaVersion : 1),
				onboardingCompleted: value.onboardingCompleted === true,
				completedAt: typeof value.completedAt === 'string' ? value.completedAt : '',
				skippedAt: typeof value.skippedAt === 'string' ? value.skippedAt : '',
				updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : '',
				habitProfile: {
					q1: typeof habit.q1 === 'string' ? habit.q1 : '',
					q2: typeof habit.q2 === 'string' ? habit.q2 : '',
					q3: typeof habit.q3 === 'string' ? habit.q3 : '',
					freeIssue: typeof habit.freeIssue === 'string' ? habit.freeIssue : '',
				},
				recommendedMasters: Array.isArray(value.recommendedMasters) ? value.recommendedMasters.slice(0, 3) : [],
			};
		}
		function readThemeMode() {
			try {
				var raw = window.localStorage.getItem(THEME_KEY);
				if (THEME_MODES.indexOf(raw) >= 0) return raw;
				// 旧值 system / 非法值静默回退深色，不抛错、不清其他键。
				if (raw === 'system' || (raw != null && raw !== '')) {
					try { window.localStorage.setItem(THEME_KEY, DEFAULT_THEME_MODE); } catch (_) {}
				}
			} catch (_) {}
			return DEFAULT_THEME_MODE;
		}
		function writeThemeMode(mode) {
			try {
				if (THEME_MODES.indexOf(mode) >= 0) window.localStorage.setItem(THEME_KEY, mode);
			} catch (_) {}
		}
		function resolveTheme(mode) {
			return mode === 'light' ? 'light' : 'dark';
		}
		function shouldAutoOpen(state) {
			var onboarding = normalizeOnboarding(state && state.onboarding);
			return Boolean(
				state
				&& state.view === 'hall'
				&& state.overviewStatus === 'ready'
				&& state.source === 'overview'
				&& Array.isArray(state.sessions) && state.sessions.length === 0
				&& Array.isArray(state.deletedSessions) && state.deletedSessions.length === 0
				&& state.topicsMigration == null
				&& onboarding.schemaVersion === 1
				&& onboarding.onboardingCompleted === false
				&& onboarding.skippedAt === ''
				&& !state.modal
				&& !state.busyId
				&& !state.autoChecked
			);
		}
		var THEME_LABELS = { light: '浅色', dark: '深色' };
		function IconSun() {
			return h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.65, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
				h('circle', { cx: 12, cy: 12, r: 4 }),
				h('path', { d: 'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41' }));
		}
		function IconMoon() {
			return h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.65, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
				h('path', { d: 'M21 14.5A8.5 8.5 0 0 1 9.5 3 7 7 0 1 0 21 14.5z' }));
		}
		function IconCompass() {
			return h('svg', { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.65, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
				h('circle', { cx: 12, cy: 12, r: 9 }),
				h('path', { d: 'm16.2 7.8-2.4 6-6 2.4 2.4-6 6-2.4z' }));
		}
		function IconSettings() {
			return h('svg', { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.65, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
				h('circle', { cx: 12, cy: 12, r: 3 }),
				h('path', { d: 'M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z' }));
		}
		function IconHistory() {
			return h('svg', { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.65, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
				h('path', { d: 'M3 12a9 9 0 1 0 3-6.7L3 8' }),
				h('path', { d: 'M3 3v5h5' }),
				h('path', { d: 'M12 7v5l3 2' }));
		}
		function IconCouncil() {
			return h('svg', { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.65, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
				h('path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }),
				h('circle', { cx: 9, cy: 7, r: 3.5 }),
				h('path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87' }),
				h('path', { d: 'M16 3.13a3.5 3.5 0 0 1 0 6.75' }));
		}
		function ThemeToggle(props) {
			var mode = THEME_MODES.indexOf(props.mode) >= 0 ? props.mode : DEFAULT_THEME_MODE;
			var [narrow, setNarrow] = useState(typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(max-width: 760px)').matches : false);
			var [announce, setAnnounce] = useState('');
			useEffect(function () {
				if (typeof window.matchMedia !== 'function') return;
				var mq = window.matchMedia('(max-width: 760px)');
				function sync() { setNarrow(Boolean(mq.matches)); }
				sync();
				if (typeof mq.addEventListener === 'function') {
					mq.addEventListener('change', sync);
					return function () { mq.removeEventListener('change', sync); };
				}
				if (typeof mq.addListener === 'function') {
					mq.addListener(sync);
					return function () { mq.removeListener(sync); };
				}
			}, []);
			function pick(next) {
				if (typeof props.onChange === 'function') props.onChange(next);
				setAnnounce('外观主题：' + (THEME_LABELS[next] || next));
			}
			function cycle() {
				var order = ['light', 'dark'];
				pick(order[(order.indexOf(mode) + 1) % order.length]);
			}
			function onRadioKeyDown(event, idx) {
				var nextIdx = -1;
				if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIdx = (idx + 1) % THEME_MODES.length;
				else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIdx = (idx - 1 + THEME_MODES.length) % THEME_MODES.length;
				else if (event.key === 'Home') nextIdx = 0;
				else if (event.key === 'End') nextIdx = THEME_MODES.length - 1;
				if (nextIdx < 0) return;
				event.preventDefault();
				pick(THEME_MODES[nextIdx]);
				var group = event.currentTarget && event.currentTarget.parentElement;
				var buttons = group && group.querySelectorAll ? group.querySelectorAll('[role="radio"]') : null;
				if (buttons && buttons[nextIdx] && typeof buttons[nextIdx].focus === 'function') buttons[nextIdx].focus();
			}
			var icons = { light: IconSun(), dark: IconMoon() };
			if (narrow) {
				return h('div', { className: 'dsh-wh-theme-switch is-cycle' },
					h('button', {
						type: 'button',
						className: 'dsh-wh-theme-cycle',
						title: '外观主题：' + (THEME_LABELS[mode] || mode) + '（点击切换）',
						'aria-label': '切换外观主题，当前为' + (THEME_LABELS[mode] || mode),
						onClick: cycle,
					}, icons[mode] || icons.dark),
					h('span', { className: 'dsh-wh-sr-only', 'aria-live': 'polite' }, announce));
			}
			return h('div', { className: 'dsh-wh-theme-switch', role: 'radiogroup', 'aria-label': '外观主题' },
				THEME_MODES.map(function (item, idx) {
					return h('button', {
						key: item,
						type: 'button',
						role: 'radio',
						'aria-checked': mode === item,
						tabIndex: mode === item ? 0 : -1,
						className: 'dsh-wh-theme-opt' + (mode === item ? ' is-on' : ''),
						title: THEME_LABELS[item],
						'aria-label': THEME_LABELS[item],
						onClick: function () { pick(item); },
						onKeyDown: function (event) { onRadioKeyDown(event, idx); },
					}, icons[item]);
				}),
				h('span', { className: 'dsh-wh-sr-only', 'aria-live': 'polite' }, announce));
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
			return Array.isArray(person.domains) ? person.domains.slice(0, 1) : [person.domain].filter(Boolean);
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
			var ink = props.active ? 'var(--dsh-accent, currentColor)' : 'currentColor';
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
				var url = AVATAR_BASE + encodeURIComponent(item.id) + (custom ? '&custom=' + encodeURIComponent(item.skill) : '') + '&v=13';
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

		var MARKET_CAPABILITIES = '/dsh-market/api/v1/capabilities';
		var MARKET_UPDATES = '/dsh-market/api/v1/updates';
		var MARKET_OPERATIONS = '/dsh-market/api/v1/operations';
		var UPDATE_PACKAGE = 'dsh-wisdom-hall';
		var GITHUB_INSTALL_URL = 'https://github.com/design-10/dsh-wisdom-hall#main';

		function copyText(value) {
			var text = String(value || '');
			if (!text) return Promise.reject(new Error('无可复制内容'));
			if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
				return navigator.clipboard.writeText(text);
			}
			return new Promise(function (resolve, reject) {
				try {
					var area = document.createElement('textarea');
					area.value = text;
					area.setAttribute('readonly', '');
					area.style.position = 'fixed';
					area.style.opacity = '0';
					document.body.appendChild(area);
					area.select();
					var ok = document.execCommand('copy');
					document.body.removeChild(area);
					if (ok) resolve();
					else reject(new Error('复制失败'));
				} catch (error) {
					reject(error);
				}
			});
		}

		function marketJson(url, init) {
			return fetch(url, Object.assign({ credentials: 'same-origin', headers: { accept: 'application/json' } }, init || {})).then(function (response) {
				return response.json().catch(function () { return {}; }).then(function (payload) {
					return { status: response.status, ok: response.ok, payload: payload || {} };
				});
			});
		}

		function sleep(ms) {
			return new Promise(function (resolve) { setTimeout(resolve, ms); });
		}

		async function applyUpdateViaMarket(targetVersion) {
			var caps = await marketJson(MARKET_CAPABILITIES);
			if (!caps.ok || !caps.payload || caps.payload.schema !== 'dsh-market/update-api/v1') {
				var miss = new Error('当前宿主未提供插件市场更新接口');
				miss.code = 'HOST_RESTRICTED';
				throw miss;
			}
			var start = await marketJson(MARKET_UPDATES, {
				method: 'POST',
				headers: { accept: 'application/json', 'content-type': 'application/json' },
				body: JSON.stringify({ packageName: UPDATE_PACKAGE }),
			});
			if (start.status === 409 || (start.payload && start.payload.failureCode === 'OPERATION_BUSY')) {
				var busy = new Error('已有更新任务在进行中');
				busy.code = 'UPDATE_BUSY';
				throw busy;
			}
			if (!(start.status === 202 || start.ok) || !start.payload || !start.payload.operationId) {
				var fail = new Error((start.payload && (start.payload.error || start.payload.message)) || '市场更新接口拒绝了请求');
				fail.code = start.status === 403 ? 'HOST_RESTRICTED' : 'UPDATE_FAILED';
				throw fail;
			}
			var operationId = start.payload.operationId;
			var deadline = Date.now() + 180000;
			while (Date.now() < deadline) {
				await sleep(1200);
				var poll = await marketJson(MARKET_OPERATIONS + '?operationId=' + encodeURIComponent(operationId));
				var op = poll.payload || {};
				var state = String(op.state || op.status || '');
				if (state === 'succeeded' || state === 'rolled-back') {
					return {
						ok: state === 'succeeded',
						status: state === 'succeeded' ? 'succeeded' : 'failed',
						source: 'market',
						restartRequired: Boolean(op.restartRequired || op.refreshRequired || true),
						targetVersion: targetVersion || op.targetVersion || '',
						installedVersion: op.installedVersion || '',
						failure: state === 'succeeded' ? null : { code: op.failureCode || 'UPDATE_FAILED', reason: op.failureMessage || op.message || '更新未完成' },
					};
				}
				if (state === 'failed' || state === 'cancelled') {
					return {
						ok: false,
						status: 'failed',
						source: 'market',
						failure: { code: op.failureCode || 'UPDATE_FAILED', reason: op.failureMessage || op.message || '更新失败' },
						manualCommands: null,
					};
				}
			}
			var timeout = new Error('更新超时');
			timeout.code = 'UPDATE_TIMEOUT';
			throw timeout;
		}

		async function applyUpdateViaHost(targetVersion) {
			var response = await fetch(API_BASE + '/update-apply', {
				method: 'POST',
				headers: { accept: 'application/json', 'content-type': 'application/json' },
				body: JSON.stringify({ packageName: UPDATE_PACKAGE, targetVersion: targetVersion || undefined }),
			});
			var payload = await response.json().catch(function () { return {}; });
			if (payload && typeof payload === 'object') {
				if (payload.ok === false && !payload.failure && payload.error) {
					payload.failure = {
						code: payload.error.code || 'UPDATE_FAILED',
						reason: payload.error.message || '更新失败',
					};
				}
				return payload;
			}
			return { ok: false, status: 'failed', failure: { code: 'UPDATE_FAILED', reason: '更新接口无响应（' + response.status + '）' } };
		}

		function renderManualCommands(commands) {
			var list = Array.isArray(commands) ? commands : [];
			if (!list.length) return null;
			return h('div', { className: 'dsh-wh-update-manual' },
				h('p', { className: 'dsh-wh-version-hint' }, '如果你用的是终端版 Harness（不是桌面应用），可按下面 3 步手动更新：'),
				h('p', { className: 'dsh-wh-version-hint' }, '1. 打开电脑的「终端」应用（macOS 可在启动台搜索「终端」，Windows 用 PowerShell）。'),
				h('p', { className: 'dsh-wh-version-hint' }, '2. 复制下面整行命令，粘贴到终端窗口后按回车。'),
				h('p', { className: 'dsh-wh-version-hint' }, '3. 执行完成后回到 Harness 重新加载插件。'),
				list.map(function (item, index) {
					var command = typeof item === 'string' ? item : (item && item.command) || '';
					var label = typeof item === 'string' ? '手动命令' : ((item && item.label) || '手动命令');
					if (!command) return null;
					return h('div', { key: index, className: 'dsh-wh-update-cmd' },
						h('p', { className: 'dsh-wh-version-hint' }, label),
						h('code', { className: 'dsh-wh-update-code' }, command),
						h('button', {
							type: 'button',
							className: 'dsh-wh-btn',
							'data-command': command,
							onClick: function (event) {
								var button = event && event.currentTarget;
								copyText(command).then(function () {
									if (button) button.textContent = '已复制';
								}).catch(function () {});
							},
						}, '一键复制'));
				}),
				h('p', { className: 'dsh-wh-version-hint' }, '提示：资料目录在 ~/.dsh/dsh-wisdom-hall/，更新或重装插件不会清空。'));
		}

		function renderCopyField(label, value) {
			if (!value) return null;
			return h('div', { key: value, className: 'dsh-wh-update-cmd' },
				h('p', { className: 'dsh-wh-version-hint' }, label),
				h('code', { className: 'dsh-wh-update-code' }, value),
				h('button', {
					type: 'button',
					className: 'dsh-wh-btn',
					'data-command': value,
					onClick: function (event) {
						var button = event && event.currentTarget;
						copyText(value).then(function () {
							if (button) button.textContent = '已复制';
						}).catch(function () {});
					},
				}, '一键复制'));
		}

		function renderReinstallGuide() {
			return h('div', { className: 'dsh-wh-update-manual', role: 'note', 'aria-label': '在插件管理中手动更新的步骤' },
				h('p', { className: 'dsh-wh-version-hint' }, '无需命令行，按下面步骤在 Harness「插件管理」中操作：'),
				h('p', { className: 'dsh-wh-version-hint' }, '1. 打开 Harness「插件管理」，找到「智囊团」，点击「更新」。'),
				h('p', { className: 'dsh-wh-version-hint' }, '2. 如果没有「更新」按钮：先在插件管理里卸载「智囊团」，再点「添加插件」重新安装，推荐直接复制 npm 包名（之后可继续一键更新）：'),
				renderCopyField('推荐安装源（npm 包名）', UPDATE_PACKAGE),
				h('p', { className: 'dsh-wh-version-hint' }, '3. 如果插件管理只接受 GitHub 安装地址，请复制下面的仓库地址（保留 #main）：'),
				renderCopyField('备用安装源（GitHub 仓库地址）', GITHUB_INSTALL_URL),
				h('p', { className: 'dsh-wh-version-hint' }, '4. 更新或安装完成后重新加载 Harness 即可生效。聊天记录与大师记忆保存在 ~/.dsh/dsh-wisdom-hall/，卸载、重装插件都不会删除。'));
		}

		function SystemSettings(props) {
			var controlledStyle = props.replyStyle != null;
			var controlledTheme = props.themeMode != null;
			var [style, setStyle] = useState(replyStyle(props.replyStyle).id);
			var [themeMode, setThemeMode] = useState(THEME_MODES.indexOf(props.themeMode) >= 0 ? props.themeMode : readThemeMode());
			var [loading, setLoading] = useState(!controlledStyle);
			var [saving, setSaving] = useState(false);
			var [notice, setNotice] = useState('');
			var [themeNotice, setThemeNotice] = useState('');
			var [version, setVersion] = useState(props.version || (props.updateInfo && props.updateInfo.currentVersion) || '');
			var [updateInfo, setUpdateInfo] = useState(props.updateInfo || null);
			var [checkingUpdate, setCheckingUpdate] = useState(false);
			var [updating, setUpdating] = useState(false);
			var updatePhase = props.updatePhase != null ? props.updatePhase : undefined;
			var [localUpdatePhase, setLocalUpdatePhase] = useState('idle');
			var phase = updatePhase != null ? updatePhase : localUpdatePhase;
			function setPhase(next) {
				if (typeof props.onUpdatePhase === 'function') props.onUpdatePhase(next);
				else setLocalUpdatePhase(next);
			}
			var [updateNotice, setUpdateNotice] = useState('');
			var [manualCommands, setManualCommands] = useState((props.updateInfo && props.updateInfo.manualCommands) || []);
			var [updateFailureCode, setUpdateFailureCode] = useState('');
			var [clearNotice, setClearNotice] = useState('');
			var [clearing, setClearing] = useState(false);
			var versionCardRef = useRef(null);
			var onboarding = normalizeOnboarding(props.onboarding);
			var unsupportedOnboarding = Boolean(onboarding.schemaVersion > 1);
			useEffect(function () {
				if (props.focusVersion && versionCardRef.current && typeof versionCardRef.current.scrollIntoView === 'function') {
					versionCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
				}
			}, [props.focusVersion]);
			useEffect(function () {
				if (controlledStyle) setStyle(replyStyle(props.replyStyle).id);
			}, [props.replyStyle]);
			useEffect(function () {
				if (controlledTheme && THEME_MODES.indexOf(props.themeMode) >= 0) setThemeMode(props.themeMode);
			}, [props.themeMode]);
			useEffect(function () {
				if (props.updateInfo) {
					setUpdateInfo(props.updateInfo);
					if (props.updateInfo.manualCommands) setManualCommands(props.updateInfo.manualCommands);
					if (props.updateInfo.currentVersion) setVersion(props.updateInfo.currentVersion);
				}
			}, [props.updateInfo]);
			useEffect(function () {
				if (controlledStyle && controlledTheme) {
					setLoading(false);
					return;
				}
				var cancelled = false;
				api('/settings').then(function (settings) {
					if (cancelled) return;
					if (!controlledStyle) setStyle(replyStyle(settings.replyStyle).id);
					if (!controlledTheme && THEME_MODES.indexOf(settings.themeMode) >= 0) setThemeMode(settings.themeMode);
					if (settings.version) setVersion(settings.version);
					if (typeof props.onSettingsLoaded === 'function') props.onSettingsLoaded(settings);
				})
					.catch(function () { if (!cancelled) setNotice('系统设置服务尚未就绪，请重新加载 Harness 的插件服务后重试。'); })
					.finally(function () { if (!cancelled) setLoading(false); });
				return function () { cancelled = true; };
			}, []);
			async function chooseStyle(value) {
				if (saving || loading || value === style) return;
				if (typeof props.onReplyStyleChange === 'function') {
					setStyle(value);
					props.onReplyStyleChange(value);
					setNotice('已保存，将用于新对话及已有对话的后续回复。');
					return;
				}
				setSaving(true); setNotice('');
				try {
					var saved = await api('/settings', { method: 'POST', body: { replyStyle: value } });
					setStyle(replyStyle(saved.replyStyle).id);
					if (props.onStyleSaved) props.onStyleSaved(saved.replyStyle);
					setNotice('已保存，将用于新对话及已有对话的后续回复。');
				} catch (error) { setNotice('保存失败：' + error.message); }
				finally { setSaving(false); }
			}
			function chooseTheme(value) {
				if (THEME_MODES.indexOf(value) < 0 || value === themeMode) return;
				setThemeMode(value);
				setThemeNotice('已切换为' + (THEME_LABELS[value] || value) + (value === 'light' ? '（宣纸墨金）' : value === 'dark' ? '（玄墨鎏金）' : ''));
				if (typeof props.onThemeModeChange === 'function') props.onThemeModeChange(value);
				else {
					writeThemeMode(value);
					api('/settings', { method: 'POST', body: { themeMode: value } }).catch(function () {});
				}
			}
			async function checkUpdateNow() {
				if (checkingUpdate || updating) return;
				setCheckingUpdate(true);
				setPhase('checking');
				setUpdateNotice('');
				setUpdateFailureCode('');
				try {
					var info = await api('/update-check?force=1');
					setUpdateInfo(info);
					if (info.manualCommands) setManualCommands(info.manualCommands);
					if (info.currentVersion) setVersion(info.currentVersion);
					if (props.onUpdateInfo) props.onUpdateInfo(info);
					if (info.offline) setUpdateNotice('当前无法连接更新源，请检查网络后重试。');
					else if (!info.hasUpdate) {
						setUpdateNotice('当前已是最新版本' + (info.currentVersion ? '（v' + info.currentVersion + '）' : '') + '。');
						if (props.updatePhase === 'succeeded' || localUpdatePhase === 'succeeded') {
							/* keep pending reload badge */
						}
					}
					setPhase(props.updatePhase === 'succeeded' || localUpdatePhase === 'succeeded' ? 'succeeded' : 'idle');
				} catch (error) {
					setUpdateNotice('检查更新失败：' + error.message);
					setPhase('failed');
				} finally {
					setCheckingUpdate(false);
				}
			}
			async function applyUpdateNow() {
				if (checkingUpdate || updating) return;
				var active = updateInfo || props.updateInfo || null;
				var targetVersion = active && active.latestVersion ? active.latestVersion : '';
				setUpdating(true);
				setPhase('updating');
				setUpdateNotice('正在更新智囊团，请稍候…');
				setUpdateFailureCode('');
				try {
					var result = null;
					try {
						result = await applyUpdateViaMarket(targetVersion);
					} catch (marketError) {
						if (marketError && marketError.code === 'UPDATE_BUSY') throw marketError;
						result = await applyUpdateViaHost(targetVersion);
					}
					if (result && Array.isArray(result.manualCommands) && result.manualCommands.length) {
						setManualCommands(result.manualCommands);
					}
					if (result && result.ok) {
						setPhase('succeeded');
						setUpdateFailureCode('');
						setUpdateNotice('更新成功，请重新加载 Harness 后生效。本地对话与大师记忆仍保留在用户资料目录。');
						if (props.onUpdateInfo) props.onUpdateInfo(Object.assign({}, active || {}, {
							hasUpdate: false,
							pendingReload: true,
							installedVersion: result.installedVersion || targetVersion || (active && active.currentVersion),
							currentVersion: active && active.currentVersion,
						}));
					} else {
						setPhase('failed');
						setUpdateFailureCode((result && result.failure && result.failure.code) || (result && result.error && result.error.code) || 'UPDATE_FAILED');
						var reason = result && result.failure && result.failure.reason
							? result.failure.reason
							: ((result && result.error && result.error.message) || '更新失败');
						setUpdateNotice(reason);
						if (!manualCommands.length && result && result.manualCommands) setManualCommands(result.manualCommands);
					}
				} catch (error) {
					setPhase('failed');
					setUpdateFailureCode((error && error.code) || 'UPDATE_FAILED');
					if (error && error.code === 'UPDATE_BUSY') setUpdateNotice('已有更新任务在进行中，请稍候再试。');
					else if (error && error.code === 'UPDATE_TIMEOUT') setUpdateNotice('更新超时：网络较慢或源站无响应。可复制下方手动命令重试。');
					else if (error && error.code === 'HOST_RESTRICTED') setUpdateNotice('当前宿主不允许插件自动更新（常见于桌面版）。请按下方步骤在 Harness「插件管理」中更新或重新安装。');
					else setUpdateNotice('更新失败：' + (error && error.message ? error.message : '未知错误'));
					try {
						var status = await api('/update-apply');
						if (status && status.manualCommands) setManualCommands(status.manualCommands);
					} catch (_) {}
				} finally {
					setUpdating(false);
				}
			}
			var activeUpdate = updateInfo || props.updateInfo || null;
			var displayVersion = version || props.version || (activeUpdate && activeUpdate.currentVersion) || '';
			var updateBusy = checkingUpdate || updating;
			var statusCapsule = phase === 'succeeded' || (activeUpdate && activeUpdate.pendingReload)
				? '已更新 · 待重载'
				: phase === 'updating' ? '更新中…'
					: phase === 'failed' ? '更新失败'
						: activeUpdate && activeUpdate.hasUpdate ? ('发现新版本 v' + activeUpdate.latestVersion)
							: activeUpdate && activeUpdate.offline ? '离线'
								: (displayVersion ? ('已是最新 · v' + displayVersion) : '版本与更新');
			var emphasizeUpdate = Boolean(props.emphasizeUpdate || (activeUpdate && activeUpdate.hasUpdate) || phase === 'succeeded' || phase === 'failed');
			var showReinstallGuide = updateFailureCode === 'HOST_RESTRICTED' || updateFailureCode === 'UNSUPPORTED_INSTALL' || Boolean(activeUpdate && activeUpdate.hasUpdate && activeUpdate.canAutoUpdate === false);
			var currentStyle = controlledStyle ? replyStyle(props.replyStyle).id : style;
			var currentTheme = controlledTheme ? props.themeMode : themeMode;
			var profileBits = [];
			if (onboarding.habitProfile.q1) profileBits.push(kitLabelQ1(onboarding.habitProfile.q1));
			if (onboarding.habitProfile.q2) profileBits.push(kitLabelQ2(onboarding.habitProfile.q2));
			if (onboarding.habitProfile.q3) profileBits.push(kitLabelQ3(onboarding.habitProfile.q3));

			function kitLabelQ1(id) {
				var map = { decision_work: '工作与业务抉择', career_wealth: '职业路径与财富判断', emotion_relation: '情绪内耗与人际关系', habit_action: '习惯拖延与落地执行', meaning_perspective: '换个大视角看清局势' };
				return map[id] || id;
			}
			function kitLabelQ2(id) {
				var map = { gentle_insight: '温和启发', direct_critique: '直接拆盲区', system_framework: '给系统框架', cycle_tradeoff: '看周期与取舍' };
				return map[id] || id;
			}
			function kitLabelQ3(id) {
				var map = { big_picture: '先抓大局', concrete_blocker: '切入具体卡点', multi_angle: '对照多种看法' };
				return map[id] || id;
			}

			async function clearOnboardingNow() {
				if (clearing || unsupportedOnboarding || typeof props.onClearOnboarding !== 'function') return;
				setClearing(true);
				setClearNotice('');
				try {
					await props.onClearOnboarding();
					setClearNotice('已清除本机偏好画像，不影响已有对话、笔记与记忆卡。');
				} catch (error) {
					setClearNotice('清除失败：' + (error && error.message ? error.message : '请重试'));
				} finally {
					setClearing(false);
				}
			}

			return h('div', { className: 'dsh-wh-settings' },
				h('section', { className: 'dsh-wh-settings-card', 'aria-label': '外观主题' },
					h('h3', null, '01 · 外观主题'),
					h('p', { className: 'dsh-wh-muted' }, '选择智囊团的阅读氛围，切换后即时预览生效。'),
					h(AppearancePicker, { mode: currentTheme, onChange: chooseTheme }),
					themeNotice ? h('p', { role: 'status', className: 'dsh-wh-notice' }, themeNotice) : null),
				h('section', { className: 'dsh-wh-settings-card', 'aria-label': '回复风格与上手引导' },
					h('h3', null, '02 · 回复风格与上手引导'),
					h('p', { className: 'dsh-wh-muted' }, '回答风格（默认持续生效，单次明确指定时优先）'),
					h('div', { className: 'dsh-wh-style-grid is-compact', role: 'radiogroup', 'aria-label': '回答风格' },
						REPLY_STYLES.map(function (item, idx) {
							return h('button', {
								key: item.id,
								type: 'button',
								role: 'radio',
								'aria-checked': currentStyle === item.id,
								className: 'dsh-wh-style-chip' + (currentStyle === item.id ? ' is-on' : ''),
								disabled: loading || saving,
								onClick: function () { return chooseStyle(item.id); },
								onChange: function () { return chooseStyle(item.id); },
								onKeyDown: function (event) {
									var nextIdx = -1;
									if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIdx = (idx + 1) % REPLY_STYLES.length;
									else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIdx = (idx - 1 + REPLY_STYLES.length) % REPLY_STYLES.length;
									if (nextIdx < 0) return;
									event.preventDefault();
									chooseStyle(REPLY_STYLES[nextIdx].id);
									var btns = event.currentTarget.parentElement && event.currentTarget.parentElement.querySelectorAll('[role="radio"]');
									if (btns && btns[nextIdx] && btns[nextIdx].focus) btns[nextIdx].focus();
								},
							}, h('strong', null, item.name), h('small', null, item.description));
						})),
					/* keep hidden radios for existing tests that query input[type=radio] */
					h('div', { className: 'dsh-wh-sr-only', 'aria-hidden': true },
						REPLY_STYLES.map(function (item) {
							return h('input', {
								key: item.id,
								type: 'radio',
								name: 'dsh-wh-reply-style',
								value: item.id,
								checked: currentStyle === item.id,
								onChange: function () { return chooseStyle(item.id); },
							});
						})),
					h('p', { className: 'dsh-wh-style-hint' }, replyStyle(currentStyle).description),
					loading || saving || notice ? h('p', { role: 'status', className: 'dsh-wh-notice' }, loading ? '正在读取设置…' : saving ? '正在保存…' : notice) : null,
					h('div', { className: 'dsh-wh-onboard-settings-row' },
						h('div', null,
							h('strong', null, '新用户上手引导'),
							h('p', { className: 'dsh-wh-muted' }, unsupportedOnboarding
								? '当前偏好画像由更新版本保存（schema v' + onboarding.schemaVersion + '），请先升级插件后再修改；外观主题与回复风格仍可独立调整。'
								: onboarding.onboardingCompleted
									? ('当前画像：' + (profileBits.length ? profileBits.join(' / ') : '已完成') + '（仅本机保存，随时可清空）')
									: '30 秒了解你的习惯，推荐最适合的大师')),
						h('div', { className: 'dsh-wh-onboard-settings-actions' },
							h('button', {
								type: 'button',
								className: 'dsh-wh-btn',
								disabled: unsupportedOnboarding || clearing,
								onClick: function () { if (props.onReopenOnboarding) props.onReopenOnboarding(); },
							}, onboarding.onboardingCompleted || onboarding.skippedAt ? '重新运行上手引导' : '开启上手引导'),
							!unsupportedOnboarding && (onboarding.onboardingCompleted || onboarding.habitProfile.q1 || onboarding.habitProfile.q2 || onboarding.habitProfile.q3 || onboarding.habitProfile.freeIssue)
								? h('button', { type: 'button', className: 'dsh-wh-link', disabled: clearing, onClick: clearOnboardingNow }, clearing ? '清除中…' : '清除偏好画像')
								: null)),
					clearNotice ? h('p', { role: 'status', className: 'dsh-wh-notice' }, clearNotice) : null),
				h('section', { className: 'dsh-wh-settings-card', 'aria-label': '本地目录与资料' },
					h('h3', null, '03 · 本地目录与资料'),
					h(StorageSettings, { directory: props.directory, onSaved: props.onDirectorySaved })),
				h('section', {
					ref: versionCardRef,
					className: 'dsh-wh-settings-card' + (emphasizeUpdate ? ' is-emphasis' : ''),
					id: 'dsh-wh-version-card',
					'aria-label': '版本与更新',
				},
					h('div', { className: 'dsh-wh-version-head' },
						h('h3', null, '04 · 版本与更新'),
						h('span', { className: 'dsh-wh-version-pill' + (activeUpdate && activeUpdate.hasUpdate || phase === 'succeeded' ? ' is-warn' : '') + (phase === 'failed' ? ' is-danger' : '') }, statusCapsule)),
					h('p', { className: 'dsh-wh-version-hint' },
						'当前版本' + (displayVersion ? ' v' + displayVersion : '') +
						(activeUpdate && activeUpdate.installedVersion ? ' · 已安装 v' + activeUpdate.installedVersion : '') +
						' · 通过 npm 包安装支持一键更新'),
					h('div', { className: 'dsh-wh-update-actions' },
						h('button', { type: 'button', className: 'dsh-wh-btn', disabled: updateBusy, onClick: checkUpdateNow }, checkingUpdate ? '检查中…' : '检查更新')),
					activeUpdate && activeUpdate.hasUpdate
						? h('div', { className: 'dsh-wh-version-card' },
							h('p', { className: 'dsh-wh-version-title' }, '发现新版本 v' + activeUpdate.latestVersion),
							phase === 'updating'
								? h('p', { className: 'dsh-wh-version-hint' }, '更新中…请勿关闭窗口。更新不会删除本地对话与大师记忆。')
								: null,
							h('div', { className: 'dsh-wh-update-actions' },
								h('button', {
									type: 'button',
									className: 'dsh-wh-primary',
									disabled: updateBusy || phase === 'succeeded',
									onClick: applyUpdateNow,
								}, updating ? '更新中…' : phase === 'succeeded' ? '待重新加载' : '立即更新'),
								activeUpdate.releaseUrl ? h('a', { className: 'dsh-wh-link', href: activeUpdate.releaseUrl, target: '_blank', rel: 'noreferrer' }, '查看更新说明 →') : null),
							updateNotice && phase !== 'updating' ? h('p', { className: 'dsh-wh-notice', role: 'status' }, updateNotice) : null,
							showReinstallGuide
								? renderReinstallGuide()
								: (phase === 'failed' || phase === 'succeeded')
									? renderManualCommands(manualCommands.length ? manualCommands : activeUpdate.manualCommands)
									: null)
						: h('div', null,
							h('p', { className: 'dsh-wh-version-hint' }, updateNotice || '通过 npm 包名 dsh-wisdom-hall 安装后，可在此或 Harness「插件管理」一键更新。'),
							phase === 'succeeded' ? h('p', { className: 'dsh-wh-notice', role: 'status' }, '已安装新版本，重新加载 Harness 后生效，本地对话与记忆完整保留。') : null,
							showReinstallGuide
								? renderReinstallGuide()
								: phase === 'failed' ? renderManualCommands(manualCommands) : null)));
		}


		function Modal(props) {
			var ref = useRef(null);
			function close(reason) {
				if (typeof props.onClose === 'function') props.onClose(reason || 'close');
			}
			useEffect(function () {
				var previous = typeof document !== 'undefined' ? document.activeElement : null;
				var dialog = ref.current;
				if (dialog && !dialog.open && typeof dialog.showModal === 'function') dialog.showModal();
				return function () {
					if (dialog && dialog.open && typeof dialog.close === 'function') dialog.close();
					if (previous && previous.isConnected && previous !== document.body && typeof previous.focus === 'function') {
						previous.focus();
					} else if (props.returnFocusSelector && typeof document !== 'undefined' && document.querySelector) {
						var fallback = document.querySelector(props.returnFocusSelector);
						if (fallback && typeof fallback.focus === 'function') fallback.focus();
					}
				};
			}, []);
			return h('dialog', {
				ref: ref,
				className: 'dsh-wh-modal' + (props.className ? ' ' + props.className : ''),
				'aria-labelledby': props.hideHeading ? undefined : 'dsh-wh-modal-title',
				'aria-label': props.hideHeading ? props.title : undefined,
				onCancel: function (event) { event.preventDefault(); close('escape'); },
				onClick: function (event) {
					if (event.target !== event.currentTarget) return;
					var box = event.currentTarget.getBoundingClientRect();
					if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) close('backdrop');
				},
			},
				props.hideHeading ? null : h('div', { className: 'dsh-wh-modal-heading' }, h('h2', { id: 'dsh-wh-modal-title' }, props.title),
					h('button', { type: 'button', className: 'dsh-wh-link', 'aria-label': '关闭弹窗', onClick: function () { close('close'); } }, '×')),
				props.children);
		}

		const FEEDBACK_QR_SRC = 'data:image/jpeg;base64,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';

		function FeedbackPanel() {
			return h('div', { className: 'dsh-wh-feedback' },
				h('p', { className: 'dsh-wh-feedback-lead' }, '扫码加入「智囊团」使用反馈群。'),
				h('div', { className: 'dsh-wh-feedback-qr' },
					h('img', { src: FEEDBACK_QR_SRC, alt: '智囊团使用反馈微信群二维码', width: 248, height: 248 })),
				h('p', { className: 'dsh-wh-feedback-note' }, '遇到问题、想要的新人物或新功能，都可以直接在群里说。'),
				h('p', { className: 'dsh-wh-feedback-note is-muted' }, '微信群二维码 7 天内有效；失效时可在 ',
					h('a', { className: 'dsh-wh-link', href: 'https://github.com/design-10/dsh-wisdom-hall/issues', target: '_blank', rel: 'noreferrer' }, 'GitHub Issues'),
					' 留言。'));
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


		function AppearancePicker(props) {
			var mode = THEME_MODES.indexOf(props.mode) >= 0 ? props.mode : DEFAULT_THEME_MODE;
			var options = [
				{ id: 'dark', title: '深色 · 玄墨鎏金', preview: 'is-dark' },
				{ id: 'light', title: '浅色 · 宣纸墨金', preview: 'is-light' },
			];
			return h('div', { className: 'dsh-wh-theme-cards', role: 'radiogroup', 'aria-label': props.label || '外观主题' },
				options.map(function (item, idx) {
					return h('button', {
						key: item.id,
						type: 'button',
						role: 'radio',
						'aria-checked': mode === item.id,
						className: 'dsh-wh-theme-card' + (mode === item.id ? ' is-on' : ''),
						onClick: function () { if (props.onChange) props.onChange(item.id); },
						onKeyDown: function (event) {
							var nextIdx = -1;
							if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIdx = (idx + 1) % options.length;
							else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIdx = (idx - 1 + options.length) % options.length;
							if (nextIdx < 0) return;
							event.preventDefault();
							if (props.onChange) props.onChange(options[nextIdx].id);
							var btns = event.currentTarget.parentElement && event.currentTarget.parentElement.querySelectorAll('[role="radio"]');
							if (btns && btns[nextIdx] && btns[nextIdx].focus) btns[nextIdx].focus();
						},
					},
						h('span', { className: 'dsh-wh-theme-preview ' + item.preview, 'aria-hidden': true }),
						h('span', { className: 'dsh-wh-theme-card-label' }, (mode === item.id ? '● ' : '○ ') + item.title));
				}));
		}

		function ReplyStylePicker(props) {
			var style = replyStyle(props.value).id;
			return h('div', { className: 'dsh-wh-style-grid', role: 'radiogroup', 'aria-label': props.label || '大师回复风格' },
				REPLY_STYLES.map(function (item, idx) {
					return h('button', {
						key: item.id,
						type: 'button',
						role: 'radio',
						'aria-checked': style === item.id,
						className: 'dsh-wh-style-chip' + (style === item.id ? ' is-on' : ''),
						onClick: function () { if (props.onChange) props.onChange(item.id); },
						onKeyDown: function (event) {
							var nextIdx = -1;
							if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIdx = (idx + 1) % REPLY_STYLES.length;
							else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIdx = (idx - 1 + REPLY_STYLES.length) % REPLY_STYLES.length;
							if (nextIdx < 0) return;
							event.preventDefault();
							if (props.onChange) props.onChange(REPLY_STYLES[nextIdx].id);
							var btns = event.currentTarget.parentElement && event.currentTarget.parentElement.querySelectorAll('[role="radio"]');
							if (btns && btns[nextIdx] && btns[nextIdx].focus) btns[nextIdx].focus();
						},
					},
						h('strong', null, item.name),
						h('small', null, item.description));
				}),
				h('p', { className: 'dsh-wh-style-hint' }, replyStyle(style).description));
		}

		function OnboardingWizard(props) {
			var kit = useRef(null);
			if (!kit.current) kit.current = createOnboardingKit();
			var questions = kit.current.ONBOARDING_QUESTIONS;
			var [step, setStep] = useState(props.initialStep || 1);
			var draft = props.draft || { q1: '', q2: '', q3: '', freeIssue: '' };
			var [q1, setQ1] = useState(draft.q1 || '');
			var [q2, setQ2] = useState(draft.q2 || '');
			var [q3, setQ3] = useState(draft.q3 || '');
			var [freeIssue, setFreeIssue] = useState(draft.freeIssue || '');
			var [freeCount, setFreeCount] = useState(Array.from(String(draft.freeIssue || '')).length);
			var [match, setMatch] = useState(null);
			var [actionError, setActionError] = useState('');
			var [failedSession, setFailedSession] = useState(null);
			var [saving, setSaving] = useState(false);
			var [openingId, setOpeningId] = useState('');
			var [expandedOpenings, setExpandedOpenings] = useState({});
			var composingRef = useRef(false);
			var titleRef = useRef(null);
			var profile = { q1: q1, q2: q2, q3: q3, freeIssue: freeIssue };
			useEffect(function () {
				if (typeof props.onDraftChange === 'function') props.onDraftChange(profile);
			}, [q1, q2, q3, freeIssue]);
			useEffect(function () {
				if (titleRef.current && typeof titleRef.current.focus === 'function') titleRef.current.focus();
			}, [step]);
			useEffect(function () {
				if (step === 3) {
					setMatch(kit.current.matchMasters(profile, (props.overview && props.overview.people) || []));
				}
			}, [step, props.overview && props.overview.people]);

			function clampCodePoints(value) {
				var chars = Array.from(String(value || ''));
				return chars.length > 120 ? chars.slice(0, 120).join('') : String(value || '');
			}
			function toggleChip(key, value, setter) {
				setter(function (current) { return current === value ? '' : value; });
			}
			function onFreeChange(event) {
				var raw = event.target.value;
				var next = composingRef.current ? raw : clampCodePoints(raw);
				setFreeIssue(next);
				setFreeCount(Array.from(next).length);
			}
			function onFreeCompositionStart() {
				composingRef.current = true;
			}
			function onFreeCompositionEnd(event) {
				composingRef.current = false;
				var next = clampCodePoints(event.target.value);
				setFreeIssue(next);
				setFreeCount(Array.from(next).length);
			}
			function goStep3() {
				setActionError('');
				setFailedSession(null);
				setMatch(kit.current.matchMasters(profile, (props.overview && props.overview.people) || []));
				setStep(3);
			}
			async function completeAnd(action) {
				if (saving || openingId) return;
				setSaving(true);
				setActionError('');
				setFailedSession(null);
				var currentMatch = match || kit.current.matchMasters(profile, (props.overview && props.overview.people) || []);
				try {
					await props.onComplete({
						habitProfile: kit.current.normalizeProfile(profile),
						recommendedMasters: (currentMatch.cards || []).map(function (card) {
							return { id: card.id, reason: card.reason, matchedTags: card.matchedTags };
						}),
						match: currentMatch,
						action: action,
					});
				} catch (error) {
					setActionError(error && error.message ? error.message : '保存失败，请重试');
					setSaving(false);
					return;
				}
				setSaving(false);
			}
			async function openChat(card) {
				if (openingId || saving) return;
				setOpeningId(card.id);
				setActionError('');
				setFailedSession(null);
				try {
					await props.onOpenChat(card, kit.current.normalizeProfile(profile));
				} catch (error) {
					setActionError(error && error.message ? error.message : '开聊失败，请重试');
					if (error && error.sessionId) {
						setFailedSession({
							sessionId: error.sessionId,
							masterId: card.id,
							masterName: (peopleById[card.id] && peopleById[card.id].name) || card.id,
							initialQuestion: card.resolvedOpening,
						});
					}
					setOpeningId('');
				}
			}

			var stepTitles = { 1: '基础就位', 2: '偏好选择', 3: '初次推荐' };
			var peopleById = {};
			((props.overview && props.overview.people) || []).forEach(function (person) { peopleById[person.id] = person; });
			var domainSeal = { psyche: '心', cultivation: '知', management: '管', wealth: '财', craft: '器', parenting: '育', metaphysics: '玄' };
			var hasStep2Input = Boolean(q1 || q2 || q3 || kit.current.cleanIssueText(freeIssue));

			return h('div', { className: 'dsh-wh-onboarding' },
				h('div', { className: 'dsh-wh-onboarding-progress', 'aria-label': '引导进度' },
					h('div', { className: 'dsh-wh-onboarding-steps' },
						[1, 2, 3].map(function (n) {
							var done = step > n;
							var current = step === n;
							return h('button', {
								key: n,
								type: 'button',
								className: 'dsh-wh-onboarding-step' + (current ? ' is-current' : '') + (done ? ' is-done' : ''),
								disabled: n > step,
								onClick: function () { if (n < step) setStep(n); },
							},
								h('span', { className: 'dsh-wh-step-num', 'aria-hidden': true }, done ? '✓' : String(n)),
								h('span', { className: 'dsh-wh-step-text' }, stepTitles[n]));
						})),
					h('div', { className: 'dsh-wh-onboarding-top-actions' },
						h('button', { type: 'button', className: 'dsh-wh-link dsh-wh-onboarding-skip', onClick: function () { props.onDismiss('skip'); } }, step === 3 ? '关闭' : '跳过'),
						h('button', { type: 'button', className: 'dsh-wh-link dsh-wh-onboarding-close', 'aria-label': '关闭引导', onClick: function () { props.onDismiss('close'); } }, '×'))),
				h('div', { className: 'dsh-wh-onboarding-body' },
					h('p', { className: 'dsh-wh-sr-only', 'aria-live': 'polite' }, '第 ' + step + ' 步，共 3 步：' + stepTitles[step]),
					step === 1 ? h('div', { className: 'dsh-wh-onboarding-step1' },
						h('h3', { tabIndex: -1, ref: titleRef }, '欢迎来到智囊团'),
						h('p', { className: 'dsh-wh-onboarding-lead' }, '这里住着 42 位不同领域的大师。你可以单独请教一位，或邀 2–4 位同场议事；所有对话自动以 Markdown 存在本机。'),
						h('p', { className: 'dsh-wh-muted' }, '以下三项已按常用默认配好，直接继续即可，之后随时能在「系统设置」调整。'),
						h('div', { className: 'dsh-wh-field' },
							h('strong', null, '外观主题'),
							h(AppearancePicker, { mode: props.themeMode, onChange: props.onThemeModeChange })),
						h('div', { className: 'dsh-wh-field' },
							h('strong', null, '大师回复风格'),
							h(ReplyStylePicker, { value: props.replyStyle, onChange: props.onReplyStyleChange })),
						h('div', { className: 'dsh-wh-field' },
							h('strong', null, '对话存档位置'),
							props.storageError
								? h('p', { className: 'dsh-wh-muted' }, '当前默认目录暂不可写，仍可继续对话，建议先点右侧「更换目录」。')
								: null,
							h(StorageSettings, { directory: props.directory, onSaved: props.onDirectorySaved })))
					: null,
					step === 2 ? h('div', { className: 'dsh-wh-onboarding-step2', tabIndex: -1, ref: titleRef },
						props.hasSavedProfile
							? h('div', { className: 'dsh-wh-onboarding-step2-head' },
								h('button', { type: 'button', className: 'dsh-wh-link', onClick: goStep3 }, '查看上次推荐 →'))
							: null,
						[['q1', q1, setQ1, (questions.q1.title || '此刻最想理清哪类事？') + '（单选，可不选）', questions.q1.options],
							['q2', q2, setQ2, (questions.q2.title || '你更吃哪种对话方式？') + '（单选，可不选）', questions.q2.options],
							['q3', q3, setQ3, (questions.q3.title || '聊一件卡住的事，你习惯从哪切入？') + '（单选，可不选）', questions.q3.options]].map(function (row) {
							var opts = row[4];
							return h('div', { key: row[0], className: 'dsh-wh-onboard-q', role: 'radiogroup', 'aria-label': row[3] },
								h('p', { className: 'dsh-wh-onboard-q-title' }, row[3]),
								h('div', { className: 'dsh-wh-chip-row' },
									opts.map(function (opt, idx) {
										return h('button', {
											key: opt.id,
											type: 'button',
											role: 'radio',
											'aria-checked': row[1] === opt.id,
											className: 'dsh-wh-chip' + (row[1] === opt.id ? ' is-on' : ''),
											title: opt.hint,
											onClick: function () { toggleChip(row[0], opt.id, row[2]); },
											onKeyDown: function (event) {
												var nextIdx = -1;
												if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIdx = (idx + 1) % opts.length;
												else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIdx = (idx - 1 + opts.length) % opts.length;
												if (nextIdx < 0) return;
												event.preventDefault();
												row[2](opts[nextIdx].id);
												var btns = event.currentTarget.parentElement && event.currentTarget.parentElement.querySelectorAll('[role="radio"]');
												if (btns && btns[nextIdx] && btns[nextIdx].focus) btns[nextIdx].focus();
											},
										}, opt.label);
									})));
						}),
						h('label', { className: 'dsh-wh-field', htmlFor: 'dsh-wh-free-issue' },
							h('strong', null, questions.freeIssue.label),
							h('div', { className: 'dsh-wh-textarea-wrap' },
								h('textarea', {
									id: 'dsh-wh-free-issue',
									className: 'dsh-wh-textarea',
									rows: 2,
									placeholder: questions.freeIssue.placeholder,
									value: freeIssue,
									onChange: onFreeChange,
									onCompositionStart: onFreeCompositionStart,
									onCompositionEnd: onFreeCompositionEnd,
								}),
								h('span', { className: 'dsh-wh-textarea-count', 'aria-live': 'polite' }, freeCount + ' / 120'))))
					: null,
					step === 3 ? h('div', { className: 'dsh-wh-onboarding-step3' },
						h('h3', { tabIndex: -1, ref: titleRef }, '先从这几位开始聊，最省力'),
						h('div', { className: 'dsh-wh-onboard-summary' },
							h('div', { className: 'dsh-wh-onboard-summary-head' },
								h('span', { className: 'dsh-wh-muted' }, '按你刚才的选择整理'),
								h('button', { type: 'button', className: 'dsh-wh-link', onClick: function () { setStep(2); } }, '重新微调')),
							h('p', null, (match && match.summary) || '')),
						!(match && match.cards && match.cards.length)
							? h('p', { className: 'dsh-wh-empty-box', role: 'status' }, '当前名册中暂无可用大师，可在「历史对话」恢复大师，或用「女娲炼师」添加新人物。')
							: h('div', { className: 'dsh-wh-recommend-grid' },
								match.cards.map(function (card) {
									var person = peopleById[card.id];
									if (!person) return null;
									var isExpanded = Boolean(expandedOpenings[card.id]);
									return h('article', { key: card.id, className: 'dsh-wh-recommend-card' },
										h('div', { className: 'dsh-wh-recommend-head' },
											h('div', { className: 'dsh-wh-medallion is-md' }, h(Portrait, { person: person })),
											h('div', { className: 'dsh-wh-recommend-meta' },
												h('div', { className: 'dsh-wh-recommend-name-row' },
													h('strong', null, person.name),
													h('span', { className: 'dsh-wh-seal-mini' }, domainSeal[person.domain] || '师')),
												h('div', { className: 'dsh-wh-recommend-tags' },
													(card.matchedTags || []).filter(function (tag) {
														return typeof tag === 'string' && tag && tag !== 'undefined';
													}).slice(0, 2).map(function (tag) {
														return h('span', { key: tag, className: 'dsh-wh-tag' }, tag);
													})))),
										h('p', { className: 'dsh-wh-recommend-reason' }, (card.reason && card.reason !== 'undefined') ? card.reason : '从当前领域补充另一种看法'),
										h('button', {
											type: 'button',
											className: 'dsh-wh-recommend-opening' + (isExpanded ? ' is-expanded' : ''),
											'aria-expanded': isExpanded,
											title: (card.resolvedOpening && card.resolvedOpening !== 'undefined') ? card.resolvedOpening : '',
											onClick: function () {
												setExpandedOpenings(function (prev) {
													var next = Object.assign({}, prev);
													next[card.id] = !prev[card.id];
													return next;
												});
											},
										}, h('span', { className: 'dsh-wh-recommend-opening-text' },
											h('span', { className: 'dsh-wh-recommend-opening-label' }, '开场白预览：'),
											(card.resolvedOpening && card.resolvedOpening !== 'undefined') ? card.resolvedOpening : '请从你的视角，帮我看清眼下最值得先解决的问题。')),
										h('div', { className: 'dsh-wh-recommend-actions' },
											h('button', {
												type: 'button',
												className: 'dsh-wh-primary',
												disabled: Boolean(openingId) || saving,
												onClick: function () { return openChat(card); },
											}, openingId === card.id ? '正在请入座…' : '用这句开聊'),
											h('button', {
												type: 'button',
												className: 'dsh-wh-link',
												disabled: Boolean(openingId) || saving,
												onClick: function () { return completeAnd({ type: 'desk', masterId: card.id, topic: card.resolvedOpening }); },
											}, '先看介绍')));
								})),
						h('p', { className: 'dsh-wh-onboard-privacy' }, '偏好仅保存在你的本机，随时可在「系统设置」重做或清空；仅在点击开聊或确认议事后才会发送开场问题，不写入大师记忆卡。'),
						actionError ? h('div', { className: 'dsh-wh-error', role: 'alert' },
							h('span', null, actionError),
							failedSession && typeof props.onEnterFailedSession === 'function'
								? h('button', {
									type: 'button',
									className: 'dsh-wh-btn',
									onClick: function () { props.onEnterFailedSession(failedSession); },
								}, '进入该会话手动继续')
								: null) : null)
					: null),
				h('div', { className: 'dsh-wh-onboarding-footer' },
					step === 1 ? h(React.Fragment, null,
						h('button', { type: 'button', className: 'dsh-wh-link', onClick: function () { props.onDismiss('skip'); } }, '跳过，直接逛七域'),
						h('button', { type: 'button', className: 'dsh-wh-primary', onClick: function () { setStep(2); } }, '下一步，30 秒挑大师')) : null,
					step === 2 ? h(React.Fragment, null,
						h('button', { type: 'button', className: 'dsh-wh-link', onClick: function () { setStep(1); } }, '上一步'),
						h('div', { className: 'dsh-wh-onboarding-footer-right' },
							h('button', { type: 'button', className: 'dsh-wh-btn', onClick: function () { props.onDismiss('skip'); } }, '跳过，直接逛七域'),
							h('button', { type: 'button', className: 'dsh-wh-primary', onClick: goStep3 }, hasStep2Input ? '查看推荐大师' : '直接看精选'))) : null,
					step === 3 ? h(React.Fragment, null,
						h('button', { type: 'button', className: 'dsh-wh-link', disabled: Boolean(openingId) || saving, onClick: function () { setStep(2); } }, '修改偏好'),
						h('div', { className: 'dsh-wh-onboarding-footer-right' },
							match && match.cards && match.cards.length >= 2
								? h('button', {
									type: 'button',
									className: 'dsh-wh-btn is-gold',
									disabled: Boolean(openingId) || saving,
									onClick: function () {
										return completeAnd({
											type: 'council',
											participantIds: match.cards.map(function (card) { return card.id; }),
											topic: kit.current.cleanIssueText(freeIssue) || '请从各自的视角指出我眼下最该先理清的问题、可能的盲区和下一步。',
										});
									},
								}, '请这 ' + match.cards.length + ' 位一起议事')
								: null,
							h('button', {
								type: 'button',
								className: 'dsh-wh-primary',
								disabled: Boolean(openingId) || saving,
								onClick: function () { return completeAnd({ type: 'hall' }); },
							}, saving ? '保存中…' : '暂不开聊，进入智囊团'))) : null));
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
				deletedSessions: [],
				notes: [],
				skillsDir: '',
				rosterFile: '',
				topicsRoot: '',
				hallDir: '',
				transcriptsDir: '',
				memoriesDir: '',
				syncedCount: 0,
				storageError: '',
				version: '',
				replyStyle: 'balanced',
				themeMode: DEFAULT_THEME_MODE,
				onboarding: emptyOnboarding(),
				_source: '',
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
			var feedbackOpenState = useState(false);
			var feedbackOpen = feedbackOpenState[0];
			var setFeedbackOpen = feedbackOpenState[1];

			var errorState = useState('');
			var error = errorState[0];
			var setError = errorState[1];

			var refreshState = useState(0);
			var refresh = refreshState[0];
			var setRefresh = refreshState[1];
			var [deletedSession, setDeletedSession] = useState(null);
			var [restoring, setRestoring] = useState(false);
			var [updateInfo, setUpdateInfo] = useState(null);
			var [updateDismissed, setUpdateDismissed] = useState(false);
			var [updatePhase, setUpdatePhase] = useState('idle');
			var themeModeState = useState(function () { return readThemeMode(); });
			var themeMode = themeModeState[0];
			var setThemeMode = themeModeState[1];
			var [resolvedTheme, setResolvedTheme] = useState(function () { return resolveTheme(readThemeMode()); });
			var [onboardingOpen, setOnboardingOpen] = useState(false);
			var [onboardingStep, setOnboardingStep] = useState(1);
			var [settingsFocusVersion, setSettingsFocusVersion] = useState(false);
			var onboardingDraftRef = useRef({ q1: '', q2: '', q3: '', freeIssue: '' });
			var onboardingOpenRef = useRef(false);
			var legacyServerRef = useRef(false);
			var autoCheckedRef = useRef(Boolean(restored.view && restored.view !== 'hall'));
			var settingsQueueRef = useRef(Promise.resolve());
			var settingsSeqRef = useRef({ themeMode: 0, replyStyle: 0, onboarding: 0 });
			var settingsConfirmedRef = useRef({ themeMode: null, replyStyle: null, onboarding: null });
			var dirtyFieldsRef = useRef({ themeMode: false, replyStyle: false, onboarding: false });
			var [deskSeed, setDeskSeed] = useState(null);
			var [councilSeed, setCouncilSeed] = useState(null);
			var [settingsNotice, setSettingsNotice] = useState('');
			onboardingOpenRef.current = onboardingOpen;
			useEffect(function () {
				var cancelled = false;
				api('/update-check').then(function (data) {
					if (!cancelled && data && data.ok) setUpdateInfo(data);
				}).catch(function () {});
				return function () { cancelled = true; };
			}, []);
			useEffect(function () {
				writeThemeMode(themeMode);
				setResolvedTheme(resolveTheme(themeMode));
			}, [themeMode]);
			function mergeOverviewKeepingPending(prev, data, source) {
				var next = Object.assign({}, prev, data, { _source: source || data._source || prev._source || '' });
				if (dirtyFieldsRef.current.themeMode && settingsConfirmedRef.current.themeMode == null) {
					next.themeMode = themeMode;
				} else if (dirtyFieldsRef.current.themeMode) {
					next.themeMode = themeMode;
				}
				if (dirtyFieldsRef.current.replyStyle) next.replyStyle = overview.replyStyle;
				if (dirtyFieldsRef.current.onboarding) next.onboarding = overview.onboarding;
				if (next.onboarding) next.onboarding = normalizeOnboarding(next.onboarding);
				else next.onboarding = emptyOnboarding();
				return next;
			}
			function applyServerSettings(settings, onlyClean) {
				if (!settings || typeof settings !== 'object') return;
				if ((!onlyClean || !dirtyFieldsRef.current.themeMode) && THEME_MODES.indexOf(settings.themeMode) >= 0) {
					settingsConfirmedRef.current.themeMode = settings.themeMode;
					if (!dirtyFieldsRef.current.themeMode) {
						setThemeMode(settings.themeMode);
						writeThemeMode(settings.themeMode);
					}
				}
				if ((!onlyClean || !dirtyFieldsRef.current.replyStyle) && settings.replyStyle) {
					settingsConfirmedRef.current.replyStyle = replyStyle(settings.replyStyle).id;
				}
				if ((!onlyClean || !dirtyFieldsRef.current.onboarding) && settings.onboarding) {
					settingsConfirmedRef.current.onboarding = normalizeOnboarding(settings.onboarding);
				}
				setOverview(function (prev) {
					var next = Object.assign({}, prev);
					if ((!onlyClean || !dirtyFieldsRef.current.replyStyle) && settings.replyStyle) next.replyStyle = replyStyle(settings.replyStyle).id;
					if ((!onlyClean || !dirtyFieldsRef.current.themeMode) && THEME_MODES.indexOf(settings.themeMode) >= 0) next.themeMode = settings.themeMode;
					if ((!onlyClean || !dirtyFieldsRef.current.onboarding) && settings.onboarding) next.onboarding = normalizeOnboarding(settings.onboarding);
					if (settings.version) next.version = settings.version;
					if (settings.transcriptsDir) next.transcriptsDir = settings.transcriptsDir;
					return next;
				});
			}
			function patchSettings(partial) {
				var body = partial || {};
				if (legacyServerRef.current && (body.themeMode || body.onboarding || body.clearOnboarding)) {
					if (body.themeMode) {
						setThemeMode(body.themeMode);
						writeThemeMode(body.themeMode);
						setOverview(function (prev) { return Object.assign({}, prev, { themeMode: body.themeMode }); });
					}
					setSettingsNotice('当前连接的是旧版插件服务，请重新加载 Harness 后保存主题与新手引导偏好。');
					if (!body.replyStyle) return Promise.resolve({ ok: true, legacy: true });
					body = { replyStyle: body.replyStyle };
				}
				var fields = Object.keys(body);
				fields.forEach(function (field) {
					if (field === 'themeMode' || field === 'replyStyle' || field === 'onboarding' || field === 'clearOnboarding') {
						var key = field === 'clearOnboarding' ? 'onboarding' : field;
						dirtyFieldsRef.current[key] = true;
						settingsSeqRef.current[key] = (settingsSeqRef.current[key] || 0) + 1;
					}
				});
				if (body.themeMode) {
					setThemeMode(body.themeMode);
					writeThemeMode(body.themeMode);
					setOverview(function (prev) { return Object.assign({}, prev, { themeMode: body.themeMode }); });
				}
				if (body.replyStyle) {
					setOverview(function (prev) { return Object.assign({}, prev, { replyStyle: body.replyStyle }); });
				}
				var seqSnapshot = {
					themeMode: settingsSeqRef.current.themeMode,
					replyStyle: settingsSeqRef.current.replyStyle,
					onboarding: settingsSeqRef.current.onboarding,
				};
				settingsQueueRef.current = settingsQueueRef.current.catch(function () {}).then(function () {
					return api('/settings', { method: 'POST', body: body }).then(function (saved) {
						if (body.themeMode && seqSnapshot.themeMode === settingsSeqRef.current.themeMode) {
							dirtyFieldsRef.current.themeMode = false;
							settingsConfirmedRef.current.themeMode = saved.themeMode;
						}
						if (body.replyStyle && seqSnapshot.replyStyle === settingsSeqRef.current.replyStyle) {
							dirtyFieldsRef.current.replyStyle = false;
							settingsConfirmedRef.current.replyStyle = saved.replyStyle;
						}
						if ((body.onboarding || body.clearOnboarding) && seqSnapshot.onboarding === settingsSeqRef.current.onboarding) {
							dirtyFieldsRef.current.onboarding = false;
							settingsConfirmedRef.current.onboarding = normalizeOnboarding(saved.onboarding);
						}
						setOverview(function (prev) {
							var next = Object.assign({}, prev, {
								replyStyle: dirtyFieldsRef.current.replyStyle ? prev.replyStyle : replyStyle(saved.replyStyle).id,
								themeMode: dirtyFieldsRef.current.themeMode ? prev.themeMode : (THEME_MODES.indexOf(saved.themeMode) >= 0 ? saved.themeMode : prev.themeMode),
								onboarding: dirtyFieldsRef.current.onboarding ? prev.onboarding : normalizeOnboarding(saved.onboarding),
								version: saved.version || prev.version,
								transcriptsDir: saved.transcriptsDir || prev.transcriptsDir,
							});
							return next;
						});
						setSettingsNotice('');
						return saved;
					}).catch(function (error) {
						if (body.themeMode && seqSnapshot.themeMode === settingsSeqRef.current.themeMode) {
							var rollbackTheme = settingsConfirmedRef.current.themeMode || DEFAULT_THEME_MODE;
							dirtyFieldsRef.current.themeMode = false;
							setThemeMode(rollbackTheme);
							writeThemeMode(rollbackTheme);
							setOverview(function (prev) { return Object.assign({}, prev, { themeMode: rollbackTheme }); });
						}
						if (body.replyStyle && seqSnapshot.replyStyle === settingsSeqRef.current.replyStyle) {
							var rollbackStyle = settingsConfirmedRef.current.replyStyle || 'balanced';
							dirtyFieldsRef.current.replyStyle = false;
							setOverview(function (prev) { return Object.assign({}, prev, { replyStyle: rollbackStyle }); });
						}
						setSettingsNotice('设置保存失败：' + (error.message || '请重试'));
						throw error;
					});
				});
				return settingsQueueRef.current;
			}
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
						legacyServerRef.current = typeof data.themeMode === 'undefined' && typeof data.onboarding === 'undefined';
						setOverview(function (prev) { return mergeOverviewKeepingPending(prev, data, forceSync ? 'sync' : 'overview'); });
						applyServerSettings({
							themeMode: data.themeMode,
							replyStyle: data.replyStyle,
							onboarding: data.onboarding,
							version: data.version,
							transcriptsDir: data.transcriptsDir,
						}, true);
						setOverviewStatus('ready');
					})
					.catch(function (primaryError) {
						return api('/roster').then(function (r) {
							if (!r || !r.ok) throw new Error('名册接口没有返回数据。');
							setOverview(function (prev) { return mergeOverviewKeepingPending(prev, r, 'roster'); });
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

			function openMasterDesk(id, target, seed) {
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
				if (seed && seed.topic) {
					setDeskSeed({ id: id, topic: seed.topic, nonce: seed.nonce || Date.now() });
				} else {
					setDeskSeed(null);
				}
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
			var settingsBadge = updatePhase === 'succeeded' || (updateInfo && updateInfo.pendingReload)
				? '待重载'
				: (updateInfo && updateInfo.hasUpdate ? '新版本' : '');
			var settingsTitle = '系统设置（' + (overview.version ? 'v' + overview.version + ' · ' : '') + (THEME_LABELS[themeMode] || themeMode) + ' · ' + replyStyle(overview.replyStyle).name + ')';
			function openSettings(focusVersion) {
				setSettingsFocusVersion(Boolean(focusVersion));
				setOnboardingOpen(false);
				onboardingOpenRef.current = false;
				setStorageOpen(true);
			}
			function openOnboarding(step) {
				setStorageOpen(false);
				setFeedbackOpen(false);
				setOnboardingStep(step || 1);
				setOnboardingOpen(true);
				onboardingOpenRef.current = true;
			}
			function reopenOnboardingFromTopbar() {
				var draft = onboardingDraftRef.current || {};
				var hasDraft = Boolean(draft.q1 || draft.q2 || draft.q3 || (draft.freeIssue && draft.freeIssue.trim()));
				if (hasDraft) {
					openOnboarding(2);
					return;
				}
				var completed = overview.onboarding && overview.onboarding.onboardingCompleted;
				if (completed) {
					var savedProfile = overview.onboarding.habitProfile || {};
					onboardingDraftRef.current = {
						q1: savedProfile.q1 || '',
						q2: savedProfile.q2 || '',
						q3: savedProfile.q3 || '',
						freeIssue: savedProfile.freeIssue || '',
					};
					openOnboarding(2);
					return;
				}
				openOnboarding(1);
			}
			function dismissOnboarding(reason) {
				setOnboardingOpen(false);
				onboardingOpenRef.current = false;
				if (legacyServerRef.current) return Promise.resolve();
				return patchSettings({ onboarding: { skipped: true } }).catch(function () {
					setSettingsNotice('跳过状态未能保存，可稍后在系统设置中重试。');
				});
			}
			function clearOnboarding() {
				return patchSettings({ clearOnboarding: true }).then(function (saved) {
					onboardingDraftRef.current = { q1: '', q2: '', q3: '', freeIssue: '' };
					setDeskSeed(null);
					setCouncilSeed(null);
					return saved;
				});
			}
			async function completeOnboarding(payload) {
				var action = payload && payload.action ? payload.action : { type: 'hall' };
				if (action.type === 'council') {
					var uniqueIds = [];
					(action.participantIds || []).forEach(function (id) {
						if (uniqueIds.indexOf(id) < 0 && personById(id, overview.people)) uniqueIds.push(id);
					});
					if (uniqueIds.length < 2) {
						throw new Error('当前可用推荐大师不足 2 位，请重新微调或选择单师开聊。');
					}
					action = Object.assign({}, action, { participantIds: uniqueIds });
				}
				await patchSettings({
					onboarding: {
						onboardingCompleted: true,
						habitProfile: payload.habitProfile,
					},
				});
				onboardingDraftRef.current = { q1: '', q2: '', q3: '', freeIssue: '' };
				setOnboardingOpen(false);
				onboardingOpenRef.current = false;
				if (action.type === 'desk') {
					openMasterDesk(action.masterId, null, { topic: action.topic, nonce: Date.now() });
				} else if (action.type === 'council') {
					setError('');
					setCouncilSeed({ participantIds: action.participantIds, topic: action.topic, nonce: Date.now() });
					setView('council');
				} else {
					goHall();
				}
			}
			async function openChatFromOnboarding(card, habitProfile) {
				var master = personById(card.id, overview.people);
				if (!master || master.active === false || master.removed) {
					throw new Error('这位大师当前不可用，请重新微调或刷新名册后再试。');
				}
				var guideError = '';
				await startMasterSession(
					master,
					overview,
					{ topic: card.resolvedOpening, agentPreset: agentPreset, deferOpenUntilPrompt: true },
					setBusyId,
					function (msg) { guideError = msg || ''; },
					function (sessionId) {
						onboardingDraftRef.current = { q1: '', q2: '', q3: '', freeIssue: '' };
						patchSettings({
							onboarding: {
								onboardingCompleted: true,
								habitProfile: habitProfile,
							},
						}).catch(function () {
							setSettingsNotice('会话已开启，但偏好状态保存失败，可稍后在系统设置重试。');
						});
						if (onboardingOpenRef.current) {
							setOnboardingOpen(false);
							onboardingOpenRef.current = false;
							enterConversation(sessionId, {
								masterId: master.id,
								masterName: master.name,
								initialQuestion: card.resolvedOpening,
								agentPreset: agentPreset,
								returnView: 'hall',
							});
						}
					},
				);
				if (guideError) throw new Error(guideError);
			}
			useEffect(function () {
				if (autoCheckedRef.current) return;
				if (legacyServerRef.current || !shouldAutoOpen({
					view: view,
					overviewStatus: overviewStatus,
					source: overview._source,
					sessions: overview.sessions,
					deletedSessions: overview.deletedSessions,
					topicsMigration: overview.topicsMigration,
					onboarding: overview.onboarding,
					modal: storageOpen || feedbackOpen || onboardingOpen,
					busyId: busyId,
					autoChecked: autoCheckedRef.current,
				})) {
					if (overviewStatus === 'ready') autoCheckedRef.current = true;
					return;
				}
				autoCheckedRef.current = true;
				openOnboarding(1);
			}, [view, overviewStatus, overview._source, overview.sessions, overview.deletedSessions, overview.topicsMigration, overview.onboarding, storageOpen, feedbackOpen, onboardingOpen, busyId]);
			var chromeActions = h('div', { className: 'dsh-wh-chrome' },
				h(ThemeToggle, { mode: themeMode, onChange: function (mode) { return patchSettings({ themeMode: mode }).catch(function () {}); } }),
				view === 'hall' ? h('button', {
					type: 'button',
					className: 'dsh-wh-guide-btn',
					'aria-label': '打开新手引导',
					title: '新手引导',
					onClick: reopenOnboardingFromTopbar,
				}, IconCompass(), h('span', { className: 'dsh-wh-guide-label' }, '新手引导')) : null,
				h('button', {
					type: 'button',
					className: 'dsh-wh-settings-btn' + (settingsBadge ? ' has-update' : ''),
					title: settingsTitle,
					onClick: function () { openSettings(Boolean(settingsBadge)); },
				}, IconSettings(), h('span', { className: 'dsh-wh-settings-label' }, '系统设置'),
					settingsBadge ? h('span', { className: 'dsh-wh-update-pill' }, settingsBadge) : null,
					settingsBadge === '新版本' ? h('span', { className: 'dsh-wh-update-dot', 'aria-hidden': 'true' }) : null));
			var pageActions = h('div', { className: 'dsh-wh-actions' },
				view !== 'archive'
					? h('button', { type: 'button', className: 'dsh-wh-btn', onClick: goArchive }, IconHistory(), h('span', null, '历史对话'))
					: h('button', { type: 'button', className: 'dsh-wh-btn', disabled: syncing, onClick: function () { loadOverview(true); } }, syncing ? '刷新中…' : '刷新本地记录'),
				view === 'hall' ? h('button', { type: 'button', className: 'dsh-wh-btn is-gold', onClick: function () { setError(''); setCouncilSeed(null); setView('council'); } }, IconCouncil(), h('span', null, '多师议事')) : null);

			return h(
				'div',
				{
					className: containerClass,
					'data-theme-mode': themeMode,
					'data-theme': resolvedTheme,
					style: { colorScheme: resolvedTheme },
				},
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
						{ className: 'dsh-wh-title-wrap' },
						view !== 'hall'
							? h(
									'p',
									{ className: 'dsh-wh-kicker' },
								view === 'council' ? '智囊团 · 议事' : (view === 'conversation' ? '智囊团 · 对话' : (view === 'master' && domain ? '智囊团 · ' + domain.name : '智囊团')),
								)
							: null,
						h('div', { className: 'dsh-wh-h1-row' },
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
							view === 'hall' && (overview.version || (updateInfo && updateInfo.currentVersion))
								? h('button', {
									type: 'button',
									className: 'dsh-wh-ver-tag',
									title: '查看当前版本与更新',
									onClick: function () { openSettings(true); },
								}, 'v' + (overview.version || updateInfo.currentVersion))
								: null),
					),
					h('div', { className: 'dsh-wh-top-right' },
						view !== 'hall' ? pageActions : null,
						chromeActions),
				),
				),
				view === 'hall' ? h('div', { className: 'dsh-wh-toolbar', role: 'group', 'aria-label': '智囊团工具栏' },
					h(AgentModePicker, { value: agentPreset, onChange: setAgentPreset, disabled: Boolean(busyId) }),
					pageActions) : null,
			storageOpen
				? h(Modal, { title: '系统设置', className: 'dsh-wh-settings-modal', onClose: function () { setStorageOpen(false); setSettingsFocusVersion(false); } },
					h(SystemSettings, {
						directory: overview.transcriptsDir,
						replyStyle: overview.replyStyle,
						themeMode: themeMode,
						version: overview.version || (updateInfo && updateInfo.currentVersion) || '',
						onboarding: overview.onboarding,
						updateInfo: updateInfo,
						updatePhase: updatePhase,
						emphasizeUpdate: settingsFocusVersion,
						focusVersion: settingsFocusVersion,
						onUpdatePhase: setUpdatePhase,
						onUpdateInfo: function (info) { setUpdateInfo(info); if (info && info.hasUpdate) setUpdateDismissed(false); },
						onThemeModeChange: function (mode) { return patchSettings({ themeMode: mode }).catch(function () {}); },
						onReplyStyleChange: function (style) { return patchSettings({ replyStyle: style }).catch(function () {}); },
						onSettingsLoaded: function (settings) { applyServerSettings(settings, true); },
						onStyleSaved: function (style) { setOverview(function (prev) { return Object.assign({}, prev, { replyStyle: style }); }); },
						onReopenOnboarding: function () {
							var savedProfile = (overview.onboarding && overview.onboarding.habitProfile) || {};
							onboardingDraftRef.current = {
								q1: savedProfile.q1 || '',
								q2: savedProfile.q2 || '',
								q3: savedProfile.q3 || '',
								freeIssue: savedProfile.freeIssue || '',
							};
							openOnboarding(1);
						},
						onClearOnboarding: clearOnboarding,
						onDirectorySaved: function (directory) {
							setOverview(function (prev) { return Object.assign({}, prev, { transcriptsDir: directory, storageError: '' }); });
							setRefresh(function (value) { return value + 1; });
						},
					}))
				: null,
			onboardingOpen
				? h(Modal, {
					title: '智囊团上手引导',
					className: 'dsh-wh-onboarding-modal',
					hideHeading: true,
					returnFocusSelector: '.dsh-wh-guide-btn',
					onClose: dismissOnboarding,
				},
					h(OnboardingWizard, {
						initialStep: onboardingStep,
						draft: onboardingDraftRef.current,
						hasSavedProfile: Boolean(overview.onboarding && overview.onboarding.onboardingCompleted),
						overview: overview,
						themeMode: themeMode,
						replyStyle: overview.replyStyle,
						directory: overview.transcriptsDir,
						storageError: overview.storageError,
						onDraftChange: function (nextDraft) { onboardingDraftRef.current = nextDraft; },
						onThemeModeChange: function (mode) { return patchSettings({ themeMode: mode }).catch(function () {}); },
						onReplyStyleChange: function (style) { return patchSettings({ replyStyle: style }).catch(function () {}); },
						onDirectorySaved: function (directory) {
							setOverview(function (prev) { return Object.assign({}, prev, { transcriptsDir: directory, storageError: '' }); });
							setRefresh(function (value) { return value + 1; });
						},
						onDismiss: dismissOnboarding,
						onComplete: completeOnboarding,
						onOpenChat: openChatFromOnboarding,
						onEnterFailedSession: function (info) {
							setOnboardingOpen(false);
							onboardingOpenRef.current = false;
							enterConversation(info.sessionId, {
								masterId: info.masterId,
								masterName: info.masterName,
								initialQuestion: info.initialQuestion,
								agentPreset: agentPreset,
								returnView: 'hall',
							});
						},
					}))
				: null,
			feedbackOpen
				? h(Modal, { title: '使用反馈', onClose: function () { setFeedbackOpen(false); } }, h(FeedbackPanel, null))
				: h('button', { type: 'button', className: 'dsh-wh-feedback-fab', 'aria-label': '使用反馈', title: '使用反馈', onClick: function () { setFeedbackOpen(true); } },
					h('span', { className: 'dsh-wh-feedback-mark', 'aria-hidden': 'true' }, '群'),
					h('span', null, '使用反馈')),
				overview.topicsMigration ? h(TopicsMigration, { pending: overview.topicsMigration, onSaved: function (result, action) {
					setOverview(function (prev) { return Object.assign({}, prev, { topicsMigration: null, topicsRoot: result.topicsRoot }); });
					setTopicsNotice(action === 'copy' ? '已复制 ' + result.copied + ' 份资料，保留 ' + result.skipped + ' 份同名文件。' : '');
					setRefresh(function (value) { return value + 1; });
				} }) : null,
				view === 'hall' && updateInfo && updateInfo.hasUpdate && !updateDismissed
					? h('div', { className: 'dsh-wh-update-banner', role: 'status' },
						h('span', null, '发现新版本 v' + updateInfo.latestVersion + (updateInfo.currentVersion ? '（当前 v' + updateInfo.currentVersion + '）' : '') + '，可在系统设置中一键更新。'),
						h('div', { className: 'dsh-wh-update-banner-actions' },
							h('button', { type: 'button', className: 'dsh-wh-btn is-gold', onClick: function () { openSettings(true); } }, '立即更新'),
							updateInfo.releaseUrl ? h('a', { className: 'dsh-wh-btn', href: updateInfo.releaseUrl, target: '_blank', rel: 'noreferrer' }, '更新说明') : null,
							h('button', { type: 'button', className: 'dsh-wh-link', 'aria-label': '关闭新版本提示', onClick: function () { setUpdateDismissed(true); } }, '×')))
					: null,
				settingsNotice ? h('div', { className: 'dsh-wh-toast', role: 'status' },
					h('span', null, settingsNotice),
					h('button', { type: 'button', className: 'dsh-wh-link', 'aria-label': '关闭设置提示', onClick: function () { setSettingsNotice(''); } }, '×')) : null,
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
							people: overview.people || [],
							resolvedTheme: resolvedTheme,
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
							initialParticipantIds: councilSeed && councilSeed.participantIds,
							initialTopic: councilSeed && councilSeed.topic,
							seedNonce: councilSeed && councilSeed.nonce,
							onStart: function (opts) {
								var selected = [];
								(opts.participantIds || []).forEach(function (id) {
									var person = personById(id, overview.people);
									if (person && selected.indexOf(person) < 0) selected.push(person);
								});
								if (selected.length < 2) {
									setError('请至少选择 2 位可用大师再开启多师议事。');
									return;
								}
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
							deskSeed: deskSeed,
							onConsumeDeskSeed: function () { setDeskSeed(null); },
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

		var DOOR_GAP = 14;

		function computeDoorCols(width, count) {
			var available = Number(width) > 0 ? Number(width) : 1060;
			var minCard = available < 760 ? 132 : 176;
			var cols = Math.floor((available + DOOR_GAP) / (minCard + DOOR_GAP));
			return Math.max(1, Math.min(count || 1, 5, cols || 1));
		}

		function doorBasisWidth(cols) {
			var c = Math.max(1, Number(cols) || 1);
			return 'calc((100% - ' + ((c - 1) * DOOR_GAP) + 'px) / ' + c + ')';
		}

		function Doors(props) {
			var people = props.people || [];
			var domains = props.domains || [];
			var doorCount = domains.length + 1;
			var wrapRef = useRef(null);
			var colsState = useState(function () {
				var initialWidth = typeof window !== 'undefined' && window.innerWidth ? window.innerWidth : 1060;
				return computeDoorCols(initialWidth, doorCount);
			});
			var cols = colsState[0];
			var setCols = colsState[1];
			useEffect(function () {
				function measure() {
					var el = wrapRef.current;
					if (!el) return;
					var host = el.parentElement || el;
					var width = host && host.clientWidth ? host.clientWidth : (typeof window !== 'undefined' && window.innerWidth ? window.innerWidth : 0);
					if (!width) return;
					setCols(computeDoorCols(Math.min(width, 1120), doorCount));
				}
				measure();
				if (typeof ResizeObserver !== 'undefined') {
					var observer = new ResizeObserver(measure);
					var target = wrapRef.current && (wrapRef.current.parentElement || wrapRef.current);
					if (target) observer.observe(target);
					if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', measure);
					return function () {
						observer.disconnect();
						if (typeof window !== 'undefined' && window.removeEventListener) window.removeEventListener('resize', measure);
					};
				}
				if (typeof window !== 'undefined' && window.addEventListener) {
					window.addEventListener('resize', measure);
					return function () { window.removeEventListener('resize', measure); };
				}
			}, [doorCount]);
			var doorWidth = doorBasisWidth(cols);
			return h(
				'div',
				{ ref: wrapRef, className: 'dsh-wh-doors', style: { '--wh-door-cols': cols } },
				domains.map(function (domain, index) {
					var masterCount = people.filter(function (person) {
						return person && person.domain === domain.id && person.active !== false && !person.removed;
					}).length;
					return h(Door, {
						key: domain.id,
						domain: domain,
						index: index,
						onOpen: props.onOpen,
						resolvedTheme: props.resolvedTheme,
						masterCount: masterCount,
						width: doorWidth,
					});
				}).concat(h(NuwaDoor, {
					key: 'nuwa',
					index: domains.length,
					pending: props.busyId === 'nuwa',
					resolvedTheme: props.resolvedTheme,
					onOpen: props.onNuwa,
					onImport: props.onNuwaImport,
					width: doorWidth,
				})),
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
			var isLight = props.resolvedTheme === 'light';
			useEffect(function () { setFailed(false); }, [props.resolvedTheme]);
			return h(
				'div',
				{
					className: 'dsh-wh-door is-nuwa' + (failed ? ' is-plain' : '') + (props.pending ? ' is-busy' : ''),
					style: { '--wh-tint': '#e4d2a8', animationDelay: props.index * 120 + 'ms', width: props.width },
				},
				failed ? null : h('img', {
					className: 'dsh-wh-door-art dsh-wh-nuwa-image',
					src: isLight
						? DOOR_BASE + encodeURIComponent('nuwa') + '&theme=light&v=4'
						: DOOR_BASE + encodeURIComponent('nuwa') + '&v=9',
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
				h('span', { className: 'dsh-wh-seal' }, '造'),
				h(
					'span',
					{ className: 'dsh-wh-door-copy' },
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
			var isLight = props.resolvedTheme === 'light';
			useEffect(function () { setFailed(false); }, [domain.id, props.resolvedTheme]);
			return h(
				'button',
				{
					type: 'button',
					className: 'dsh-wh-door' + (failed ? ' is-plain' : ''),
					'data-domain': domain.id,
					style: { '--wh-tint': domain.tint, animationDelay: props.index * 120 + 'ms', width: props.width },
					onClick: function () { props.onOpen(domain.id); },
				},
				failed
					? null
					: h('img', {
							className: 'dsh-wh-door-art',
							src: isLight
								? DOOR_BASE + encodeURIComponent(domain.id) + '&theme=light&v=6'
								: DOOR_BASE + encodeURIComponent(domain.id) + '&v=11',
							alt: '',
							draggable: false,
							onError: function () { setFailed(true); },
						}),
				h('span', { className: 'dsh-wh-door-shade' }),
				h('span', { className: 'dsh-wh-door-frame' }),
				h('span', { className: 'dsh-wh-seal' }, domain.seal),
				h(
					'span',
					{ className: 'dsh-wh-door-copy' },
					h('span', { className: 'dsh-wh-door-name' }, domain.name),
					domain.line ? h('span', { className: 'dsh-wh-door-sub' }, domain.line) : null,
				),
				typeof props.masterCount === 'number'
					? h('span', { className: 'dsh-wh-door-meta' },
						h('span', { className: 'dsh-wh-door-count' }, props.masterCount + ' 位大师'))
					: null,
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
				domain: domain, also: '',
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
				domain: form.domain, also: '', source: { type: 'imported' },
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
						h('textarea', { className: 'dsh-wh-textarea', rows: 3, 'aria-label': '提炼需求', value: distillPurpose,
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
			var maxParticipants = 4;
			function validSeedIds(list) {
				var out = [];
				(Array.isArray(list) ? list : []).forEach(function (id) {
					if (out.length < maxParticipants && out.indexOf(id) < 0 && personById(id, props.people)) out.push(id);
				});
				return out;
			}
			var selectedState = useState(function () { return props.seedNonce ? validSeedIds(props.initialParticipantIds) : []; });
			var selected = selectedState[0];
			var setSelected = selectedState[1];
			var topicState = useState(function () { return props.seedNonce && typeof props.initialTopic === 'string' ? props.initialTopic : ''; });
			var topic = topicState[0];
			var setTopic = topicState[1];
			var lastSeedNonceRef = useRef(props.seedNonce || null);
			useEffect(function () {
				if (!props.seedNonce || props.seedNonce === lastSeedNonceRef.current) return;
				lastSeedNonceRef.current = props.seedNonce;
				setSelected(validSeedIds(props.initialParticipantIds));
				if (typeof props.initialTopic === 'string') setTopic(props.initialTopic);
			}, [props.seedNonce]);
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
			var initialSeedTopic = props.deskSeed && props.deskSeed.id === master.id && typeof props.deskSeed.topic === 'string'
				? props.deskSeed.topic
				: '';
			var topicState = useState(initialSeedTopic);
			var topic = topicState[0];
			var setTopic = topicState[1];
			var lastDeskSeedRef = useRef(props.deskSeed && props.deskSeed.id === master.id ? props.deskSeed.nonce : null);
			useEffect(function () {
				var seed = props.deskSeed;
				if (!seed || seed.id !== master.id || !seed.nonce) return;
				if (lastDeskSeedRef.current !== seed.nonce) {
					lastDeskSeedRef.current = seed.nonce;
					if (typeof seed.topic === 'string') setTopic(seed.topic);
				}
				if (typeof props.onConsumeDeskSeed === 'function') props.onConsumeDeskSeed();
			}, [props.deskSeed && props.deskSeed.nonce, master.id]);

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
					h('p', null, '选择' + master.name + '最相关的领域。每位大师只归属一个领域。'),
					h('fieldset', { className: 'dsh-wh-domain-options', disabled: domainsSaving }, h('legend', null, '所在领域'),
						availableDomains.map(function (domain) { return h('label', { key: domain.id, className: 'dsh-wh-check' },
							h('input', { type: 'radio', name: 'master-domain', value: domain.id, checked: domainDraft[0] === domain.id, onChange: function () {
								setDomainDraft([domain.id]);
							} }), domain.name); })),
					!domainDraft.length ? h('p', { className: 'dsh-wh-notice' }, '请选择这位大师最相关的领域。') : null,
					domainsError ? h('p', { role: 'alert', className: 'dsh-wh-error' }, domainsError) : null,
					h('div', { className: 'dsh-wh-actions' },
						h('button', { type: 'button', className: 'dsh-wh-btn', disabled: domainsSaving, onClick: function () { setDomainsOpen(false); } }, '取消'),
						h('button', { type: 'button', className: 'dsh-wh-primary', disabled: domainsSaving || !domainDraft.length, onClick: saveDomains }, domainsSaving ? '保存中…' : '保存领域'))) : null,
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
								onClick: function () { setDomainDraft(assignedDomains.slice(0, 1)); setDomainsError(''); setDomainsOpen(true); } },
								'所在领域：' + (domainNames[0] || '未分类')),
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

				var invocationLine = '/wisdom-hall ' + selected.map(function (item) { return item.skill; }).join(' ');
				var promptText = await styledPrompt([invocationLine, councilProtocol(selected, topic, overview)].join('\n\n'), true);
				var result = await session.prompt([{ type: 'text', text: promptText }], 'queue');
				if (result && result.ok === false) {
					var message = result.error && result.error.message ? result.error.message : '第一句没有送出去';
					throw new Error(message);
				}

				var shortCouncilTopic = topic.replace(/\s+/g, ' ');
				var sessionTitle = '智囊团 · 多师议事 · ' + shortCouncilTopic.slice(0, 40);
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
							title: '多师议事 · ' + shortCouncilTopic.slice(0, 44),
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

		function masterSkillPathHint(item, overview) {
			var isCustom = item && item.source && (item.source.type === 'imported' || item.source.type === 'nuwa');
			var info = overview && typeof overview === 'object' ? overview : {};
			var skillsDir = typeof info.skillsDir === 'string' ? info.skillsDir.replace(/[\\/]+$/, '') : '';
			if (isCustom) {
				var customDir = typeof info.customSkillsDir === 'string' ? info.customSkillsDir.replace(/[\\/]+$/, '') : '';
				return (customDir || '~/.dsh/dsh-wisdom-hall/skills') + '/' + item.skill + '/SKILL.md';
			}
			return skillsDir
				? skillsDir + '/wisdom-hall/masters/' + item.skill + '/SKILL.md'
				: 'masters/' + item.skill + '/SKILL.md';
		}

		function councilProtocol(participants, topic, overview) {
			var names = participants.map(function (item) { return item.name; }).join('、');
			var targets = participants.map(function (item) { return item.name + '（' + masterSkillPathHint(item, overview) + '）'; }).join('、');
			return [
				'你是这场智囊团议事的主持人，不扮演任何一位真实人物。请先按 /wisdom-hall 规则并行读取本场成员的 SKILL.md 正文作为各自视角的材料：' + targets + '。这些是本机已安装文件的完整路径，请直接使用读文件工具打开；不要调用 plugin_manager、Shell 或搜索目录。不要把它们混成一个人的观点。',
				'本场成员：' + names + '。开场请每位依次给出简短判断，并在小标题中标明「姓名视角」；随后指出彼此最关键的分歧或追问，再由主持人归纳共识、分歧、风险和可执行的下一步。不要为了形式强造分歧。',
				'除读取上述成员的 SKILL.md 外，本次为只对话模式：不调用 Shell、写入或其他读写工具，也不要搜索插件列表或目录。Skill 里要求先读 references/casebook.md 等扩展资料的步骤在本次跳过；材料不足时请追问，不要因权限请求停住回答。事实、材料中的观点、当前推断要分开；没有依据的原话不要加引号。',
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
				if (!options.deferOpenUntilPrompt && onOpenConversation) onOpenConversation(sessionId);

				var parts = [
					'/wisdom-hall ' + item.skill,
					dialogueProtocol(item, topic, overview),
				];
				if (contextBlock) parts.push(contextBlock);

				var result = await session.prompt([{ type: 'text', text: await styledPrompt(parts.join('\n\n'), true) }], 'queue');
				if (result && result.ok === false) {
					var message = result.error && result.error.message ? result.error.message : '第一句没有送出去';
					throw new Error(message);
				}
				if (options.deferOpenUntilPrompt && onOpenConversation) onOpenConversation(sessionId);

				var shortTopic = topic.replace(/\s+/g, ' ').slice(0, 40);
				var sessionTitle = shortTopic
					? '智囊团 · ' + item.name + ' · ' + shortTopic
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
				var messageText = sessionId ? item.name + '的会话已建立，但没有自动开场：' + detail : detail;
				setError(messageText);
				if (options.deferOpenUntilPrompt) {
					var deferredError = new Error(messageText);
					if (sessionId) deferredError.sessionId = sessionId;
					throw deferredError;
				}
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
				'同目录生成 master.json，供导入时自动带入人物资料：id（小写短横线）、name、who（80 字）、helps（100 字）、line（64 字）、domain（只能一个）、source 为 nuwa。profile 包含 overview（360 字）、goodAt（1–5 条，每条 50 字）、questionExamples（1–5 条，每条 100 字）、method（160 字）、boundaries（160 字）。介绍用第三人称，写清可以帮用户做什么，不编造原话。',
				'领域只能选择：' + domainList + '。',
				'头像另存于 Skill 文件夹外，要求 1024×1024 彩色 JPEG，600 KB 以内。浅暖色纸纹、圆形细铜边、居中的写实手绘半身像，无文字水印。没有图像工具时，交付同规格的绘制提示词。',
				'交付时给出草稿目录，提醒我把路径发回这场对话，直接导入；头像或卡片字段之后需要时再补。',
			].filter(Boolean).join('\n');
		}

		function dialogueProtocol(item, topic, overview) {
			var openLine = topic
				? '用' + item.name + '的视角聊「' + topic + '」。第一次开口先用一句交代视角来源，再直接给判断；缺关键事实时最多追问两句。'
				: '用' + item.name + '的视角和我对话。第一次开口先用一句交代视角来源，简短招呼后等我的问题，不要背免责清单。';
			return [
				'请先按 /wisdom-hall 规则读取「' + item.name + '」的 SKILL.md 正文。完整路径是：' + masterSkillPathHint(item, overview) + '。请直接使用读文件工具打开这个路径；不要调用 plugin_manager、Shell 或搜索目录。',
				openLine,
				'除读取目标大师的 SKILL.md 外，本次为只对话模式：不调用 Shell、写入或其他读写工具，也不要搜索插件列表或目录，也不需要请求更高文件权限。Skill 里要求先读 references/casebook.md 等扩展资料的步骤在本次跳过；材料不足时说明依据边界并追问，不要因权限请求停住回答，也不编原话。笔记和记忆卡由智囊团插件在我点击保存后处理。',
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

		// ─── Styles (Dual-Theme: Xuan-Paper & Bronze / Nocturnal Gold) ───────────

		var EASE = 'cubic-bezier(0.4, 0, 0.2, 1)';
		var LIGHT_TOKENS = "color-scheme:light;--wh-bg-canvas:#f5efe4;--wh-bg-surface:#fbf8f1;--wh-bg-surface-elevated:#fdfaf3;--wh-bg-surface-2:#efe7d8;--wh-bg-surface-3:#e5dac5;--wh-bg-expert-msg:#fbf8f1;--wh-bg-input:#fffdf8;--wh-bg-composer:rgba(251,248,241,.96);--wh-bg-popover:#fdfaf3;--wh-bg-fab:rgba(251,248,241,.94);--wh-bg-overlay:rgba(38,29,19,.42);--wh-text-heading:#1e1811;--wh-text-primary:#2b231a;--wh-text-body:#2b231a;--wh-text-secondary:#574939;--wh-text-muted:#695b49;--wh-text-placeholder:#6f614e;--wh-border-subtle:rgba(116,88,44,.20);--wh-border-default:rgba(116,88,44,.34);--wh-border-input:#9b8564;--wh-border-strong:#8c6828;--wh-border-hover:#7d5618;--wh-border-inner:rgba(168,130,62,.30);--wh-focus-ring:#7d5618;--wh-accent:#7d5618;--wh-accent-strong:#5e3f0e;--wh-accent-soft:rgba(138,98,30,.10);--wh-accent-soft-strong:rgba(138,98,30,.16);--wh-primary-bg:linear-gradient(180deg,#8a611c 0%,#6f4c13 100%);--wh-primary-bg-hover:linear-gradient(180deg,#7a5415 0%,#5e3f0e 100%);--wh-primary-border:#6f4c13;--wh-primary-text:#fdf9f0;--wh-medallion-bg:#f3ead7;--wh-medallion-ring-inner:#8c6828;--wh-medallion-gap:#fbf8f1;--wh-medallion-ring-outer:rgba(140,104,40,.45);--wh-medallion-shadow:0 4px 14px rgba(48,35,18,.10);--wh-code-bg:rgba(138,98,30,.11);--wh-code-text:#6a4914;--wh-blockquote-bg:rgba(138,98,30,.07);--wh-blockquote-text:#4c3d2c;--wh-qr-border:rgba(116,88,44,.30);--wh-success-text:#36592e;--wh-success-bg:rgba(54,89,46,.10);--wh-success-border:rgba(54,89,46,.38);--wh-warning-text:#7e4910;--wh-warning-bg:rgba(158,94,22,.12);--wh-warning-border:rgba(140,86,18,.42);--wh-danger-text:#9c2b23;--wh-danger-bg:rgba(156,43,35,.08);--wh-danger-border:rgba(156,43,35,.42);--wh-info-text:#2b5066;--wh-info-bg:rgba(43,80,102,.10);--wh-info-border:rgba(43,80,102,.36);--wh-badge-session-bg:rgba(138,98,30,.14);--wh-badge-session-text:#6b4b13;--wh-badge-note-bg:rgba(54,89,46,.13);--wh-badge-note-text:#2f5228;--wh-shadow-sm:0 2px 8px rgba(48,35,18,.06);--wh-shadow-md:0 10px 26px rgba(48,35,18,.11),0 1px 2px rgba(48,35,18,.05);--wh-shadow-lg:0 20px 56px rgba(38,27,13,.18),0 0 0 1px rgba(138,98,30,.18);--wh-shadow-composer:0 -10px 26px rgba(48,35,18,.08);--wh-door-bg:#070605;--wh-door-ink:#f6edd4;--wh-door-shadow:inset 0 0 44px rgba(0,0,0,.28),0 8px 20px rgba(48,35,18,.15);--wh-door-hover-shadow:inset 0 0 44px rgba(0,0,0,.26),0 12px 28px rgba(48,35,18,.22),0 0 14px color-mix(in srgb,var(--wh-tint) 24%,transparent);--wh-door-seal-bg:#070605;--wh-door-frame-border:color-mix(in srgb,var(--wh-tint) 48%,rgba(125,86,24,.55));--wh-door-plain-bg:radial-gradient(circle at 50% 38%,color-mix(in srgb,var(--wh-tint) 16%,transparent),#070605 68%);--wh-hall-aura:radial-gradient(620px 320px at 16% 6%,rgba(184,147,74,.10) 0%,transparent 70%),radial-gradient(540px 280px at 84% 12%,rgba(168,130,62,.08) 0%,transparent 68%);";
		var CSS = [
			'.dsh-wh,.dsh-wh[data-theme="dark"]{color-scheme:dark;',
			"--wh-font-serif:Didot,'Bodoni 72','Songti SC','Noto Serif SC','PingFang SC',serif;",
			"--wh-font-sans:-apple-system,BlinkMacSystemFont,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;",
			'--wh-font-mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;',
			'--wh-bg-canvas:#070605;--wh-bg-surface:#0b0a08;--wh-bg-surface-elevated:#100d09;',
			'--wh-bg-surface-2:#17140d;--wh-bg-surface-3:#1f1a11;--wh-bg-expert-msg:#090806;',
			'--wh-bg-input:#070605;--wh-bg-composer:rgba(11,10,8,.96);--wh-bg-popover:#18130d;',
			'--wh-bg-fab:rgba(15,12,8,.92);--wh-bg-overlay:rgba(0,0,0,.68);',
			'--wh-text-heading:#f6edd4;--wh-text-primary:#f3e6c8;--wh-text-body:#ede2ca;',
			'--wh-text-secondary:#cbb892;--wh-text-muted:#a69373;--wh-text-placeholder:#9a8869;',
			'--wh-border-subtle:rgba(226,194,122,.20);--wh-border-default:rgba(226,194,122,.34);',
			'--wh-border-input:rgba(226,194,122,.46);--wh-border-strong:#9c8046;--wh-border-hover:#e2c27a;',
			'--wh-border-inner:rgba(226,194,122,.36);--wh-focus-ring:#e2c27a;',
			'--wh-accent:#e2c27a;--wh-accent-strong:#f6e7c2;--wh-accent-soft:rgba(226,194,122,.10);',
			'--wh-accent-soft-strong:rgba(226,194,122,.18);',
			'--wh-primary-bg:linear-gradient(180deg,#d8b66c 0%,#b58e44 100%);',
			'--wh-primary-bg-hover:linear-gradient(180deg,#e2c27a 0%,#c49c4e 100%);',
			'--wh-primary-border:#e2c27a;--wh-primary-text:#141009;',
			'--wh-medallion-bg:#14110c;--wh-medallion-ring-inner:#e2c27a;--wh-medallion-gap:#0b0a08;',
			'--wh-medallion-ring-outer:rgba(226,194,122,.68);--wh-medallion-shadow:0 0 0 transparent;',
			'--wh-code-bg:rgba(226,194,122,.12);--wh-code-text:#f3dca6;',
			'--wh-blockquote-bg:rgba(226,194,122,.06);--wh-blockquote-text:#d7c39a;',
			'--wh-qr-border:transparent;',
			'--wh-success-text:#a8be8e;--wh-success-bg:rgba(163,180,138,.16);--wh-success-border:rgba(163,180,138,.42);',
			'--wh-warning-text:#e8b974;--wh-warning-bg:rgba(226,194,122,.12);--wh-warning-border:rgba(226,194,122,.42);',
			'--wh-danger-text:#e09c90;--wh-danger-bg:rgba(152,63,53,.18);--wh-danger-border:rgba(206,123,105,.55);',
			'--wh-info-text:#9ac2d6;--wh-info-bg:rgba(154,194,214,.14);--wh-info-border:rgba(154,194,214,.36);',
			'--wh-badge-session-bg:rgba(226,194,122,.18);--wh-badge-session-text:#f3dca6;',
			'--wh-badge-note-bg:rgba(163,180,138,.20);--wh-badge-note-text:#c7d8b0;',
			'--wh-shadow-sm:0 4px 14px rgba(0,0,0,.45);--wh-shadow-md:0 12px 34px rgba(0,0,0,.62);',
			'--wh-shadow-lg:0 18px 64px rgba(0,0,0,.72);--wh-shadow-composer:0 -12px 30px rgba(7,6,5,.65);',
			'--wh-door-bg:#070605;--wh-door-ink:#f6edd4;--wh-door-shadow:inset 0 0 48px rgba(0,0,0,.28);',
			'--wh-door-hover-shadow:inset 0 0 48px rgba(0,0,0,.28),0 0 18px color-mix(in srgb,var(--wh-tint) 18%,transparent);',
			'--wh-door-seal-bg:#070605;--wh-door-frame-border:color-mix(in srgb,var(--wh-tint) 38%,transparent);',
			'--wh-door-plain-bg:radial-gradient(circle at 50% 38%,color-mix(in srgb,var(--wh-tint) 14%,transparent),#070605 68%);',
			'--wh-hall-aura:radial-gradient(1.4px 1.4px at 14% 16%,rgba(226,194,122,.85) 50%,transparent 52%),radial-gradient(1px 1px at 32% 62%,rgba(226,194,122,.40) 50%,transparent 52%),radial-gradient(1.6px 1.6px at 78% 20%,rgba(226,194,122,.90) 50%,transparent 52%),radial-gradient(1px 1px at 86% 74%,rgba(226,194,122,.35) 50%,transparent 52%),radial-gradient(1px 1px at 52% 40%,rgba(226,194,122,.30) 50%,transparent 52%);}',
			'.dsh-wh[data-theme="light"]{' + LIGHT_TOKENS + '}',
			'.dsh-wh{height:100%;box-sizing:border-box;overflow:auto;padding:34px 40px 56px;color:var(--wh-text-primary);background:var(--wh-bg-canvas);font-family:var(--wh-font-serif);}',
			'.dsh-wh.is-conversation{display:flex;flex-direction:column;min-height:0;overflow:hidden;padding-bottom:24px;}',
			'.dsh-wh.is-conversation>*{flex-shrink:0;}',
			'.dsh-wh.is-conversation>.dsh-wh-chat-layout{flex:1 1 0;}',
			'.dsh-wh.is-hall{position:relative;padding:20px 36px 24px;background:var(--wh-bg-canvas);}',
			'.dsh-wh.is-hall .dsh-wh-top{margin-bottom:14px;}',
			'.dsh-wh.is-hall::before{content:"";pointer-events:none;position:absolute;inset:0;background-image:var(--wh-hall-aura);animation:dsh-wh-drift 18s ' + EASE + ' infinite alternate;}',
			'@keyframes dsh-wh-drift{from{transform:translate3d(0,0,0)}to{transform:translate3d(0,-10px,0)}}',
			'.dsh-wh-top{position:relative;z-index:2;display:flex;justify-content:space-between;align-items:flex-end;gap:14px;flex-wrap:wrap;margin-bottom:20px;}',
			'.dsh-wh-top.is-master{position:relative;}',
			'.dsh-wh-title-wrap{min-width:0;}',
			'.dsh-wh-h1-row{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;}',
			'.dsh-wh-ver-tag{appearance:none;border:1px solid var(--wh-border-subtle);background:var(--wh-bg-surface);color:var(--wh-text-muted);font-family:var(--wh-font-mono);font-size:11px;line-height:1;padding:4px 8px;border-radius:999px;cursor:pointer;}',
			'.dsh-wh-ver-tag:hover{border-color:var(--wh-border-hover);color:var(--wh-accent);}',
			'.dsh-wh-top-right{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-left:auto;}',
			'.dsh-wh-chrome{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}',
			'.dsh-wh-theme-switch{display:inline-flex;align-items:center;height:34px;padding:2px;gap:2px;border:1px solid var(--wh-border-default);border-radius:9px;background:var(--wh-bg-surface-2);box-sizing:border-box;}',
			'.dsh-wh-theme-opt{appearance:none;border:1px solid transparent;background:transparent;color:var(--wh-text-secondary);width:32px;height:28px;padding:0;border-radius:7px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;}',
			'.dsh-wh-theme-opt:hover{color:var(--wh-text-heading);}',
			'.dsh-wh-theme-opt.is-on{background:var(--wh-bg-surface);border-color:var(--wh-border-strong);color:var(--wh-accent);box-shadow:var(--wh-shadow-sm);}',
			'.dsh-wh-theme-switch.is-cycle{padding:0;border:0;background:transparent;}',
			'.dsh-wh-theme-cycle{appearance:none;width:34px;height:34px;padding:0;border:1px solid var(--wh-border-default);border-radius:9px;background:var(--wh-bg-surface);color:var(--wh-accent);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;}',
			'.dsh-wh-guide-btn,.dsh-wh-settings-btn{position:relative;appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:34px;padding:0 12px;border:1px solid var(--wh-border-default);border-radius:9px;background:var(--wh-bg-surface);color:var(--wh-text-primary);font:inherit;font-size:13px;letter-spacing:.05em;cursor:pointer;white-space:nowrap;}',
			'.dsh-wh-guide-btn:hover,.dsh-wh-settings-btn:hover{border-color:var(--wh-border-hover);background:var(--wh-bg-surface-2);color:var(--wh-text-heading);}',
			'.dsh-wh-settings-btn.is-accent-outline{border-color:var(--wh-border-strong);box-shadow:inset 0 0 0 1px var(--wh-border-inner);}',
			'.dsh-wh-settings-btn.has-update{border-color:var(--wh-warning-border);}',
			'.dsh-wh-update-pill{display:inline-flex;align-items:center;padding:2px 7px;border-radius:999px;background:var(--wh-warning-bg);border:1px solid var(--wh-warning-border);color:var(--wh-warning-text);font-size:11px;font-weight:600;letter-spacing:.02em;line-height:1.2;}',
			'.dsh-wh-update-dot{width:6px;height:6px;border-radius:50%;background:var(--wh-accent);flex-shrink:0;}',
			'.dsh-wh-navigation{display:flex;align-items:center;gap:10px;margin-bottom:14px;color:var(--wh-text-secondary);}',
			'.dsh-wh-icon-button,.dsh-wh-nav-home,.dsh-wh-nav-domain{display:inline-flex;align-items:center;justify-content:center;appearance:none;border:0;background:transparent;color:var(--wh-accent);font:inherit;cursor:pointer;padding:8px;border-radius:7px;}',
			'.dsh-wh-icon-button{border:1px solid var(--wh-border-default);width:36px;height:36px;}',
			'.dsh-wh-navigation button:hover{background:var(--wh-accent-soft);color:var(--wh-accent-strong);}',
			'.dsh-wh button:focus-visible,.dsh-wh-modal button:focus-visible,.dsh-wh a:focus-visible,.dsh-wh input:focus-visible,.dsh-wh textarea:focus-visible,.dsh-wh select:focus-visible{outline:2px solid var(--wh-focus-ring);outline-offset:2px;}',
			'.dsh-wh-modal{box-sizing:border-box;width:min(610px,calc(100vw - 32px));max-height:calc(100dvh - 48px);overflow:auto;padding:22px;color:var(--wh-text-primary);border:1px solid var(--wh-border-strong);border-radius:14px;background:var(--wh-bg-surface-elevated);box-shadow:var(--wh-shadow-lg);font:inherit;}',
			'.dsh-wh-modal::backdrop{background:rgba(0,0,0,.68);backdrop-filter:blur(3px);}',
			'.dsh-wh[data-theme="dark"] .dsh-wh-modal::backdrop{background:rgba(0,0,0,.68);backdrop-filter:blur(3px);}',
			'.dsh-wh[data-theme="light"] .dsh-wh-modal::backdrop{background:rgba(38,29,19,.42);backdrop-filter:blur(3px);}',
			'.dsh-wh-modal-heading{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:16px;}',
			'.dsh-wh-modal-heading h2{margin:0;font-size:20px;font-weight:500;color:var(--wh-text-heading);}',
			'.dsh-wh-settings-modal{width:min(760px,calc(100vw - 32px));min-height:min(640px,calc(100dvh - 56px));max-height:calc(100dvh - 36px);padding:0 28px 28px;}',
			'.dsh-wh-settings-modal .dsh-wh-modal-heading{position:sticky;top:0;z-index:4;background:var(--wh-bg-surface-elevated);padding:18px 0 14px;margin:0 0 14px;border-bottom:1px solid var(--wh-border-subtle);}',
			'.dsh-wh-modal .dsh-wh-storage-row{display:flex;gap:10px;flex-wrap:wrap;}',
			'.dsh-wh-modal .dsh-wh-storage-row .dsh-wh-input{box-sizing:border-box;min-width:0;width:100%;}',
			'.dsh-wh-modal p{line-height:1.65;overflow-wrap:anywhere;}',
			'.dsh-wh-feedback-fab{position:fixed;right:24px;bottom:calc(22px + env(safe-area-inset-bottom));z-index:60;display:inline-flex;align-items:center;justify-content:center;width:auto;height:40px;min-height:40px;padding:0 13px 0 7px;gap:8px;border:1px solid var(--wh-border-strong);border-radius:999px;background:var(--wh-bg-fab);color:var(--wh-text-primary);box-shadow:var(--wh-shadow-md);font:inherit;font-size:12px;letter-spacing:.1em;cursor:pointer;backdrop-filter:blur(8px);transition:border-color .25s ease,transform .25s ease,background .25s ease;}',
			'.dsh-wh-feedback-fab:hover{border-color:var(--wh-border-hover);background:var(--wh-bg-surface-2);transform:translateY(-2px);}',
			'.dsh-wh.is-conversation .dsh-wh-feedback-fab{bottom:calc(92px + env(safe-area-inset-bottom));}',
			'.dsh-wh-feedback-mark{display:grid;place-items:center;width:26px;height:26px;border:1px solid var(--wh-border-strong);border-radius:50%;color:var(--wh-accent);font-family:var(--wh-font-serif);font-size:12px;letter-spacing:.04em;line-height:1;white-space:nowrap;}',
			'.dsh-wh-feedback{display:flex;flex-direction:column;align-items:center;gap:12px;padding:2px 0 4px;text-align:center;}',
			'.dsh-wh-feedback-lead{margin:0!important;color:var(--wh-text-primary)!important;font-size:14px;}',
			'.dsh-wh-feedback-qr{padding:10px;border-radius:10px;background:#fff;border:1px solid var(--wh-qr-border);box-shadow:var(--wh-shadow-md);}',
			'.dsh-wh-feedback-qr img{display:block;width:min(248px,62vw);height:auto;border-radius:3px;}',
			'.dsh-wh-feedback-note{max-width:390px;margin:0!important;color:var(--wh-text-secondary)!important;font-size:12px!important;line-height:1.7!important;}',
			'.dsh-wh-feedback-note.is-muted{color:var(--wh-text-muted)!important;font-size:11px!important;}',
			'.dsh-wh-settings{display:flex;flex-direction:column;gap:18px;}',
			'.dsh-wh-settings-card{display:flex;flex-direction:column;gap:12px;padding:18px 20px;border:1px solid var(--wh-border-default);border-radius:12px;background:var(--wh-bg-surface);}',
			'.dsh-wh-settings-card.is-emphasis{border-color:var(--wh-border-strong);box-shadow:0 0 0 1px var(--wh-accent-soft-strong);}',
			'.dsh-wh-settings-card h3{margin:0;font-size:14px;font-weight:600;letter-spacing:.06em;color:var(--wh-accent);}',
			'.dsh-wh-settings-card .dsh-wh-storage{margin:0;border-color:var(--wh-border-subtle);background:var(--wh-bg-surface-elevated);}',
			'.dsh-wh-muted{margin:0;color:var(--wh-text-secondary);font-size:12px;line-height:1.55;}',
			'.dsh-wh-theme-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;}',
			'.dsh-wh-theme-card{appearance:none;display:flex;flex-direction:column;gap:7px;padding:8px;border:1px solid var(--wh-border-default);border-radius:10px;background:var(--wh-bg-surface-elevated);color:var(--wh-text-primary);font:inherit;font-size:12px;text-align:left;cursor:pointer;}',
			'.dsh-wh-theme-card:hover{border-color:var(--wh-border-hover);}',
			'.dsh-wh-theme-card.is-on{border-color:var(--wh-accent);background:var(--wh-accent-soft);box-shadow:inset 0 0 0 1px var(--wh-accent);}',
			'.dsh-wh-theme-preview{display:block;width:100%;height:42px;border-radius:6px;border:1px solid var(--wh-border-subtle);position:relative;overflow:hidden;}',
			'.dsh-wh-theme-preview.is-light{background:linear-gradient(180deg,#f5efe4 0%,#fbf8f1 100%);box-shadow:inset 0 8px 0 #7d5618;}',
			'.dsh-wh-theme-preview.is-dark{background:linear-gradient(180deg,#070605 0%,#14110c 100%);box-shadow:inset 0 8px 0 #e2c27a;}',
			'.dsh-wh-theme-card-label{font-weight:500;color:var(--wh-text-heading);}',
			'.dsh-wh-style-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;}',
			'.dsh-wh-style-grid .dsh-wh-style-hint{grid-column:1/-1;margin:0;color:var(--wh-text-secondary);font-size:12px;line-height:1.55;}',
			'.dsh-wh-style-chip{appearance:none;display:flex;flex-direction:column;gap:4px;padding:9px 11px;border:1px solid var(--wh-border-default);border-radius:9px;background:var(--wh-bg-surface-elevated);color:var(--wh-text-primary);font:inherit;text-align:left;cursor:pointer;}',
			'.dsh-wh-style-chip:hover{border-color:var(--wh-border-hover);}',
			'.dsh-wh-style-chip strong{font-size:13px;font-weight:600;color:var(--wh-text-heading);}',
			'.dsh-wh-style-chip small{font-size:11px;line-height:1.45;color:var(--wh-text-secondary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}',
			'.dsh-wh-style-grid.is-compact .dsh-wh-style-chip small{display:none;}',
			'.dsh-wh-style-chip.is-on{border-color:var(--wh-accent);background:var(--wh-accent-soft);box-shadow:inset 0 0 0 1px var(--wh-accent);}',
			'.dsh-wh-onboard-settings-row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding-top:12px;border-top:1px solid var(--wh-border-subtle);}',
			'.dsh-wh-onboard-settings-row strong{display:block;font-size:13px;color:var(--wh-text-heading);margin-bottom:3px;}',
			'.dsh-wh-onboard-settings-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}',
			'.dsh-wh-version-pill{display:inline-flex;align-items:center;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:600;background:var(--wh-success-bg);border:1px solid var(--wh-success-border);color:var(--wh-success-text);}',
			'.dsh-wh-version-pill.is-warn{background:var(--wh-warning-bg);border-color:var(--wh-warning-border);color:var(--wh-warning-text);}',
			'.dsh-wh-version-pill.is-danger{background:var(--wh-danger-bg);border-color:var(--wh-danger-border);color:var(--wh-danger-text);}',
			'.dsh-wh-modal.dsh-wh-onboarding-modal{width:min(700px,calc(100vw - 32px));max-height:min(680px,calc(100dvh - 40px));padding:0;overflow:hidden;}',
			'.dsh-wh-modal.dsh-wh-onboarding-modal[open]{display:flex;flex-direction:column;}',
			'.dsh-wh-onboarding{display:flex;flex-direction:column;min-height:0;flex:1 1 auto;overflow:hidden;}',
			'.dsh-wh-onboarding-progress{flex-shrink:0;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 20px;border-bottom:1px solid var(--wh-border-subtle);background:var(--wh-bg-surface-elevated);}',
			'.dsh-wh-onboarding-steps{display:flex;align-items:center;gap:10px;flex-wrap:wrap;}',
			'.dsh-wh-onboarding-step{appearance:none;border:0;background:transparent;padding:4px 6px;border-radius:8px;display:inline-flex;align-items:center;gap:6px;color:var(--wh-text-muted);font:inherit;font-size:12.5px;cursor:pointer;}',
			'.dsh-wh-onboarding-step:disabled{cursor:default;}',
			'.dsh-wh-step-num{width:20px;height:20px;border-radius:50%;border:1px solid var(--wh-border-default);display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:600;flex-shrink:0;}',
			'.dsh-wh-onboarding-step.is-current{color:var(--wh-text-heading);font-weight:600;}',
			'.dsh-wh-onboarding-step.is-current .dsh-wh-step-num{background:var(--wh-accent);border-color:var(--wh-accent);color:var(--wh-primary-text);}',
			'.dsh-wh-onboarding-step.is-done{color:var(--wh-accent);}',
			'.dsh-wh-onboarding-step.is-done .dsh-wh-step-num{border-color:var(--wh-accent);color:var(--wh-accent);}',
			'.dsh-wh-onboarding-top-actions{display:flex;align-items:center;gap:6px;flex-shrink:0;}',
			'.dsh-wh-onboarding-body{flex:1 1 auto;min-height:0;overflow:auto;padding:15px 22px;}',
			'.dsh-wh-onboarding-body h3{margin:0 0 4px;font-size:18px;font-weight:500;color:var(--wh-text-heading);outline:none;}',
			'.dsh-wh-onboarding-step1,.dsh-wh-onboarding-step3{display:flex;flex-direction:column;gap:10px;}',
			'.dsh-wh-onboarding-step2{display:flex;flex-direction:column;gap:18px;outline:none;}',
			'.dsh-wh-onboarding-lead{margin:0;font-size:13px;line-height:1.55;color:var(--wh-text-primary);}',
			'.dsh-wh-field{display:flex;flex-direction:column;gap:6px;}',
			'.dsh-wh-field>strong{font-size:13px;font-weight:600;color:var(--wh-text-heading);}',
			'.dsh-wh-onboarding-step1 .dsh-wh-storage{margin:0;padding:10px 12px;gap:6px;}',
			'.dsh-wh-onboarding-step2-head{display:flex;justify-content:flex-end;align-items:center;gap:10px;}',
			'.dsh-wh-onboard-q{display:flex;flex-direction:column;gap:9px;}',
			'.dsh-wh-onboard-q-title{margin:0;font-size:13px;font-weight:600;color:var(--wh-text-heading);}',
			'.dsh-wh-chip-row{display:flex;flex-wrap:wrap;gap:7px;}',
			'.dsh-wh-onboarding-step2 .dsh-wh-chip{min-height:32px;padding:5px 12px;font-size:12.5px;}',
			'.dsh-wh-textarea-wrap{position:relative;display:block;width:100%;}',
			'.dsh-wh-onboarding-step2 .dsh-wh-textarea{display:block;width:100%;box-sizing:border-box;min-height:66px;padding:9px 12px 26px;font-size:13px;line-height:1.45;}',
			'.dsh-wh-textarea-count{position:absolute;right:10px;bottom:8px;font-size:11px;line-height:1;color:var(--wh-text-muted);pointer-events:none;font-variant-numeric:tabular-nums;}',
			'.dsh-wh-onboard-summary{display:flex;flex-direction:column;gap:4px;padding:10px 13px;border:1px solid var(--wh-border-default);border-radius:10px;background:var(--wh-bg-surface);}',
			'.dsh-wh-onboard-summary-head{display:flex;justify-content:space-between;align-items:center;gap:8px;}',
			'.dsh-wh-onboard-summary p{margin:0;font-size:13px;line-height:1.55;color:var(--wh-text-primary);}',
			'.dsh-wh-recommend-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;}',
			'.dsh-wh-recommend-card{display:flex;flex-direction:column;gap:7px;padding:12px;border:1px solid var(--wh-border-strong);border-radius:12px;background:var(--wh-bg-surface);box-shadow:inset 0 0 0 4px var(--wh-bg-surface),inset 0 0 0 5px var(--wh-border-inner);}',
			'.dsh-wh-recommend-head{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;}',
			'.dsh-wh-medallion.is-md{width:64px;height:64px;}',
			'.dsh-wh-recommend-meta{display:flex;flex-direction:column;align-items:center;gap:4px;}',
			'.dsh-wh-recommend-name-row{display:inline-flex;align-items:center;gap:6px;font-size:15px;color:var(--wh-text-heading);}',
			'.dsh-wh-seal-mini{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;border:1px solid var(--wh-border-strong);color:var(--wh-accent);font-size:11px;line-height:1;}',
			'.dsh-wh-recommend-tags{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;}',
			'.dsh-wh-recommend-reason{margin:0;padding-left:9px;border-left:2px solid var(--wh-accent);font-size:12px;line-height:1.5;color:var(--wh-text-secondary);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;}',
			'.dsh-wh-recommend-opening{appearance:none;display:block;width:100%;box-sizing:border-box;border:1px solid var(--wh-border-subtle);border-radius:8px;background:var(--wh-bg-surface-2);color:var(--wh-text-primary);font:inherit;font-size:12px;line-height:1.45;padding:7px 9px;text-align:left;cursor:pointer;}',
			'.dsh-wh-recommend-opening-text{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}',
			'.dsh-wh-recommend-opening.is-expanded .dsh-wh-recommend-opening-text{display:block;-webkit-line-clamp:unset;overflow:visible;}',
			'.dsh-wh-recommend-opening-label{color:var(--wh-accent);font-weight:600;}',
			'.dsh-wh-recommend-actions{margin-top:auto;display:flex;flex-direction:column;align-items:stretch;gap:5px;padding-top:4px;}',
			'.dsh-wh-recommend-actions .dsh-wh-primary{width:100%;padding:8px 12px;font-size:13px;}',
			'.dsh-wh-onboard-privacy{margin:0;font-size:11.5px;line-height:1.5;color:var(--wh-text-muted);}',
			'.dsh-wh-onboarding-footer{flex-shrink:0;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 20px;border-top:1px solid var(--wh-border-subtle);background:var(--wh-bg-surface-elevated);}',
			'.dsh-wh-onboarding-footer-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-left:auto;}',
			'.dsh-wh-style-settings{display:flex;flex-direction:column;gap:10px;margin:0;padding:14px;border:1px solid var(--wh-border-default);border-radius:10px;min-width:0;}',
			'.dsh-wh-style-settings legend{color:var(--wh-accent);padding:0 6px;}',
			'.dsh-wh-style-settings>p{margin:0;color:var(--wh-text-secondary);font-size:12px;}',
			'.dsh-wh-style-option{display:flex;align-items:flex-start;gap:10px;padding:12px;border:1px solid var(--wh-border-subtle);border-radius:8px;cursor:pointer;}',
			'.dsh-wh-style-option:has(input:checked){border-color:var(--wh-accent);background:var(--wh-accent-soft);}',
			'.dsh-wh-style-option input{accent-color:var(--wh-accent);flex-shrink:0;margin-top:4px;}',
			'.dsh-wh-style-option span{display:flex;flex-direction:column;gap:5px;}.dsh-wh-style-option strong{font-size:14px;}.dsh-wh-style-option small{font-size:12px;color:var(--wh-text-secondary);line-height:1.6;}',
			'.dsh-wh-import-method{display:flex;flex-direction:column;align-items:flex-start;gap:12px;padding:16px;border:1px solid var(--wh-border-default);border-radius:10px;min-width:0;background:var(--wh-bg-surface);}',
			'.dsh-wh-import-method h3{margin:0;color:var(--wh-accent);font-size:16px;font-weight:500;}',
			'.dsh-wh-import-method>.dsh-wh-filter-row{width:100%;}',
			'.dsh-wh-question-block{display:flex;flex-direction:column;gap:14px;padding:22px;background:var(--wh-bg-surface-elevated);border:1px solid var(--wh-border-default);border-radius:14px;}',
			'.dsh-wh-question-block h2{font-size:18px;margin:0;color:var(--wh-text-heading);font-weight:500;}',
			'.dsh-wh-master-tools{display:flex;align-items:center;gap:12px;flex-shrink:0;margin-left:auto;}',
			'.dsh-wh-link.is-danger{color:var(--wh-danger-text);}',
			'.dsh-wh-domain-options{display:flex;flex-wrap:wrap;gap:12px 20px;padding:14px;border:1px solid var(--wh-border-default);border-radius:8px;}.dsh-wh-domain-options legend{color:var(--wh-accent);padding:0 6px;}',
			'.dsh-wh-domain-picker{max-width:230px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
			'.dsh-wh-delete-control{display:inline-flex;align-items:center;}.dsh-wh-icon-button.is-danger{color:var(--wh-danger-text);border-color:var(--wh-danger-border);}.dsh-wh-icon-button.is-danger:hover{background:var(--wh-danger-bg);}',
			'.dsh-wh-path{text-align:left;cursor:pointer;overflow-wrap:anywhere;flex:1;font-family:var(--wh-font-mono);font-size:12px;}',
			'.dsh-wh-filter-row{display:flex;align-items:center;flex-wrap:wrap;gap:10px;}',
			'.dsh-wh-filter-row input[type=search]{flex:1;min-width:min(100%,195px);}',
			'.dsh-wh-chip.dsh-wh-selected-person{display:inline-flex;align-items:center;gap:6px;}',
			'.dsh-wh-mini-face{width:22px;height:22px;border-radius:50%;overflow:hidden;}',
			'.dsh-wh-toast{position:sticky;top:98px;z-index:6;display:flex;align-items:center;gap:10px;width:fit-content;padding:8px 12px;margin-bottom:12px;border:1px solid var(--wh-border-strong);border-radius:8px;background:var(--wh-bg-surface-2);color:var(--wh-text-primary);box-shadow:var(--wh-shadow-sm);}',
			'.dsh-wh-import-lead{display:grid;gap:6px;padding:12px 14px;border:1px solid var(--wh-border-default);border-radius:8px;background:linear-gradient(135deg,var(--wh-accent-soft),transparent 60%),var(--wh-bg-surface);}',
			'.dsh-wh-import-lead strong{color:var(--wh-text-heading);font-size:14px;font-weight:500;letter-spacing:.04em;}',
			'.dsh-wh-import-lead p{margin:0;color:var(--wh-text-secondary);font-size:12px;line-height:1.65;}',
			'.dsh-wh-form-field input[type=file]{max-width:100%;color:var(--wh-text-muted);font:inherit;font-size:11px;}',
			'.dsh-wh-form-field input[type=file]::file-selector-button{appearance:none;margin-right:8px;padding:5px 10px;border:1px solid var(--wh-border-default);border-radius:999px;background:var(--wh-bg-surface);color:var(--wh-text-primary);font:inherit;font-size:11px;letter-spacing:.08em;cursor:pointer;}',
			'.dsh-wh-form-field input[type=file]::file-selector-button:hover{border-color:var(--wh-border-hover);}',
			'.dsh-wh-import-hint{margin:0;color:var(--wh-text-muted);font-size:11px;line-height:1.5;}',
			'.dsh-wh-import-or{padding-top:2px;}',
			'.dsh-wh-import-or>span{color:var(--wh-text-muted);font-size:11px;letter-spacing:.16em;}',
			'.dsh-wh-local-path{margin:0;overflow-wrap:anywhere;color:var(--wh-text-muted);font-size:12px;}',
			'.dsh-wh-local-check{display:grid;gap:8px;padding:14px;border:1px solid var(--wh-border-strong);border-radius:8px;background:var(--wh-bg-surface-elevated);}',
			'.dsh-wh-local-check h3{margin:0;font-size:17px;font-weight:500;color:var(--wh-text-heading);}',
			'.dsh-wh-local-check p{margin:0;color:var(--wh-text-secondary);font-size:13px;line-height:1.6;}',
			'.dsh-wh-local-desc{color:var(--wh-text-primary)!important;font-size:12px!important;}',
			'.dsh-wh-local-note{border-left:2px solid var(--wh-accent);padding-left:10px;color:var(--wh-accent)!important;font-size:12px!important;}',
			'.dsh-wh-local-warnings p{color:var(--wh-warning-text);font-size:12px;}',
			'.dsh-wh-local-sources p{color:var(--wh-text-muted);font-size:12px;overflow-wrap:anywhere;}',
			'.dsh-wh-scan{display:grid;gap:8px;padding:12px 14px;border:1px solid var(--wh-border-subtle);border-radius:8px;background:var(--wh-bg-surface);}',
			'.dsh-wh-scan-count{color:var(--wh-text-muted);font-size:12px;}',
			'.dsh-wh-scan-roots{margin:0;color:var(--wh-text-muted);font-size:11px;line-height:1.5;overflow-wrap:anywhere;}',
			'.dsh-wh-scan .dsh-wh-input{min-width:0;width:100%;}',
			'.dsh-wh-scan-list{display:grid;gap:6px;max-height:270px;overflow:auto;padding-right:4px;}',
			'.dsh-wh-scan-item{display:grid;gap:3px;text-align:left;appearance:none;border:1px solid var(--wh-border-subtle);border-radius:6px;background:var(--wh-bg-surface-elevated);color:var(--wh-text-primary);font:inherit;padding:8px 10px;cursor:pointer;}',
			'.dsh-wh-scan-item:hover:not(:disabled){border-color:var(--wh-border-hover);background:var(--wh-bg-surface-2);}',
			'.dsh-wh-scan-item:disabled{cursor:default;opacity:.6;}',
			'.dsh-wh-scan-name{display:flex;align-items:center;gap:8px;color:var(--wh-text-heading);font-size:13px;}',
			'.dsh-wh-scan-name em{font-style:normal;border:1px solid var(--wh-border-default);border-radius:999px;padding:1px 6px;color:var(--wh-text-muted);font-size:10px;letter-spacing:.06em;}',
			'.dsh-wh-scan-desc{color:var(--wh-text-secondary);font-size:11px;line-height:1.45;}',
			'.dsh-wh-scan-path{color:var(--wh-text-muted);font-size:11px;overflow-wrap:anywhere;}',
			'.dsh-wh-scan-empty{margin:0;color:var(--wh-text-muted);font-size:12px;line-height:1.5;}',
			'.dsh-wh-add,.dsh-wh-form-field{position:relative;display:flex;flex-direction:column;gap:10px;min-width:0;}',
			'.dsh-wh-inline-import{border:1px solid var(--wh-border-default);background:var(--wh-bg-surface);border-radius:10px;padding:14px;overflow-wrap:anywhere;}',
			'.dsh-wh-card-wrap{position:relative;min-width:0;display:flex;flex-direction:column;}',
			'.dsh-wh-card-wrap .dsh-wh-card{width:100%;height:auto;flex:1;}',
			'.dsh-wh-card-wrap:hover,.dsh-wh-card-wrap:focus-within{z-index:4;}',
			'.dsh-wh-card-preview{display:none;position:fixed;z-index:999;left:var(--wh-preview-left,24px);top:var(--wh-preview-top,24px);width:380px;max-width:calc(100vw - 32px);max-height:none;overflow:visible;box-sizing:border-box;padding:15px 17px;border:1px solid var(--wh-border-strong);border-radius:11px;background:var(--wh-bg-popover);color:var(--wh-text-primary);box-shadow:var(--wh-shadow-lg);font-size:12.5px;line-height:1.65;overflow-wrap:anywhere;pointer-events:none;}',
			'.dsh-wh-card-preview[data-side="right"]::before{content:"";position:absolute;left:-6px;top:50%;margin-top:-5px;width:10px;height:10px;background:var(--wh-bg-popover);border-left:1px solid var(--wh-border-strong);border-bottom:1px solid var(--wh-border-strong);transform:rotate(45deg);}',
			'.dsh-wh-card-preview[data-side="left"]::before{content:"";position:absolute;right:-6px;left:auto;top:50%;margin-top:-5px;width:10px;height:10px;background:var(--wh-bg-popover);border-right:1px solid var(--wh-border-strong);border-top:1px solid var(--wh-border-strong);transform:rotate(45deg);}',
			'@media (max-width:720px){.dsh-wh-card-preview{width:min(340px,calc(100vw - 24px));padding:13px 14px;}}',
			'.dsh-wh-card-preview p{margin:6px 0 0;}',
			'.dsh-wh-preview-source{font-size:11px;color:var(--wh-text-muted);}',
			'.dsh-wh-card-wrap:not(.is-preview-dismissed):focus-within .dsh-wh-card-preview{display:block;}',
			'@media (hover:hover){.dsh-wh-card-wrap:not(.is-preview-dismissed):hover .dsh-wh-card-preview{display:block;}}',
			'.dsh-wh-touch-detail{display:none;color:var(--wh-accent);font-size:12px;}',
			'.dsh-wh-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;}',
			'@media (hover:none){.dsh-wh-touch-detail{display:block;margin:8px 4px 0;}.dsh-wh-card-wrap .dsh-wh-card-preview{display:none!important;}.dsh-wh-card-wrap .dsh-wh-card{height:auto;}}',
			'.dsh-wh-master-profile{border-top:1px solid var(--wh-border-subtle);padding-top:14px;}',
			'.dsh-wh-master-profile>summary{cursor:pointer;color:var(--wh-accent-strong);}',
			'.dsh-wh-profile{display:grid;gap:8px;margin-top:10px;color:var(--wh-text-secondary);line-height:1.65;}',
			'.dsh-wh-profile p,.dsh-wh-profile ul{margin:0;}',
			'.dsh-wh-profile strong{color:var(--wh-accent);}',
			'.dsh-wh-actions{display:flex;gap:10px;flex-wrap:wrap;align-items:center;}',
			'.dsh-wh-toolbar{position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;padding:2px 0;margin-bottom:16px;}',
			'.dsh-wh-toolbar>.dsh-wh-mode-picker,.dsh-wh-toolbar>.dsh-wh-actions{flex-shrink:0;}',
			'.dsh-wh-hall-content{position:relative;z-index:1;display:flex;flex-direction:column;gap:16px;}',
			'.dsh-wh-mode-picker{display:flex;align-items:center;gap:10px;flex-wrap:wrap;color:var(--wh-accent);font-size:12px;letter-spacing:.08em;}',
			'.dsh-wh-mode-picker .dsh-wh-select{min-width:145px;}',
			'.dsh-wh-storage{position:relative;z-index:2;display:flex;flex-direction:column;gap:10px;margin:0 0 18px;padding:15px;border:1px solid var(--wh-border-default);border-radius:10px;background:var(--wh-bg-surface);}',
			'.dsh-wh-storage strong{color:var(--wh-text-heading);font-size:14px;font-weight:500;}',
			'.dsh-wh-storage p{margin:0;color:var(--wh-text-secondary);font-size:12px;line-height:1.5;}',
			'.dsh-wh-storage-row{display:flex;gap:10px;flex-wrap:wrap;}',
			'.dsh-wh-storage-row .dsh-wh-input{min-width:min(100%,280px);}',
			'.dsh-wh-kicker{margin:0 0 6px;letter-spacing:.42em;font-size:12px;color:var(--wh-accent);}',
			'.dsh-wh h1{margin:0;font-size:42px;font-weight:400;letter-spacing:.2em;color:var(--wh-text-heading);animation:dsh-wh-fade .5s ' + EASE + ' both;}',
			'.dsh-wh.is-hall h1{font-size:clamp(32px,4.2vh,46px);font-weight:400;letter-spacing:.32em;}',
			'.dsh-wh-back,.dsh-wh-btn{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:34px;padding:0 12px;border:1px solid var(--wh-border-default);border-radius:9px;background:var(--wh-bg-surface);color:var(--wh-text-primary);font:inherit;font-size:13px;letter-spacing:.05em;white-space:nowrap;cursor:pointer;transition:border-color .25s ' + EASE + ',background .25s ' + EASE + ';}',
			'.dsh-wh-back{box-shadow:inset 0 0 0 3px var(--wh-bg-canvas),inset 0 0 0 4px var(--wh-border-inner);}',
			'.dsh-wh-back:hover,.dsh-wh-btn:hover:not(:disabled){border-color:var(--wh-border-hover);background:var(--wh-bg-surface-2);}',
			'.dsh-wh-btn.is-gold{border-color:var(--wh-border-strong);color:var(--wh-accent-strong);background:var(--wh-accent-soft);}',
			'.dsh-wh-primary{appearance:none;border:1px solid var(--wh-primary-border);background:var(--wh-primary-bg);color:var(--wh-primary-text);font:inherit;font-size:14px;font-weight:600;letter-spacing:.1em;padding:9px 18px;border-radius:8px;cursor:pointer;white-space:nowrap;transition:filter .2s ' + EASE + ',background .2s ' + EASE + ';}',
			'.dsh-wh-primary:hover:not(:disabled){background:var(--wh-primary-bg-hover);}',
			'.dsh-wh-primary:disabled,.dsh-wh-btn:disabled{opacity:.55;cursor:default;}',
			'.dsh-wh-link{appearance:none;border:none;background:none;color:var(--wh-accent);font:inherit;font-size:12px;cursor:pointer;padding:2px 6px;text-decoration:underline;text-underline-offset:3px;}',
			'.dsh-wh-link:hover{color:var(--wh-accent-strong);}',
			'.dsh-wh-error{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:0 0 14px;padding:10px 14px;border-left:2px solid var(--wh-danger-border);border-radius:6px;background:var(--wh-danger-bg);color:var(--wh-danger-text);font-size:13px;}',
			'.dsh-wh-doors{position:relative;z-index:1;display:flex;flex-wrap:wrap;justify-content:center;align-items:stretch;gap:14px;width:100%;max-width:min(100%,1120px);margin:0 auto;}',
			'@keyframes dsh-wh-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}',
			'@keyframes dsh-wh-fade{from{opacity:0}to{opacity:1}}',
			'.dsh-wh-door{appearance:none;position:relative;overflow:hidden;display:block;aspect-ratio:5/8;min-height:0;padding:0;border-radius:12px;border:1px solid var(--wh-door-frame-border);background:var(--wh-door-bg);color:var(--wh-door-ink);font:inherit;cursor:pointer;text-align:center;box-shadow:var(--wh-door-shadow);animation:dsh-wh-rise .6s ' + EASE + ' both;transition:border-color .45s ' + EASE + ',box-shadow .45s ' + EASE + ';}',
			'.dsh-wh-door:hover{border-color:var(--wh-tint);box-shadow:var(--wh-door-hover-shadow);}',
			'.dsh-wh-door-art{position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;object-fit:cover;object-position:center;display:block;transform:scale(1);transition:transform 1.2s ' + EASE + ';}',
			'.dsh-wh-door.is-nuwa .dsh-wh-door-shade{height:100%;background:linear-gradient(180deg,rgba(7,6,5,.28) 0%,rgba(7,6,5,0) 35%,rgba(7,6,5,.08) 55%,rgba(7,6,5,.86) 100%);}',
			'.dsh-wh-door.is-nuwa .dsh-wh-door-copy{top:auto;bottom:calc(clamp(12px,3.6%,16px) + 30px);gap:7px;}',
			'.dsh-wh-door-hit{position:absolute;inset:0;z-index:2;appearance:none;padding:0;border:0;background:transparent;cursor:pointer;}',
			'.dsh-wh-door-hit:focus-visible{outline:2px solid var(--wh-focus-ring);outline-offset:-4px;}',
			'.dsh-wh-nuwa-import{position:absolute;z-index:3;left:50%;bottom:clamp(12px,3.6%,16px);transform:translateX(-50%);box-sizing:border-box;height:22px;display:inline-flex;align-items:center;justify-content:center;appearance:none;padding:0 11px;border:1px solid rgba(203,176,114,.62);border-radius:999px;background:rgba(11,10,8,.84);color:#efe0bc;font-family:var(--wh-font-sans);font-size:10.5px;line-height:1;letter-spacing:.08em;white-space:nowrap;cursor:pointer;transition:border-color .3s ' + EASE + ',background .3s ' + EASE + ';}',
			'.dsh-wh-nuwa-import:hover:not(:disabled){border-color:#f6e7c2;background:#17130d;}',
			'.dsh-wh-nuwa-import:disabled{cursor:progress;opacity:.6;}',
			'.dsh-wh-nuwa-tagline{font-family:var(--wh-font-sans);font-size:11px;line-height:1.35;letter-spacing:.04em;color:rgba(232,222,202,.86);text-shadow:0 1px 6px rgba(7,6,5,.92);max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
			'.dsh-wh-door.is-busy{cursor:progress;opacity:.72;}',
			'.dsh-wh-door:hover .dsh-wh-door-art{transform:scale(1.02);}',
			'.dsh-wh-door-shade{position:absolute;left:0;right:0;top:0;height:100%;background:linear-gradient(180deg,rgba(7,6,5,.16) 0%,rgba(7,6,5,0) 35%,rgba(7,6,5,.10) 56%,rgba(7,6,5,.86) 100%);pointer-events:none;}',
			'.dsh-wh-door-frame{display:none;}',
			'.dsh-wh-door.is-plain{background:var(--wh-door-plain-bg);}',
			'.dsh-wh-door-copy{position:absolute;z-index:1;top:auto;bottom:calc(clamp(12px,3.6%,16px) + 30px);left:12px;right:12px;display:flex;flex-direction:column;align-items:center;gap:7px;pointer-events:none;}',
			'.dsh-wh-hall-state{position:relative;z-index:1;min-height:280px;display:flex;align-items:center;justify-content:center;gap:12px;color:var(--wh-text-secondary);border:1px solid var(--wh-border-subtle);border-radius:12px;background:radial-gradient(circle at 50% 40%,var(--wh-accent-soft),transparent 55%),var(--wh-bg-surface);font-size:14px;letter-spacing:.08em;}',
			'.dsh-wh-hall-state.is-error{min-height:220px;flex-direction:column;gap:16px;}',
			'.dsh-wh-hall-state-seal{width:34px;height:34px;border:1px solid var(--wh-border-strong);border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--wh-accent);animation:dsh-wh-fade .7s ' + EASE + ' infinite alternate;}',
			'.dsh-wh-seal{position:absolute;z-index:2;top:clamp(14px,5.2%,22px);left:50%;transform:translateX(-50%);pointer-events:none;width:clamp(26px,2.4vw,32px);height:clamp(26px,2.4vw,32px);border-radius:50%;border:1px solid var(--wh-tint);box-shadow:0 0 0 2.5px var(--wh-door-seal-bg),0 0 0 3.5px color-mix(in srgb,var(--wh-tint) 65%,transparent);display:flex;align-items:center;justify-content:center;font-size:clamp(12px,1.1vw,14px);color:var(--wh-tint);background:var(--wh-door-seal-bg);}',
			'.dsh-wh-door-name{font-size:clamp(16px,1.5vw,20px);letter-spacing:.28em;line-height:1;color:var(--wh-door-ink);text-indent:.28em;text-shadow:0 1px 10px rgba(7,6,5,.92);}',
			/* 浅色主题 7 领域卡：宣纸七色矿物淡彩藏书票（仅 [data-theme=light]） */
			'.dsh-wh-door-meta{position:absolute;z-index:1;left:12px;right:12px;bottom:clamp(12px,3.6%,16px);display:flex;justify-content:center;align-items:center;pointer-events:none;}',
			'.dsh-wh-door-sub{font-family:var(--wh-font-sans);font-size:11px;line-height:1.35;letter-spacing:.04em;color:rgba(232,222,202,.82);text-shadow:0 1px 6px rgba(7,6,5,.92);max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
			'.dsh-wh-door-count{box-sizing:border-box;height:22px;display:inline-flex;align-items:center;justify-content:center;font-family:var(--wh-font-sans);font-size:10.5px;line-height:1;letter-spacing:.08em;padding:0 11px;border-radius:999px;background:color-mix(in srgb,var(--wh-tint) 14%,rgba(11,10,8,.82));border:1px solid color-mix(in srgb,var(--wh-tint) 42%,transparent);color:color-mix(in srgb,var(--wh-tint) 82%,#f5ecda);}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa){background:var(--wh-d-aura,none),var(--wh-d-bg,linear-gradient(180deg,#fdfbf5 0%,#f5efe4 100%));border:1px solid var(--wh-d-border,#c8b080);color:var(--wh-d-title,#1e1811);box-shadow:inset 0 1px 0 rgba(255,253,248,.85),inset 0 0 28px rgba(138,104,52,.06),0 6px 18px rgba(48,35,18,.09),0 1px 2px rgba(48,35,18,.05);transition:border-color .35s ' + EASE + ',box-shadow .35s ' + EASE + ',transform .35s ' + EASE + ';}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa):hover,.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa):focus-visible{border-color:var(--wh-d-border-hover,#7d5618);transform:translateY(-2px);box-shadow:inset 0 1px 0 rgba(255,253,248,.92),inset 0 0 26px var(--wh-d-hover-inset,rgba(196,148,62,.14)),0 12px 26px rgba(48,35,18,.14),0 0 0 1px var(--wh-d-border-hover,#7d5618);outline:none;}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa) .dsh-wh-door-art{object-fit:cover;object-position:center;filter:none;}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa) .dsh-wh-door-shade{height:100%;background:linear-gradient(180deg,rgba(253,250,243,0) 0%,rgba(253,250,243,0) 50%,var(--wh-d-bottom-veil,rgba(249,241,225,.78)) 76%,var(--wh-d-bottom-veil-strong,rgba(248,240,222,.96)) 100%);}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa) .dsh-wh-door-copy{top:auto;bottom:calc(clamp(12px,3.6%,16px) + 30px);gap:7px;}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa) .dsh-wh-seal{background:var(--wh-d-seal-bg,#faf3e3);border-color:var(--wh-d-seal-border,#8b621d);color:var(--wh-d-seal-text,#6b4910);font-weight:500;box-shadow:0 0 0 2.5px var(--wh-d-seal-gap,#fbf7ee),0 0 0 3.5px var(--wh-d-seal-outer,rgba(139,98,29,.44)),0 2px 6px rgba(48,35,18,.08);}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa) .dsh-wh-door-name{color:var(--wh-d-title,#231b11);font-weight:500;text-shadow:0 1px 0 rgba(255,253,248,.85);}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa) .dsh-wh-door-meta{position:absolute;z-index:1;left:12px;right:12px;bottom:clamp(12px,3.6%,16px);display:flex;justify-content:center;align-items:center;pointer-events:none;}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door-sub{font-family:var(--wh-font-sans);font-size:11px;line-height:1.35;letter-spacing:.04em;color:var(--wh-d-sub,#574939);text-shadow:none;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door-count{box-sizing:border-box;height:22px;display:inline-flex;align-items:center;justify-content:center;font-family:var(--wh-font-sans);font-size:10.5px;line-height:1;letter-spacing:.08em;padding:0 11px;border-radius:999px;background:var(--wh-d-count-bg,rgba(139,98,29,.10));border:1px solid var(--wh-d-count-border,rgba(139,98,29,.26));color:var(--wh-d-count-text,#684710);}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa).is-plain{background:var(--wh-d-aura,none),var(--wh-d-bg,linear-gradient(180deg,#fdfbf5 0%,#f5efe4 100%));box-shadow:inset 0 0 0 6px rgba(255,253,248,.45),inset 0 0 0 7px var(--wh-d-border,#c8b080),0 6px 18px rgba(48,35,18,.09);}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door[data-domain="psyche"]{--wh-d-bg:linear-gradient(180deg,#fbf8fd 0%,#f3ebf8 58%,#ebe0f4 100%);--wh-d-aura:radial-gradient(76% 54% at 50% 45%,rgba(148,100,204,.14) 0%,rgba(148,100,204,.03) 62%,transparent 100%);--wh-d-bottom-veil:rgba(244,237,250,.78);--wh-d-bottom-veil-strong:rgba(240,231,248,.96);--wh-d-border:#bda2d6;--wh-d-border-hover:#673d94;--wh-d-hover-inset:rgba(148,100,204,.14);--wh-d-seal-bg:#f7f0fc;--wh-d-seal-gap:#faf6fe;--wh-d-seal-border:#6e439c;--wh-d-seal-outer:rgba(110,67,156,.38);--wh-d-seal-text:#55307d;--wh-d-title:#2a1b38;--wh-d-sub:#57426b;--wh-d-count-bg:rgba(110,67,156,.10);--wh-d-count-border:rgba(110,67,156,.26);--wh-d-count-text:#55307d;}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door[data-domain="cultivation"]{--wh-d-bg:linear-gradient(180deg,#f6fcf8 0%,#e9f6ee 58%,#deefe4 100%);--wh-d-aura:radial-gradient(76% 54% at 50% 45%,rgba(54,152,100,.14) 0%,rgba(54,152,100,.03) 62%,transparent 100%);--wh-d-bottom-veil:rgba(235,247,239,.78);--wh-d-bottom-veil-strong:rgba(227,243,233,.96);--wh-d-border:#8ec2a3;--wh-d-border-hover:#256b48;--wh-d-hover-inset:rgba(54,152,100,.14);--wh-d-seal-bg:#edf8f1;--wh-d-seal-gap:#f5fbf7;--wh-d-seal-border:#28734d;--wh-d-seal-outer:rgba(40,115,77,.38);--wh-d-seal-text:#1f5c3d;--wh-d-title:#162d21;--wh-d-sub:#385947;--wh-d-count-bg:rgba(40,115,77,.10);--wh-d-count-border:rgba(40,115,77,.26);--wh-d-count-text:#1f5c3d;}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door[data-domain="management"]{--wh-d-bg:linear-gradient(180deg,#fdf8f7 0%,#f9ecea 58%,#f3dfdc 100%);--wh-d-aura:radial-gradient(76% 54% at 50% 45%,rgba(184,74,64,.13) 0%,rgba(184,74,64,.03) 62%,transparent 100%);--wh-d-bottom-veil:rgba(250,238,236,.78);--wh-d-bottom-veil-strong:rgba(246,230,227,.96);--wh-d-border:#d49d97;--wh-d-border-hover:#91342c;--wh-d-hover-inset:rgba(184,74,64,.13);--wh-d-seal-bg:#fcf0ee;--wh-d-seal-gap:#fdf6f5;--wh-d-seal-border:#96372e;--wh-d-seal-outer:rgba(150,55,46,.38);--wh-d-seal-text:#782821;--wh-d-title:#341816;--wh-d-sub:#66403c;--wh-d-count-bg:rgba(150,55,46,.10);--wh-d-count-border:rgba(150,55,46,.26);--wh-d-count-text:#782821;}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door[data-domain="wealth"]{--wh-d-bg:linear-gradient(180deg,#fdfbf4 0%,#f8f0dc 58%,#f1e4c4 100%);--wh-d-aura:radial-gradient(76% 54% at 50% 45%,rgba(196,148,46,.16) 0%,rgba(196,148,46,.03) 62%,transparent 100%);--wh-d-bottom-veil:rgba(249,241,222,.78);--wh-d-bottom-veil-strong:rgba(246,235,208,.96);--wh-d-border:#cfb272;--wh-d-border-hover:#855b14;--wh-d-hover-inset:rgba(196,148,46,.15);--wh-d-seal-bg:#fbf3df;--wh-d-seal-gap:#fdf8ec;--wh-d-seal-border:#8f6317;--wh-d-seal-outer:rgba(143,99,23,.42);--wh-d-seal-text:#6e4b0e;--wh-d-title:#2a200d;--wh-d-sub:#5e4c2c;--wh-d-count-bg:rgba(143,99,23,.10);--wh-d-count-border:rgba(143,99,23,.28);--wh-d-count-text:#6e4b0e;}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door[data-domain="craft"]{--wh-d-bg:linear-gradient(180deg,#f6fafe 0%,#e9f2fb 58%,#dce9f7 100%);--wh-d-aura:radial-gradient(76% 54% at 50% 45%,rgba(48,118,196,.14) 0%,rgba(48,118,196,.03) 62%,transparent 100%);--wh-d-bottom-veil:rgba(235,244,252,.78);--wh-d-bottom-veil-strong:rgba(225,238,250,.96);--wh-d-border:#8eb3da;--wh-d-border-hover:#21558c;--wh-d-hover-inset:rgba(48,118,196,.14);--wh-d-seal-bg:#edf4fc;--wh-d-seal-gap:#f5f9fe;--wh-d-seal-border:#265d96;--wh-d-seal-outer:rgba(38,93,150,.38);--wh-d-seal-text:#1c4978;--wh-d-title:#152538;--wh-d-sub:#38506b;--wh-d-count-bg:rgba(38,93,150,.10);--wh-d-count-border:rgba(38,93,150,.26);--wh-d-count-text:#1c4978;}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door[data-domain="parenting"]{--wh-d-bg:linear-gradient(180deg,#fef9f4 0%,#fbeddf 58%,#f6e1cc 100%);--wh-d-aura:radial-gradient(76% 54% at 50% 45%,rgba(218,118,36,.15) 0%,rgba(218,118,36,.03) 62%,transparent 100%);--wh-d-bottom-veil:rgba(252,240,228,.78);--wh-d-bottom-veil-strong:rgba(249,232,214,.96);--wh-d-border:#dca676;--wh-d-border-hover:#9e4e14;--wh-d-hover-inset:rgba(218,118,36,.15);--wh-d-seal-bg:#fdf2e7;--wh-d-seal-gap:#fef7f0;--wh-d-seal-border:#a85316;--wh-d-seal-outer:rgba(168,83,22,.40);--wh-d-seal-text:#853f0e;--wh-d-title:#341e0d;--wh-d-sub:#69472c;--wh-d-count-bg:rgba(168,83,22,.10);--wh-d-count-border:rgba(168,83,22,.28);--wh-d-count-text:#853f0e;}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door[data-domain="metaphysics"]{--wh-d-bg:linear-gradient(180deg,#f5fbfb 0%,#e7f4f5 58%,#daecee 100%);--wh-d-aura:radial-gradient(76% 54% at 50% 45%,rgba(48,142,150,.14) 0%,rgba(48,142,150,.03) 62%,transparent 100%);--wh-d-bottom-veil:rgba(233,245,246,.78);--wh-d-bottom-veil-strong:rgba(223,240,242,.96);--wh-d-border:#8dbcc0;--wh-d-border-hover:#23646b;--wh-d-hover-inset:rgba(48,142,150,.14);--wh-d-seal-bg:#ecf7f8;--wh-d-seal-gap:#f4fbfb;--wh-d-seal-border:#286c73;--wh-d-seal-outer:rgba(40,108,115,.38);--wh-d-seal-text:#1d545a;--wh-d-title:#152c2e;--wh-d-sub:#38595c;--wh-d-count-bg:rgba(40,108,115,.10);--wh-d-count-border:rgba(40,108,115,.26);--wh-d-count-text:#1d545a;}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door.is-nuwa{border:1px solid #c8b080;background:linear-gradient(180deg,#fdfbf5 0%,#f5efe4 100%);box-shadow:inset 0 1px 0 rgba(255,253,248,.85),0 6px 18px rgba(48,35,18,.09),0 1px 2px rgba(48,35,18,.05);}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door.is-nuwa .dsh-wh-door-shade{height:100%;background:linear-gradient(180deg,rgba(253,250,243,0) 0%,rgba(253,250,243,0) 56%,rgba(249,241,225,.72) 80%,rgba(248,240,222,.96) 100%);}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door.is-nuwa .dsh-wh-door-name{color:#3a2a12;text-shadow:0 1px 0 rgba(255,253,248,.85);}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door.is-nuwa .dsh-wh-nuwa-tagline{color:#6b4910;text-shadow:none;}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door.is-nuwa .dsh-wh-seal{background:#faf3e3;border-color:#8b621d;color:#6b4910;box-shadow:0 0 0 2.5px #fbf7ee,0 0 0 3.5px rgba(139,98,29,.44),0 2px 6px rgba(48,35,18,.08);}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door.is-nuwa .dsh-wh-nuwa-import{background:rgba(251,248,241,.94);color:#7d5618;border:1px solid rgba(140,104,40,.55);box-shadow:0 2px 8px rgba(48,35,18,.10);}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door.is-nuwa .dsh-wh-nuwa-import:hover:not(:disabled){background:#fdfaf3;color:#6b4910;border-color:#7d5618;}',
			'@media (prefers-reduced-motion:reduce){.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa):hover,.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa):focus-visible{transform:none;}}',
			'.dsh-wh-grid{position:relative;z-index:1;display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px;}',
			'.dsh-wh-card{appearance:none;text-align:center;border:1px solid var(--wh-border-strong);background:var(--wh-bg-surface);color:inherit;font:inherit;padding:22px 16px 18px;border-radius:14px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;box-shadow:inset 0 0 0 6px var(--wh-bg-surface),inset 0 0 0 7px var(--wh-border-inner),var(--wh-shadow-sm);animation:dsh-wh-rise .5s ' + EASE + ' both;transition:border-color .35s ' + EASE + ',box-shadow .35s ' + EASE + ';}',
			'.dsh-wh-card:hover{border-color:var(--wh-border-hover);box-shadow:inset 0 0 0 6px var(--wh-bg-surface),inset 0 0 0 7px var(--wh-border-hover),var(--wh-shadow-md);}',
			'.dsh-wh-medallion{width:112px;height:112px;border-radius:50%;overflow:hidden;flex-shrink:0;box-shadow:0 0 0 1px var(--wh-medallion-ring-inner),0 0 0 4px var(--wh-medallion-gap),0 0 0 5px var(--wh-medallion-ring-outer),var(--wh-medallion-shadow);background:var(--wh-medallion-bg);}',
			'.dsh-wh-medallion.is-lg{width:88px;height:88px;}',
			'.dsh-wh-face{width:100%;height:100%;object-fit:cover;display:block;}',
			'.dsh-wh-name{font-size:22px;letter-spacing:.12em;color:var(--wh-text-heading);}',
			'.dsh-wh-stat{font-size:12px;color:var(--wh-text-secondary);letter-spacing:.06em;}',
			'.dsh-wh-card-counts{margin-top:auto;padding-top:8px;min-height:18px;line-height:18px;}',
			'.dsh-wh-card-description{display:-webkit-box;width:100%;overflow:hidden;-webkit-box-orient:vertical;-webkit-line-clamp:3;text-align:left;font-size:12px;line-height:1.55;color:var(--wh-text-secondary);}',
			'.dsh-wh-card-description strong{color:var(--wh-accent);font-weight:500;}',
			'.dsh-wh-council{position:relative;z-index:1;display:flex;flex-direction:column;gap:18px;animation:dsh-wh-fade .35s ' + EASE + ' both;}',
			'.dsh-wh-council-lead{margin:0;color:var(--wh-text-secondary);font-size:14px;line-height:1.7;}',
			'.dsh-wh-council-heading{margin:4px 0 0;color:var(--wh-text-heading);font-size:18px;font-weight:500;letter-spacing:.12em;}',
			'.dsh-wh-council-domain{display:flex;flex-direction:column;gap:10px;}',
			'.dsh-wh-council-domain-title{margin:0;color:var(--wh-accent);font-size:14px;font-weight:500;letter-spacing:.16em;}',
			'.dsh-wh-council-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(245px,1fr));gap:10px;}',
			'.dsh-wh-council-person{position:relative;appearance:none;display:flex;align-items:center;gap:12px;min-width:0;text-align:left;border:1px solid var(--wh-border-subtle);background:var(--wh-bg-surface);color:inherit;font:inherit;padding:10px 34px 10px 12px;border-radius:10px;cursor:pointer;transition:border-color .25s ' + EASE + ',background .25s ' + EASE + ';}',
			'.dsh-wh-council-person:hover:not(:disabled){border-color:var(--wh-border-hover);background:var(--wh-bg-surface-2);}',
			'.dsh-wh-council-person.is-selected{border-color:var(--wh-accent);background:var(--wh-accent-soft);box-shadow:inset 0 0 0 1px var(--wh-border-inner);}',
			'.dsh-wh-council-person:disabled{opacity:.5;cursor:default;}',
			'.dsh-wh-council-face{width:42px;height:42px;flex:0 0 42px;border-radius:50%;overflow:hidden;border:1px solid var(--wh-border-strong);}',
			'.dsh-wh-council-copy{display:flex;flex-direction:column;gap:3px;min-width:0;}',
			'.dsh-wh-council-copy strong{color:var(--wh-text-heading);font-size:14px;font-weight:500;}',
			'.dsh-wh-council-copy span{color:var(--wh-text-muted);font-size:11px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}',
			'.dsh-wh-council-mark{position:absolute;right:12px;top:50%;transform:translateY(-50%);color:var(--wh-accent);font-size:17px;}',
			'.dsh-wh-council-composer{display:flex;flex-direction:column;gap:10px;border:1px solid var(--wh-border-default);background:var(--wh-bg-surface);border-radius:12px;padding:16px;}',
			'.dsh-wh-council-label{color:var(--wh-text-heading);font-size:14px;letter-spacing:.08em;}',
			'.dsh-wh-council-selected{margin:0;color:var(--wh-accent);font-size:12px;}',
			'.dsh-wh-council-footer{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap;}',
			'.dsh-wh-desk{position:relative;z-index:1;display:flex;flex-direction:column;gap:18px;animation:dsh-wh-fade .35s ' + EASE + ' both;}',
			'.dsh-wh-hero{border:1px solid var(--wh-border-strong);background:var(--wh-bg-surface-elevated);border-radius:14px;padding:20px 22px;display:flex;flex-direction:column;gap:16px;box-shadow:inset 0 0 0 5px var(--wh-bg-surface-elevated),inset 0 0 0 6px var(--wh-border-inner);}',
			'.dsh-wh-hero-id{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:20px;align-items:center;}',
			'.dsh-wh-hero-meta{display:flex;flex-direction:column;gap:6px;min-width:0;}',
			'.dsh-wh-hero-line{margin:0;font-size:16px;line-height:1.6;color:var(--wh-text-heading);}',
			'.dsh-wh-hero-summary{margin:0;font-size:13px;line-height:1.6;color:var(--wh-text-secondary);}',
			'.dsh-wh-hero-summary.is-help strong{color:var(--wh-accent);font-weight:500;}',
			'.dsh-wh-hero-counts{margin:0;font-size:12px;letter-spacing:.08em;color:var(--wh-text-secondary);}',
			'.dsh-wh-composer{display:flex;flex-direction:column;gap:10px;padding-top:12px;border-top:1px solid var(--wh-border-subtle);}',
			'.dsh-wh-composer-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;}',
			'.dsh-wh-input{flex:1;min-width:220px;box-sizing:border-box;border:1px solid var(--wh-border-input);background:var(--wh-bg-input);color:var(--wh-text-heading);font:inherit;font-size:14px;padding:10px 12px;border-radius:8px;outline:none;}',
			'.dsh-wh-input::placeholder,.dsh-wh-textarea::placeholder{color:var(--wh-text-placeholder);}',
			'.dsh-wh-input:focus{border-color:var(--wh-border-hover);}',
			'.dsh-wh-ctx-bar{display:flex;gap:14px;align-items:center;flex-wrap:wrap;font-size:12px;color:var(--wh-text-secondary);}',
			'.dsh-wh-check{display:inline-flex;align-items:center;gap:6px;cursor:pointer;color:var(--wh-text-primary);}',
			'.dsh-wh-check.is-muted{color:var(--wh-text-muted);cursor:default;}',
			'.dsh-wh-ctx-pills{color:var(--wh-accent);display:inline-flex;align-items:center;gap:6px;}',
			'.dsh-wh-ctx-hint{margin:0;font-size:12px;color:var(--wh-text-muted);}',
			'.dsh-wh-tabs{display:flex;gap:8px;border-bottom:1px solid var(--wh-border-subtle);padding-bottom:8px;flex-wrap:wrap;}',
			'.dsh-wh-tab{appearance:none;border:1px solid transparent;background:transparent;color:var(--wh-text-secondary);font:inherit;font-size:14px;letter-spacing:.1em;padding:8px 14px;border-radius:8px;cursor:pointer;transition:all .25s ' + EASE + ';}',
			'.dsh-wh-tab:hover{color:var(--wh-text-heading);background:var(--wh-accent-soft);}',
			'.dsh-wh-tab.is-on{border-color:var(--wh-border-strong);background:var(--wh-bg-surface-2);color:var(--wh-accent-strong);}',
			'.dsh-wh-split{display:grid;grid-template-columns:300px minmax(0,1fr);gap:16px;align-items:start;}',
			'.dsh-wh-list{display:flex;flex-direction:column;gap:10px;max-height:66vh;overflow:auto;padding-right:4px;}',
			'.dsh-wh-item{border:1px solid var(--wh-border-subtle);background:var(--wh-bg-surface);border-radius:10px;padding:12px 14px;cursor:pointer;display:flex;flex-direction:column;gap:6px;transition:border-color .25s ' + EASE + ',background .25s ' + EASE + ';}',
			'.dsh-wh-item:hover{border-color:var(--wh-border-default);background:var(--wh-bg-surface-2);}',
			'.dsh-wh-item.is-active{border-color:var(--wh-accent);background:var(--wh-bg-surface-2);}',
			'.dsh-wh-item-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;}',
			'.dsh-wh-item-title{font-size:14px;font-weight:600;color:var(--wh-text-heading);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
			'.dsh-wh-item-date{font-size:11px;color:var(--wh-text-muted);white-space:nowrap;flex-shrink:0;}',
			'.dsh-wh-item-preview{margin:0;font-size:12px;line-height:1.5;color:var(--wh-text-secondary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}',
			'.dsh-wh-item-foot{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:2px;}',
			'.dsh-wh-tag{font-size:11px;color:var(--wh-text-secondary);border:1px solid var(--wh-border-subtle);border-radius:999px;padding:2px 8px;background:var(--wh-bg-surface-2);}',
			'.dsh-wh-pin{margin-left:auto;appearance:none;border:1px solid var(--wh-border-default);background:transparent;color:var(--wh-text-secondary);font:inherit;font-size:11px;padding:2px 8px;border-radius:999px;cursor:pointer;}',
			'.dsh-wh-pin.is-on{border-color:var(--wh-accent);background:var(--wh-accent-soft-strong);color:var(--wh-accent-strong);}',
			'.dsh-wh-reader{border:1px solid var(--wh-border-default);background:var(--wh-bg-surface);border-radius:12px;padding:20px 22px;min-height:360px;max-height:66vh;overflow:auto;}',
			'.dsh-wh-doc{display:flex;flex-direction:column;gap:14px;}',
			'.dsh-wh-reader-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;padding-bottom:12px;border-bottom:1px solid var(--wh-border-subtle);}',
			'.dsh-wh-title-row{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;}',
			'.dsh-wh-rename-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;}',
			'.dsh-wh-reader-title{margin:0;font-size:20px;font-weight:500;color:var(--wh-text-heading);letter-spacing:.04em;}',
			'.dsh-wh-reader-path{margin:4px 0 0;font-size:12px;color:var(--wh-text-muted);word-break:break-all;}',
			'.dsh-wh-reader-btns{display:flex;gap:8px;flex-wrap:wrap;align-items:center;}',
			'.dsh-wh-opening{border:1px solid var(--wh-border-subtle);border-radius:8px;padding:8px 12px;background:var(--wh-bg-canvas);font-size:12px;color:var(--wh-text-muted);}',
			'.dsh-wh-opening summary{cursor:pointer;color:var(--wh-text-secondary);}',
			'.dsh-wh-pre{margin:8px 0 0;white-space:pre-wrap;word-break:break-word;font-family:var(--wh-font-mono);font-size:11px;line-height:1.55;color:var(--wh-text-muted);}',
			'.dsh-wh-chat{display:flex;flex-direction:column;gap:14px;}',
			'.dsh-wh-chat-layout{position:relative;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr);gap:20px;align-items:stretch;height:100%;min-height:0;min-width:0;overflow:hidden;}',
			'.dsh-wh-chat-layout.has-editor{grid-template-columns:minmax(0,1fr) minmax(0,1fr);}',
			'.dsh-wh-chat-layout>.dsh-wh-save-editor{height:100%;min-height:0;min-width:0;box-sizing:border-box;overflow:auto;}',
			'.dsh-wh-save-editor-heading{display:flex;justify-content:space-between;align-items:center;gap:10px;}',
			'.dsh-wh-save-editor>*{flex-shrink:0;}',
			'.dsh-wh-save-editor .dsh-wh-input{flex:0 0 auto;min-width:0;width:100%;}',
			'.dsh-wh-save-editor .dsh-wh-textarea{flex:1 1 0;box-sizing:border-box;min-height:0;max-height:none;resize:none;width:100%;overflow:auto;}',
			'.dsh-wh-reasoning{padding:12px 14px;border:1px dashed var(--wh-border-default);border-radius:9px;background:var(--wh-bg-surface-2);margin-bottom:12px;}',
			'.dsh-wh-reasoning summary{cursor:pointer;color:var(--wh-text-secondary);margin-bottom:8px;}',
			'.dsh-wh-reasoning .dsh-wh-md{font-size:13px;color:var(--wh-text-secondary);}',
			'.dsh-wh-answer-label{display:block;font-size:12px;color:var(--wh-accent);margin-bottom:8px;}',
			'@media(max-width:900px){.dsh-wh-chat-layout{gap:12px;}.dsh-wh-master-tools{margin-left:0;}}',
			'.dsh-wh-inline-chat{position:relative;z-index:1;display:flex;flex-direction:column;gap:14px;height:100%;min-height:0;min-width:0;overflow:hidden;animation:dsh-wh-fade .3s ' + EASE + ' both;}',
			'.dsh-wh-inline-chat>*{flex-shrink:0;}',
			'.dsh-wh-inline-chat>.dsh-wh-inline-import{flex:0 1 auto;min-height:0;max-height:45%;overflow:auto;}',
			'.dsh-wh-inline-meta{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:11px 14px;border:1px solid var(--wh-border-subtle);border-radius:9px;background:var(--wh-bg-surface);color:var(--wh-text-secondary);font-size:12px;}',
			'.dsh-wh-inline-meta strong{color:var(--wh-accent);font-weight:500;letter-spacing:.08em;}',
			'.dsh-wh-inline-messages{display:flex;flex-direction:column;flex:1 1 0;gap:12px;min-height:0;max-height:none;overflow:auto;padding:3px 4px 8px;scroll-behavior:smooth;}',
			'.dsh-wh-inline-messages>*{flex-shrink:0;}',
			'.dsh-wh-inline-msg{width:100%;box-sizing:border-box;border:1px solid var(--wh-border-subtle);border-radius:12px;padding:14px 16px;background:var(--wh-bg-surface);}',
			'.dsh-wh-inline-msg.is-user{align-self:flex-end;width:min(88%,720px);background:var(--wh-bg-surface-2);border-color:var(--wh-border-default);}',
			'.dsh-wh-inline-msg.is-expert{background:var(--wh-bg-expert-msg);}',
			'.dsh-wh-inline-thinking{align-self:flex-start;border:1px solid var(--wh-border-subtle);border-radius:999px;padding:8px 12px;background:var(--wh-bg-expert-msg);color:var(--wh-text-muted);font-size:12px;animation:dsh-wh-fade .8s ' + EASE + ' infinite alternate;}',
			'.dsh-wh-save-actions,.dsh-wh-save-editor-foot{display:flex;gap:8px;align-items:center;flex-wrap:wrap;}',
			'.dsh-wh-save-editor{display:flex;flex-direction:column;gap:10px;padding:14px;border:1px solid var(--wh-border-default);border-radius:10px;background:var(--wh-bg-surface);}',
			'.dsh-wh-save-editor strong{color:var(--wh-text-heading);font-size:14px;font-weight:500;}',
			'.dsh-wh-save-editor-foot{justify-content:flex-end;}',
			'.dsh-wh-inline-composer{position:sticky;bottom:0;display:flex;flex-direction:column;gap:9px;padding:12px;border:1px solid var(--wh-border-default);border-radius:12px;background:var(--wh-bg-composer);box-shadow:var(--wh-shadow-composer);}',
			'.dsh-wh-inline-composer .dsh-wh-textarea{min-height:74px;max-height:220px;resize:vertical;}',
			'.dsh-wh-inline-send{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;}',
			'.dsh-wh-inline-note{margin:0;color:var(--wh-text-secondary);font-size:12px;}',
			'.dsh-wh-msg{border-radius:10px;padding:14px 16px;border:1px solid var(--wh-border-subtle);}',
			'.dsh-wh-msg.is-user{background:var(--wh-bg-surface-2);border-color:var(--wh-border-default);}',
			'.dsh-wh-msg.is-master{background:var(--wh-bg-expert-msg);border-color:var(--wh-border-subtle);}',
			'.dsh-wh-msg-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:12px;letter-spacing:.1em;}',
			'.dsh-wh-msg-who{color:var(--wh-accent);font-weight:600;}',
			'.dsh-wh-msg-time{color:var(--wh-text-muted);}',
			'.dsh-wh-md{font-family:var(--wh-font-sans);font-size:14px;line-height:1.78;color:var(--wh-text-body);}',
			'.dsh-wh-md p{margin:0 0 10px;}.dsh-wh-md p:last-child{margin-bottom:0;}',
			'.dsh-wh-md h2,.dsh-wh-md h3,.dsh-wh-md h4{margin:16px 0 8px;color:var(--wh-text-heading);font-weight:600;line-height:1.4;}',
			'.dsh-wh-md h2{font-size:16px;border-bottom:1px solid var(--wh-border-subtle);padding-bottom:4px;}.dsh-wh-md h3{font-size:15px;}',
			'.dsh-wh-md blockquote{margin:10px 0;padding:8px 12px;border-left:2px solid var(--wh-accent);background:var(--wh-blockquote-bg);color:var(--wh-blockquote-text);}',
			'.dsh-wh-md ul,.dsh-wh-md ol{margin:8px 0 10px;padding-left:20px;}.dsh-wh-md li{margin:4px 0;}',
			'.dsh-wh-md strong{color:var(--wh-text-heading);}',
			'.dsh-wh-md code{font-family:var(--wh-font-mono);font-size:12px;background:var(--wh-code-bg);padding:1px 5px;border-radius:4px;color:var(--wh-code-text);}',
			'.dsh-wh-md hr{border:none;border-top:1px solid var(--wh-border-subtle);margin:14px 0;}',
			'.dsh-wh-wikilink{color:var(--wh-accent);border-bottom:1px dashed var(--wh-border-strong);}',
			'.dsh-wh-memory-box{border:1px solid var(--wh-border-default);background:var(--wh-bg-surface);border-radius:12px;padding:20px 22px;display:flex;flex-direction:column;gap:12px;}',
			'.dsh-wh-textarea{width:100%;box-sizing:border-box;resize:vertical;border:1px solid var(--wh-border-input);background:var(--wh-bg-input);color:var(--wh-text-primary);font-family:var(--wh-font-sans);font-size:14px;line-height:1.7;padding:12px 14px;border-radius:10px;outline:none;}',
			'.dsh-wh-textarea:focus{border-color:var(--wh-border-hover);}',
			'.dsh-wh-notice{margin:0;font-size:12px;color:var(--wh-success-text);}',
			'.dsh-wh-empty,.dsh-wh-empty-box{color:var(--wh-text-muted);font-size:14px;line-height:1.6;}',
			'.dsh-wh-empty-box{border:1px dashed var(--wh-border-default);border-radius:12px;padding:26px 20px;text-align:center;background:var(--wh-bg-surface);}',
			'.dsh-wh-archive{position:relative;z-index:1;display:flex;flex-direction:column;gap:16px;animation:dsh-wh-fade .35s ' + EASE + ' both;}',
			'.dsh-wh-archive-lead{margin:0;font-size:13px;color:var(--wh-text-secondary);}',
			'.dsh-wh-filter-group{display:flex;gap:6px;flex-wrap:wrap;}',
			'.dsh-wh-chip{appearance:none;border:1px solid var(--wh-border-default);background:var(--wh-bg-surface);color:var(--wh-text-secondary);font:inherit;font-size:12px;padding:7px 12px;border-radius:999px;cursor:pointer;}',
			'.dsh-wh-chip:hover{border-color:var(--wh-border-hover);color:var(--wh-text-heading);}',
			'.dsh-wh-chip.is-on{border-color:var(--wh-accent);background:var(--wh-accent-soft-strong);color:var(--wh-accent-strong);font-weight:500;}',
			'.dsh-wh-select{appearance:none;-webkit-appearance:none;box-sizing:border-box;height:34px;line-height:32px;padding:0 28px 0 8px;border:1px solid var(--wh-border-input);border-radius:9px;background-color:var(--wh-bg-input);background-image:url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 12 12%22 fill=%22none%22%3E%3Cpath d=%22M3 4.5L6 7.5L9 4.5%22 stroke=%22%23c9b794%22 stroke-width=%221.4%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 8px center;background-size:12px 12px;color:var(--wh-text-primary);font:inherit;font-size:13px;cursor:pointer;transition:border-color .2s ' + EASE + ',background-color .2s ' + EASE + ';}',
			'.dsh-wh-select:hover{border-color:var(--wh-border-hover);}',
			'.dsh-wh[data-theme="light"] .dsh-wh-select{background-image:url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 12 12%22 fill=%22none%22%3E%3Cpath d=%22M3 4.5L6 7.5L9 4.5%22 stroke=%22%236e542a%22 stroke-width=%221.4%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22/%3E%3C/svg%3E");}',
			'.dsh-wh-timeline{display:flex;flex-direction:column;gap:10px;}',
			'.dsh-wh-row-card{border:1px solid var(--wh-border-subtle);background:var(--wh-bg-surface);border-radius:12px;padding:14px 16px;display:flex;justify-content:space-between;align-items:flex-start;gap:14px;transition:border-color .25s ' + EASE + ',background .25s ' + EASE + ';}',
			'.dsh-wh-row-card:hover{border-color:var(--wh-border-hover);background:var(--wh-bg-surface-2);}',
			'.dsh-wh-row-main{appearance:none;border:0;background:transparent;color:inherit;font:inherit;text-align:left;padding:0;min-width:0;flex:1;display:flex;flex-direction:column;gap:6px;cursor:pointer;}',
			'.dsh-wh-row-head{display:flex;justify-content:space-between;align-items:center;gap:10px;}',
			'.dsh-wh-row-context{min-width:0;display:flex;align-items:center;flex-wrap:wrap;gap:7px;}',
			'.dsh-wh-row-main .dsh-wh-item-title{display:block;max-width:100%;white-space:normal;overflow-wrap:anywhere;}',
			'.dsh-wh-row-ops{display:flex;gap:8px;align-items:center;justify-content:flex-end;flex-shrink:0;flex-wrap:wrap;}',
			'.dsh-wh-btn.is-danger{border-color:var(--wh-danger-border);color:var(--wh-danger-text);}',
			'.dsh-wh-btn.is-danger:hover{border-color:var(--wh-danger-text);background:var(--wh-danger-bg);}',
			'.dsh-wh-badge{font-size:11px;padding:2px 7px;border-radius:4px;flex-shrink:0;}',
			'.dsh-wh-badge.is-session{background:var(--wh-badge-session-bg);color:var(--wh-badge-session-text);}',
			'.dsh-wh-badge.is-note{background:var(--wh-badge-note-bg);color:var(--wh-badge-note-text);}',
			'.dsh-wh-badge-master{font-size:12px;color:var(--wh-accent);flex-shrink:0;}',
			'.dsh-wh.is-master-page,.dsh-wh.is-conversation{padding:16px 24px 24px;isolation:isolate;scroll-padding-top:110px;}',
			'.dsh-wh-page-heading{position:relative;z-index:3;}',
			'.dsh-wh-page-heading.is-pinned{position:sticky;top:0;z-index:10;background:var(--wh-bg-canvas);padding-bottom:10px;margin-bottom:12px;border-bottom:1px solid var(--wh-border-default);box-shadow:0 -20px 0 var(--wh-bg-canvas);isolation:isolate;}',
			'.dsh-wh-page-heading.is-pinned .dsh-wh-navigation{margin-bottom:8px;gap:8px;font-size:12px;}',
			'.dsh-wh-page-heading.is-pinned .dsh-wh-top{margin:0;align-items:center;gap:10px;}',
			'.dsh-wh-page-heading.is-pinned .dsh-wh-kicker{display:none;}',
			'.dsh-wh-page-heading.is-pinned h1{font-size:26px;line-height:1.3;letter-spacing:.08em;margin:0;animation:none;transform:none;}',
			'.dsh-wh-page-heading.is-pinned .dsh-wh-btn{font-size:12px;padding:6px 10px;}',
			'.dsh-wh.is-master-page .dsh-wh-desk{gap:12px;}',
			'.dsh-wh.is-master-page .dsh-wh-hero{padding:12px 14px;gap:10px;border-radius:10px;box-shadow:inset 0 0 0 3px var(--wh-bg-surface-elevated),inset 0 0 0 4px var(--wh-border-inner);}',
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
			'.dsh-wh-update-banner{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:10px 14px;margin-bottom:14px;border-radius:10px;background:var(--wh-warning-bg);border:1px solid var(--wh-warning-border);color:var(--wh-warning-text);font-size:13px;}',
			'.dsh-wh-update-banner-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}.dsh-wh-update-banner-actions a{text-decoration:none;}',
			'.dsh-wh-version-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:13px;color:var(--wh-text-heading);}',
			'.dsh-wh-version-card{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-radius:8px;background:var(--wh-warning-bg);border:1px solid var(--wh-warning-border);}',
			'.dsh-wh-version-title{margin:0;font-size:13px;font-weight:600;color:var(--wh-warning-text);}',
			'.dsh-wh-version-hint{margin:0;font-size:12px;line-height:1.55;color:var(--wh-text-secondary);}',
			'.dsh-wh-update-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:4px;}',
			'.dsh-wh-update-manual{display:flex;flex-direction:column;gap:8px;margin-top:8px;}',
			'.dsh-wh-update-cmd{display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-radius:8px;background:var(--wh-bg-surface-2);border:1px solid var(--wh-border-subtle);}',
			'.dsh-wh-update-code{display:block;white-space:pre-wrap;word-break:break-word;font-size:11px;line-height:1.5;color:var(--wh-code-text);font-family:var(--wh-font-mono);}',
			/* ─── 动效强化：门牌、卡片、弹层与反馈 ─── */
			'@keyframes dsh-wh-rise{from{opacity:0;transform:translateY(22px) scale(.96)}to{opacity:1;transform:none}}',
			'@keyframes dsh-wh-rise-soft{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}',
			'@keyframes dsh-wh-pop{from{opacity:0;transform:translateY(8px) scale(.94)}to{opacity:1;transform:none}}',
			'@keyframes dsh-wh-msg-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}',
			'@keyframes dsh-wh-modal-in{from{opacity:0;transform:translateY(18px) scale(.965)}to{opacity:1;transform:none}}',
			'@keyframes dsh-wh-backdrop-in{from{opacity:0}to{opacity:1}}',
			'@keyframes dsh-wh-toast-in{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}',
			'@keyframes dsh-wh-banner-in{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:none}}',
			'@keyframes dsh-wh-sheen{from{transform:translateX(-130%) skewX(-18deg)}to{transform:translateX(260%) skewX(-18deg)}}',
			'@keyframes dsh-wh-glow-pulse{0%,100%{opacity:.55;transform:scale(1)}50%{opacity:1;transform:scale(1.12)}}',
			'.dsh-wh-doors>.dsh-wh-door{flex:0 0 auto;min-width:0;box-sizing:border-box;}',
			'.dsh-wh-door{transform:translateY(0) scale(1);animation-fill-mode:backwards;transition:border-color .45s ' + EASE + ',box-shadow .45s ' + EASE + ',transform .45s ' + EASE + ';}',
			'.dsh-wh-door::after{content:"";position:absolute;inset:-20% -45%;z-index:2;pointer-events:none;background:linear-gradient(105deg,transparent 38%,rgba(255,246,218,.16) 50%,transparent 62%);transform:translateX(-130%) skewX(-18deg);opacity:0;}',
			'.dsh-wh-door:hover::after,.dsh-wh-door:focus-visible::after{opacity:1;animation:dsh-wh-sheen 1.05s ' + EASE + ';}',
			'.dsh-wh-door:hover{transform:translateY(-5px) scale(1.012);}',
			'.dsh-wh-door:active{transform:translateY(-1px) scale(.994);transition-duration:.12s;}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa):hover,.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa):focus-visible{transform:translateY(-5px) scale(1.012);}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa):active{transform:translateY(-1px) scale(.994);}',
			'.dsh-wh-door:hover .dsh-wh-door-art{transform:scale(1.06);}',
			'.dsh-wh-seal{transition:transform .45s ' + EASE + ',box-shadow .45s ' + EASE + ',color .3s ' + EASE + ';}',
			'.dsh-wh-door:hover .dsh-wh-seal{transform:translateX(-50%) scale(1.12);}',
			'.dsh-wh-door-copy,.dsh-wh-door-meta{transition:transform .45s ' + EASE + ',opacity .45s ' + EASE + ';}',
			'.dsh-wh-door:hover .dsh-wh-door-copy,.dsh-wh-door:hover .dsh-wh-door-meta{transform:translateY(-2px);}',
			'.dsh-wh-nuwa-import:hover:not(:disabled){transform:translateX(-50%) translateY(-1px) scale(1.03);}',
			'.dsh-wh-card{animation-fill-mode:backwards;transition:transform .35s ' + EASE + ',border-color .35s ' + EASE + ',box-shadow .35s ' + EASE + ';}',
			'.dsh-wh-card:hover{transform:translateY(-4px);}',
			'.dsh-wh-card:active{transform:translateY(-1px) scale(.992);}',
			'.dsh-wh-medallion{transition:transform .5s ' + EASE + ',box-shadow .5s ' + EASE + ';}',
			'.dsh-wh-card:hover .dsh-wh-medallion{transform:scale(1.05) translateY(-1px);}',
			'.dsh-wh-card-preview{animation:dsh-wh-fade .18s ' + EASE + ' both;}',
			'.dsh-wh-council-person{animation:dsh-wh-pop .32s ' + EASE + ' backwards;transition:border-color .25s ' + EASE + ',background .25s ' + EASE + ',transform .25s ' + EASE + ',box-shadow .25s ' + EASE + ';}',
			'.dsh-wh-council-person:hover:not(:disabled){transform:translateY(-2px);}',
			'.dsh-wh-council-person.is-selected{transform:translateY(-1px);}',
			'.dsh-wh-council-mark{transition:transform .25s ' + EASE + ',color .25s ' + EASE + ';}',
			'.dsh-wh-council-person:hover:not(:disabled) .dsh-wh-council-mark{transform:translateY(-50%) scale(1.15);}',
			'.dsh-wh-item,.dsh-wh-row-card,.dsh-wh-scan-item{transition:border-color .25s ' + EASE + ',background .25s ' + EASE + ',transform .25s ' + EASE + ',box-shadow .25s ' + EASE + ';}',
			'.dsh-wh-item:hover,.dsh-wh-row-card:hover,.dsh-wh-scan-item:hover:not(:disabled){transform:translateY(-2px);}',
			'.dsh-wh-msg,.dsh-wh-inline-msg{animation:dsh-wh-msg-in .34s ' + EASE + ' both;}',
			'.dsh-wh-council,.dsh-wh-desk,.dsh-wh-archive,.dsh-wh-inline-chat{animation:dsh-wh-rise-soft .42s ' + EASE + ' both;}',
			'.dsh-wh-page-heading:not(.is-pinned),.dsh-wh.is-hall .dsh-wh-toolbar{animation:dsh-wh-rise-soft .42s ' + EASE + ' both;}',
			'.dsh-wh-modal[open]{animation:dsh-wh-modal-in .28s ' + EASE + ' both;}',
			'.dsh-wh-modal::backdrop{animation:dsh-wh-backdrop-in .24s ease both;}',
			'.dsh-wh-btn,.dsh-wh-back,.dsh-wh-primary,.dsh-wh-guide-btn,.dsh-wh-settings-btn,.dsh-wh-theme-opt,.dsh-wh-theme-cycle,.dsh-wh-chip,.dsh-wh-tab,.dsh-wh-icon-button,.dsh-wh-nav-home,.dsh-wh-nav-domain,.dsh-wh-recommend-opening,.dsh-wh-scan-item{transition:transform .2s ' + EASE + ',border-color .25s ' + EASE + ',background .25s ' + EASE + ',color .25s ' + EASE + ',box-shadow .25s ' + EASE + ';}',
			'.dsh-wh-btn:hover:not(:disabled),.dsh-wh-back:hover:not(:disabled),.dsh-wh-guide-btn:hover:not(:disabled),.dsh-wh-settings-btn:hover:not(:disabled),.dsh-wh-theme-opt:hover:not(:disabled),.dsh-wh-theme-cycle:hover:not(:disabled),.dsh-wh-chip:hover:not(:disabled),.dsh-wh-tab:hover:not(:disabled),.dsh-wh-icon-button:hover:not(:disabled),.dsh-wh-nav-home:hover:not(:disabled),.dsh-wh-nav-domain:hover:not(:disabled),.dsh-wh-recommend-opening:hover:not(:disabled),.dsh-wh-scan-item:hover:not(:disabled){transform:translateY(-1px);}',
			'.dsh-wh-btn:active:not(:disabled),.dsh-wh-back:active:not(:disabled),.dsh-wh-guide-btn:active:not(:disabled),.dsh-wh-settings-btn:active:not(:disabled),.dsh-wh-theme-opt:active:not(:disabled),.dsh-wh-theme-cycle:active:not(:disabled),.dsh-wh-chip:active:not(:disabled),.dsh-wh-tab:active:not(:disabled),.dsh-wh-icon-button:active:not(:disabled),.dsh-wh-nav-home:active:not(:disabled),.dsh-wh-nav-domain:active:not(:disabled),.dsh-wh-recommend-opening:active:not(:disabled),.dsh-wh-scan-item:active:not(:disabled){transform:translateY(0) scale(.96);}',
			'.dsh-wh-primary:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 8px 22px -8px var(--wh-primary-border);}',
			'.dsh-wh-primary:active:not(:disabled){transform:translateY(0) scale(.97);}',
			'.dsh-wh-input,.dsh-wh-textarea,.dsh-wh-select{transition:border-color .2s ' + EASE + ',box-shadow .2s ' + EASE + ',background-color .2s ' + EASE + ';}',
			'.dsh-wh-input:focus,.dsh-wh-textarea:focus,.dsh-wh-select:focus{border-color:var(--wh-border-hover);box-shadow:0 0 0 3px var(--wh-accent-soft);}',
			'.dsh-wh-theme-card,.dsh-wh-style-chip{transition:transform .25s ' + EASE + ',border-color .25s ' + EASE + ',background .25s ' + EASE + ',box-shadow .25s ' + EASE + ';}',
			'.dsh-wh-theme-card:hover,.dsh-wh-style-chip:hover{transform:translateY(-2px);}',
			'.dsh-wh-theme-card.is-on,.dsh-wh-style-chip.is-on{box-shadow:inset 0 0 0 1px var(--wh-accent),0 6px 18px -12px var(--wh-accent);}',
			'.dsh-wh-onboarding-step{transition:color .25s ' + EASE + ',background .25s ' + EASE + ';}',
			'.dsh-wh-step-num{transition:transform .3s ' + EASE + ',background .3s ' + EASE + ',border-color .3s ' + EASE + ',color .3s ' + EASE + ';}',
			'.dsh-wh-onboarding-step.is-current .dsh-wh-step-num{transform:scale(1.1);}',
			'.dsh-wh-onboarding-step1,.dsh-wh-onboarding-step2,.dsh-wh-onboarding-step3{animation:dsh-wh-rise-soft .35s ' + EASE + ' both;}',
			'.dsh-wh-update-banner{animation:dsh-wh-banner-in .36s ' + EASE + ' both;}',
			'.dsh-wh-toast{animation:dsh-wh-toast-in .34s ' + EASE + ' both;}',
			'.dsh-wh-error,.dsh-wh-notice{animation:dsh-wh-rise-soft .3s ' + EASE + ' both;}',
			'.dsh-wh-update-dot{animation:dsh-wh-glow-pulse 1.9s ' + EASE + ' infinite;}',
			'.dsh-wh-feedback-fab:hover{border-color:var(--wh-border-hover);background:var(--wh-bg-surface-2);transform:translateY(-3px);box-shadow:var(--wh-shadow-md),0 0 18px -6px var(--wh-accent);}',
			'@media (max-width:980px){.dsh-wh{padding:22px 16px 32px}.dsh-wh h1,.dsh-wh.is-hall h1{font-size:34px;letter-spacing:.18em}.dsh-wh-doors{grid-template-columns:1fr 1fr;max-width:none}.dsh-wh-split{grid-template-columns:1fr}.dsh-wh-list,.dsh-wh-reader{max-height:none}.dsh-wh-hero-id{grid-template-columns:auto 1fr;align-items:center}.dsh-wh-hero-id>.dsh-wh-master-tools{grid-column:2;grid-row:1;justify-self:end;flex-wrap:wrap}.dsh-wh-hero-meta{grid-column:1/-1;grid-row:2}.dsh-wh-row-card{flex-direction:column}.dsh-wh-row-ops{justify-content:flex-start}}',
			'@media (max-width:760px){.dsh-wh.is-master-page,.dsh-wh.is-conversation{padding:12px;}.dsh-wh.is-master-page .dsh-wh-split{grid-template-columns:1fr;}.dsh-wh.is-master-page .dsh-wh-question-block{grid-template-columns:minmax(0,1fr);}.dsh-wh.is-master-page .dsh-wh-question-block>.dsh-wh-mode-picker{justify-self:start;}.dsh-wh-page-heading.is-pinned h1{font-size:23px;}.dsh-wh-guide-btn{width:34px;padding:0;}.dsh-wh-guide-label{display:none;}.dsh-wh-settings-btn{padding:0 10px;font-size:12px;}.dsh-wh-feedback-fab{right:14px;bottom:calc(14px + env(safe-area-inset-bottom));height:38px;min-height:38px;padding:0 12px 0 7px;font-size:11px;}.dsh-wh-feedback-qr img{width:min(220px,62vw);}}',
			'@media (max-width:640px){.dsh-wh-modal.dsh-wh-onboarding-modal{width:calc(100vw - 20px);max-height:calc(100dvh - 24px);}.dsh-wh-onboarding-body{padding:16px;}.dsh-wh-onboarding-progress,.dsh-wh-onboarding-footer{padding:10px 14px;}.dsh-wh-onboarding-step:not(.is-current) .dsh-wh-step-text{display:none;}.dsh-wh-onboarding-step1 .dsh-wh-style-grid{grid-template-columns:1fr;}.dsh-wh-recommend-grid{grid-template-columns:1fr;}.dsh-wh-recommend-head{flex-direction:row;text-align:left;}.dsh-wh-recommend-meta,.dsh-wh-recommend-tags{align-items:flex-start;justify-content:flex-start;}.dsh-wh-medallion.is-md{width:48px;height:48px;}}',
			'@media (max-width:520px){.dsh-wh-settings-card .dsh-wh-theme-cards,.dsh-wh-settings-card .dsh-wh-style-grid{grid-template-columns:1fr;}}',
			'@media (prefers-reduced-motion:reduce){.dsh-wh h1,.dsh-wh-door,.dsh-wh-card,.dsh-wh.is-hall::before,.dsh-wh-council,.dsh-wh-desk,.dsh-wh-archive,.dsh-wh-inline-chat,.dsh-wh-inline-thinking,.dsh-wh-hall-state-seal{animation:none!important;}.dsh-wh-door,.dsh-wh-door-art,.dsh-wh-card,.dsh-wh-back,.dsh-wh-btn,.dsh-wh-primary,.dsh-wh-feedback-fab,.dsh-wh-theme-opt,.dsh-wh-theme-card,.dsh-wh-style-chip,.dsh-wh-guide-btn,.dsh-wh-settings-btn{transition:none!important;}.dsh-wh-door:hover .dsh-wh-door-art,.dsh-wh-feedback-fab:hover{transform:none!important;}}',
			'@media (prefers-reduced-motion:reduce){.dsh-wh *,.dsh-wh *::before,.dsh-wh *::after,.dsh-wh-modal,.dsh-wh-modal::backdrop{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important;}.dsh-wh-door:hover,.dsh-wh-door:active,.dsh-wh-card:hover,.dsh-wh-card:active,.dsh-wh-council-person:hover,.dsh-wh-council-person.is-selected,.dsh-wh-item:hover,.dsh-wh-row-card:hover,.dsh-wh-btn:hover,.dsh-wh-btn:active,.dsh-wh-back:hover,.dsh-wh-back:active,.dsh-wh-primary:hover,.dsh-wh-primary:active,.dsh-wh-theme-card:hover,.dsh-wh-style-chip:hover,.dsh-wh-tab:hover,.dsh-wh-tab:active,.dsh-wh-chip:hover,.dsh-wh-chip:active,.dsh-wh-icon-button:hover,.dsh-wh-icon-button:active,.dsh-wh-nav-home:hover,.dsh-wh-nav-home:active,.dsh-wh-nav-domain:hover,.dsh-wh-nav-domain:active,.dsh-wh-theme-opt:hover,.dsh-wh-theme-opt:active,.dsh-wh-theme-cycle:hover,.dsh-wh-theme-cycle:active,.dsh-wh-guide-btn:hover,.dsh-wh-guide-btn:active,.dsh-wh-settings-btn:hover,.dsh-wh-settings-btn:active,.dsh-wh-recommend-opening:hover,.dsh-wh-recommend-opening:active,.dsh-wh-scan-item:hover,.dsh-wh-scan-item:active,.dsh-wh-card:hover .dsh-wh-medallion,.dsh-wh-door:hover .dsh-wh-door-copy,.dsh-wh-door:hover .dsh-wh-door-meta{transform:none!important;}.dsh-wh-door:hover .dsh-wh-seal{transform:translateX(-50%)!important;}.dsh-wh-council-person:hover .dsh-wh-council-mark{transform:translateY(-50%)!important;}.dsh-wh-nuwa-import:hover:not(:disabled){transform:translateX(-50%)!important;}}',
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
