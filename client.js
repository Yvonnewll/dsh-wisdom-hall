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

				{

					starterOrder: 43, id: 'stephen-gilligan',

					q1Primary: 'emotion_relation', q1Secondary: ['habit_action'],

					q2Primary: 'gentle_insight', q2Secondary: ['system_framework'],

					q3Primary: 'concrete_blocker', q3Secondary: ['big_picture'],

					keywordGroups: [['生成式', '催眠', '自我关系', '居中', '内在拉扯'], ['情绪转化', '卡点', '创造力', '症状']],

					reason: '帮你通过身体居中与开放觉察接住内在拉扯，把压力和冲突转化为创造性改变。',

					defaultOpening: '我最近内心总有两股力量互相拉扯，想请你带我稳住中心、把这种内耗转化掉。',

					openingTemplate: '在「{{issue}}」这件事上我感到内在拉扯很重，想用自我关系与生成式视角看看怎么转化。',

				},

				{

					starterOrder: 44, id: 'moshe-feldenkrais',

					q1Primary: 'emotion_relation', q1Secondary: ['habit_action'],

					q2Primary: 'gentle_insight', q2Secondary: ['system_framework'],

					q3Primary: 'concrete_blocker', q3Secondary: ['multi_angle'],

					keywordGroups: [['费登奎斯', '动中觉察', '紧绷', '体态', '僵硬'], ['习惯松绑', '低努力', '动作学习', '身心']],

					reason: '教你放慢速度、减小用力，用细微的身心觉察松开无意识的习惯性紧绷。',

					defaultOpening: '我越想用力纠正自己反而越紧绷，想用动中觉察的思路松开僵化习惯。',

					openingTemplate: '面对「{{issue}}」，我感觉自己陷入了越用力越僵硬的习惯循环，请帮我放慢拆解。',

				},

				{

					starterOrder: 45, id: 'peter-levine',

					q1Primary: 'emotion_relation', q1Secondary: ['meaning_perspective'],

					q2Primary: 'gentle_insight', q2Secondary: ['system_framework'],

					q3Primary: 'concrete_blocker', q3Secondary: ['big_picture'],

					keywordGroups: [['创伤', '躯体体验', '冻僵', '应激', '神经系统'], ['滴定', '摆荡', '过度激活', '安全资源']],

					reason: '从神经系统与躯体感觉切入，用建立安全资源与小步滴定的方式温和恢复稳定。',

					defaultOpening: '一遇到特定刺激我身体就容易瞬间僵住或警觉，想了解怎么温和地稳定神经系统。',

					openingTemplate: '在「{{issue}}」中我的身体应激反应很强，请用躯体体验的资源与滴定思路帮我梳理边界。',

				},

				{

					starterOrder: 46, id: 'daniel-goleman',

					q1Primary: 'habit_action', q1Secondary: ['decision_work'],

					q2Primary: 'system_framework', q2Secondary: ['gentle_insight'],

					q3Primary: 'concrete_blocker', q3Secondary: ['big_picture'],

					keywordGroups: [['情商', '杏仁核劫持', '情绪失控', '同理心', '领导风格'], ['心流', '专注力', '职场情绪', '自我觉察']],

					reason: '帮你拆解高压下的杏仁核劫持与情绪信号，灵活切换职场共情方式与领导风格。',

					defaultOpening: '高压场景下我有时容易情绪上头或顾此失彼，想用情商与专注力框架梳理一下。',

					openingTemplate: '关于「{{issue}}」，请帮我从情绪觉察、同理心与情境领导风格的角度拆解应对方式。',

				},

				{

					starterOrder: 47, id: 'robert-dilts',

					q1Primary: 'habit_action', q1Secondary: ['decision_work'],

					q2Primary: 'system_framework', q2Secondary: ['gentle_insight'],

					q3Primary: 'big_picture', q3Secondary: ['concrete_blocker'],

					keywordGroups: [['逻辑层次', 'NLP', '限制性信念', '迪士尼策略', '身份对齐'], ['梦想家', '实干家', '批评家', '信念重构']],

					reason: '用逻辑层次快速定位问题究竟卡在环境、行为、能力、信念还是身份，避免错层硬解。',

					defaultOpening: '我试了很多具体办法还是推不动，想请你用逻辑层次帮我看看真正卡在哪一层。',

					openingTemplate: '针对「{{issue}}」，请用逻辑层次模型帮我定位卡点层级，并理清信念与行动的对齐。',

				},

				{

					starterOrder: 48, id: 'geert-hofstede',

					q1Primary: 'decision_work', q1Secondary: ['meaning_perspective'],

					q2Primary: 'system_framework', q2Secondary: ['multi_angle'],

					q3Primary: 'big_picture', q3Secondary: ['multi_angle'],

					keywordGroups: [['跨文化', '权力距离', '不确定性规避', '海外团队', '出海管理'], ['组织文化', '跨国协作', '水土不服', '文化维度']],

					reason: '严格区分国家文化均值与组织实践，专治跨国团队水土不服与跨文化管理摩擦。',

					defaultOpening: '跨国或跨地域团队在制度和协作上总有摩擦，想请你从文化维度和组织实践拆解。',

					openingTemplate: '在「{{issue}}」的跨文化/组织协作里，请帮我区分制度实践与文化差异，避免贴标签误判。',

				},

				{

					starterOrder: 49, id: 'virginia-satir',

					q1Primary: 'emotion_relation', q1Secondary: ['habit_action'],

					q2Primary: 'gentle_insight', q2Secondary: ['system_framework'],

					q3Primary: 'concrete_blocker', q3Secondary: ['big_picture'],

					keywordGroups: [['萨提亚', '冰山模型', '讨好型', '指责', '超理智', '家庭治疗'], ['亲子冲突', '家庭关系', '一致型沟通', '自我价值感']],

					reason: '透过家庭与亲子争吵的表面行为，看见冰山底层的感受、期待与渴望，练习一致型沟通。',

					defaultOpening: '家里或亲密关系里一遇压力就容易指责或逃避，想用冰山模型看看底层发生了什么。',

					openingTemplate: '在「{{issue}}」这段关系冲突里，请用萨提亚冰山与应对姿态帮我看清感受、期待和一致表达。',

				},

				{

					starterOrder: 50, id: 'friedemann-schulz-von-thun',

					q1Primary: 'emotion_relation', q1Secondary: ['decision_work'],

					q2Primary: 'system_framework', q2Secondary: ['gentle_insight'],

					q3Primary: 'concrete_blocker', q3Secondary: ['multi_angle'],

					keywordGroups: [['四面模型', '四只耳朵', '内在团队', '价值方阵', '弦外之音'], ['误解', '就事论事', '沟通摩擦', '坦诚与分寸']],

					reason: '用沟通四面模型与内在团队拆清“弦外之音”和误解，帮你兼顾真诚表达与情境分寸。',

					defaultOpening: '我明明是就事论事，对方却听出了指责，想请你用四面模型帮我拆解这场沟通误解。',

					openingTemplate: '针对「{{issue}}」中的沟通卡壳，请用四面模型与内在团队帮我拆清事实、关系信号与分寸。',

				},

				{

					starterOrder: 51, id: 'liang-shuming',

					q1Primary: 'meaning_perspective', q1Secondary: ['decision_work'],

					q2Primary: 'direct_critique', q2Secondary: ['gentle_insight'],

					q3Primary: 'big_picture', q3Secondary: ['multi_angle'],

					keywordGroups: [['文化三路向', '理智与理性', '伦理本位', '乡村建设', '人心安顿'], ['梁漱溟', '东西文化', '形式主义', '痛痒']],

					reason: '先界定核心名词，分清“理智算账”与“理性作主”，直指现代效率与人心安顿的真实张力。',

					defaultOpening: '规则和效率越来越密，但大家反而越来越抵触空虚，想听听你从理智与理性怎么看。',

					openingTemplate: '关于「{{issue}}」，请用你的讲演剖析方式帮我分清理智算账与情理作主，看清切身痛痒。',

				},

				{

					starterOrder: 52, id: 'jurgen-habermas',

					q1Primary: 'meaning_perspective', q1Secondary: ['decision_work'],

					q2Primary: 'system_framework', q2Secondary: ['direct_critique'],

					q3Primary: 'big_picture', q3Secondary: ['multi_angle'],

					keywordGroups: [['交往理性', '生活世界', '系统殖民', '公共领域', '商谈伦理'], ['哈贝马斯', '共识破裂', '程序正义', '合法性']],

					reason: '分清策略操控与商谈理解，按真实性、正当性、真诚性诊断公共讨论与组织共识破裂。',

					defaultOpening: '这场讨论越来越像立场对抗而不是寻找共识，想用交往理性与商谈伦理拆解原因。',

					openingTemplate: '面对「{{issue}}」中的分歧或系统挤压，请用生活世界、交往理性与商谈条件帮我分析。',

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


			const DOMAIN_LABELS = {

				psyche: '心理',

				cultivation: '认知',

				management: '管理',

				wealth: '财富',

				craft: '创新',

				parenting: '育儿',

				metaphysics: '玄思',

			}


			const MASTER_ALIASES = {

				munger: ['查理芒格', '查理·芒格'],

				buffett: ['沃伦巴菲特', '沃伦·巴菲特'],

				newton: ['牛顿'],

				turing: ['图灵'],

				drucker: ['德鲁克'],

				'howard-marks': ['马克斯'],

				vonneumann: ['诺依曼', '冯诺依曼'],

				kevinkelly: ['凯文凯利', 'kk'],

				'ali-abdaal': ['阿卜达勒'],

				'mao-zedong': ['毛泽东', '毛主席'],

				'marcus-aurelius': ['马可奥勒留', '马可·奥勒留'],

				'wang-yangming': ['阳明', '王守仁'],

				bezos: ['杰夫贝索斯'],

				dalio: ['瑞达利欧', '达里奥'],

				montessori: ['蒙台梭利'],

				curie: ['居里'],

				franklin: ['本杰明富兰克林'],

				schopenhauer: ['阿图尔叔本华'],

				'stephen-gilligan': ['吉利根', '斯蒂芬吉利根'],

				'moshe-feldenkrais': ['费登奎斯', '莫谢费登奎斯'],

				'peter-levine': ['列文', '彼得列文'],

				'daniel-goleman': ['戈尔曼', '丹尼尔戈尔曼'],

				'robert-dilts': ['迪尔茨', '罗伯特迪尔茨'],

				'geert-hofstede': ['霍夫斯泰德', '吉尔特霍夫斯泰德'],

				'virginia-satir': ['萨提亚', '维吉尼亚萨提亚'],

				'friedemann-schulz-von-thun': ['舒尔茨冯图恩', '冯图恩', '图恩'],

				'jurgen-habermas': ['哈贝马斯', '尤尔根哈贝马斯'],

			}


			const INTENT_CLUSTERS = [

				{

					tag: '管理与组织',

					keywords: ['管理', '带团队', '下属', '老板', '上司', '领导', '晋升', '绩效', '考核', '汇报', '分工', '组织', '制度', '裁员', '招人', '用人', '授权', '向上管理'],

					domains: ['management'],

					masters: ['drucker', 'grove', 'inamori', 'dongmingzhu', 'liubang', 'zeng-shiqiang', 'mao-zedong', 'zeng-guofan'],

				},

				{

					tag: '商业与战略',

					keywords: ['创业', '商业', '生意', '公司', '业务', '客户', '增长', '竞争', '战略', '护城河', '定价', '亏损', '盈利', '商业模式', '变现', '融资', '合伙人', '破局'],

					domains: ['wealth', 'management', 'craft'],

					masters: ['bezos', 'munger', 'ohmae', 'mao-zedong', 'duan-yongping', 'buffett', 'inamori'],

				},

				{

					tag: '产品与创作',

					keywords: ['产品', '功能', '需求', '设计', '体验', '用户', '砍需求', '审美', '作品', '创作', '写作', '内容', '自媒体', '视频', '课程', '打磨'],

					domains: ['craft'],

					masters: ['steve-jobs', 'bezos', 'miyazaki', 'ali-abdaal', 'franklin'],

				},

				{

					tag: '投资与职业',

					keywords: ['投资', '股票', '基金', '估值', '买房', '理财', '资产', '泡沫', '周期', '风险', '止损', '职业', '跳槽', '辞职', '离职', '转行', '赛道', '副业', '自由职业', '加薪', '面试'],

					domains: ['wealth'],

					masters: ['munger', 'buffett', 'howard-marks', 'dalio', 'duan-yongping', 'naval', 'ohmae'],

				},

				{

					tag: '情绪与关系',

					keywords: ['情绪', '焦虑', '内耗', '抑郁', '难过', '委屈', '生气', '愤怒', '自责', '自卑', '完美主义', '讨好', '敏感', '压力', '崩溃', '关系', '亲密', '伴侣', '恋爱', '婚姻', '结婚', '分手', '吵架', '朋友', '同事', '沟通', '拒绝', '孤独', '原生家庭', '父母'],

					domains: ['psyche'],

					masters: ['yalom', 'horney', 'adler', 'jung', 'frankl', 'marcus-aurelius', 'beauvoir'],

				},

				{

					tag: '育儿与亲子',

					keywords: ['育儿', '孩子', '小孩', '宝宝', '带娃', '亲子', '早教', '幼儿园', '作业', '写作业', '上学', '哭闹', '专注力', '敏感期', '青春期', '管教', '养育'],

					domains: ['parenting'],

					masters: ['montessori'],

					secondaryMasters: ['adler', 'yalom'],

				},

				{

					tag: '执行与学习',

					keywords: ['拖延', '自律', '习惯', '时间', '太忙', '很忙', '效率', '学习', '读书', '研究', '真懂', '拆解', '执行', '落地', '行动', '清单', '复盘', '计划', '坚持', '犹豫', '纠结'],

					domains: ['cultivation'],

					masters: ['covey', 'wang-yangming', 'ali-abdaal', 'feynman', 'zeng-guofan', 'curie', 'shannon'],

				},

				{

					tag: '技术与博弈',

					keywords: ['ai', '人工智能', '大模型', '科技', '技术', '未来', '趋势', '算法', '编程', '代码', '架构', '系统', '安全', '漏洞', '逻辑', '推理', '公理', '建模', '博弈', '谈判', '筹码'],

					domains: ['craft', 'cultivation'],

					masters: ['kevinkelly', 'turing', 'vonneumann', 'shannon', 'newton', 'feynman', 'grove'],

				},

				{

					tag: '视角与安顿',

					keywords: ['意义', '迷茫', '人生', '空虚', '痛苦', '欲望', '拧巴', '内卷', '偏见', '怀疑', '自由', '主体性', '女性', '性别', '规训', '经典', '国学', '修行', '放下', '松弛', '控制', '进退'],

					domains: ['metaphysics', 'cultivation'],

					masters: ['frankl', 'laozi', 'zhuangzi', 'schopenhauer', 'montaigne', 'beauvoir', 'nan-huaijin'],

				},

			]


			const QUESTION_STOPWORDS = new Set([

				'怎么', '如何', '什么', '为什么', '应该', '可以', '能不能', '要不要', '是不是', '有没有',

				'一个', '一些', '一下', '一直', '已经', '最近', '现在', '目前', '感觉', '觉得', '想问',

				'请问', '帮我', '帮忙', '推荐', '大师', '老师', '问题', '事情', '时候', '地方', '方面',

				'自己', '别人', '大家', '我们', '他们', '这里', '那里', '这样', '那样', '但是', '不过',

				'因为', '所以', '如果', '还是', '或者', '而且', '然后', '比较', '非常', '特别', '真的',

				'总是', '经常', '很多', '有点', '不知道', '怎么办', '怎么看', '怎么选', '如何做',

			])


			function cleanFullQuestion(text) {

				const raw = typeof text === 'string' ? text : ''

				return raw.trim().replace(/\s+/g, ' ')

			}


			function extractQuestionTokens(textLower) {

				const tokens = new Set()

				const ascii = textLower.match(/[a-z0-9]{2,24}/g) || []

				for (const word of ascii) {

					if (word.length >= 2) tokens.add(word)

				}

				const zhRuns = textLower.match(/[\u4e00-\u9fff]{2,}/g) || []

				for (const run of zhRuns) {

					const chars = Array.from(run)

					if (chars.length <= 4) {

						if (!QUESTION_STOPWORDS.has(run)) tokens.add(run)

					}

					for (let i = 0; i <= chars.length - 2; i++) {

						const bi = chars[i] + chars[i + 1]

						if (!QUESTION_STOPWORDS.has(bi)) tokens.add(bi)

					}

					for (let i = 0; i <= chars.length - 3; i++) {

						const tri = chars[i] + chars[i + 1] + chars[i + 2]

						if (!QUESTION_STOPWORDS.has(tri)) tokens.add(tri)

					}

				}

				return Array.from(tokens).slice(0, 60)

			}


			function masterSearchBlob(person) {

				const parts = [person.who, person.helps, person.line]

				const profile = person.profile && typeof person.profile === 'object' ? person.profile : null

				if (profile) {

					if (typeof profile.overview === 'string') parts.push(profile.overview)

					if (Array.isArray(profile.goodAt)) parts.push(profile.goodAt.join(' '))

					if (Array.isArray(profile.questionExamples)) parts.push(profile.questionExamples.join(' '))

				}

				return parts.filter((item) => typeof item === 'string' && item).join(' ').toLowerCase()

			}


			function matchesMasterName(person, qLower) {

				const names = []

				if (typeof person.name === 'string' && person.name.trim()) {

					const clean = person.name.trim().toLowerCase()

					names.push(clean)

					const compact = clean.replace(/[·・\s]/g, '')

					if (compact && compact !== clean) names.push(compact)

					const parts = clean.split(/[·・\s]+/).filter((part) => Array.from(part).length >= 2)

					for (const part of parts) names.push(part)

				}

				const aliases = MASTER_ALIASES[person.id] || []

				for (const alias of aliases) names.push(String(alias).toLowerCase())

				for (const candidate of names) {

					if (!candidate) continue

					if (/^[a-z0-9-]+$/.test(candidate)) {

						if (candidate.length >= 2 && new RegExp('(?:^|[^a-z0-9])' + candidate.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:$|[^a-z0-9])').test(qLower)) {

							return true

						}

					} else if (qLower.includes(candidate)) {

						return true

					}

				}

				return false

			}


			function recommendForQuestion(questionText, availablePeople, options) {

				const question = cleanFullQuestion(questionText)

				const opts = options && typeof options === 'object' ? options : {}

				const minCount = Math.max(1, Math.min(4, Number(opts.min) || 1))

				const maxCount = Math.max(minCount, Math.min(4, Number(opts.max) || 4))

				const people = filterPeople(availablePeople)

				if (!question || !people.length) {

					return { question, summary: '', fallback: false, cards: [] }

				}


				const qLower = question.toLowerCase()

				const tokens = extractQuestionTokens(qLower)

				const matchedClusters = []

				for (const cluster of INTENT_CLUSTERS) {

					const hits = []

					for (const kw of cluster.keywords) {

						const needle = String(kw).toLowerCase()

						if (/^[a-z0-9]+$/.test(needle)) {

							if (new RegExp('(?:^|[^a-z0-9])' + needle + '(?:$|[^a-z0-9])').test(qLower)) hits.push(kw)

						} else if (qLower.includes(needle)) {

							hits.push(kw)

						}

					}

					if (hits.length) matchedClusters.push({ cluster, hits })

				}


				const scored = people.map((person) => {

					const row = matrixById.get(person.id) || null

					const directHit = matchesMasterName(person, qLower)

					let score = directHit ? 14 : 0

					let kwScore = 0

					const matchedKeywords = []

					const clusterTags = []


					if (row) {

						for (const group of row.keywordGroups) {

							let groupHits = 0

							for (const keyword of group) {

								let hit = false

								if (row.id === 'duan-yongping' && keyword === '不对') {

									if (/不对(?!劲)/.test(qLower)) hit = true

								} else if (qLower.includes(String(keyword).toLowerCase())) {

									hit = true

								}

								if (hit) {

									groupHits += 1

									if (matchedKeywords.indexOf(keyword) < 0) matchedKeywords.push(keyword)

								}

							}

							if (groupHits > 0) {

								kwScore += 4.5 + Math.min(3, (groupHits - 1) * 1.5)

							}

						}

						kwScore = Math.min(11, kwScore)

						score += kwScore

					}


					let clusterScore = 0

					for (const entry of matchedClusters) {

						const c = entry.cluster

						if (c.masters.indexOf(person.id) >= 0) {

							clusterScore += 3 + Math.min(2, (entry.hits.length - 1) * 0.8)

							if (clusterTags.indexOf(c.tag) < 0) clusterTags.push(c.tag)

						} else if (Array.isArray(c.secondaryMasters) && c.secondaryMasters.indexOf(person.id) >= 0) {

							clusterScore += 2

							if (clusterTags.indexOf(c.tag) < 0) clusterTags.push(c.tag)

						} else if (person.domain && c.domains.indexOf(person.domain) >= 0 && !row) {

							clusterScore += 2.5

							if (clusterTags.indexOf(c.tag) < 0) clusterTags.push(c.tag)

						}

					}

					score += Math.min(6, clusterScore)


					let profileScore = 0

					if (tokens.length) {

						const blob = masterSearchBlob(person)

						if (blob) {

							let tokenHits = 0

							for (const token of tokens) {

								if (blob.includes(token)) {

									tokenHits += 1

									if (tokenHits >= 5) break

								}

							}

							profileScore = Math.min(row ? 3.6 : 6, tokenHits * 1.2)

							score += profileScore

						}

					}


					return {

						id: person.id,

						person,

						row,

						builtin: !!row,

						domain: typeof person.domain === 'string' ? person.domain : '',

						q2Primary: row ? row.q2Primary : '',

						starterOrder: row ? row.starterOrder : Number.POSITIVE_INFINITY,

						directHit,

						kwScore,

						clusterScore,

						profileScore,

						totalScore: Number(score.toFixed(2)),

						matchedKeywords,

						clusterTags,

					}

				})


				const compareQuestionScore = (a, b) => {

					if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore

					if (Number(b.directHit) !== Number(a.directHit)) return Number(b.directHit) - Number(a.directHit)

					if (b.kwScore !== a.kwScore) return b.kwScore - a.kwScore

					if (b.clusterScore !== a.clusterScore) return b.clusterScore - a.clusterScore

					const va = validationRank(a.person)

					const vb = validationRank(b.person)

					if (va !== vb) return va - vb

					if (a.starterOrder !== b.starterOrder) return a.starterOrder - b.starterOrder

					return a.id.localeCompare(b.id)

				}


				const positives = scored.filter((item) => item.totalScore > 0).sort(compareQuestionScore)

				const peopleById = new Map(people.map((person) => [person.id, person]))

				let selected = []

				let fallback = false

				const targetFloor = Math.min(3, maxCount, people.length)

				const used = new Set()

				const usedDomains = new Set()

				const pushEntry = (entry) => {

					if (!entry || used.has(entry.id) || selected.length >= maxCount) return

					selected.push(entry)

					used.add(entry.id)

					if (entry.domain) usedDomains.add(entry.domain)

				}

				const pickNextDiverse = (pool) => {

					let best = null

					let bestAdjusted = -1

					for (const item of pool) {

						if (used.has(item.id)) continue

						const domainBonus = item.domain && !usedDomains.has(item.domain) ? 1.25 : 0

						const adjusted = item.totalScore + domainBonus

						if (adjusted > bestAdjusted) {

							bestAdjusted = adjusted

							best = item

						}

					}

					return best

				}

				const addFallbackById = (id, tagText) => {

					if (selected.length >= targetFloor || used.has(id)) return

					const person = peopleById.get(id)

					if (!person) return

					const row = matrixById.get(id) || null

					pushEntry({

						id,

						person,

						row,

						builtin: !!row,

						domain: typeof person.domain === 'string' ? person.domain : '',

						q2Primary: row ? row.q2Primary : '',

						directHit: false,

						kwScore: 0,

						clusterScore: 0,

						profileScore: 0,

						totalScore: 0,

						matchedKeywords: [],

						clusterTags: tagText ? [tagText] : [],

					})

				}


				if (positives.length === 0) {

					fallback = true

					for (const id of FILLERS) addFallbackById(id, '')

					for (const person of people) addFallbackById(person.id, '')

				} else {

					const directHits = positives.filter((item) => item.directHit)

					if (directHits.length >= 1) {

						for (const item of directHits.slice(0, maxCount)) pushEntry(item)

						// 若用户除点名外还描述了具体议题，补充 1–2 位相关互补视角便于多师对话

						const nonDirect = positives.filter((item) => !used.has(item.id) && item.totalScore >= 2)

						while (selected.length < maxCount) {

							const next = pickNextDiverse(nonDirect)

							if (!next) break

							pushEntry(next)

						}

					} else {

						const top = positives[0]

						const threshold = Math.max(1.2, top.totalScore * 0.22)

						const strongPool = positives.filter((item) => item.totalScore >= threshold)

						pushEntry(strongPool[0])

						while (selected.length < maxCount) {

							const next = pickNextDiverse(strongPool)

							if (!next) break

							pushEntry(next)

						}

						// 至少尽量凑齐 2–3 位相关或互补大师，避免单题只能选一位

						if (selected.length < targetFloor) {

							while (selected.length < targetFloor) {

								const next = pickNextDiverse(positives)

								if (!next) break

								pushEntry(next)

							}

						}

					}

					// 若总命中仍少于 2 位且名册有多位大师，补足不同领域的互补视角

					if (selected.length < Math.min(2, maxCount, people.length)) {

						const preferred = FILLERS.filter((id) => {

							const p = peopleById.get(id)

							return p && !used.has(id) && !usedDomains.has(p.domain)

						})

						for (const id of preferred) addFallbackById(id, '互补视角')

						for (const id of FILLERS) addFallbackById(id, '互补视角')

						for (const person of people) addFallbackById(person.id, '互补视角')

					}

				}


				const cards = selected.slice(0, maxCount).map((entry) => {

					const tags = []

					if (entry.directHit) tags.push('点名推荐')

					if (entry.matchedKeywords.length && tags.length < 2) tags.push('契合「' + entry.matchedKeywords[0] + '」')

					if (entry.clusterTags.length && tags.length < 2) tags.push(entry.clusterTags[0])

					const domainLabel = DOMAIN_LABELS[entry.domain] || ''

					if (domainLabel && tags.length < 2) tags.push(domainLabel + '视角')

					if (!tags.length) tags.push('视角互补')

					const reason = entry.builtin && entry.row

						? textOr(entry.row.reason, entry.person.helps || '从他的视角拆解你的问题。')

						: textOr(entry.person.helps || entry.person.line, '从当前领域提供补充视角。')

					return {

						id: entry.id,

						reason,

						matchedTags: tags.slice(0, 2),

						score: entry.totalScore,

						matchedKeywords: entry.matchedKeywords.slice(0, 3),

					}

				})


				let summary = ''

				if (fallback) {

					summary = '暂未命中具体领域词，先为你推荐 ' + cards.length + ' 位通用视角大师，可任选 1 位单聊或勾选多位进入多师对话。'

				} else if (cards.length === 1) {

					summary = '已为你精准匹配到 1 位最契合的大师，可直接进入所属领域打开大师。'

				} else {

					summary = '已为你匹配 ' + cards.length + ' 位契合的大师：选 1 位进入领域打开大师，勾选多位直接进入多师对话。'

				}


				return {

					question,

					summary,

					fallback,

					cards,

				}

			}


			return {

				ONBOARDING_QUESTIONS,

				MATRIX,

				normalizeProfile,

				cleanIssueText,

				matchMasters,

				recommendForQuestion,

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
		function webSearchRule(enabled) {
			return enabled
				? '联网搜索：已开启。遇到需要当下事实、最新公开数据、现实公司或事件现状、或需核验外部资料时，可按需调用宿主已提供的网络搜索工具检索互联网已有公开资料，并标明信息来源或时效；仍禁止执行 Shell、写入文件或调用 plugin_manager。若当前环境未提供搜索工具，不要中断对话，如实说明无法实时核验的局限即可。'
				: '联网搜索：已关闭。本次不要调用联网搜索或网页抓取工具，仅基于大师 SKILL.md、同级 references/ 资料及当前对话内容作答；若问题依赖近期实时变化，说明具体局限即可，正常回复省去内部规则提示。';
		}
		function replyStyleRule(value, webSearchEnabled, skipWebSearch) {
			var style = replyStyle(value);
			var lines = [
				'【智囊团回复偏好 · ' + style.id + '】',
				'本次回答采用「' + style.name + '」。' + style.instruction
					+ '保持当前大师的思考视角和语言特点。这项设置优先于 Skill 中一般性的篇幅偏好；用户当次明确要求的篇幅和格式优先。',
			];
			if (!skipWebSearch) lines.push(webSearchRule(Boolean(webSearchEnabled)));
			lines.push('【回复偏好结束】');
			return lines.join('\n');
		}
		async function styledPrompt(text, opening, opts) {
			var settings;
			try { settings = await api('/settings'); }
			catch (_) { throw new Error('无法读取系统设置，请重新加载 Harness 的插件服务后重试。'); }
			var options = opts && typeof opts === 'object' ? opts : {};
			var webSearch = typeof options.webSearchEnabled === 'boolean'
				? options.webSearchEnabled
				: (typeof (settings && settings.webSearchEnabled) === 'boolean' ? settings.webSearchEnabled : readSavedWebSearch());
			var rule = replyStyleRule(settings.replyStyle, webSearch, Boolean(options.isNuwa));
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
		var AGENT_PRESET_KEY = 'dsh-wisdom-hall:agent-preset:v1';
		var WEB_SEARCH_KEY = 'dsh-wisdom-hall:web-search:v1';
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
		function readSavedAgentPreset() {
			try {
				var raw = window.localStorage.getItem(AGENT_PRESET_KEY);
				if (raw) return normalizeAgentPreset(raw);
			} catch (_) {}
			return '';
		}
		function writeSavedAgentPreset(preset) {
			try {
				window.localStorage.setItem(AGENT_PRESET_KEY, normalizeAgentPreset(preset));
			} catch (_) {}
		}
		function readSavedWebSearch() {
			try {
				var raw = window.localStorage.getItem(WEB_SEARCH_KEY);
				if (raw === 'true') return true;
				if (raw === 'false') return false;
			} catch (_) {}
			return false;
		}
		function writeSavedWebSearch(enabled) {
			try {
				window.localStorage.setItem(WEB_SEARCH_KEY, enabled ? 'true' : 'false');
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
		function IconDomains() {
			return h('svg', { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.65, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
				h('rect', { x: 3, y: 3, width: 7, height: 7, rx: 1.5 }),
				h('rect', { x: 14, y: 3, width: 7, height: 7, rx: 1.5 }),
				h('rect', { x: 3, y: 14, width: 7, height: 7, rx: 1.5 }),
				h('rect', { x: 14, y: 14, width: 7, height: 7, rx: 1.5 }));
		}
		function IconFeedback() {
			return h('svg', { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
				h('path', { d: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' }),
				h('path', { d: 'M8 9h8M8 13h5' }));
		}
		function IconGlobe() {
			return h('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
				h('circle', { cx: 12, cy: 12, r: 9 }),
				h('path', { d: 'M3.6 9h16.8M3.6 15h16.8M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18' }));
		}
		function IconClose(size) {
			var px = size || 20;
			return h('svg', { width: px, height: px, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
				h('path', { d: 'M18 6 6 18M6 6l12 12' }));
		}
		function IconTrash(size) {
			var px = size || 16;
			return h('svg', { width: px, height: px, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
				h('path', { d: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7' }));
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
			if (props.iconOnly || narrow) {
				var nextMode = mode === 'dark' ? 'light' : 'dark';
				return h('div', { className: 'dsh-wh-theme-switch is-cycle' },
					h('button', {
						type: 'button',
						className: 'dsh-wh-icon-tool dsh-wh-theme-cycle',
						title: '当前' + (THEME_LABELS[mode] || mode) + '主题，点击切换' + (THEME_LABELS[nextMode] || nextMode),
						'aria-label': '切换外观主题，当前为' + (THEME_LABELS[mode] || mode),
						onClick: cycle,
					}, icons[nextMode] || icons.light),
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
			var compact = Boolean(props.compact);
			return h(
				'label',
				{ className: 'dsh-wh-mode-picker' + (compact ? ' is-compact' : '') },
				compact ? h('span', { className: 'dsh-wh-sr-only' }, '回答模型') : h('span', null, '回答模型'),
				h('select', {
					className: 'dsh-wh-select' + (compact ? ' is-compact' : ''),
					'aria-label': '回答模型',
					title: '选择回答模型',
					value: props.value,
					disabled: props.disabled,
					onChange: function (event) { props.onChange(event.target.value); },
				}, AGENT_MODES.map(function (mode) {
					return h('option', { key: mode.id, value: mode.id }, mode.name);
				})),
			);
		}

		function WebSearchToggle(props) {
			var enabled = Boolean(props.enabled);
			var compact = Boolean(props.compact);
			return h(
				'button',
				{
					type: 'button',
					role: 'switch',
					'aria-checked': enabled,
					'aria-label': props.ariaLabel || '搜索互联网已有资料',
					title: enabled
						? '联网搜索已开启：遇到需要当下事实或公开资料的问题时允许检索互联网（点击关闭）'
						: '联网搜索已关闭：仅基于大师资料与当前对话作答（点击开启）',
					className: 'dsh-wh-search-toggle' + (enabled ? ' is-on' : '') + (compact ? ' is-compact' : ''),
					disabled: Boolean(props.disabled),
					onClick: function () { if (typeof props.onChange === 'function') props.onChange(!enabled); },
				},
				IconGlobe(),
				h('span', { className: 'dsh-wh-search-label' }, '联网搜索'),
				h('span', { className: 'dsh-wh-switch-track' + (enabled ? ' is-on' : ''), 'aria-hidden': true },
					h('span', { className: 'dsh-wh-switch-thumb' })),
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
				{ className: 'dsh-wh-storage' + (props.flat ? ' is-flat' : '') },
				props.hideTitle ? null : h('strong', null, '对话记录保存位置'),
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
		var GITHUB_INSTALL_URL = 'https://github.com/Yvonnewll/dsh-wisdom-hall#main';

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
			var controlledModel = props.agentPreset != null;
			var controlledSearch = typeof props.webSearchEnabled === 'boolean';
			var [style, setStyle] = useState(replyStyle(props.replyStyle).id);
			var [themeMode, setThemeMode] = useState(THEME_MODES.indexOf(props.themeMode) >= 0 ? props.themeMode : readThemeMode());
			var [defaultModel, setDefaultModel] = useState(normalizeAgentPreset(props.agentPreset));
			var [defaultWebSearch, setDefaultWebSearch] = useState(Boolean(props.webSearchEnabled));
			var [modelNotice, setModelNotice] = useState('');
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
				if (controlledModel) setDefaultModel(normalizeAgentPreset(props.agentPreset));
			}, [props.agentPreset]);
			useEffect(function () {
				if (controlledSearch) setDefaultWebSearch(Boolean(props.webSearchEnabled));
			}, [props.webSearchEnabled]);
			useEffect(function () {
				if (props.updateInfo) {
					setUpdateInfo(props.updateInfo);
					if (props.updateInfo.manualCommands) setManualCommands(props.updateInfo.manualCommands);
					if (props.updateInfo.currentVersion) setVersion(props.updateInfo.currentVersion);
				}
			}, [props.updateInfo]);
			useEffect(function () {
				if (controlledStyle && controlledTheme && controlledModel && controlledSearch) {
					setLoading(false);
					return;
				}
				var cancelled = false;
				api('/settings').then(function (settings) {
					if (cancelled) return;
					if (!controlledStyle) setStyle(replyStyle(settings.replyStyle).id);
					if (!controlledTheme && THEME_MODES.indexOf(settings.themeMode) >= 0) setThemeMode(settings.themeMode);
					if (!controlledModel && settings.agentPreset) setDefaultModel(normalizeAgentPreset(settings.agentPreset));
					if (!controlledSearch && typeof settings.webSearchEnabled === 'boolean') setDefaultWebSearch(settings.webSearchEnabled);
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
					setNotice('');
					props.onReplyStyleChange(value);
					return;
				}
				setSaving(true); setNotice('');
				try {
					var saved = await api('/settings', { method: 'POST', body: { replyStyle: value } });
					setStyle(replyStyle(saved.replyStyle).id);
					if (props.onStyleSaved) props.onStyleSaved(saved.replyStyle);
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
			async function chooseDefaultModel(value) {
				var normalized = normalizeAgentPreset(value);
				if (saving || loading || normalized === currentModel) return;
				setDefaultModel(normalized);
				if (typeof props.onAgentPresetChange === 'function') {
					props.onAgentPresetChange(normalized);
					setModelNotice('默认回答模型已保存为 ' + agentModeName(normalized) + '，新建对话将默认采用。');
					return;
				}
				setSaving(true); setModelNotice('');
				try {
					var saved = await api('/settings', { method: 'POST', body: { agentPreset: normalized } });
					setDefaultModel(normalizeAgentPreset(saved.agentPreset));
					setModelNotice('默认回答模型已保存为 ' + agentModeName(saved.agentPreset) + '，新建对话将默认采用。');
				} catch (error) { setModelNotice('保存失败：' + error.message); }
				finally { setSaving(false); }
			}
			async function toggleDefaultWebSearch(nextValue) {
				var next = Boolean(nextValue);
				if (saving || loading || next === currentWebSearch) return;
				setDefaultWebSearch(next);
				setModelNotice('');
				if (typeof props.onWebSearchChange === 'function') {
					props.onWebSearchChange(next);
					return;
				}
				setSaving(true);
				try {
					var saved = await api('/settings', { method: 'POST', body: { webSearchEnabled: next } });
					setDefaultWebSearch(Boolean(saved.webSearchEnabled));
				} catch (error) { setModelNotice('保存失败：' + error.message); }
				finally { setSaving(false); }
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
			var currentModel = controlledModel ? normalizeAgentPreset(props.agentPreset) : defaultModel;
			var currentWebSearch = controlledSearch ? Boolean(props.webSearchEnabled) : defaultWebSearch;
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
				h('section', { className: 'dsh-wh-settings-card', 'aria-label': '模型预配置与联网搜索' },
					h('h3', null, '02 · 模型预配置与联网搜索'),
					h('div', { className: 'dsh-wh-field' },
						h('strong', null, '默认回答模型'),
						h('p', { className: 'dsh-wh-muted' }, '作为新开单师对话、多师议事与女娲提炼的默认模型；也可在各页面输入框内随时切换。'),
						h('div', { className: 'dsh-wh-model-grid', role: 'radiogroup', 'aria-label': '默认回答模型' },
							AGENT_MODES.map(function (mode, idx) {
								var selected = currentModel === mode.id;
								return h('button', {
									key: mode.id,
									type: 'button',
									role: 'radio',
									'aria-checked': selected,
									className: 'dsh-wh-style-chip' + (selected ? ' is-on' : ''),
									disabled: loading || saving,
									onClick: function () { return chooseDefaultModel(mode.id); },
									onKeyDown: function (event) {
										var nextIdx = -1;
										if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIdx = (idx + 1) % AGENT_MODES.length;
										else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIdx = (idx - 1 + AGENT_MODES.length) % AGENT_MODES.length;
										if (nextIdx < 0) return;
										event.preventDefault();
										chooseDefaultModel(AGENT_MODES[nextIdx].id);
										var btns = event.currentTarget.parentElement && event.currentTarget.parentElement.querySelectorAll('[role="radio"]');
										if (btns && btns[nextIdx] && btns[nextIdx].focus) btns[nextIdx].focus();
									},
								}, h('strong', null, mode.name));
							}))),
					h('div', { className: 'dsh-wh-onboard-settings-row' },
						h('div', null,
							h('strong', null, '问答时默认搜索互联网已有资料'),
							h('p', { className: 'dsh-wh-muted' }, currentWebSearch
								? '已默认开启：遇到需要当下事实、公开数据或现实事件的问题时，允许模型按需检索互联网资料（取决于当前模型/宿主搜索能力）；问答页可随时关闭。'
								: '已默认关闭：仅基于大师 SKILL.md、扩展资料与当前对话作答；需要查实时事实时可在问答页输入框内一键开启。')),
						h(WebSearchToggle, {
							enabled: currentWebSearch,
							disabled: loading || saving,
							ariaLabel: '默认开启搜索互联网已有资料',
							onChange: toggleDefaultWebSearch,
						})),
					modelNotice ? h('p', { role: 'status', className: 'dsh-wh-notice' }, modelNotice) : null),
				h('section', { className: 'dsh-wh-settings-card', 'aria-label': '回复风格与上手引导' },
					h('h3', null, '03 · 回复风格与上手引导'),
					h('div', { className: 'dsh-wh-field dsh-wh-style-block' },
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
						loading || saving || notice ? h('p', { role: 'status', className: 'dsh-wh-notice' }, loading ? '正在读取设置…' : saving ? '正在保存…' : notice) : null),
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
					h('h3', null, '04 · 本地目录与资料'),
					h(StorageSettings, { directory: props.directory, onSaved: props.onDirectorySaved, flat: true, hideTitle: true })),
				h('section', {
					ref: versionCardRef,
					className: 'dsh-wh-settings-card' + (emphasizeUpdate ? ' is-emphasis' : ''),
					id: 'dsh-wh-version-card',
					'aria-label': '版本与更新',
				},
					h('div', { className: 'dsh-wh-version-head' },
						h('h3', null, '05 · 版本与更新'),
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
					h('button', { type: 'button', className: 'dsh-wh-close-btn', 'aria-label': '关闭弹窗', onClick: function () { close('close'); } }, IconClose(20))),
				props.children);
		}

		const FEEDBACK_QR_SRC = 'data:image/jpeg;base64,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';

		function FeedbackPanel() {
			return h('div', { className: 'dsh-wh-feedback' },
				h('p', { className: 'dsh-wh-feedback-lead' }, '扫码添加作者微信，反馈「智囊团」使用体验。'),
				h('div', { className: 'dsh-wh-feedback-qr' },
					h('img', { src: FEEDBACK_QR_SRC, alt: '智囊团作者个人微信二维码', width: 248, height: 248 })),
				h('p', { className: 'dsh-wh-feedback-note' }, '遇到问题、想要的新人物或新功能，都可以直接微信联系。'),
				h('p', { className: 'dsh-wh-feedback-note is-muted' }, '也可以直接在 ',
					h('a', { className: 'dsh-wh-link', href: 'https://github.com/Yvonnewll/dsh-wisdom-hall/issues', target: '_blank', rel: 'noreferrer' }, 'GitHub Issues'),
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
						h('button', { type: 'button', className: 'dsh-wh-close-btn dsh-wh-onboarding-close', 'aria-label': '关闭引导', onClick: function () { props.onDismiss('close'); } }, IconClose(20)))),
				h('div', { className: 'dsh-wh-onboarding-body' },
					h('p', { className: 'dsh-wh-sr-only', 'aria-live': 'polite' }, '第 ' + step + ' 步，共 3 步：' + stepTitles[step]),
					step === 1 ? h('div', { className: 'dsh-wh-onboarding-step1' },
						h('h3', { tabIndex: -1, ref: titleRef }, '欢迎来到智囊团'),
						h('p', { className: 'dsh-wh-onboarding-lead' }, '这里住着 52 位不同领域的大师。你可以单独请教一位，或邀 2–4 位同场议事；所有对话自动以 Markdown 存在本机。'),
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
							h(StorageSettings, { directory: props.directory, onSaved: props.onDirectorySaved, flat: true, hideTitle: true })))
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

			var agentModeState = useState(normalizeAgentPreset(restored.agentPreset || readSavedAgentPreset()));
			var agentPreset = agentModeState[0];
			var setAgentPreset = agentModeState[1];
			var webSearchState = useState(typeof restored.webSearchEnabled === 'boolean' ? restored.webSearchEnabled : readSavedWebSearch());
			var webSearchEnabled = webSearchState[0];
			var setWebSearchEnabled = webSearchState[1];
			var userPickedModelRef = useRef(Boolean(restored.agentPreset));
			var userPickedSearchRef = useRef(typeof restored.webSearchEnabled === 'boolean');
			var legacyModelSettingsRef = useRef(false);
			function changeDraftModel(next) {
				userPickedModelRef.current = true;
				setAgentPreset(normalizeAgentPreset(next));
			}
			function changeDraftWebSearch(next) {
				userPickedSearchRef.current = true;
				setWebSearchEnabled(Boolean(next));
			}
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
			var settingsSeqRef = useRef({ themeMode: 0, replyStyle: 0, agentPreset: 0, webSearchEnabled: 0, onboarding: 0 });
			var settingsConfirmedRef = useRef({ themeMode: null, replyStyle: null, agentPreset: null, webSearchEnabled: null, onboarding: null });
			var dirtyFieldsRef = useRef({ themeMode: false, replyStyle: false, agentPreset: false, webSearchEnabled: false, onboarding: false });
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
				if (dirtyFieldsRef.current.agentPreset) next.agentPreset = overview.agentPreset;
				if (dirtyFieldsRef.current.webSearchEnabled) next.webSearchEnabled = overview.webSearchEnabled;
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
				if ((!onlyClean || !dirtyFieldsRef.current.agentPreset) && typeof settings.agentPreset === 'string') {
					var normPreset = normalizeAgentPreset(settings.agentPreset);
					legacyModelSettingsRef.current = false;
					settingsConfirmedRef.current.agentPreset = normPreset;
					writeSavedAgentPreset(normPreset);
					if (!userPickedModelRef.current) setAgentPreset(normPreset);
				}
				if ((!onlyClean || !dirtyFieldsRef.current.webSearchEnabled) && typeof settings.webSearchEnabled === 'boolean') {
					legacyModelSettingsRef.current = false;
					settingsConfirmedRef.current.webSearchEnabled = settings.webSearchEnabled;
					writeSavedWebSearch(settings.webSearchEnabled);
					if (!userPickedSearchRef.current) setWebSearchEnabled(settings.webSearchEnabled);
				}
				if ((!onlyClean || !dirtyFieldsRef.current.onboarding) && settings.onboarding) {
					settingsConfirmedRef.current.onboarding = normalizeOnboarding(settings.onboarding);
				}
				setOverview(function (prev) {
					var next = Object.assign({}, prev);
					if ((!onlyClean || !dirtyFieldsRef.current.replyStyle) && settings.replyStyle) next.replyStyle = replyStyle(settings.replyStyle).id;
					if ((!onlyClean || !dirtyFieldsRef.current.themeMode) && THEME_MODES.indexOf(settings.themeMode) >= 0) next.themeMode = settings.themeMode;
					if ((!onlyClean || !dirtyFieldsRef.current.agentPreset) && typeof settings.agentPreset === 'string') next.agentPreset = normalizeAgentPreset(settings.agentPreset);
					if ((!onlyClean || !dirtyFieldsRef.current.webSearchEnabled) && typeof settings.webSearchEnabled === 'boolean') next.webSearchEnabled = settings.webSearchEnabled;
					if ((!onlyClean || !dirtyFieldsRef.current.onboarding) && settings.onboarding) next.onboarding = normalizeOnboarding(settings.onboarding);
					if (settings.version) next.version = settings.version;
					if (settings.transcriptsDir) next.transcriptsDir = settings.transcriptsDir;
					return next;
				});
			}
			function patchSettings(partial) {
				var body = partial || {};
				var hasModelOrSearch = Boolean(body.agentPreset) || Object.prototype.hasOwnProperty.call(body, 'webSearchEnabled');
				if (body.agentPreset) writeSavedAgentPreset(normalizeAgentPreset(body.agentPreset));
				if (typeof body.webSearchEnabled === 'boolean') writeSavedWebSearch(body.webSearchEnabled);
				if (legacyServerRef.current && (body.themeMode || hasModelOrSearch || body.onboarding || body.clearOnboarding)) {
					if (body.themeMode) {
						setThemeMode(body.themeMode);
						writeThemeMode(body.themeMode);
						setOverview(function (prev) { return Object.assign({}, prev, { themeMode: body.themeMode }); });
					}
					if (body.agentPreset) {
						var legacyModel = normalizeAgentPreset(body.agentPreset);
						setAgentPreset(legacyModel);
						setOverview(function (prev) { return Object.assign({}, prev, { agentPreset: legacyModel }); });
					}
					if (typeof body.webSearchEnabled === 'boolean') {
						setWebSearchEnabled(body.webSearchEnabled);
						setOverview(function (prev) { return Object.assign({}, prev, { webSearchEnabled: body.webSearchEnabled }); });
					}
					setSettingsNotice('当前连接的是旧版插件服务，请重新加载 Harness 后保存默认设置。');
					if (!body.replyStyle) return Promise.resolve({ ok: true, legacy: true });
					body = { replyStyle: body.replyStyle };
				} else if (legacyModelSettingsRef.current && hasModelOrSearch) {
					var restBody = Object.assign({}, body);
					if (body.agentPreset) {
						var localModel = normalizeAgentPreset(body.agentPreset);
						userPickedModelRef.current = false;
						settingsConfirmedRef.current.agentPreset = localModel;
						setAgentPreset(localModel);
						setOverview(function (prev) { return Object.assign({}, prev, { agentPreset: localModel }); });
						delete restBody.agentPreset;
					}
					if (typeof body.webSearchEnabled === 'boolean') {
						userPickedSearchRef.current = false;
						settingsConfirmedRef.current.webSearchEnabled = body.webSearchEnabled;
						setWebSearchEnabled(body.webSearchEnabled);
						setOverview(function (prev) { return Object.assign({}, prev, { webSearchEnabled: body.webSearchEnabled }); });
						delete restBody.webSearchEnabled;
					}
					if (Object.keys(restBody).length === 0) return Promise.resolve({ ok: true, localOnly: true });
					body = restBody;
				}
				var fields = Object.keys(body);
				fields.forEach(function (field) {
					if (field === 'themeMode' || field === 'replyStyle' || field === 'agentPreset' || field === 'webSearchEnabled' || field === 'onboarding' || field === 'clearOnboarding') {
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
				if (body.agentPreset) {
					var optimisticModel = normalizeAgentPreset(body.agentPreset);
					userPickedModelRef.current = false;
					setAgentPreset(optimisticModel);
					setOverview(function (prev) { return Object.assign({}, prev, { agentPreset: optimisticModel }); });
				}
				if (typeof body.webSearchEnabled === 'boolean') {
					userPickedSearchRef.current = false;
					setWebSearchEnabled(body.webSearchEnabled);
					setOverview(function (prev) { return Object.assign({}, prev, { webSearchEnabled: body.webSearchEnabled }); });
				}
				var seqSnapshot = {
					themeMode: settingsSeqRef.current.themeMode,
					replyStyle: settingsSeqRef.current.replyStyle,
					agentPreset: settingsSeqRef.current.agentPreset,
					webSearchEnabled: settingsSeqRef.current.webSearchEnabled,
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
						if (body.agentPreset && seqSnapshot.agentPreset === settingsSeqRef.current.agentPreset) {
							dirtyFieldsRef.current.agentPreset = false;
							settingsConfirmedRef.current.agentPreset = normalizeAgentPreset(saved.agentPreset);
						}
						if (typeof body.webSearchEnabled === 'boolean' && seqSnapshot.webSearchEnabled === settingsSeqRef.current.webSearchEnabled) {
							dirtyFieldsRef.current.webSearchEnabled = false;
							settingsConfirmedRef.current.webSearchEnabled = Boolean(saved.webSearchEnabled);
						}
						if ((body.onboarding || body.clearOnboarding) && seqSnapshot.onboarding === settingsSeqRef.current.onboarding) {
							dirtyFieldsRef.current.onboarding = false;
							settingsConfirmedRef.current.onboarding = normalizeOnboarding(saved.onboarding);
						}
						setOverview(function (prev) {
							var next = Object.assign({}, prev, {
								replyStyle: dirtyFieldsRef.current.replyStyle ? prev.replyStyle : replyStyle(saved.replyStyle).id,
								themeMode: dirtyFieldsRef.current.themeMode ? prev.themeMode : (THEME_MODES.indexOf(saved.themeMode) >= 0 ? saved.themeMode : prev.themeMode),
								agentPreset: dirtyFieldsRef.current.agentPreset ? prev.agentPreset : normalizeAgentPreset(saved.agentPreset || prev.agentPreset),
								webSearchEnabled: dirtyFieldsRef.current.webSearchEnabled ? prev.webSearchEnabled : (typeof saved.webSearchEnabled === 'boolean' ? saved.webSearchEnabled : Boolean(prev.webSearchEnabled)),
								onboarding: dirtyFieldsRef.current.onboarding ? prev.onboarding : normalizeOnboarding(saved.onboarding),
								version: saved.version || prev.version,
								transcriptsDir: saved.transcriptsDir || prev.transcriptsDir,
							});
							return next;
						});
						setSettingsNotice('');
						return saved;
					}).catch(function (error) {
						var unsupportedModelFields = hasModelOrSearch
							&& Object.keys(body).every(function (k) { return k === 'agentPreset' || k === 'webSearchEnabled'; })
							&& (error && (error.code === 'bad-settings-patch' || /不支持的设置字段/.test(String(error.message || ''))));
						if (unsupportedModelFields) {
							legacyModelSettingsRef.current = true;
							if (body.agentPreset && seqSnapshot.agentPreset === settingsSeqRef.current.agentPreset) {
								dirtyFieldsRef.current.agentPreset = false;
								settingsConfirmedRef.current.agentPreset = normalizeAgentPreset(body.agentPreset);
							}
							if (typeof body.webSearchEnabled === 'boolean' && seqSnapshot.webSearchEnabled === settingsSeqRef.current.webSearchEnabled) {
								dirtyFieldsRef.current.webSearchEnabled = false;
								settingsConfirmedRef.current.webSearchEnabled = body.webSearchEnabled;
							}
							return { ok: true, localOnly: true };
						}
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
						if (body.agentPreset && seqSnapshot.agentPreset === settingsSeqRef.current.agentPreset) {
							var rollbackModel = settingsConfirmedRef.current.agentPreset || 'standard';
							dirtyFieldsRef.current.agentPreset = false;
							writeSavedAgentPreset(rollbackModel);
							setAgentPreset(rollbackModel);
							setOverview(function (prev) { return Object.assign({}, prev, { agentPreset: rollbackModel }); });
						}
						if (typeof body.webSearchEnabled === 'boolean' && seqSnapshot.webSearchEnabled === settingsSeqRef.current.webSearchEnabled) {
							var rollbackSearch = Boolean(settingsConfirmedRef.current.webSearchEnabled);
							dirtyFieldsRef.current.webSearchEnabled = false;
							writeSavedWebSearch(rollbackSearch);
							setWebSearchEnabled(rollbackSearch);
							setOverview(function (prev) { return Object.assign({}, prev, { webSearchEnabled: rollbackSearch }); });
						}
						setSettingsNotice('设置保存失败：' + (error.message || '请重试'));
						throw error;
					});
				});
				return settingsQueueRef.current;
			}
			useEffect(function () {
				rememberPage({ view: view, domainId: domainId, masterId: masterId, deskTarget: deskTarget,
					conversation: activeConversation, agentPreset: agentPreset, webSearchEnabled: webSearchEnabled });
			}, [view, domainId, masterId, deskTarget, activeConversation, agentPreset, webSearchEnabled]);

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
						legacyModelSettingsRef.current = typeof data.agentPreset === 'undefined' && typeof data.webSearchEnabled === 'undefined';
						setOverview(function (prev) { return mergeOverviewKeepingPending(prev, data, forceSync ? 'sync' : 'overview'); });
						applyServerSettings({
							themeMode: data.themeMode,
							replyStyle: data.replyStyle,
							agentPreset: data.agentPreset,
							webSearchEnabled: data.webSearchEnabled,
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
				setDeskTarget(target || { tab: '', sessionId: '', notePath: '' });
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
				setDeskTarget({ tab: '', sessionId: '', notePath: '' });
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
					webSearchEnabled: typeof options.webSearchEnabled === 'boolean'
						? options.webSearchEnabled
						: (typeof archived.webSearchEnabled === 'boolean' ? archived.webSearchEnabled : webSearchEnabled),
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

			var isHomeView = view === 'hall' || view === 'council';
			var containerClass = 'dsh-wh' + (isHomeView ? ' is-hall' : ' is-room') + (view === 'council' ? ' is-council-tab' : '') + (view === 'master' ? ' is-master-page' : '') + (view === 'conversation' ? ' is-conversation' : '');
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
			var showCenterNav = isHomeView;
			var domainsNavActive = view === 'hall';
			var councilNavActive = view === 'council';
			var dockedInHall = (view === 'hall' && overviewStatus === 'ready') || view === 'council' || (view === 'master' && Boolean(activeMaster));
			var primaryNav = showCenterNav ? h('nav', { className: 'dsh-wh-primary-nav', 'aria-label': '主要功能' },
				h('button', {
					type: 'button',
					className: 'dsh-wh-primary-tab' + (domainsNavActive ? ' is-active' : ''),
					'aria-current': domainsNavActive ? 'page' : undefined,
					onClick: goHall,
				}, IconDomains(), h('span', null, '领域选师')),
				h('button', {
					type: 'button',
					className: 'dsh-wh-primary-tab' + (councilNavActive ? ' is-active' : ''),
					'aria-current': councilNavActive ? 'page' : undefined,
					onClick: function () { setError(''); setCouncilSeed(null); setView('council'); },
				}, IconCouncil(), h('span', null, '多师议事'))) : null;
			var chromeActions = h('div', { className: 'dsh-wh-chrome', role: 'group', 'aria-label': '通用功能' },
				h('button', {
					type: 'button',
					className: 'dsh-wh-icon-tool dsh-wh-history-btn' + (view === 'archive' ? ' is-active' : ''),
					'aria-label': '历史对话',
					title: '历史对话',
					onClick: goArchive,
				}, IconHistory(), h('span', { className: 'dsh-wh-sr-only' }, '历史对话')),
				h(ThemeToggle, { mode: themeMode, iconOnly: true, onChange: function (mode) { return patchSettings({ themeMode: mode }).catch(function () {}); } }),
				h('button', {
					type: 'button',
					className: 'dsh-wh-icon-tool dsh-wh-settings-btn' + (settingsBadge ? ' has-update' : ''),
					'aria-label': '系统设置',
					title: settingsTitle,
					onClick: function () { openSettings(Boolean(settingsBadge)); },
				}, IconSettings(), h('span', { className: 'dsh-wh-sr-only' }, '系统设置'),
					settingsBadge ? h('span', { className: 'dsh-wh-update-dot', 'aria-hidden': 'true' }) : null));
			var archiveRefreshAction = view === 'archive'
				? h('button', { type: 'button', className: 'dsh-wh-btn', disabled: syncing, onClick: function () { loadOverview(true); } }, syncing ? '刷新中…' : '刷新本地记录')
				: null;
			var globalFabButtons = h('div', { className: 'dsh-wh-global-fab' + (dockedInHall ? ' is-inline' : ''), role: 'group', 'aria-label': '引导与反馈' },
				h('button', {
					type: 'button',
					className: 'dsh-wh-fab-btn dsh-wh-guide-btn',
					'aria-label': '打开新手引导',
					title: '新手引导',
					onClick: reopenOnboardingFromTopbar,
				},
					h('span', { className: 'dsh-wh-fab-icon', 'aria-hidden': 'true' }, IconCompass()),
					h('span', { className: 'dsh-wh-fab-label' }, '引导')),
				h('button', {
					type: 'button',
					className: 'dsh-wh-fab-btn dsh-wh-feedback-fab',
					'aria-label': '使用反馈',
					title: '使用反馈',
					onClick: function () { setFeedbackOpen(true); },
				},
					h('span', { className: 'dsh-wh-fab-icon', 'aria-hidden': 'true' }, IconFeedback()),
					h('span', { className: 'dsh-wh-fab-label' }, '反馈')));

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
				!isHomeView ? h('nav', { className: 'dsh-wh-navigation', 'aria-label': '全局导航' },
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
					{ className: 'dsh-wh-top' + (view === 'master' ? ' is-master' : '') + (showCenterNav ? ' has-center-nav' : '') },
					h(
						'div',
						{ className: 'dsh-wh-title-wrap' },
						h('div', { className: 'dsh-wh-h1-row' },
							h(
								'h1',
								{ key: isHomeView ? 'home' : (view + ':' + (domainId || '') + ':' + (masterId || '')) },
								isHomeView
									? '智囊团'
									: view === 'domain' && domain
										? domain.name
										: view === 'master' && activeMaster
											? activeMaster.name
												: view === 'add' ? '女娲炼师'
											: view === 'conversation' && activeConversation
												? (activeConversation.isCouncil ? '多师议事' : (activeConversation.masterName || '专家对话'))
												: '历史对话',
							),
							isHomeView && (overview.version || (updateInfo && updateInfo.currentVersion))
								? h('button', {
									type: 'button',
									className: 'dsh-wh-ver-tag',
									title: '查看当前版本与更新',
									onClick: function () { openSettings(true); },
								}, 'v' + (overview.version || updateInfo.currentVersion))
								: null),
					),
					primaryNav,
					h('div', { className: 'dsh-wh-top-right' },
						archiveRefreshAction,
						chromeActions),
				),
				),
			storageOpen
				? h(Modal, { title: '系统设置', className: 'dsh-wh-settings-modal', onClose: function () { setStorageOpen(false); setSettingsFocusVersion(false); } },
					h(SystemSettings, {
						directory: overview.transcriptsDir,
						replyStyle: overview.replyStyle,
						themeMode: themeMode,
						agentPreset: overview.agentPreset || agentPreset,
						webSearchEnabled: typeof overview.webSearchEnabled === 'boolean' ? overview.webSearchEnabled : webSearchEnabled,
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
						onAgentPresetChange: function (preset) { return patchSettings({ agentPreset: preset }).catch(function () {}); },
						onWebSearchChange: function (enabled) { return patchSettings({ webSearchEnabled: enabled }).catch(function () {}); },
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
				: null,
			!dockedInHall ? globalFabButtons : null,
				overview.topicsMigration ? h(TopicsMigration, { pending: overview.topicsMigration, onSaved: function (result, action) {
					setOverview(function (prev) { return Object.assign({}, prev, { topicsMigration: null, topicsRoot: result.topicsRoot }); });
					setTopicsNotice(action === 'copy' ? '已复制 ' + result.copied + ' 份资料，保留 ' + result.skipped + ' 份同名文件。' : '');
					setRefresh(function (value) { return value + 1; });
				} }) : null,
				isHomeView && updateInfo && updateInfo.hasUpdate && !updateDismissed
					? h('div', { className: 'dsh-wh-update-banner', role: 'status' },
						h('span', null, '发现新版本 v' + updateInfo.latestVersion + (updateInfo.currentVersion ? '（当前 v' + updateInfo.currentVersion + '）' : '') + '，可在系统设置中一键更新。'),
						h('div', { className: 'dsh-wh-update-banner-actions' },
							h('button', { type: 'button', className: 'dsh-wh-btn is-gold', onClick: function () { openSettings(true); } }, '立即更新'),
							updateInfo.releaseUrl ? h('a', { className: 'dsh-wh-btn', href: updateInfo.releaseUrl, target: '_blank', rel: 'noreferrer' }, '更新说明') : null,
							h('button', { type: 'button', className: 'dsh-wh-close-btn is-sm', 'aria-label': '关闭新版本提示', onClick: function () { setUpdateDismissed(true); } }, IconClose(16))))
					: null,
				settingsNotice ? h('div', { className: 'dsh-wh-toast', role: 'status' },
					h('span', null, settingsNotice),
					h('button', { type: 'button', className: 'dsh-wh-close-btn is-sm', 'aria-label': '关闭设置提示', onClick: function () { setSettingsNotice(''); } }, IconClose(16))) : null,
				topicsNotice && view === 'hall' ? h('p', { className: 'dsh-wh-notice', role: 'status' }, topicsNotice) : null,
				error && !(view === 'hall' && overviewStatus === 'error') ? h('p', { className: 'dsh-wh-error', role: 'alert' }, error) : null,
					deletedSession ? h('div', { className: 'dsh-wh-toast' },
						h('span', { role: 'status' }, '对话已移到「已删除」。'),
						h('button', { type: 'button', className: 'dsh-wh-btn', disabled: restoring, onClick: undoDelete }, '撤销'),
						h('button', { type: 'button', className: 'dsh-wh-close-btn is-sm', 'aria-label': '关闭提示', onClick: function () { setDeletedSession(null); } }, IconClose(16))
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
					h('div', { className: 'dsh-wh-hall-bottom' },
						h('div', { className: 'dsh-wh-hall-bottom-spacer', 'aria-hidden': 'true' }),
						h(HomeAskEngine, {
							people: overview.people || [],
							domains: overview.domains || [],
							disabled: Boolean(busyId),
							busy: busyId === 'council',
							agentPreset: agentPreset,
							onChangeAgentPreset: changeDraftModel,
							webSearchEnabled: webSearchEnabled,
							onChangeWebSearch: changeDraftWebSearch,
							onOpenSingle: function (id, topic) {
								openMasterDesk(id, null, topic ? { topic: topic, nonce: Date.now() } : null);
							},
							onStartCouncil: function (participantIds, topic) {
								var selected = [];
								(participantIds || []).forEach(function (id) {
									var person = personById(id, overview.people);
									if (person && selected.indexOf(person) < 0) selected.push(person);
								});
								if (selected.length < 2) {
									setError('请至少选择 2 位可用大师再开启多师对话。');
									return;
								}
								var cleanTopic = String(topic || '').trim();
								return startCouncilSession(selected, overview, { topic: cleanTopic, agentPreset: agentPreset, webSearchEnabled: webSearchEnabled }, setBusyId, setError, function (sessionId) {
									enterConversation(sessionId, {
										isCouncil: true,
										title: '多师议事',
										participantNames: selected.map(function (item) { return item.name; }),
										initialQuestion: cleanTopic,
										agentPreset: agentPreset,
										webSearchEnabled: webSearchEnabled,
										returnView: 'hall',
									});
								});
							},
							onOpenCouncil: function (participantIds, topic) {
								setError('');
								setCouncilSeed({ participantIds: participantIds, topic: topic, nonce: Date.now() });
								setView('council');
							},
						}),
						globalFabButtons),
				)
					: null,
					view === 'add' ? h(AddMaster, {
						domains: overview.domains || [],
						agentPreset: agentPreset,
						onChangeAgentPreset: changeDraftModel,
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
							onChangeAgentPreset: changeDraftModel,
							webSearchEnabled: webSearchEnabled,
							onChangeWebSearch: changeDraftWebSearch,
							initialParticipantIds: councilSeed && councilSeed.participantIds,
							initialTopic: councilSeed && councilSeed.topic,
							seedNonce: councilSeed && councilSeed.nonce,
							footerRight: globalFabButtons,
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
								startCouncilSession(selected, overview, Object.assign({}, opts, { agentPreset: agentPreset, webSearchEnabled: webSearchEnabled }), setBusyId, setError, function (sessionId) {
									enterConversation(sessionId, {
										isCouncil: true,
										title: '多师议事',
										participantNames: selected.map(function (item) { return item.name; }),
										initialQuestion: opts.topic.trim(),
										agentPreset: agentPreset,
										webSearchEnabled: webSearchEnabled,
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
							onChangeAgentPreset: changeDraftModel,
							webSearchEnabled: webSearchEnabled,
							onChangeWebSearch: changeDraftWebSearch,
							footerRight: globalFabButtons,
							onStartSession: function (opts) {
								startMasterSession(activeMaster, overview, Object.assign({}, opts, { agentPreset: agentPreset, webSearchEnabled: webSearchEnabled }), setBusyId, setError, function (sessionId) {
									enterConversation(sessionId, {
										masterId: activeMaster.id,
										masterName: activeMaster.name,
										initialQuestion: opts.topic || '',
										agentPreset: agentPreset,
										webSearchEnabled: webSearchEnabled,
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
							onWebSearchChange: function (enabled) {
								var next = Boolean(enabled);
								setActiveConversation(function (prev) { return prev ? Object.assign({}, prev, { webSearchEnabled: next }) : prev; });
								api('/session-meta', { method: 'POST', body: { sessionId: activeConversation.sessionId, webSearchEnabled: next } }).catch(function () {});
							},
							onSend: function (text, sendOpts) {
								return sendConversationMessage(activeConversation.sessionId, text, sendOpts);
							},
							onSaved: function () { setRefresh(function (value) { return value + 1; }); },
						})
					: null,
			);
		}

		// ─── Homepage Question Engine & Card Flip Helpers ────────────────────────

		var CARD_FLIP_MS = 380;

		function prefersReducedMotion() {
			try {
				return Boolean(
					typeof window !== 'undefined'
					&& typeof window.matchMedia === 'function'
					&& window.matchMedia('(prefers-reduced-motion: reduce)').matches
				);
			} catch (_error) {
				return false;
			}
		}

		function resolveFlipDuration(overrideMs) {
			if (prefersReducedMotion()) return 0;
			if (typeof overrideMs === 'number') return overrideMs > 0 ? overrideMs : 0;
			return typeof document !== 'undefined' ? CARD_FLIP_MS : 0;
		}

		function HomeAskEngine(props) {
			var kitRef = useRef(null);
			if (!kitRef.current) kitRef.current = createOnboardingKit();
			var people = props.people || [];
			var domains = props.domains || [];
			var [question, setQuestion] = useState('');
			var [result, setResult] = useState(null);
			var [selectedIds, setSelectedIds] = useState([]);

			var domainById = {};
			domains.forEach(function (item) { if (item && item.id) domainById[item.id] = item; });
			var peopleById = {};
			people.forEach(function (item) { if (item && item.id && item.active !== false && !item.removed) peopleById[item.id] = item; });

			var cards = (result && Array.isArray(result.cards) ? result.cards : []).filter(function (card) {
				return Boolean(card && peopleById[card.id]);
			});
			var activeSelected = selectedIds.filter(function (id) {
				return Boolean(peopleById[id]) && cards.some(function (card) { return card.id === id; });
			});

			function runRecommend() {
				var trimmed = question.trim();
				if (!trimmed) return;
				var next = kitRef.current.recommendForQuestion(trimmed, people, { min: 1, max: 4 });
				setResult(next);
				setSelectedIds(next.cards && next.cards.length ? [next.cards[0].id] : []);
			}

			function toggleMaster(id) {
				setSelectedIds(function (current) {
					var valid = current.filter(function (item) { return Boolean(peopleById[item]); });
					if (valid.indexOf(id) >= 0) return valid.filter(function (item) { return item !== id; });
					if (valid.length >= 4) return valid;
					return valid.concat(id);
				});
			}

			function toggleAll() {
				if (!cards.length) return;
				if (activeSelected.length === cards.length) {
					setSelectedIds([cards[0].id]);
				} else {
					setSelectedIds(cards.slice(0, 4).map(function (card) { return card.id; }));
				}
			}

			function clearResults() {
				setResult(null);
				setSelectedIds([]);
			}

			function proceed() {
				if (props.disabled || !activeSelected.length) return;
				var topic = (question.trim() || (result && result.question) || '').trim();
				if (activeSelected.length === 1) {
					if (typeof props.onOpenSingle === 'function') props.onOpenSingle(activeSelected[0], topic);
				} else if (typeof props.onStartCouncil === 'function') {
					props.onStartCouncil(activeSelected.slice(0, 4), topic);
				} else if (typeof props.onOpenCouncil === 'function') {
					props.onOpenCouncil(activeSelected.slice(0, 4), topic);
				}
			}

			function openCouncilSetup() {
				if (props.disabled || activeSelected.length < 2) return;
				var topic = (question.trim() || (result && result.question) || '').trim();
				if (typeof props.onOpenCouncil === 'function') props.onOpenCouncil(activeSelected.slice(0, 4), topic);
			}

			var singleMaster = activeSelected.length === 1 ? peopleById[activeSelected[0]] : null;
			var singleDomain = singleMaster ? domainById[singleMaster.domain] : null;
			var selectedMasters = activeSelected.map(function (id) { return peopleById[id]; }).filter(Boolean);
			var proceedLabel = props.busy
				? '正在开启多师对话…'
				: activeSelected.length === 0
					? '请先选择大师'
					: activeSelected.length === 1 && singleMaster
						? '进入「' + (singleDomain ? singleDomain.name : '领域') + '」打开 ' + singleMaster.name
						: '进入多师对话（' + activeSelected.length + ' 位）';
			var selectionHint = activeSelected.length === 0
				? '勾选 1 位进领域打开大师，勾选多位进入多师对话'
				: activeSelected.length === 1 && singleMaster
					? '已选 ' + singleMaster.name + (singleDomain ? '（' + singleDomain.name + '）' : '') + ' · 将进入所属领域并打开大师'
					: '已选 ' + selectedMasters.map(function (item) { return item.name; }).join('、') + '（' + activeSelected.length + ' 位）· 将直接进入多师对话';

			return h(
				'div',
				{
					className: 'dsh-wh-ask-dock',
					onKeyDown: function (event) {
						if (event.key === 'Escape' && result) clearResults();
					},
				},
				h(
					'section',
					{ className: 'dsh-wh-ask' + (result ? ' has-results' : ''), 'aria-label': '首页问策推荐' },
					result
						? h(
							'div',
							{ className: 'dsh-wh-ask-results', role: 'region', 'aria-live': 'polite', 'aria-label': '推荐大师列表' },
							h(
								'div',
								{ className: 'dsh-wh-ask-head' },
								h('p', { className: 'dsh-wh-ask-summary' }, result.summary || '已为你推荐以下大师：'),
								h('div', { className: 'dsh-wh-ask-tools' },
									cards.length >= 2
										? h('button', {
											type: 'button',
											className: 'dsh-wh-link',
											onClick: toggleAll,
										}, activeSelected.length === cards.length ? '仅选首位' : '全选这 ' + cards.length + ' 位')
										: null,
									h('button', { type: 'button', className: 'dsh-wh-link', onClick: clearResults }, '收起')),
							),
							cards.length
								? h(
									'div',
									{ className: 'dsh-wh-ask-grid' },
									cards.map(function (card) {
										var person = peopleById[card.id];
										var dom = domainById[person.domain];
										var isSelected = activeSelected.indexOf(card.id) >= 0;
										return h(
											'button',
											{
												type: 'button',
												key: card.id,
												className: 'dsh-wh-ask-card' + (isSelected ? ' is-selected' : ''),
												'aria-pressed': isSelected,
												disabled: Boolean(props.disabled),
												onClick: function () { toggleMaster(card.id); },
											},
											h('span', { className: 'dsh-wh-ask-card-top' },
												h('span', { className: 'dsh-wh-council-face' }, h(Portrait, { person: person })),
												h('span', { className: 'dsh-wh-ask-card-id' },
													h('strong', null, person.name),
													dom ? h('span', { className: 'dsh-wh-ask-domain' }, dom.seal + ' · ' + dom.name) : null),
												h('span', { className: 'dsh-wh-ask-check' + (isSelected ? ' is-on' : ''), 'aria-hidden': 'true' }, isSelected ? '✓' : '')),
											card.matchedTags && card.matchedTags.length
												? h('span', { className: 'dsh-wh-ask-tags' },
													card.matchedTags.slice(0, 2).map(function (tag) {
														return h('span', { key: tag, className: 'dsh-wh-tag' }, tag);
													}))
												: null,
											h('span', { className: 'dsh-wh-ask-reason' }, card.reason),
										);
									}),
								)
								: h('p', { className: 'dsh-wh-empty', role: 'status' }, '当前名册中暂无可用大师，可在「历史对话」恢复或通过「女娲炼师」添加。'),
							cards.length
								? h(
									'div',
									{ className: 'dsh-wh-ask-footer' },
									h('span', { className: 'dsh-wh-ask-status' }, selectionHint),
									h('div', { className: 'dsh-wh-ask-footer-actions' },
										activeSelected.length >= 2 && typeof props.onOpenCouncil === 'function' && typeof props.onStartCouncil === 'function'
											? h('button', {
												type: 'button',
												className: 'dsh-wh-link',
												disabled: Boolean(props.disabled),
												onClick: openCouncilSetup,
											}, '去议事厅微调')
											: null,
										h('button', {
											type: 'button',
											className: 'dsh-wh-primary',
											disabled: Boolean(props.disabled) || !activeSelected.length,
											onClick: proceed,
										}, proceedLabel)),
								)
								: null,
						)
						: null,
					h(
						'div',
						{ className: 'dsh-wh-ask-bar' },
						h('label', { className: 'dsh-wh-sr-only', htmlFor: 'dsh-wh-home-ask-input' }, '输入你的问题，由插件推荐合适的大师'),
						h('textarea', {
							id: 'dsh-wh-home-ask-input',
							className: 'dsh-wh-textarea dsh-wh-ask-input',
							rows: 1,
							placeholder: '输入你想理清的问题，智囊团为你推荐 1–4 位最合适的大师…',
							title: 'Enter 推荐大师，Shift+Enter 换行',
							value: question,
							disabled: Boolean(props.disabled),
							onChange: function (event) { setQuestion(event.target.value); },
							onKeyDown: function (event) {
								if (isSubmitEnter(event)) {
									event.preventDefault();
									runRecommend();
								}
							},
						}),
						h(
							'div',
							{ className: 'dsh-wh-composer-inline-bar' },
							h(
								'div',
								{ className: 'dsh-wh-composer-inline-controls' },
								typeof props.onChangeAgentPreset === 'function'
									? h(AgentModePicker, { value: props.agentPreset || 'standard', onChange: props.onChangeAgentPreset, disabled: Boolean(props.disabled), compact: true })
									: null,
								typeof props.onChangeWebSearch === 'function'
									? h(WebSearchToggle, { enabled: Boolean(props.webSearchEnabled), onChange: props.onChangeWebSearch, disabled: Boolean(props.disabled), compact: true })
									: null,
							),
							h('div', { className: 'dsh-wh-ask-submit' },
								h('button', {
									type: 'button',
									className: 'dsh-wh-primary',
									disabled: Boolean(props.disabled) || !question.trim(),
									onClick: runRecommend,
								}, result ? '重新推荐' : '推荐大师')),
						),
					),
				),
			);
		}

		// ─── Hall Doors & Domain Roster ──────────────────────────────────────────

		var DOOR_GAP = 16;

		function computeDoorCols(width, count) {
			var available = Number(width) > 0 ? Number(width) : 1060;
			var minCard = available < 760 ? 164 : 236;
			var cols = Math.floor((available + DOOR_GAP) / (minCard + DOOR_GAP));
			return Math.max(1, Math.min(count || 1, cols || 1));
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
			var [flippingId, setFlippingId] = useState('');
			var flipTimerRef = useRef(null);
			var colsState = useState(function () {
				var initialWidth = typeof window !== 'undefined' && window.innerWidth ? window.innerWidth : 1060;
				return computeDoorCols(initialWidth, doorCount);
			});
			var cols = colsState[0];
			var setCols = colsState[1];
			useEffect(function () {
				return function () {
					if (flipTimerRef.current) {
						clearTimeout(flipTimerRef.current);
						flipTimerRef.current = null;
					}
				};
			}, []);
			useEffect(function () {
				function measure() {
					var el = wrapRef.current;
					if (!el) return;
					var host = el.parentElement || el;
					var width = host && host.clientWidth ? host.clientWidth : (typeof window !== 'undefined' && window.innerWidth ? window.innerWidth : 0);
					if (!width) return;
					setCols(computeDoorCols(width, doorCount));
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

			function triggerDoorFlip(key, callback) {
				if (flippingId || typeof callback !== 'function') return;
				var duration = resolveFlipDuration(props.flipDurationMs);
				if (duration <= 0) {
					callback();
					return;
				}
				setFlippingId(key);
				flipTimerRef.current = setTimeout(function () {
					flipTimerRef.current = null;
					callback();
				}, duration);
			}

			var doorWidth = doorBasisWidth(cols);
			return h(
				'div',
				{ ref: wrapRef, className: 'dsh-wh-doors' + (flippingId ? ' has-flipping' : ''), style: { '--wh-door-cols': cols } },
				domains.map(function (domain, index) {
					var masterCount = people.filter(function (person) {
						return person && person.domain === domain.id && person.active !== false && !person.removed;
					}).length;
					return h(Door, {
						key: domain.id,
						domain: domain,
						index: index,
						flipping: flippingId === domain.id,
						flipLocked: Boolean(flippingId),
						onOpen: function (id) {
							triggerDoorFlip(id, function () { if (props.onOpen) props.onOpen(id); });
						},
						resolvedTheme: props.resolvedTheme,
						masterCount: masterCount,
						width: doorWidth,
					});
				}).concat(h(NuwaDoor, {
					key: 'nuwa',
					index: domains.length,
					pending: props.busyId === 'nuwa',
					flipping: flippingId === 'nuwa',
					flipLocked: Boolean(flippingId),
					resolvedTheme: props.resolvedTheme,
					onOpen: function () {
						triggerDoorFlip('nuwa', props.onNuwa);
					},
					onImport: function () {
						triggerDoorFlip('nuwa', props.onNuwaImport);
					},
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
					className: 'dsh-wh-door is-nuwa' + (failed ? ' is-plain' : '') + (props.pending ? ' is-busy' : '') + (props.flipping ? ' is-flipping' : ''),
					style: { '--wh-tint': '#e4d2a8', animationDelay: props.index * 80 + 'ms', width: props.width },
				},
				h(
					'span',
					{ className: 'dsh-wh-door-face dsh-wh-door-front' },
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
						onClick: function (event) {
							if (event && event.stopPropagation) event.stopPropagation();
							if (props.onImport) props.onImport();
						},
					}, '导入已有 Skill'),
				),
				h(
					'span',
					{ className: 'dsh-wh-door-face dsh-wh-door-back', 'aria-hidden': 'true' },
					h('span', { className: 'dsh-wh-flip-back-seal' }, '造'),
					h('span', { className: 'dsh-wh-flip-back-title' }, '女娲炼师'),
					h('span', { className: 'dsh-wh-flip-back-hint' }, '请入女娲…'),
				),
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
					className: 'dsh-wh-door' + (failed ? ' is-plain' : '') + (props.flipping ? ' is-flipping' : ''),
					'data-domain': domain.id,
					style: { '--wh-tint': domain.tint, animationDelay: props.index * 80 + 'ms', width: props.width },
					onClick: function () { props.onOpen(domain.id); },
				},
				h(
					'span',
					{ className: 'dsh-wh-door-face dsh-wh-door-front' },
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
				),
				h(
					'span',
					{ className: 'dsh-wh-door-face dsh-wh-door-back', 'aria-hidden': 'true' },
					h('span', { className: 'dsh-wh-flip-back-seal' }, domain.seal),
					h('span', { className: 'dsh-wh-flip-back-title' }, domain.name),
					h('span', { className: 'dsh-wh-flip-back-hint' }, '启扉入座…'),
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
			var [flippingId, setFlippingId] = useState('');
			var flipTimerRef = useRef(null);
			useEffect(function () {
				return function () {
					if (flipTimerRef.current) {
						clearTimeout(flipTimerRef.current);
						flipTimerRef.current = null;
					}
				};
			}, []);
			function handleSelect(item, event) {
				if (flippingId) return;
				if (event && event.currentTarget && event.currentTarget.parentElement) {
					event.currentTarget.parentElement.classList.add('is-preview-dismissed');
				}
				var duration = resolveFlipDuration(props.flipDurationMs);
				if (duration <= 0) {
					props.onSelectMaster(item);
					return;
				}
				setFlippingId(item.id);
				flipTimerRef.current = setTimeout(function () {
					flipTimerRef.current = null;
					props.onSelectMaster(item);
				}, duration);
			}
			var domainSeal = (props.domain && props.domain.seal) || '师';
			return h(
				'div',
				{ className: 'dsh-wh-grid' + (flippingId ? ' has-flipping' : '') },
				ids.map(function (id, index) {
					var item = personById(id, props.people);
					if (!item) return null;
					var stat = counts[id];
					var badgeParts = [];
					if (stat && stat.sessions > 0) badgeParts.push(stat.sessions + ' 场对话');
					if (stat && stat.notes > 0) badgeParts.push(stat.notes + ' 篇笔记');
					var profile = item.profile || {};
					var previewId = 'dsh-wh-profile-' + props.domain.id + '-' + id;
					var isFlipping = flippingId === id;
					return h('div', {
						className: 'dsh-wh-card-wrap' + (isFlipping ? ' is-flipping-wrap' : '') + (flippingId ? ' is-preview-dismissed' : ''),
						key: props.domain.id + ':' + id,
					}, h(
						'button',
						{
							type: 'button',
							className: 'dsh-wh-card' + (isFlipping ? ' is-flipping' : ''),
							'aria-describedby': previewId,
							style: { animationDelay: Math.min(index, 6) * 28 + 'ms' },
							onClick: function (event) { handleSelect(item, event); },
							onMouseEnter: placeCardPreview,
							onFocus: placeCardPreview,
							onKeyDown: function (event) {
								if (event.key === 'Escape') event.currentTarget.parentElement.classList.add('is-preview-dismissed');
							},
							onBlur: function (event) { event.currentTarget.parentElement.classList.remove('is-preview-dismissed'); },
							onMouseLeave: function (event) { event.currentTarget.parentElement.classList.remove('is-preview-dismissed'); },
						},
						h(
							'span',
							{ className: 'dsh-wh-card-front' },
							h('span', { className: 'dsh-wh-medallion' }, h(Portrait, { person: item })),
							h('span', { className: 'dsh-wh-name' }, item.name),
							h('span', { className: 'dsh-wh-card-description' }, h('strong', null, '他是谁：'), item.who || '这位大师的背景资料还在整理。'),
							h('span', { className: 'dsh-wh-card-description' }, h('strong', null, '能帮你：'), item.helps || '从他的思路提供一个分析角度。'),
							h('span', { className: 'dsh-wh-stat dsh-wh-card-counts', 'aria-hidden': badgeParts.length ? undefined : true }, badgeParts.join(' · ')),
						),
						h(
							'span',
							{ className: 'dsh-wh-card-back', 'aria-hidden': 'true' },
							h('span', { className: 'dsh-wh-flip-back-seal' }, domainSeal),
							h('span', { className: 'dsh-wh-flip-back-title' }, item.name),
							item.line ? h('span', { className: 'dsh-wh-flip-back-line' }, item.line) : null,
							h('span', { className: 'dsh-wh-flip-back-hint' }, '入座候谈…'),
						),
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
			var groupedDomains = [];
			var placedIds = {};
			(props.domains || []).forEach(function (dom) {
				var groupMembers = members.filter(function (item) {
					if (placedIds[item.id]) return false;
					return masterDomains(item).indexOf(dom.id) >= 0;
				});
				if (groupMembers.length) {
					groupMembers.forEach(function (item) { placedIds[item.id] = true; });
					groupedDomains.push({ id: dom.id, name: dom.name, seal: dom.seal || '', members: groupMembers });
				}
			});
			var ungrouped = members.filter(function (item) { return !placedIds[item.id]; });
			if (ungrouped.length) {
				groupedDomains.push({ id: 'other', name: '其他领域', seal: '', members: ungrouped });
			}
			function renderCouncilPerson(item) {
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
			}
			var results = members.length ? h(
				'div',
				{ className: 'dsh-wh-council-groups' },
				groupedDomains.map(function (group) {
					return h(
						'section',
						{ key: group.id, className: 'dsh-wh-council-domain', 'aria-label': group.name },
						h(
							'h3',
							{ className: 'dsh-wh-council-domain-title' },
							group.seal ? h('span', { className: 'dsh-wh-seal-mini', 'aria-hidden': 'true' }, group.seal) : null,
							h('span', null, group.name),
							h('span', { className: 'dsh-wh-council-domain-count' }, group.members.length + ' 位'),
						),
						h(
							'div',
							{ className: 'dsh-wh-council-grid' },
							group.members.map(renderCouncilPerson),
						),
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

			var councilPlaceholder = selectedNames.length >= 2
				? '向 ' + selectedNames.map(function (item) { return item.name; }).join('、') + ' 提出要共同讨论的问题…'
				: selectedNames.length === 1
					? '已选 ' + selectedNames[0].name + '，再选 1–3 位大师后输入要共同讨论的问题…'
					: '先在上方选择 2–4 位大师，再输入要共同讨论的问题…';
			var councilBtnTitle = selected.length < 2
				? '请先在上方选择至少 2 位大师'
				: (!topic.trim() ? '请输入要共同讨论的问题' : '开启多师议事');

			return h(
				'div',
				{ className: 'dsh-wh-council' },
				h('p', { className: 'dsh-wh-council-lead' }, '选 2–4 位大师，让他们围绕同一个问题分别判断、互相质疑，最后整理共识与分歧。议事会在同一个新会话中展开。'),
				h('h2', { className: 'dsh-wh-council-heading' }, '选择议事成员　·　' + selected.length + ' / ' + maxParticipants),
				h('div', { className: 'dsh-wh-filter-row dsh-wh-council-filter' },
					h('select', { className: 'dsh-wh-select', 'aria-label': '领域', value: domainFilter, onChange: function (e) { setDomainFilter(e.target.value); } },
						h('option', { value: '' }, '全部领域'),
						(props.domains || []).map(function (domain) { return h('option', { value: domain.id, key: domain.id }, domain.name); })),
					h('input', { type: 'search', className: 'dsh-wh-input dsh-wh-council-search', 'aria-label': '姓名', placeholder: '搜索大师姓名', value: query, onChange: function (e) { setQuery(e.target.value); } }),
				),
				results,
				h(
					'div',
					{ className: 'dsh-wh-hall-bottom' },
					h('div', { className: 'dsh-wh-hall-bottom-spacer', 'aria-hidden': 'true' }),
					h(
						'div',
						{ className: 'dsh-wh-ask-dock' },
						h(
							'section',
							{ className: 'dsh-wh-ask', 'aria-label': '多师议事提问' },
							h(
								'div',
								{ className: 'dsh-wh-ask-bar dsh-wh-council-ask-bar' },
								selectedNames.length
									? h(
										'div',
										{ className: 'dsh-wh-council-picked', 'aria-label': '已选议事成员' },
										selectedNames.map(function (item) {
											return h('button', { type: 'button', className: 'dsh-wh-chip dsh-wh-selected-person is-on', key: item.id, disabled: props.busy, 'aria-label': '移除' + item.name, onClick: function () { togglePerson(item.id); } },
												h('span', { className: 'dsh-wh-mini-face' }, h(Portrait, { person: item })), item.name, ' ×');
										}),
										h('span', { className: 'dsh-wh-council-picked-count' }, selected.length + ' / ' + maxParticipants),
									)
									: null,
								h('label', { className: 'dsh-wh-sr-only', htmlFor: 'dsh-wh-council-topic' }, '要讨论的问题'),
								h('textarea', {
									id: 'dsh-wh-council-topic',
									className: 'dsh-wh-textarea dsh-wh-ask-input',
									rows: 1,
									placeholder: councilPlaceholder,
									title: 'Enter 开启多师议事，Shift+Enter 换行',
									value: topic,
									disabled: props.busy,
									onChange: function (event) { setTopic(event.target.value); },
									onKeyDown: function (event) {
										if (isSubmitEnter(event)) { event.preventDefault(); return startCouncil(); }
									},
								}),
								h(
									'div',
									{ className: 'dsh-wh-composer-inline-bar' },
									h(
										'div',
										{ className: 'dsh-wh-composer-inline-controls' },
										h(AgentModePicker, { value: props.agentPreset || 'standard', onChange: props.onChangeAgentPreset || function () {}, disabled: props.busy, compact: true }),
										h(WebSearchToggle, { enabled: Boolean(props.webSearchEnabled), onChange: props.onChangeWebSearch || function () {}, disabled: props.busy, compact: true }),
									),
									h('div', { className: 'dsh-wh-ask-submit' },
										h('button', { type: 'button', className: 'dsh-wh-primary', disabled: !canStart, title: councilBtnTitle, onClick: startCouncil }, props.busy ? '议事准备中…' : '开启多师议事')),
								),
							),
						),
					),
					props.footerRight || null,
				),
			);
		}

		function isPlaceholderLine(text) {
			var clean = String(text || '').trim();
			return !clean || /^点击(?:下方)?开始(?:一场)?对话[。!！]?$/.test(clean);
		}

		function splitReadableParagraphs(text) {
			var raw = String(text || '').replace(/\r\n/g, '\n').trim();
			if (!raw) return [];
			var blocks = raw.split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
			var result = [];
			blocks.forEach(function (block) {
				if (block.length <= 105) {
					result.push(block);
					return;
				}
				var parts = block.split(/(?<=[。！？；!?])\s*/).map(function (s) { return s.trim(); }).filter(Boolean);
				if (parts.length <= 1) {
					result.push(block);
					return;
				}
				var acc = '';
				parts.forEach(function (sentence) {
					if (acc && (acc.length + sentence.length > 105)) {
						result.push(acc);
						acc = sentence;
					} else {
						acc = acc ? (acc + sentence) : sentence;
					}
				});
				if (acc) result.push(acc);
			});
			return result;
		}

		function textsOverlap(a, b) {
			var s1 = String(a || '').replace(/\s+/g, '').trim();
			var s2 = String(b || '').replace(/\s+/g, '').trim();
			if (!s1 || !s2) return false;
			if (s1 === s2 || s1.indexOf(s2) >= 0 || s2.indexOf(s1) >= 0) return true;
			var head = Math.min(18, s1.length, s2.length);
			return head >= 12 && s1.slice(0, head) === s2.slice(0, head);
		}

		function buildMasterArchiveData(master, domainName) {
			var profile = (master && master.profile) || {};
			var who = String(master && master.who || '').trim();
			var helps = String(master && master.helps || '').trim();
			var overview = String(profile.overview || '').trim();
			var rawLine = String(master && master.line || '').trim();

			var tagline = '';
			if (!isPlaceholderLine(rawLine)) {
				tagline = rawLine;
			} else if (who) {
				var firstSentence = who.split(/[。！？；\n]/)[0].trim();
				tagline = firstSentence.length > 52 ? (firstSentence.slice(0, 50) + '…') : firstSentence;
			} else if (overview) {
				var firstOverview = overview.split(/[。！？；\n]/)[0].trim();
				tagline = firstOverview.length > 52 ? (firstOverview.slice(0, 50) + '…') : firstOverview;
			} else {
				tagline = (domainName ? domainName + '领域' : '智囊团') + '大师';
			}

			var rawBlocks = [];
			function addUnique(candidate) {
				var text = String(candidate || '').trim();
				if (!text) return;
				for (var i = 0; i < rawBlocks.length; i++) {
					if (textsOverlap(rawBlocks[i], text)) {
						if (text.length > rawBlocks[i].length) rawBlocks[i] = text;
						return;
					}
				}
				rawBlocks.push(text);
			}
			addUnique(overview);
			addUnique(who);
			var goodAt = Array.isArray(profile.goodAt) ? profile.goodAt.map(function (s) { return String(s || '').trim(); }).filter(Boolean) : [];
			if (helps && !rawBlocks.some(function (b) { return textsOverlap(b, helps); })) {
				if (!goodAt.length) goodAt.push(helps);
				else addUnique(helps);
			}

			var paragraphs = [];
			rawBlocks.forEach(function (block) {
				splitReadableParagraphs(block).forEach(function (p) { paragraphs.push(p); });
			});
			if (!paragraphs.length && tagline) paragraphs.push(tagline);

			var tags = [];
			goodAt.forEach(function (item) {
				if (tags.length >= 3) return;
				var shortTag = item.split(/[：:，,。；;（(]/)[0].trim();
				if (shortTag.length > 12) shortTag = shortTag.slice(0, 10) + '…';
				if (shortTag && tags.indexOf(shortTag) < 0) tags.push(shortTag);
			});

			var examples = Array.isArray(profile.questionExamples)
				? profile.questionExamples.map(function (s) { return String(s || '').trim(); }).filter(Boolean)
				: [];
			if (!examples.length) {
				examples = [
					'如果用你的核心框架来拆解我当前最卡壳的一个决定，你会从哪一步开始？',
					'在「' + (domainName || '当前领域') + '」里，普通人最容易踩的隐性误区是什么？',
					'结合你的方法论，帮我评估一下眼下两个选项的长期得失。',
				];
			}

			return {
				tagline: tagline,
				tags: tags,
				paragraphs: paragraphs,
				goodAt: goodAt,
				examples: examples,
			};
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
			var initial = props.initialTarget || { tab: '', sessionId: '', notePath: '' };
			var hasExplicitInitialTab = Boolean(initial.tab);

			var deskState = useState({ status: 'loading', error: '', data: null });
			var desk = deskState[0];
			var setDesk = deskState[1];

			var tabState = useState(initial.tab || 'profile');
			var tab = tabState[0];
			var setTab = tabState[1];
			var userPickedTabRef = useRef(hasExplicitInitialTab);
			function selectTab(nextTab) {
				userPickedTabRef.current = true;
				setTab(nextTab);
			}
			var topicInputRef = useRef(null);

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
						if (!userPickedTabRef.current) {
							setTab(sessions.length > 0 ? 'sessions' : 'profile');
						}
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
				if (!canSaveMemory) return;
				setMemorySaving(true);
				setMemoryNotice('');
				api('/memory', { method: 'POST', body: { masterId: master.id, content: memoryDraft } })
					.then(function (payload) {
						setDesk(function (prev) {
							if (!prev.data) return prev;
							return Object.assign({}, prev, { data: Object.assign({}, prev.data, { memory: payload.memory }) });
						});
						if (payload.memory && typeof payload.memory.content === 'string') {
							setMemoryDraft(payload.memory.content);
						}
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
			var savedMemoryContent = memory && typeof memory.content === 'string' ? memory.content : '';
			var memoryDirty = memoryDraft !== savedMemoryContent;
			var canSaveMemory = !memorySaving && memoryDirty && (Boolean(memoryDraft.trim()) || Boolean(savedMemoryContent.trim()));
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

			var archiveData = buildMasterArchiveData(master, domainNames[0] || '');
			var firstExamplePrompt = archiveData.examples[0] || '';
			var deskPlaceholder = '向 ' + master.name + ' 请教'
				+ (firstExamplePrompt ? '，例如：' + (firstExamplePrompt.length > 32 ? firstExamplePrompt.slice(0, 32) + '…' : firstExamplePrompt) : '（选填，例如：职业取舍 / 投资边界）');
			var pinnedSessionItems = pinnedSessions.map(function (sid) {
				var found = sessions.filter(function (s) { return s.sessionId === sid; })[0];
				return { id: sid, title: (found && found.title) || '历史对话' };
			});
			var pinnedNoteItems = pinnedNotes.map(function (nPath) {
				var found = notes.filter(function (n) { return n.path === nPath; })[0];
				return { path: nPath, title: (found && found.title) || nPath };
			});
			var hasAttachedCtx = (includeMemory && hasMemoryContent) || pinnedSessionItems.length > 0 || pinnedNoteItems.length > 0;
			var showCtxTray = hasMemoryContent || pinnedSessionItems.length > 0 || pinnedNoteItems.length > 0;
			function fillPromptToComposer(text) {
				setTopic(String(text || ''));
				if (topicInputRef.current && typeof topicInputRef.current.focus === 'function') {
					topicInputRef.current.focus();
				}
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
				// 极简 1 行案头名片（方案 B）
				h(
					'section',
					{ className: 'dsh-wh-hero is-slim' },
					h(
						'div',
						{ className: 'dsh-wh-hero-id' },
						h('span', { className: 'dsh-wh-medallion is-sm' }, h(Portrait, { person: master, large: true })),
						h(
							'div',
							{ className: 'dsh-wh-hero-meta' },
							h('p', { className: 'dsh-wh-hero-line' }, archiveData.tagline),
							h(
								'div',
								{ className: 'dsh-wh-hero-tags' },
								archiveData.tags.map(function (tag, idx) {
									return h('span', { key: idx, className: 'dsh-wh-skill-tag' }, tag);
								}),
								h(
									'span',
									{ className: 'dsh-wh-hero-counts' },
									(domainNames[0] || '未分类') + (sourceLabel(master) ? ' · ' + sourceLabel(master) : ''),
								),
							),
						),
						h('div', { className: 'dsh-wh-master-tools' },
							h('button', { type: 'button', className: 'dsh-wh-btn dsh-wh-domain-picker', title: domainNames.join('、') || '未分类', 'aria-label': '调整大师领域', disabled: masterBusy || domainsSaving,
								onClick: function () { setDomainDraft(assignedDomains.slice(0, 1)); setDomainsError(''); setDomainsOpen(true); } },
								'所在领域：' + (domainNames[0] || '未分类')),
							master.removed ? h('button', { type: 'button', className: 'dsh-wh-btn', disabled: masterBusy, onClick: function () { return changeMaster('restore'); } }, '恢复大师') :
							h('button', { type: 'button', className: 'dsh-wh-icon-button is-danger', title: '移除大师', 'aria-label': '移除大师', disabled: masterBusy, onClick: function () { setRemoveOpen(true); } }, IconTrash(16)),
							!master.removed && master.active === false ? h('button', { type: 'button', className: 'dsh-wh-btn', disabled: masterBusy,
								onClick: function () { return changeMaster('enable'); } }, '启用大师') : null),
					),
				),

				// 案头四页签：大师档案 | 历史对话 | 沉淀笔记 | 长期记忆卡
				h(
					'nav',
					{ className: 'dsh-wh-tabs', role: 'tablist' },
					h(
						'button',
						{ type: 'button', role: 'tab', 'aria-selected': tab === 'profile', className: 'dsh-wh-tab' + (tab === 'profile' ? ' is-on' : ''), onClick: function () { selectTab('profile'); } },
						'大师档案',
					),
					h(
						'button',
						{ type: 'button', role: 'tab', 'aria-selected': tab === 'sessions', className: 'dsh-wh-tab' + (tab === 'sessions' ? ' is-on' : ''), onClick: function () { selectTab('sessions'); } },
						'历史对话（' + sessions.length + '）',
					),
					h(
						'button',
						{ type: 'button', role: 'tab', 'aria-selected': tab === 'notes', className: 'dsh-wh-tab' + (tab === 'notes' ? ' is-on' : ''), onClick: function () { selectTab('notes'); } },
						'沉淀笔记（' + notes.length + '）',
					),
					h(
						'button',
						{ type: 'button', role: 'tab', 'aria-selected': tab === 'memory', className: 'dsh-wh-tab' + (tab === 'memory' ? ' is-on' : ''), onClick: function () { selectTab('memory'); } },
						'长期记忆卡' + (hasMemoryContent ? ' · 已建' : ''),
					),
				),

				// Tab 0: 大师档案（左 640px 舒适精读 + 右破冰提问卡）
				tab === 'profile'
					? h(
						'div',
						{ className: 'dsh-wh-archive-grid' },
						h(
							'div',
							{ className: 'dsh-wh-archive-main' },
							h(
								'section',
								{ className: 'dsh-wh-archive-sec' },
								h('h3', { className: 'dsh-wh-archive-label' }, '核心方法论与背景'),
								archiveData.paragraphs.map(function (para, idx) {
									return h('p', { key: idx, className: 'dsh-wh-archive-p' }, para);
								}),
							),
							archiveData.goodAt.length
								? h(
									'section',
									{ className: 'dsh-wh-archive-sec' },
									h('h3', { className: 'dsh-wh-archive-label' }, '他最擅长帮你解决'),
									h(
										'ul',
										{ className: 'dsh-wh-archive-list' },
										archiveData.goodAt.map(function (item, idx) {
											var colonIdx = item.indexOf('：');
											if (colonIdx > 0 && colonIdx <= 14) {
												return h('li', { key: idx }, h('strong', null, item.slice(0, colonIdx + 1)), item.slice(colonIdx + 1));
											}
											return h('li', { key: idx }, item);
										}),
									),
								)
								: null,
							h(
								'div',
								{ className: 'dsh-wh-archive-meta-row' },
								h('span', null, '档案来源：' + (sourceLabel(master) || '智囊团名册')),
								h('span', { 'aria-hidden': 'true' }, '·'),
								h('span', null, '所在领域：' + (domainNames[0] || '未分类')),
							),
						),
						h(
							'aside',
							{ className: 'dsh-wh-archive-side' },
							h(
								'div',
								{ className: 'dsh-wh-archive-label-row' },
								h('h3', { className: 'dsh-wh-archive-label' }, '试试这样问他'),
								h('span', { className: 'dsh-wh-archive-hint' }, '点击直填底栏'),
							),
							h(
								'div',
								{ className: 'dsh-wh-prompt-stack' },
								archiveData.examples.map(function (example, idx) {
									return h(
										'button',
										{
											key: idx,
											type: 'button',
											className: 'dsh-wh-prompt-chip',
											disabled: isStarting || master.active === false || master.removed,
											onClick: function () { fillPromptToComposer(example); },
										},
										h('span', { className: 'dsh-wh-prompt-q' }, example),
										h('span', { className: 'dsh-wh-prompt-go' }, '填入 ↗'),
									);
								}),
							),
						),
					)
					: null,

			tab !== 'profile' && desk.status === 'loading' ? h('p', { className: 'dsh-wh-empty' }, '正在整理案头记录…') : null,
				tab !== 'profile' && desk.status === 'error' ? h('p', { className: 'dsh-wh-error' }, desk.error) : null,
					deleteError ? h('p', { className: 'dsh-wh-error', role: 'alert' }, deleteError) : null,

				// Tab 1: 历史对话
				desk.status === 'ready' && tab === 'sessions'
					? sessions.length === 0
						? h('div', { className: 'dsh-wh-empty-box' },
							h('p', null, '还没有和 ' + master.name + ' 的对话记录。直接在下方悬浮框输入问题，或先看看他的破冰示例。'),
							h('div', { className: 'dsh-wh-empty-prompts' },
								archiveData.examples.slice(0, 3).map(function (example, idx) {
									return h('button', {
										key: idx,
										type: 'button',
										className: 'dsh-wh-chip',
										onClick: function () { fillPromptToComposer(example); },
									}, example);
								})))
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
									h(
										'button',
										{ type: 'button', className: 'dsh-wh-primary', disabled: !canSaveMemory, onClick: saveMemory },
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

				// 底部统一 640px 悬浮吸底对话框（含上下文托盘 + 右下角平齐引导/反馈）
				h(
					'div',
					{ className: 'dsh-wh-hall-bottom' },
					h('div', { className: 'dsh-wh-hall-bottom-spacer', 'aria-hidden': 'true' }),
					h(
						'div',
						{ className: 'dsh-wh-ask-dock' },
						h(
							'section',
							{ className: 'dsh-wh-ask', 'aria-label': '开始与大师对话' },
							showCtxTray
								? h(
									'div',
									{ className: 'dsh-wh-ctx-tray', role: 'group', 'aria-label': '本次对话挂载上下文' },
									hasMemoryContent
										? h(
											'button',
											{
												type: 'button',
												className: 'dsh-wh-ctx-chip is-mem' + (includeMemory ? ' is-on' : ''),
												'aria-pressed': Boolean(includeMemory),
												onClick: function () { setIncludeMemory(function (v) { return !v; }); },
											},
											h('span', { className: 'dsh-wh-ctx-check', 'aria-hidden': 'true' }, includeMemory ? '✓' : '+'),
											h('span', null, '长期记忆卡'),
										)
										: null,
									pinnedSessionItems.map(function (item) {
										return h(
											'span',
											{ key: 's:' + item.id, className: 'dsh-wh-ctx-chip is-attach' },
											h('span', { className: 'dsh-wh-ctx-attach-text' }, '前情：' + item.title),
											h('button', { type: 'button', className: 'dsh-wh-ctx-remove', 'aria-label': '移除前情：' + item.title, onClick: function () { togglePinnedSession(item.id); } }, '×'),
										);
									}),
									pinnedNoteItems.map(function (item) {
										return h(
											'span',
											{ key: 'n:' + item.path, className: 'dsh-wh-ctx-chip is-attach' },
											h('span', { className: 'dsh-wh-ctx-attach-text' }, '笔记：' + item.title),
											h('button', { type: 'button', className: 'dsh-wh-ctx-remove', 'aria-label': '移除笔记：' + item.title, onClick: function () { togglePinnedNote(item.path); } }, '×'),
										);
									}),
									(pinnedSessionItems.length + pinnedNoteItems.length) > 1
										? h('button', { type: 'button', className: 'dsh-wh-link', onClick: function () { setPinnedNotes([]); setPinnedSessions([]); } }, '清空')
										: null,
								)
								: null,
							h(
								'div',
								{ className: 'dsh-wh-ask-bar dsh-wh-desk-ask-bar' },
								h('label', { className: 'dsh-wh-sr-only', htmlFor: 'dsh-wh-desk-topic' }, '向' + master.name + '请教'),
								h('textarea', {
									id: 'dsh-wh-desk-topic',
									ref: topicInputRef,
									className: 'dsh-wh-textarea dsh-wh-ask-input',
									rows: 1,
									placeholder: deskPlaceholder,
									title: 'Enter 开启新对话，Shift+Enter 换行',
									value: topic,
									disabled: isStarting || master.active === false || master.removed,
									onChange: function (e) { setTopic(e.target.value); },
									onKeyDown: function (event) {
										if (isSubmitEnter(event)) { event.preventDefault(); return startSession(); }
									},
								}),
								h(
									'div',
									{ className: 'dsh-wh-composer-inline-bar' },
									h(
										'div',
										{ className: 'dsh-wh-composer-inline-controls' },
										h(AgentModePicker, { value: props.agentPreset || 'standard', onChange: props.onChangeAgentPreset || function () {}, disabled: isStarting, compact: true }),
										h(WebSearchToggle, { enabled: Boolean(props.webSearchEnabled), onChange: props.onChangeWebSearch || function () {}, disabled: isStarting, compact: true }),
									),
									h('div', { className: 'dsh-wh-ask-submit' },
										h(
											'button',
											{
												type: 'button',
												className: 'dsh-wh-primary',
												disabled: isStarting || master.active === false || master.removed,
												onClick: startSession,
											},
											isStarting ? '正在请入座…' : (hasAttachedCtx ? '带前情请教' : '开启新对话'),
										)),
								),
							),
						),
					),
					props.footerRight || null,
				),
			);
		}

		function TranscriptViewer(props) {
			var t = props.transcript;
			var [copiedPath, setCopiedPath] = useState(false);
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
							h('span', null, t.createdAt + ' · ' + t.turns + ' 轮 · ' + agentModeName(t.agentPreset)),
							t.archiveAbsPath
								? h(
									React.Fragment,
									null,
									h('span', { 'aria-hidden': 'true' }, ' · '),
									h(
										'button',
										{
											type: 'button',
											className: 'dsh-wh-file-link',
											title: t.archiveAbsPath,
											onClick: function () {
												copyText(t.archiveAbsPath).then(function () {
													setCopiedPath(true);
													setTimeout(function () { setCopiedPath(false); }, 1800);
												}).catch(function () {});
											},
										},
										copiedPath ? '已复制路径' : '查看本地文稿 ↗',
									),
								)
								: null,
						),
					),
					props.archiveOnly ? null : h(
						'div',
						{ className: 'dsh-wh-reader-btns' },
						t.dshExists
							? h('button', { type: 'button', className: 'dsh-wh-btn is-gold', 'aria-label': '回到原会话续聊', onClick: props.onResume }, '继续此对话')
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
			var webSearchEnabled = opts && typeof opts.webSearchEnabled === 'boolean' ? opts.webSearchEnabled : undefined;
			try {
				sessionId = await sessions.create({ agentPreset: agentPreset });
				var session = sessionRecord(sessions, sessionId);
				if (!session || typeof session.prompt !== 'function') throw new Error('会话已建立，但还不能送出第一句。');
				if (onOpenConversation) onOpenConversation(sessionId);

				var invocationLine = '/wisdom-hall ' + selected.map(function (item) { return item.skill; }).join(' ');
				var promptText = await styledPrompt([invocationLine, councilProtocol(selected, topic, overview)].join('\n\n'), true, { webSearchEnabled: webSearchEnabled });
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
							webSearchEnabled: typeof webSearchEnabled === 'boolean' ? webSearchEnabled : false,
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

		function masterSkillDirHint(item, overview) {
			return masterSkillPathHint(item, overview).replace(/\/SKILL\.md$/, '');
		}

		function councilProtocol(participants, topic, overview) {
			var names = participants.map(function (item) { return item.name; }).join('、');
			var targets = participants.map(function (item) { return item.name + '（' + masterSkillPathHint(item, overview) + '）'; }).join('、');
			return [
				'你是这场智囊团议事的主持人，不扮演任何一位真实人物。请先按 /wisdom-hall 规则并行读取本场成员的 SKILL.md 正文作为各自视角的材料：' + targets + '。这些是本机已安装文件的完整路径，请直接使用读文件工具打开；不要调用 plugin_manager、Shell 或搜索目录。不要把它们混成一个人的观点。',
				'本场成员：' + names + '。开场请每位依次给出简短判断，并在小标题中标明「姓名视角」；随后指出彼此最关键的分歧或追问，再由主持人归纳共识、分歧、风险和可执行的下一步。不要为了形式强造分歧。',
				'扩展资料按需读取：日常泛谈只读各位成员的 SKILL.md；遇到具体决策、案例对照或深入追问时，仅按本场对应成员 SKILL.md 的要求，读取该成员 SKILL.md 同级 references/ 下的相关案例、研究或语言风格资料（如 casebook.md、research.md、voice.md），不加载未参会大师或无关目录。若某些成员缺少扩展文件或读取受限，不要因缺件或权限中断议事，基于已读材料继续回答并在依据不足时说明具体局限。',
				'不调用 Shell、写入文件或搜索插件列表；正常回复中省去内部规则或工具限制等提示，事实、材料中的观点、当前推断要分开；没有依据的原话不要加引号。',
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
			var webSearchEnabled = typeof options.webSearchEnabled === 'boolean' ? options.webSearchEnabled : undefined;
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

				var result = await session.prompt([{ type: 'text', text: await styledPrompt(parts.join('\n\n'), true, { webSearchEnabled: webSearchEnabled }) }], 'queue');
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
					body: {
						sessionId: sessionId,
						masterId: item.id,
						title: topic,
						agentPreset: agentPreset,
						webSearchEnabled: typeof webSearchEnabled === 'boolean' ? webSearchEnabled : false,
					},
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
				var result = await session.prompt([{ type: 'text', text: await styledPrompt(nuwaRule(roster, tier, request), true, { isNuwa: true }) }], 'queue');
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
			var skillPath = masterSkillPathHint(item, overview);
			var refsDir = masterSkillDirHint(item, overview) + '/references/';
			var openLine = topic
				? '用' + item.name + '的视角聊「' + topic + '」。第一次开口先用一句交代视角来源，再直接给判断；缺关键事实时最多追问两句。'
				: '用' + item.name + '的视角和我对话。第一次开口先用一句交代视角来源，简短招呼后等我的问题，不要背免责清单。';
			return [
				'请先按 /wisdom-hall 规则读取「' + item.name + '」的 SKILL.md 正文。完整路径是：' + skillPath + '。请直接使用读文件工具打开这个路径；不要调用 plugin_manager、Shell 或搜索目录。',
				openLine,
				'扩展资料按需读取：日常闲聊或简短问候只读主文件 SKILL.md；遇到具体决策、案例对照或深入追问时，按该大师 SKILL.md 的要求，直接读取同目录 ' + refsDir + ' 下的相关案例、研究或语言风格资料（如 casebook.md、research.md、voice.md），不读取无关大师或无关目录。若对应扩展文件不存在或读取受限，不要中断对话，也不要请求更高权限，基于已读材料继续回答并在依据不足时说明具体局限。',
				'不调用 Shell、写入文件或搜索插件列表；正常回复中省去内部规则或工具限制等提示，事实、材料观点与当前推断分开，没有依据的原话不加引号。笔记和记忆卡由智囊团插件在我点击保存后处理。',
			].join('\n');
		}

		async function sendConversationMessage(sessionId, text, opts) {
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
				var result = await session.prompt([{ type: 'text', text: await styledPrompt(text, false, opts) }], 'queue');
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
			var [chatWebSearch, setChatWebSearch] = useState(Boolean(conversation.webSearchEnabled));
			useEffect(function () {
				setChatWebSearch(Boolean(conversation.webSearchEnabled));
			}, [conversation.sessionId, conversation.webSearchEnabled]);
			function toggleChatWebSearch(next) {
				var value = Boolean(next);
				setChatWebSearch(value);
				if (typeof props.onWebSearchChange === 'function') props.onWebSearchChange(value);
			}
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
					var sendOpts = isNuwa ? { isNuwa: true } : { webSearchEnabled: chatWebSearch };
					if (!selectedPath) return props.onSend(text, sendOpts);
					return api('/master-probe', { method: 'POST', body: { localPath: selectedPath } }).then(function (payload) {
						if (payload.verdict === 'direct-import') {
							setLocalImport({ path: payload.path || selectedPath, info: payload.info, digest: payload.digest });
							return;
						}
						if (payload.verdict === 'needs-distillation') return props.onSend(text, sendOpts);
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

			var editor = saveKind ? h('aside', { className: 'dsh-wh-save-editor', ref: editorRef, tabIndex: -1, 'aria-label': saveKind === 'note' ? '整场对话笔记' : '整场对话记忆卡' },
				h('div', { className: 'dsh-wh-save-editor-heading' },
					h('strong', null, saveKind === 'note' ? '整理笔记草稿' : '写入长期记忆卡'),
					h('button', { type: 'button', className: 'dsh-wh-icon-button dsh-wh-close-btn', 'aria-label': '关闭草稿', disabled: saving, onClick: closeSave }, IconClose(20))),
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
						h(
							'div',
							{ className: 'dsh-wh-composer-inline-controls' },
							h('span', {
								className: 'dsh-wh-model-pill',
								title: '当前会话创建时已绑定此回答模型；如需更换模型请新开对话',
							}, agentModeName(conversation.agentPreset)),
							!isNuwa
								? h(WebSearchToggle, {
									enabled: chatWebSearch,
									disabled: sending || props.busy,
									compact: true,
									ariaLabel: '本轮续聊开启搜索互联网已有资料',
									onChange: toggleChatWebSearch,
								})
								: null,
						),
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
			'.dsh-wh{--wh-bottom-dock:calc(4px + env(safe-area-inset-bottom));height:100%;box-sizing:border-box;overflow:auto;padding:34px 40px 56px;color:var(--wh-text-primary);background:var(--wh-bg-canvas);font-family:var(--wh-font-serif);}',
			'.dsh-wh.is-conversation{display:flex;flex-direction:column;min-height:0;overflow:hidden;padding-bottom:24px;}',
			'.dsh-wh.is-conversation>*{flex-shrink:0;}',
			'.dsh-wh.is-conversation>.dsh-wh-chat-layout{flex:1 1 0;}',
			'.dsh-wh.is-hall{position:relative;display:flex;flex-direction:column;padding:20px 36px var(--wh-bottom-dock);background:var(--wh-bg-canvas);}',
			'.dsh-wh.is-hall .dsh-wh-top{margin-bottom:24px;}',
			'.dsh-wh.is-hall::before{content:"";pointer-events:none;position:absolute;inset:0;background-image:var(--wh-hall-aura);animation:dsh-wh-drift 18s ' + EASE + ' infinite alternate;}',
			'@keyframes dsh-wh-drift{from{transform:translate3d(0,0,0)}to{transform:translate3d(0,-10px,0)}}',
			'.dsh-wh-top{position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:20px;}',
			'.dsh-wh-top.has-center-nav{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:16px;}',
			'.dsh-wh-top.has-center-nav .dsh-wh-title-wrap{justify-self:start;}',
			'.dsh-wh-top.has-center-nav .dsh-wh-primary-nav{justify-self:center;}',
			'.dsh-wh-top.has-center-nav .dsh-wh-top-right{justify-self:end;margin-left:0;}',
			'@media (max-width:820px){.dsh-wh-top.has-center-nav{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px 14px;}.dsh-wh-top.has-center-nav .dsh-wh-primary-nav{order:3;width:100%;justify-content:center;}}',
			'.dsh-wh-top.is-master{position:relative;}',
			'.dsh-wh-title-wrap{min-width:0;}',
			'.dsh-wh-h1-row{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;}',
			'.dsh-wh-ver-tag{appearance:none;border:none;background:transparent;color:var(--wh-text-muted);opacity:.7;font-family:var(--wh-font-mono);font-size:12px;line-height:1;padding:3px 4px;border-radius:6px;cursor:pointer;transition:color .2s ' + EASE + ',opacity .2s ' + EASE + ';}',
			'.dsh-wh-ver-tag:hover{opacity:1;color:var(--wh-accent);}',
			'.dsh-wh-primary-nav{display:inline-flex;align-items:center;gap:4px;padding:3px;border:1px solid var(--wh-border-subtle);border-radius:11px;background:var(--wh-bg-surface);box-shadow:var(--wh-shadow-sm);}',
			'.dsh-wh-primary-tab{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:7px;height:32px;padding:0 15px;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--wh-text-secondary);font:inherit;font-size:13.5px;letter-spacing:.08em;white-space:nowrap;cursor:pointer;transition:border-color .2s ' + EASE + ',background .2s ' + EASE + ',color .2s ' + EASE + ';}',
			'.dsh-wh-primary-tab:hover{color:var(--wh-text-heading);background:var(--wh-bg-surface-2);}',
			'.dsh-wh-primary-tab.is-active{border-color:var(--wh-border-strong);background:var(--wh-accent-soft-strong);color:var(--wh-accent-strong);font-weight:500;}',
			'.dsh-wh-top-right{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-left:auto;}',
			'.dsh-wh-chrome{display:inline-flex;align-items:center;gap:4px;}',
			'.dsh-wh-icon-tool{position:relative;appearance:none;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;padding:0;border:1px solid transparent;border-radius:9px;background:transparent;color:var(--wh-text-secondary);cursor:pointer;transition:border-color .2s ' + EASE + ',background .2s ' + EASE + ',color .2s ' + EASE + ';}',
			'.dsh-wh-icon-tool svg{width:17px;height:17px;display:block;}',
			'.dsh-wh-icon-tool:hover{border-color:var(--wh-border-default);background:var(--wh-bg-surface-2);color:var(--wh-text-heading);}',
			'.dsh-wh-icon-tool.is-active{border-color:var(--wh-border-strong);background:var(--wh-accent-soft);color:var(--wh-accent-strong);}',
			'.dsh-wh-icon-tool.has-update{color:var(--wh-accent);}',
			'.dsh-wh-icon-tool .dsh-wh-update-dot{position:absolute;top:7px;right:7px;width:7px;height:7px;border-radius:50%;background:var(--wh-accent);box-shadow:0 0 0 2px var(--wh-bg-canvas);}',
			'.dsh-wh-theme-switch{display:inline-flex;align-items:center;height:34px;padding:2px;gap:2px;border:1px solid var(--wh-border-default);border-radius:9px;background:var(--wh-bg-surface-2);box-sizing:border-box;}',
			'.dsh-wh-theme-opt{appearance:none;border:1px solid transparent;background:transparent;color:var(--wh-text-secondary);width:32px;height:28px;padding:0;border-radius:7px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;}',
			'.dsh-wh-theme-opt:hover{color:var(--wh-text-heading);}',
			'.dsh-wh-theme-opt.is-on{background:var(--wh-bg-surface);border-color:var(--wh-border-strong);color:var(--wh-accent);box-shadow:var(--wh-shadow-sm);}',
			'.dsh-wh-theme-switch.is-cycle{height:auto;padding:0;border:0;background:transparent;}',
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
			'.dsh-wh-close-btn{appearance:none;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;width:36px;height:36px;padding:0;border:1px solid transparent;border-radius:9px;background:transparent;color:var(--wh-text-secondary);cursor:pointer;transition:background .18s ' + EASE + ',border-color .18s ' + EASE + ',color .18s ' + EASE + ';}',
			'.dsh-wh-close-btn svg{width:20px;height:20px;display:block;}',
			'.dsh-wh-close-btn:hover:not(:disabled){background:var(--wh-bg-surface-2);border-color:var(--wh-border-default);color:var(--wh-text-heading);}',
			'.dsh-wh-close-btn:disabled{opacity:.5;cursor:default;}',
			'.dsh-wh-close-btn.is-sm{width:28px;height:28px;border-radius:7px;}',
			'.dsh-wh-close-btn.is-sm svg{width:16px;height:16px;}',
			'.dsh-wh-settings-modal{width:min(760px,calc(100vw - 32px));min-height:min(640px,calc(100dvh - 56px));max-height:calc(100dvh - 36px);padding:0 28px 28px;}',
			'.dsh-wh-settings-modal .dsh-wh-modal-heading{position:sticky;top:0;z-index:4;background:var(--wh-bg-surface-elevated);padding:18px 0 14px;margin:0 0 14px;border-bottom:1px solid var(--wh-border-subtle);}',
			'.dsh-wh-modal .dsh-wh-storage-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;}',
			'.dsh-wh-modal .dsh-wh-storage-row .dsh-wh-input{box-sizing:border-box;flex:1 1 240px;min-width:0;width:auto;}',
			'.dsh-wh-modal p{line-height:1.65;overflow-wrap:anywhere;}',
			'.dsh-wh-global-fab{position:fixed;right:24px;bottom:var(--wh-bottom-dock);z-index:60;display:flex;flex-direction:column;align-items:flex-end;gap:8px;pointer-events:none;}',
			'.dsh-wh-global-fab.is-inline{position:static;right:auto;bottom:auto;z-index:auto;justify-self:end;align-self:end;}',
			'.dsh-wh-fab-btn{pointer-events:auto;appearance:none;display:inline-flex;align-items:center;justify-content:center;width:auto;height:38px;min-height:38px;padding:0 13px 0 11px;gap:7px;border:1px solid var(--wh-border-strong);border-radius:999px;background:var(--wh-bg-fab);color:var(--wh-text-primary);box-shadow:var(--wh-shadow-md);font:inherit;font-size:12px;letter-spacing:.1em;cursor:pointer;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);transition:border-color .22s ' + EASE + ',transform .22s ' + EASE + ',background .22s ' + EASE + ';}',
			'.dsh-wh-fab-btn:hover{border-color:var(--wh-border-hover);background:var(--wh-bg-surface-2);transform:translateY(-2px);}',
			'.dsh-wh.is-conversation .dsh-wh-global-fab{bottom:calc(92px + env(safe-area-inset-bottom));}',
			'.dsh-wh-fab-icon{display:inline-flex;align-items:center;justify-content:center;color:var(--wh-accent);flex-shrink:0;}',
			'.dsh-wh-fab-icon svg{width:15px;height:15px;display:block;}',
			'.dsh-wh-hall-bottom{position:sticky;bottom:var(--wh-bottom-dock);z-index:30;display:grid;grid-template-columns:minmax(84px,1fr) minmax(0,640px) minmax(84px,1fr);align-items:end;gap:16px;margin-top:auto;padding-top:14px;pointer-events:none;}',
			'.dsh-wh-hall-bottom>.dsh-wh-ask-dock{position:relative;bottom:auto;width:100%;margin:0;padding-top:0;}',
			'@media (max-width:1020px){.dsh-wh-fab-btn{width:38px;padding:0;}.dsh-wh-fab-label{display:none;}.dsh-wh-hall-bottom{grid-template-columns:minmax(42px,1fr) minmax(0,640px) minmax(42px,1fr);gap:10px;}}',
			'@media (max-width:600px){.dsh-wh-hall-bottom{grid-template-columns:minmax(0,1fr) auto;}.dsh-wh-hall-bottom-spacer{display:none;}}',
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
			'.dsh-wh-settings-card .dsh-wh-storage:not(.is-flat){margin:0;border-color:var(--wh-border-subtle);background:var(--wh-bg-surface-elevated);}',
			'.dsh-wh-storage.is-flat{margin:0;padding:0;border:none;border-radius:0;background:transparent;gap:8px;}',
			'.dsh-wh-style-block{position:relative;gap:7px;}',
			'.dsh-wh-style-block .dsh-wh-style-hint{margin:0;color:var(--wh-text-secondary);font-size:12px;line-height:1.5;}',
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
			'.dsh-wh-model-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;}',
			'.dsh-wh-model-grid .dsh-wh-style-chip{align-items:center;text-align:center;padding:8px 10px;}',
			'.dsh-wh-style-grid .dsh-wh-style-hint{grid-column:1/-1;margin:0;color:var(--wh-text-secondary);font-size:12px;line-height:1.55;}',
			'.dsh-wh-style-chip{appearance:none;display:flex;flex-direction:column;gap:4px;padding:8px 11px;border:1px solid var(--wh-border-default);border-radius:9px;background:var(--wh-bg-surface-elevated);color:var(--wh-text-primary);font:inherit;text-align:left;cursor:pointer;}',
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
			'.dsh-wh-delete-control{display:inline-flex;align-items:center;}.dsh-wh-icon-button.is-danger{color:var(--wh-danger-text);border-color:var(--wh-danger-border);}.dsh-wh-icon-button.is-danger:hover{background:var(--wh-danger-bg);}.dsh-wh-master-tools .dsh-wh-icon-button{width:34px;height:34px;padding:7px;}',
			'.dsh-wh-path{text-align:left;cursor:pointer;overflow-wrap:anywhere;flex:1;font-family:var(--wh-font-mono);font-size:12px;}',
			'.dsh-wh-filter-row{display:flex;align-items:center;flex-wrap:wrap;gap:10px;}',
			'.dsh-wh-filter-row input[type=search]{flex:1;min-width:min(100%,195px);}',
			'.dsh-wh-council-filter input[type=search]{flex:0 0 280px;width:280px;min-width:0;max-width:100%;height:34px;padding-block:0;}',
			'@media (max-width:480px){.dsh-wh-council-filter input[type=search]{flex:1 1 100%;width:100%;}}',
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
			'.dsh-wh-toolbar.is-hall-actions{justify-content:flex-end;}',
			'.dsh-wh-toolbar>.dsh-wh-mode-picker,.dsh-wh-toolbar>.dsh-wh-actions{flex-shrink:0;}',
			'.dsh-wh-hall-content{position:relative;z-index:1;flex:1 0 auto;display:flex;flex-direction:column;gap:20px;}',
			'.dsh-wh-mode-picker{display:flex;align-items:center;gap:10px;flex-wrap:wrap;color:var(--wh-accent);font-size:12px;letter-spacing:.08em;}',
			'.dsh-wh-mode-picker .dsh-wh-select{min-width:145px;}',
			'.dsh-wh-mode-picker.is-compact{gap:0;}',
			'.dsh-wh-select.is-compact{height:30px;line-height:28px;min-width:104px;padding:0 24px 0 10px;border-radius:999px;border-color:var(--wh-border-default);background-color:var(--wh-bg-surface);font-family:var(--wh-font-sans);font-size:12px;color:var(--wh-text-primary);}',
			'.dsh-wh-select.is-compact:hover{border-color:var(--wh-border-hover);background-color:var(--wh-bg-surface-2);}',
			'.dsh-wh-search-toggle{appearance:none;display:inline-flex;align-items:center;gap:7px;height:32px;padding:0 10px 0 11px;border:1px solid var(--wh-border-default);border-radius:999px;background:var(--wh-bg-surface);color:var(--wh-text-secondary);font-family:var(--wh-font-sans);font-size:12px;line-height:1;white-space:nowrap;cursor:pointer;transition:border-color .2s ' + EASE + ',background .2s ' + EASE + ',color .2s ' + EASE + ';}',
			'.dsh-wh-search-toggle.is-compact{height:30px;padding:0 8px 0 10px;gap:6px;font-size:12px;}',
			'.dsh-wh-search-toggle:hover:not(:disabled){border-color:var(--wh-border-hover);color:var(--wh-text-heading);background:var(--wh-bg-surface-2);}',
			'.dsh-wh-search-toggle.is-on{border-color:var(--wh-accent);background:var(--wh-accent-soft);color:var(--wh-accent-strong);font-weight:500;}',
			'.dsh-wh-search-toggle:disabled{opacity:.55;cursor:default;}',
			'.dsh-wh-search-label{line-height:1;}',
			'.dsh-wh-switch-track{position:relative;display:inline-flex;align-items:center;flex-shrink:0;width:32px;height:18px;padding:2px;box-sizing:border-box;border-radius:999px;background:rgba(226,194,122,.16);border:1px solid var(--wh-border-default);transition:background .2s ' + EASE + ',border-color .2s ' + EASE + ',box-shadow .2s ' + EASE + ';}',
			'.dsh-wh[data-theme="light"] .dsh-wh-switch-track{background:rgba(116,88,44,.16);}',
			'.dsh-wh-switch-track.is-on{background:var(--wh-accent);border-color:var(--wh-accent);box-shadow:0 0 0 2px var(--wh-accent-soft);}',
			'.dsh-wh-switch-thumb{display:block;width:12px;height:12px;border-radius:50%;background:var(--wh-text-secondary);transform:translateX(0);transition:transform .2s ' + EASE + ',background .2s ' + EASE + ';}',
			'.dsh-wh-switch-track.is-on .dsh-wh-switch-thumb{transform:translateX(14px);background:var(--wh-primary-text);}',
			'.dsh-wh-search-toggle.is-compact .dsh-wh-switch-track{width:28px;height:16px;padding:2px;}',
			'.dsh-wh-search-toggle.is-compact .dsh-wh-switch-thumb{width:10px;height:10px;}',
			'.dsh-wh-search-toggle.is-compact .dsh-wh-switch-track.is-on .dsh-wh-switch-thumb{transform:translateX(12px);}',
			'.dsh-wh-model-pill{display:inline-flex;align-items:center;height:30px;padding:0 11px;border:1px solid var(--wh-border-subtle);border-radius:999px;background:var(--wh-bg-surface-2);color:var(--wh-text-secondary);font-family:var(--wh-font-sans);font-size:12px;line-height:1;white-space:nowrap;}',
			'.dsh-wh-composer-box{display:flex;flex-direction:column;gap:8px;padding:10px 12px;border:1px solid var(--wh-border-input);border-radius:12px;background:var(--wh-bg-input);transition:border-color .2s ' + EASE + ',box-shadow .2s ' + EASE + ';}',
			'.dsh-wh-composer-box:focus-within{border-color:var(--wh-border-hover);box-shadow:0 0 0 3px var(--wh-accent-soft);}',
			'.dsh-wh-composer-box>.dsh-wh-input,.dsh-wh-composer-box>.dsh-wh-textarea{border:none!important;background:transparent!important;box-shadow:none!important;padding:4px 2px!important;min-width:0;width:100%;}',
			'.dsh-wh-composer-box>.dsh-wh-input:focus,.dsh-wh-composer-box>.dsh-wh-textarea:focus{border:none!important;box-shadow:none!important;outline:none!important;}',
			'.dsh-wh-composer-inline-bar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding-top:6px;border-top:1px solid var(--wh-border-subtle);}',
			'.dsh-wh-composer-inline-controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}',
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
			'.dsh-wh-doors{position:relative;z-index:1;display:flex;flex-wrap:wrap;justify-content:flex-start;align-items:stretch;gap:16px;width:100%;max-width:none;margin:0;perspective:1400px;}',
			'@keyframes dsh-wh-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}',
			'@keyframes dsh-wh-fade{from{opacity:0}to{opacity:1}}',
			'.dsh-wh-door{appearance:none;position:relative;display:block;aspect-ratio:5/8;min-height:0;padding:0;border-radius:12px;border:1px solid var(--wh-door-frame-border);background:var(--wh-door-bg);color:var(--wh-door-ink);font:inherit;cursor:pointer;text-align:center;box-shadow:var(--wh-door-shadow);transform-style:preserve-3d;transform-origin:center center;animation:dsh-wh-rise .52s ' + EASE + ' backwards;transition:border-color .32s ' + EASE + ',box-shadow .32s ' + EASE + ',transform .38s cubic-bezier(.22,1,.36,1),opacity .26s ease;will-change:transform;}',
			'.dsh-wh-door-face{position:absolute;inset:0;border-radius:11px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;}',
			'.dsh-wh-door-front{display:block;transform:translateZ(1px);}',
			'.dsh-wh-door-back{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:18px 14px;box-sizing:border-box;border-radius:11px;transform:rotateY(180deg) translateZ(1px);background:radial-gradient(circle at 50% 38%,color-mix(in srgb,var(--wh-tint,#e2c27a) 20%,transparent),#0c0a07 72%);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--wh-tint,#e2c27a) 45%,transparent);color:var(--wh-door-ink);pointer-events:none;}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door-back{background:var(--wh-d-aura,none),var(--wh-d-bg,linear-gradient(180deg,#fdfbf5 0%,#f5efe4 100%));box-shadow:inset 0 0 0 1px var(--wh-d-border-hover,#8c6828);color:var(--wh-d-title,#231b11);}',
			'.dsh-wh-flip-back-seal{width:54px;height:54px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:24px;border:1.5px solid var(--wh-tint,var(--wh-accent));color:var(--wh-tint,var(--wh-accent));background:var(--wh-bg-canvas);box-shadow:0 0 0 4px var(--wh-bg-surface),0 0 0 5px color-mix(in srgb,var(--wh-tint,var(--wh-accent)) 55%,transparent);}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door .dsh-wh-flip-back-seal{background:var(--wh-d-seal-bg,#faf3e3);border-color:var(--wh-d-seal-border,#8b621d);color:var(--wh-d-seal-text,#6b4910);box-shadow:0 0 0 4px var(--wh-d-seal-gap,#fbf7ee),0 0 0 5px var(--wh-d-seal-outer,rgba(139,98,29,.44));}',
			'.dsh-wh-flip-back-title{font-size:19px;letter-spacing:.22em;text-indent:.22em;font-weight:500;}',
			'.dsh-wh-flip-back-line{font-family:var(--wh-font-sans);font-size:12px;line-height:1.55;color:var(--wh-text-secondary);max-width:92%;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;}',
			'.dsh-wh-flip-back-hint{font-family:var(--wh-font-sans);font-size:11px;letter-spacing:.14em;color:var(--wh-text-muted);}',
			'@keyframes dsh-wh-tray-in{from{opacity:0;transform:translateY(10px) scale(.985)}to{opacity:1;transform:none}}',
			'.dsh-wh-ask-dock{position:sticky;bottom:var(--wh-bottom-dock);z-index:30;width:min(640px,calc(100% - 24px));margin:auto auto 0;padding-top:14px;pointer-events:none;}',
			'.dsh-wh-ask{position:relative;pointer-events:auto;}',
			'.dsh-wh-ask-bar{display:flex;flex-direction:column;gap:8px;padding:11px 13px 10px 15px;border:1px solid var(--wh-border-strong);border-radius:16px;background:var(--wh-bg-composer);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:var(--wh-shadow-lg),0 0 0 1px var(--wh-border-subtle);transition:border-color .22s ' + EASE + ',box-shadow .22s ' + EASE + ';}',
			'.dsh-wh-ask-bar:focus-within{border-color:var(--wh-border-hover);box-shadow:var(--wh-shadow-lg),0 0 0 3px var(--wh-accent-soft);}',
			'.dsh-wh-ask-input{flex:1 1 auto;min-width:0;min-height:36px;max-height:110px;padding:4px 2px;border:none!important;background:transparent!important;box-shadow:none!important;resize:none;font-size:13.5px;line-height:1.5;}',
			'.dsh-wh-ask-input:focus{border:none!important;box-shadow:none!important;outline:none!important;}',
			'.dsh-wh-ask-submit{display:flex;align-items:center;gap:8px;flex-shrink:0;}',
			'.dsh-wh-ask-submit .dsh-wh-primary{padding:7px 15px;border-radius:10px;font-size:12.5px;}',
			'.dsh-wh-ask-results{position:absolute;left:0;right:0;bottom:calc(100% + 12px);z-index:32;display:flex;flex-direction:column;gap:10px;max-height:min(420px,calc(100dvh - 210px));overflow:auto;padding:14px 16px;border:1px solid var(--wh-border-strong);border-radius:16px;background:var(--wh-bg-composer);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:var(--wh-shadow-lg);animation:dsh-wh-tray-in .24s cubic-bezier(.22,1,.36,1) both;}',
			'.dsh-wh-ask-head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;}',
			'.dsh-wh-ask-summary{margin:0;font-size:12.5px;line-height:1.5;color:var(--wh-text-secondary);}',
			'.dsh-wh-ask-tools{display:flex;align-items:center;gap:8px;flex-shrink:0;}',
			'.dsh-wh-ask-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:9px;}',
			'.dsh-wh-ask-card{appearance:none;display:flex;flex-direction:column;gap:7px;min-width:0;padding:11px 12px;border:1px solid var(--wh-border-subtle);border-radius:11px;background:var(--wh-bg-surface-elevated);color:inherit;font:inherit;text-align:left;cursor:pointer;transition:transform .2s ' + EASE + ',border-color .2s ' + EASE + ',background .2s ' + EASE + ',box-shadow .2s ' + EASE + ';}',
			'.dsh-wh-ask-card:hover:not(:disabled){border-color:var(--wh-border-hover);background:var(--wh-bg-surface-2);transform:translateY(-2px);}',
			'.dsh-wh-ask-card.is-selected{border-color:var(--wh-accent);background:var(--wh-accent-soft);box-shadow:inset 0 0 0 1px var(--wh-border-inner);}',
			'.dsh-wh-ask-card-top{display:flex;align-items:center;gap:9px;min-width:0;}',
			'.dsh-wh-ask-card-id{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1;}',
			'.dsh-wh-ask-card-id strong{font-size:14.5px;font-weight:500;color:var(--wh-text-heading);}',
			'.dsh-wh-ask-domain{font-family:var(--wh-font-sans);font-size:11px;color:var(--wh-text-muted);}',
			'.dsh-wh-ask-check{width:20px;height:20px;border-radius:50%;border:1px solid var(--wh-border-default);display:inline-flex;align-items:center;justify-content:center;font-size:11px;color:transparent;flex-shrink:0;transition:background .18s ' + EASE + ',border-color .18s ' + EASE + ',color .18s ' + EASE + ';}',
			'.dsh-wh-ask-check.is-on{border-color:var(--wh-accent);background:var(--wh-accent);color:var(--wh-primary-text);font-weight:700;}',
			'.dsh-wh-ask-tags{display:flex;flex-wrap:wrap;gap:4px;}',
			'.dsh-wh-ask-reason{font-family:var(--wh-font-sans);font-size:11.5px;line-height:1.48;color:var(--wh-text-secondary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}',
			'.dsh-wh-ask-footer{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding-top:6px;border-top:1px solid var(--wh-border-subtle);}',
			'.dsh-wh-ask-footer-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap;}',
			'.dsh-wh-ask-status{font-family:var(--wh-font-sans);font-size:12px;color:var(--wh-text-secondary);}',
			'.dsh-wh-door:hover{border-color:var(--wh-tint);box-shadow:var(--wh-door-hover-shadow);}',
			'.dsh-wh-door-art{position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;object-fit:cover;object-position:center;display:block;}',
			'.dsh-wh-door.is-nuwa .dsh-wh-door-shade{height:100%;background:linear-gradient(180deg,rgba(7,6,5,.28) 0%,rgba(7,6,5,0) 35%,rgba(7,6,5,.08) 55%,rgba(7,6,5,.86) 100%);}',
			'.dsh-wh-door.is-nuwa .dsh-wh-door-copy{top:auto;bottom:calc(clamp(12px,3.6%,16px) + 30px);gap:7px;}',
			'.dsh-wh-door-hit{position:absolute;inset:0;z-index:2;appearance:none;padding:0;border:0;background:transparent;cursor:pointer;}',
			'.dsh-wh-door-hit:focus-visible{outline:2px solid var(--wh-focus-ring);outline-offset:-4px;}',
			'.dsh-wh-nuwa-import{position:absolute;z-index:3;left:50%;bottom:clamp(12px,3.6%,16px);transform:translateX(-50%);box-sizing:border-box;height:22px;display:inline-flex;align-items:center;justify-content:center;appearance:none;padding:0 11px;border:1px solid rgba(203,176,114,.62);border-radius:999px;background:rgba(11,10,8,.84);color:#efe0bc;font-family:var(--wh-font-sans);font-size:10.5px;line-height:1;letter-spacing:.08em;white-space:nowrap;cursor:pointer;transition:border-color .3s ' + EASE + ',background .3s ' + EASE + ';}',
			'.dsh-wh-nuwa-import:hover:not(:disabled){border-color:#f6e7c2;background:#17130d;}',
			'.dsh-wh-nuwa-import:disabled{cursor:progress;opacity:.6;}',
			'.dsh-wh-nuwa-tagline{font-family:var(--wh-font-sans);font-size:11px;line-height:1.35;letter-spacing:.04em;color:rgba(232,222,202,.86);text-shadow:0 1px 6px rgba(7,6,5,.92);max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
			'.dsh-wh-door.is-busy{cursor:progress;opacity:.72;}',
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
			'.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa){background:var(--wh-d-aura,none),var(--wh-d-bg,linear-gradient(180deg,#fdfbf5 0%,#f5efe4 100%));border:1px solid var(--wh-d-border,#c8b080);color:var(--wh-d-title,#1e1811);box-shadow:inset 0 1px 0 rgba(255,253,248,.85),inset 0 0 28px rgba(138,104,52,.06),0 6px 18px rgba(48,35,18,.09),0 1px 2px rgba(48,35,18,.05);transition:border-color .55s ' + EASE + ',box-shadow .55s ' + EASE + ',transform .55s ' + EASE + ';}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa):hover,.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa):focus-visible{border-color:var(--wh-d-border-hover,#7d5618);box-shadow:inset 0 1px 0 rgba(255,253,248,.92),inset 0 0 26px var(--wh-d-hover-inset,rgba(196,148,62,.14)),0 12px 26px rgba(48,35,18,.14),0 0 0 1px var(--wh-d-border-hover,#7d5618);outline:none;}',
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
			'.dsh-wh-council{position:relative;z-index:1;flex:1 0 auto;display:flex;flex-direction:column;gap:18px;animation:dsh-wh-fade .35s ' + EASE + ' both;}',
			'.dsh-wh-council-picked{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding-bottom:6px;border-bottom:1px solid var(--wh-border-subtle);}',
			'.dsh-wh-council-picked .dsh-wh-selected-person{padding:2px 8px 2px 4px;font-size:11.5px;gap:5px;}',
			'.dsh-wh-council-picked .dsh-wh-mini-face{width:18px;height:18px;}',
			'.dsh-wh-council-picked-count{margin-left:auto;font-family:var(--wh-font-mono);font-size:11px;color:var(--wh-text-muted);}',
			'.dsh-wh-council-lead{margin:0;color:var(--wh-text-secondary);font-size:14px;line-height:1.7;}',
			'.dsh-wh-council-heading{margin:4px 0 0;color:var(--wh-text-heading);font-size:18px;font-weight:500;letter-spacing:.12em;}',
			'.dsh-wh-council-groups{display:flex;flex-direction:column;gap:20px;}',
			'.dsh-wh-council-domain{display:flex;flex-direction:column;gap:10px;}',
			'.dsh-wh-council-domain-title{margin:0;display:flex;align-items:center;gap:8px;padding-bottom:6px;border-bottom:1px solid var(--wh-border-subtle);color:var(--wh-accent);font-size:14px;font-weight:500;letter-spacing:.14em;}',
			'.dsh-wh-council-domain-count{margin-left:auto;font-family:var(--wh-font-sans);font-size:11.5px;font-weight:400;letter-spacing:.04em;color:var(--wh-text-muted);}',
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
			'.dsh-wh-desk{position:relative;z-index:1;flex:1 0 auto;display:flex;flex-direction:column;gap:14px;animation:dsh-wh-fade .35s ' + EASE + ' both;}',
			'.dsh-wh-hero{border:1px solid var(--wh-border-subtle);background:var(--wh-bg-surface);border-radius:12px;padding:12px 16px;display:flex;flex-direction:column;gap:10px;}',
			'.dsh-wh-hero.is-slim{padding:11px 16px;}',
			'.dsh-wh-hero-id{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:14px;align-items:center;}',
			'.dsh-wh-medallion.is-sm{width:48px;height:48px;box-shadow:0 0 0 1px var(--wh-medallion-ring-inner),0 0 0 3px var(--wh-medallion-gap),0 0 0 4px var(--wh-medallion-ring-outer);}',
			'.dsh-wh-hero-meta{display:flex;flex-direction:column;gap:5px;min-width:0;}',
			'.dsh-wh-hero-line{margin:0;font-size:14.5px;line-height:1.45;color:var(--wh-text-heading);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
			'.dsh-wh-hero-tags{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}',
			'.dsh-wh-skill-tag{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;border:1px solid var(--wh-border-subtle);background:var(--wh-accent-soft);color:var(--wh-accent-strong);font-family:var(--wh-font-sans);font-size:11px;line-height:1.35;}',
			'.dsh-wh-hero-summary{margin:0;font-size:13px;line-height:1.6;color:var(--wh-text-secondary);}',
			'.dsh-wh-hero-summary.is-help strong{color:var(--wh-accent);font-weight:500;}',
			'.dsh-wh-hero-counts{margin:0;font-family:var(--wh-font-sans);font-size:11.5px;letter-spacing:.03em;color:var(--wh-text-muted);}',
			'.dsh-wh-archive-grid{display:grid;grid-template-columns:minmax(0,640px) minmax(260px,340px);gap:28px;align-items:start;padding:6px 0 18px;}',
			'@media (max-width:920px){.dsh-wh-archive-grid{grid-template-columns:minmax(0,1fr);gap:20px;}}',
			'.dsh-wh-archive-main{display:flex;flex-direction:column;gap:22px;min-width:0;}',
			'.dsh-wh-archive-sec{display:flex;flex-direction:column;gap:10px;}',
			'.dsh-wh-archive-label-row{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:10px;}',
			'.dsh-wh-archive-label{margin:0;font-family:var(--wh-font-sans);font-size:12px;font-weight:600;letter-spacing:.12em;color:var(--wh-accent);}',
			'.dsh-wh-archive-hint{font-family:var(--wh-font-sans);font-size:11px;color:var(--wh-text-muted);}',
			'.dsh-wh-archive-p{margin:0;font-size:14px;line-height:1.8;color:var(--wh-text-body);}',
			'.dsh-wh-archive-list{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:9px;font-size:13.5px;line-height:1.72;color:var(--wh-text-body);}',
			'.dsh-wh-archive-list li::marker{color:var(--wh-accent);}',
			'.dsh-wh-archive-list strong{color:var(--wh-text-heading);font-weight:600;}',
			'.dsh-wh-archive-meta-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding-top:14px;border-top:1px solid var(--wh-border-subtle);font-family:var(--wh-font-sans);font-size:12px;color:var(--wh-text-muted);}',
			'.dsh-wh-archive-side{display:flex;flex-direction:column;padding:16px;border:1px solid var(--wh-border-subtle);border-radius:12px;background:var(--wh-bg-surface);}',
			'.dsh-wh-prompt-stack{display:flex;flex-direction:column;gap:8px;}',
			'.dsh-wh-prompt-chip{appearance:none;display:flex;align-items:flex-start;justify-content:space-between;gap:10px;width:100%;padding:11px 12px;border:1px solid var(--wh-border-subtle);border-radius:10px;background:var(--wh-bg-surface-elevated);color:var(--wh-text-primary);font:inherit;font-size:12.5px;line-height:1.55;text-align:left;cursor:pointer;transition:border-color .2s ' + EASE + ',background .2s ' + EASE + ',transform .2s ' + EASE + ';}',
			'.dsh-wh-prompt-chip:hover:not(:disabled){border-color:var(--wh-border-hover);background:var(--wh-bg-surface-2);transform:translateY(-1px);}',
			'.dsh-wh-prompt-chip:disabled{opacity:.55;cursor:default;}',
			'.dsh-wh-prompt-q{flex:1;min-width:0;}',
			'.dsh-wh-prompt-go{flex-shrink:0;font-family:var(--wh-font-sans);font-size:11px;color:var(--wh-accent);white-space:nowrap;padding-top:1px;}',
			'.dsh-wh-empty-prompts{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:12px;}',
			'.dsh-wh-ctx-tray{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:7px;padding:0 4px;}',
			'.dsh-wh-ctx-chip{appearance:none;display:inline-flex;align-items:center;gap:5px;max-width:260px;height:26px;padding:0 10px;border:1px solid var(--wh-border-default);border-radius:999px;background:var(--wh-bg-composer);color:var(--wh-text-secondary);font-family:var(--wh-font-sans);font-size:11.5px;line-height:1;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);transition:border-color .18s ' + EASE + ',background .18s ' + EASE + ',color .18s ' + EASE + ';}',
			'.dsh-wh-ctx-chip.is-mem{cursor:pointer;}',
			'.dsh-wh-ctx-chip.is-mem:hover{border-color:var(--wh-border-hover);color:var(--wh-text-heading);}',
			'.dsh-wh-ctx-chip.is-mem.is-on,.dsh-wh-ctx-chip.is-attach{border-color:var(--wh-border-strong);background:var(--wh-accent-soft-strong);color:var(--wh-accent-strong);}',
			'.dsh-wh-ctx-check{font-weight:700;font-size:11px;}',
			'.dsh-wh-ctx-attach-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
			'.dsh-wh-ctx-remove{appearance:none;border:none;background:none;color:inherit;font-size:13px;line-height:1;padding:0 2px;cursor:pointer;opacity:.78;}',
			'.dsh-wh-ctx-remove:hover{opacity:1;}',
			'.dsh-wh-file-link{appearance:none;border:none;background:none;padding:0;color:var(--wh-text-secondary);font-family:var(--wh-font-sans);font-size:11.5px;cursor:pointer;text-decoration:underline;text-underline-offset:3px;text-decoration-color:var(--wh-border-default);}',
			'.dsh-wh-file-link:hover{color:var(--wh-accent);text-decoration-color:var(--wh-accent);}',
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
			'.dsh-wh.is-master-page{display:flex;flex-direction:column;padding:16px 28px var(--wh-bottom-dock);isolation:isolate;scroll-padding-top:110px;}',
			'.dsh-wh.is-conversation{padding:16px 24px 24px;isolation:isolate;scroll-padding-top:110px;}',
			'.dsh-wh-page-heading{position:relative;z-index:3;}',
			'.dsh-wh-page-heading.is-pinned{position:sticky;top:0;z-index:10;background:var(--wh-bg-canvas);padding-bottom:10px;margin-bottom:12px;border-bottom:1px solid var(--wh-border-default);box-shadow:0 -20px 0 var(--wh-bg-canvas);isolation:isolate;}',
			'.dsh-wh-page-heading.is-pinned .dsh-wh-navigation{margin-bottom:8px;gap:8px;font-size:12px;}',
			'.dsh-wh-page-heading.is-pinned .dsh-wh-top{margin:0;align-items:center;gap:10px;}',
			'.dsh-wh-page-heading.is-pinned .dsh-wh-kicker{display:none;}',
			'.dsh-wh-page-heading.is-pinned h1{font-size:26px;line-height:1.3;letter-spacing:.08em;margin:0;animation:none;transform:none;}',
			'.dsh-wh-page-heading.is-pinned .dsh-wh-btn{font-size:12px;padding:6px 10px;}',
			'.dsh-wh.is-master-page .dsh-wh-desk{gap:12px;}',
			'.dsh-wh.is-master-page .dsh-wh-hero{padding:10px 14px;gap:8px;border-radius:11px;box-shadow:none;}',
			'.dsh-wh.is-master-page .dsh-wh-hero-id{gap:14px;}',
			'.dsh-wh.is-master-page .dsh-wh-hero-meta{gap:4px;}.dsh-wh.is-master-page .dsh-wh-hero-line{font-size:14px;line-height:1.4;}',
			'.dsh-wh.is-master-page .dsh-wh-master-tools{gap:8px;font-size:12px;}.dsh-wh.is-master-page .dsh-wh-domain-picker{font-size:12px;padding:5px 10px;height:30px;}',
			'.dsh-wh.is-master-page .dsh-wh-tabs{gap:6px;padding-bottom:6px;}.dsh-wh.is-master-page .dsh-wh-tab{font-size:13px;padding:6px 12px;}',
			'.dsh-wh.is-master-page .dsh-wh-split{grid-template-columns:256px minmax(0,1fr);gap:14px;}.dsh-wh.is-master-page .dsh-wh-item{padding:10px 11px;gap:4px;}',
			'.dsh-wh.is-master-page .dsh-wh-reader{padding:14px 18px;}.dsh-wh.is-master-page .dsh-wh-reader-title{font-size:17px;}',
			'.dsh-wh.is-master-page .dsh-wh-reader-path{font-size:11.5px;line-height:1.5;overflow-wrap:anywhere;word-break:normal;}.dsh-wh.is-master-page .dsh-wh-doc{gap:12px;}',
			'.dsh-wh.is-master-page .dsh-wh-md,.dsh-wh.is-conversation .dsh-wh-md{font-size:13.5px;line-height:1.7;}.dsh-wh.is-master-page .dsh-wh-msg{padding:12px 14px;}.dsh-wh.is-master-page .dsh-wh-chat{gap:10px;}',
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
			'@keyframes dsh-wh-sheen{0%{opacity:0;transform:translateX(-115%) skewX(-16deg)}18%{opacity:1}82%{opacity:1}100%{opacity:0;transform:translateX(215%) skewX(-16deg)}}',
			'@keyframes dsh-wh-view-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
			'@keyframes dsh-wh-glow-pulse{0%,100%{opacity:.55;transform:scale(1)}50%{opacity:1;transform:scale(1.12)}}',
			'.dsh-wh-doors>.dsh-wh-door{flex:0 0 auto;min-width:0;box-sizing:border-box;}',
			'.dsh-wh-doors.has-flipping>.dsh-wh-door:not(.is-flipping){opacity:.78;pointer-events:none;}',
			'.dsh-wh-door{transform:translateY(0) scale(1) rotateY(0deg);animation-fill-mode:backwards;transition:border-color .32s ' + EASE + ',box-shadow .32s ' + EASE + ',transform .38s cubic-bezier(.22,1,.36,1),opacity .26s ease;will-change:transform;}',
			'.dsh-wh-door-front::after{content:"";position:absolute;inset:-20% -45%;z-index:2;pointer-events:none;background:linear-gradient(105deg,transparent 34%,rgba(255,246,218,.13) 50%,transparent 66%);transform:translateX(-115%) skewX(-16deg);opacity:0;}',
			'.dsh-wh-door:hover .dsh-wh-door-front::after,.dsh-wh-door:focus-visible .dsh-wh-door-front::after{animation:dsh-wh-sheen 1.85s cubic-bezier(.25,.1,.25,1) forwards;}',
			'.dsh-wh-door:hover,.dsh-wh-door:focus-visible{transform:translateY(-6px) scale(1.032) rotateY(0deg);z-index:2;}',
			'.dsh-wh-door.is-flipping,.dsh-wh-door.is-flipping:hover,.dsh-wh-door.is-flipping:focus-visible,.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa).is-flipping,.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa).is-flipping:hover{z-index:6;pointer-events:none;border-color:var(--wh-tint,var(--wh-accent));animation:none;transform:translateY(-6px) scale(1.032) rotateY(-180deg);transition:transform .38s cubic-bezier(.22,1,.36,1)!important;}',
			'.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa):hover,.dsh-wh[data-theme="light"] .dsh-wh-door:not(.is-nuwa):focus-visible{transform:translateY(-6px) scale(1.032) rotateY(0deg);z-index:2;}',
			'.dsh-wh-seal{transition:box-shadow .55s ' + EASE + ',color .35s ' + EASE + ';}',
			'.dsh-wh-door-copy,.dsh-wh-door-meta{transition:opacity .55s ' + EASE + ';}',
			'.dsh-wh-nuwa-import:hover:not(:disabled){transform:translateX(-50%) translateY(-1px) scale(1.03);}',
			'.dsh-wh-grid{animation:dsh-wh-view-in .26s cubic-bezier(.22,1,.36,1) both;}',
			'.dsh-wh-card-wrap{perspective:1400px;}',
			'.dsh-wh-grid.has-flipping .dsh-wh-card-wrap:not(.is-flipping-wrap){opacity:.78;transition:opacity .26s ease;pointer-events:none;}',
			'.dsh-wh-card-wrap.is-flipping-wrap{z-index:6;}',
			'.dsh-wh-card{position:relative;transform:translateY(0) rotateY(0deg);transform-style:preserve-3d;transform-origin:center center;animation:dsh-wh-view-in .32s cubic-bezier(.22,1,.36,1) backwards;transition:transform .38s cubic-bezier(.22,1,.36,1),border-color .28s ' + EASE + ',box-shadow .28s ' + EASE + ';will-change:transform;}',
			'.dsh-wh-card-front{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%;flex:1;transform:translateZ(1px);backface-visibility:hidden;-webkit-backface-visibility:hidden;}',
			'.dsh-wh-card-back{position:absolute;inset:0;border-radius:13px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotateY(180deg) translateZ(1px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:20px 16px;box-sizing:border-box;background:radial-gradient(circle at 50% 35%,var(--wh-accent-soft-strong),transparent 65%),var(--wh-bg-surface-elevated);box-shadow:inset 0 0 0 1px var(--wh-border-strong);color:var(--wh-text-heading);pointer-events:none;}',
			'.dsh-wh-card:hover{transform:translateY(-4px) rotateY(0deg);}',
			'.dsh-wh-card.is-flipping,.dsh-wh-card.is-flipping:hover{pointer-events:none;border-color:var(--wh-accent);animation:none;transform:translateY(-4px) rotateY(-180deg);transition:transform .38s cubic-bezier(.22,1,.36,1)!important;}',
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
			'.dsh-wh-council,.dsh-wh-desk,.dsh-wh-archive,.dsh-wh-inline-chat{animation:dsh-wh-view-in .26s cubic-bezier(.22,1,.36,1) both;}',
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
			'@media (max-width:760px){.dsh-wh-ask-dock{width:calc(100% - 8px);bottom:58px;}.dsh-wh-ask-results{max-height:min(360px,calc(100dvh - 220px));}.dsh-wh.is-master-page,.dsh-wh.is-conversation{padding:12px;}.dsh-wh.is-master-page .dsh-wh-split{grid-template-columns:1fr;}.dsh-wh.is-master-page .dsh-wh-question-block{grid-template-columns:minmax(0,1fr);}.dsh-wh.is-master-page .dsh-wh-question-block>.dsh-wh-mode-picker{justify-self:start;}.dsh-wh-page-heading.is-pinned h1{font-size:23px;}.dsh-wh-guide-btn{width:34px;padding:0;}.dsh-wh-guide-label{display:none;}.dsh-wh-settings-btn{padding:0 10px;font-size:12px;}.dsh-wh-feedback-fab{right:14px;bottom:calc(14px + env(safe-area-inset-bottom));height:38px;min-height:38px;padding:0 12px 0 7px;font-size:11px;}.dsh-wh-feedback-qr img{width:min(220px,62vw);}}',
			'@media (max-width:640px){.dsh-wh-modal.dsh-wh-onboarding-modal{width:calc(100vw - 20px);max-height:calc(100dvh - 24px);}.dsh-wh-onboarding-body{padding:16px;}.dsh-wh-onboarding-progress,.dsh-wh-onboarding-footer{padding:10px 14px;}.dsh-wh-onboarding-step:not(.is-current) .dsh-wh-step-text{display:none;}.dsh-wh-onboarding-step1 .dsh-wh-style-grid{grid-template-columns:1fr;}.dsh-wh-recommend-grid{grid-template-columns:1fr;}.dsh-wh-recommend-head{flex-direction:row;text-align:left;}.dsh-wh-recommend-meta,.dsh-wh-recommend-tags{align-items:flex-start;justify-content:flex-start;}.dsh-wh-medallion.is-md{width:48px;height:48px;}}',
			'@media (max-width:520px){.dsh-wh-settings-card .dsh-wh-theme-cards,.dsh-wh-settings-card .dsh-wh-style-grid{grid-template-columns:1fr;}.dsh-wh-model-grid{grid-template-columns:repeat(2,minmax(0,1fr));}}',
			'@media (prefers-reduced-motion:reduce){.dsh-wh h1,.dsh-wh-door,.dsh-wh-door:hover .dsh-wh-door-front::after,.dsh-wh-door:focus-visible .dsh-wh-door-front::after,.dsh-wh-door.is-flipping,.dsh-wh-card,.dsh-wh-card.is-flipping,.dsh-wh.is-hall::before,.dsh-wh-council,.dsh-wh-desk,.dsh-wh-archive,.dsh-wh-inline-chat,.dsh-wh-inline-thinking,.dsh-wh-hall-state-seal{animation:none!important;}.dsh-wh-door,.dsh-wh-door-art,.dsh-wh-card,.dsh-wh-ask-card,.dsh-wh-back,.dsh-wh-btn,.dsh-wh-primary,.dsh-wh-feedback-fab,.dsh-wh-theme-opt,.dsh-wh-theme-card,.dsh-wh-style-chip,.dsh-wh-guide-btn,.dsh-wh-settings-btn{transition:none!important;}.dsh-wh-door:hover,.dsh-wh-door:focus-visible,.dsh-wh-door.is-flipping,.dsh-wh-card.is-flipping,.dsh-wh-ask-card:hover,.dsh-wh-feedback-fab:hover{transform:none!important;}}',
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

		return { name: 'dsh-wisdom-hall', CSS, AddMaster, HomeAskEngine, NuwaDoor, Roster, inject: ['slots', 'sessions'], apply: apply };
	},
});
