export function createOnboardingKit() {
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
