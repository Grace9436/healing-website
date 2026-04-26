window.AppData = {
    storageKeys: {
        diaryEntries: "zyxf_diary_entries",
        assessmentHistory: "zyxf_assessment_history",
        growthState: "zyxf_growth_state",
        chatRole: "zyxf_chat_role"
    },
    brand: {
        name: "智愈心坊",
        subtitle: "面向大学生的 AI 心理治愈与陪伴平台",
        tagline: "在情绪起伏的校园生活里，给你一处可以慢慢落下来的心理场域。"
    },
    nav: [
        { id: "home", label: "首页", href: "index.html" },
        { id: "assessment", label: "心理测评", href: "pages/assessment.html" },
        { id: "articles", label: "心理文章", href: "pages/articles.html" },
        { id: "vip", label: "永久会员", href: "pages/vip.html" },
        { id: "contact", label: "联系我们", href: "pages/contact.html" }
    ],
    utilityLinks: [
        { label: "智能心理助手", href: "pages/companion.html" },
        { label: "AI日记", href: "pages/diary.html" },
        { label: "求助中心", href: "pages/help.html" }
    ],
    homeStats: [
        { value: "8", label: "主题入口" },
        { value: "5", label: "校园场景支持站" },
        { value: "24h", label: "AI陪伴入口" }
    ],
    homeComfort: {
        introEyebrow: "给此刻的你",
        heroLine: "不是每一次低落都要立刻想通，也不是每一次崩溃都说明你很差",
        supportingCopy: "如果你只是想先被接住，而不是马上被要求解决问题，这一块可以先陪你缓一缓。",
        lines: [
            "今天只是很累，不代表你不行。",
            "先休息，不等于你在逃避。",
            "情绪上来的时候，先别急着给自己下结论。",
            "别人走得快，不代表你走得慢就是错。",
            "如果你现在不想坚强，也可以。"
        ],
        closingLine: "这里不是一个要求你立刻振作的地方，而是一个允许你先被理解、先被安静接住的地方。"
    },
    modules: [
        {
            key: "meditation",
            title: "冥想音频库",
            href: "pages/meditation.html",
            icon: "🎵",
            status: "开放体验",
            summary: "像进入感官避风港，戴上耳机，把呼吸重新带回身体。",
            tags: ["睡前助眠", "呼吸训练"],
            sceneTitle: "感官避风港",
            sceneCopy: "流体光影、海浪与雨声意象，适合压力上头或睡前停不下来时进入。"
        },
        {
            key: "diary",
            title: "AI日记",
            href: "pages/diary.html",
            icon: "📝",
            status: "开放体验",
            summary: "把情绪写进私人花园，让烦恼从脑里卸载到纸面。",
            tags: ["情绪标签", "趋势记录"],
            sceneTitle: "私人情绪花园",
            sceneCopy: "天气色卡、手账底纹和情绪种子，把每日状态留成可回看的轨迹。"
        },
        {
            key: "assistant",
            title: "智能心理助手",
            href: "pages/companion.html",
            icon: "💡",
            status: "开放体验",
            summary: "深夜的暖光灯一直亮着，你可以说那些不敢发朋友圈的话。",
            tags: ["24小时", "即时回应"],
            sceneTitle: "深夜的暖光灯",
            sceneCopy: "柔软云朵对话框、会呼吸的小光球，让陪伴感比工具感更强。"
        },
        {
            key: "assessment",
            title: "专业心理测评",
            href: "pages/assessment.html",
            icon: "📊",
            status: "部分开放",
            summary: "像走进一间干净通透的心灵实验室，用测试重新认识自己。",
            tags: ["免费体验", "会员可解锁"],
            sceneTitle: "心灵实验室",
            sceneCopy: "玻璃卡片、能量进度条与精品杂志式布局，弱化考试感。"
        },
        {
            key: "campus",
            title: "高校心理服务平台",
            href: "pages/campus.html",
            icon: "🏫",
            status: "未开放",
            summary: "把校内心理中心、求助流程和预约说明变得更亲切，不再行政化。",
            tags: ["校内资源", "预约引导"],
            sceneTitle: "校园布告栏",
            sceneCopy: "阳光教学楼剪影配合邀请函式入口，强调求助是勇敢而不是示弱。"
        },
        {
            key: "scenes",
            title: "五大场景定制",
            href: "pages/scenes.html",
            icon: "🎯",
            status: "开放体验",
            summary: "把恋爱、宿舍、考试、新生适应和职业迷茫拆成具体的支持站。",
            tags: ["生活物件入口", "定制支持"],
            sceneTitle: "校园生活缩影",
            sceneCopy: "从操场长椅、宿舍台灯、书本咖啡这些微型场景切入真实困扰。"
        },
        {
            key: "courses",
            title: "心理课程",
            href: "pages/courses.html",
            icon: "📚",
            status: "部分开放",
            summary: "把成长内容整理成可播放的视频课程，先用本地演示视频承接情绪调节与校园议题。",
            tags: ["成长疗愈", "课程体系"],
            sceneTitle: "慢慢修复的学习室",
            sceneCopy: "首版以顶部主播放器加课程列表的方式承接视频内容，后续再扩展专题课。"
        },
        {
            key: "consulting",
            title: "心理咨询",
            href: "pages/consulting.html",
            icon: "🛋️",
            status: "未开放",
            summary: "一对舒适沙发和一盆绿植，强调隐私、安全与专业支持。",
            tags: ["隐私保护", "专业引导"],
            sceneTitle: "面对面的沙发椅",
            sceneCopy: "点击咨询前先感受到安全，再决定是否把故事交给专业的人。"
        }
    ],
    assessmentCategories: ["全部", "亲密关系", "性格人格", "情绪管理", "原生家庭", "学业压力", "社交焦虑", "生涯成长"],
    assessmentCards: [
        { id: "stress-screen", href: "pages/assessment-detail.html?id=stress-screen", title: "大学生压力状态快筛", category: "学业压力", price: "免费", users: "2.3万", cover: "玻璃仪表盘", status: "开放体验", summary: "适合考试周、DDL 高压期先快速识别自己的紧绷程度。" },
        { id: "relationship-satisfaction", href: "pages/assessment-detail.html?id=relationship-satisfaction", title: "亲密关系满意度测试", category: "亲密关系", price: "¥6.6", users: "1.4万", cover: "长椅剪影", status: "开放体验", summary: "从依赖感、边界感、沟通质量三个维度看关系现状。" },
        { id: "social-anxiety", href: "pages/assessment-detail.html?id=social-anxiety", title: "社交焦虑自评", category: "社交焦虑", price: "免费", users: "1.9万", cover: "轻雾人像", status: "开放体验", summary: "帮助你区分害羞、紧张和已经影响生活的社交压力。" },
        { id: "family-impact", href: "pages/assessment-detail.html?id=family-impact", title: "原生家庭影响度评估", category: "原生家庭", price: "会员免费", users: "9800", cover: "留白相框", status: "开放体验", summary: "围绕沟通、边界、支持与冲突模式，帮助你理解家庭经验如何影响当下。" },
        { id: "career-values", href: "pages/assessment-detail.html?id=career-values", title: "职业价值观测试", category: "生涯成长", price: "¥9.9", users: "8600", cover: "路径地图", status: "开放体验", summary: "帮助你在稳定、成长、意义、自由和关系之间看清自己真正重视什么。" },
        { id: "emotional-resilience", href: "pages/assessment-detail.html?id=emotional-resilience", title: "情绪恢复力测评", category: "情绪管理", price: "会员免费", users: "1.1万", cover: "能量条", status: "开放体验", summary: "比看你有多脆弱，更看你如何慢慢缓回来。" }
    ],
    articleCategories: ["全部", "情绪管理", "亲密关系", "原生家庭", "成长疗愈", "学业压力", "大学生人际", "自我提升"],
    articleCards: [
        { title: "考前一紧张就想逃，怎么办？", category: "学业压力", state: "免费文章", views: "8,421", cover: "深夜书桌", summary: "从生理唤醒、比较心态和复习节奏三层拆解考前焦虑。", href: "pages/exam.html" },
        { title: "喜欢、依赖和不安全感，差别在哪？", category: "亲密关系", state: "付费专栏", views: "5,906", cover: "操场长椅", summary: "帮助大学生识别关系里的依赖模式和情绪投射。", href: "pages/love.html" },
        { title: "宿舍不是家，也不一定要变成家", category: "大学生人际", state: "免费文章", views: "6,372", cover: "台灯书架", summary: "当你和室友合不来时，如何减少讨好型内耗。", href: "pages/dorm.html" },
        { title: "新环境里的想家，不是你不独立", category: "成长疗愈", state: "会员免费", views: "4,118", cover: "晚霞校门", summary: "给刚离家读大学的新生一套可执行的适应练习。", href: "pages/freshman.html" },
        { title: "当身边人都拿到 offer 以后", category: "自我提升", state: "未开放", views: "未开放", cover: "城市夜色", summary: "职业比较焦虑专题已立项，尚未开放阅读。", href: "pages/career.html" },
        { title: "情绪低落时，先别急着讲大道理", category: "情绪管理", state: "免费文章", views: "7,245", cover: "暖光窗台", summary: "更适合情绪下坠时阅读的自我安抚方式。", href: "pages/companion.html" }
    ],
    courseVideos: [
        {
            id: "emotion-regulation",
            title: "情绪调节课：先稳住，再处理问题",
            category: "情绪调节",
            summary: "帮你在情绪上头时，先把身体和脑内节奏降下来，再决定下一步怎么做。",
            duration: "00:12",
            cover: "暖光窗台",
            access: "免费",
            videoSrc: "assets/video/user-course-preview.mp4",
            poster: "",
            tags: ["情绪调节", "立即可看", "适合低落和内耗时"]
        },
        {
            id: "exam-reset",
            title: "考前减压课：把比较拉回自己的节奏",
            category: "考前减压",
            summary: "把考前最常见的比较心态、启动困难和脑内慌乱，重新整理成能执行的小步动作。",
            duration: "00:12",
            cover: "书本与热咖啡",
            access: "免费",
            videoSrc: "assets/video/exam-reset.mp4",
            poster: "",
            tags: ["考试周", "复习节奏", "启动困难"]
        },
        {
            id: "freshman-settle",
            title: "新生适应课：让陌生环境慢慢变熟",
            category: "新生适应",
            summary: "从想家、社交尴尬到节奏失衡，帮助刚入学的大学生先找到可落脚的日常感。",
            duration: "00:12",
            cover: "晚霞中的校门",
            access: "会员免费",
            videoSrc: "assets/video/freshman-settle.mp4",
            poster: "",
            tags: ["新生适应", "想家情绪", "校园节奏"]
        },
        {
            id: "dorm-boundaries",
            title: "宿舍沟通课：边界感不是翻脸",
            category: "宿舍关系",
            summary: "聚焦作息、卫生和边界，帮你把“我忍了很久”变成更清楚、更可执行的表达。",
            duration: "00:12",
            cover: "亮着灯的小台灯",
            access: "¥9.9",
            videoSrc: "assets/video/dorm-boundaries.mp4",
            poster: "",
            tags: ["宿舍关系", "边界表达", "沟通模板"]
        },
        {
            id: "love-boundary",
            title: "恋爱边界课：亲密不等于失去自己",
            category: "恋爱关系",
            summary: "帮你看见关系中的试探、讨好和不安感，练习在亲密里保留自己的边界。",
            duration: "00:12",
            cover: "操场看台长椅",
            access: "会员免费",
            videoSrc: "assets/video/love-boundary.mp4",
            poster: "",
            tags: ["恋爱关系", "边界感", "安全感"]
        },
        {
            id: "career-anxiety",
            title: "职业焦虑梳理课：先别急着定义人生",
            category: "职业迷茫",
            summary: "把考研、求职、考公和同辈比较带来的混乱拆开，让你先走出一条现实可执行的线。",
            duration: "00:12",
            cover: "通往城市的路牌",
            access: "¥12.9",
            videoSrc: "assets/video/career-anxiety.mp4",
            poster: "",
            tags: ["职业迷茫", "行动清单", "比较焦虑"]
        }
    ],
    trackCategories: ["全部", "睡前助眠", "呼吸训练", "焦虑缓解", "考前减压", "想家安抚", "分手疏导"],
    tracks: [
        {
            id: "sleep",
            title: "夜色慢下来",
            category: "睡前助眠",
            duration: "4 分 09 秒",
            access: "免费",
            moodTag: "睡前停不下来",
            summary: "像窗外雨声一样让思绪慢慢放轻。",
            src: "assets/audio/sound-of-rain.ogg",
            sourceName: "Sound of rain",
            sourceUrl: "https://commons.wikimedia.org/wiki/File:Sound_of_rain.ogg",
            license: "CC BY-SA 4.0"
        },
        {
            id: "breath",
            title: "把呼吸带回身体",
            category: "呼吸训练",
            duration: "4 分 47 秒",
            access: "免费",
            moodTag: "胸口发紧",
            summary: "适合心跳加快、越想越乱的时候先稳住身体。",
            src: "assets/audio/waves.ogg",
            sourceName: "Waves",
            sourceUrl: "https://commons.wikimedia.org/wiki/File:Waves.ogg",
            license: "Public domain"
        },
        {
            id: "anxiety",
            title: "考前不和别人比进度",
            category: "考前减压",
            duration: "4 分 12 秒",
            access: "会员免费",
            moodTag: "考试周",
            summary: "把注意力从比较拉回到自己的复习节奏里。",
            src: "assets/audio/cool-morning.ogg",
            sourceName: "Cool Morning by MusicParadise",
            sourceUrl: "https://commons.wikimedia.org/wiki/File:Cool_Morning_by_MusicParadise.ogg",
            license: "CC BY 4.0"
        },
        {
            id: "homesick",
            title: "想家的时候，让自己被接住",
            category: "想家安抚",
            duration: "2 分 20 秒",
            access: "免费",
            moodTag: "新生适应",
            summary: "适合刚到新环境、夜里突然想家的时刻。",
            src: "assets/audio/sleep-piano.oga",
            sourceName: "Scott Buckley - Sleep (piano-only mix)",
            sourceUrl: "https://commons.wikimedia.org/wiki/File:Scott_Buckley_-_Sleep_(piano-only_mix).oga",
            license: "CC BY 4.0"
        },
        {
            id: "breakup",
            title: "分手以后，先别否定自己",
            category: "分手疏导",
            duration: "5 分 10 秒",
            access: "单项付费",
            moodTag: "恋爱困扰",
            summary: "把失去关系后的混乱，慢慢带回到自我价值感里。",
            src: "assets/audio/the-long-dark.ogg",
            sourceName: "Scott Buckley - The Long Dark",
            sourceUrl: "https://commons.wikimedia.org/wiki/File:Scott_Buckley_%E2%80%93_The_Long_Dark_(Ambient_Neoclassical_Piano).ogg",
            license: "CC BY 4.0"
        }
    ],
    diaryTags: ["学业压力", "社交焦虑", "宿舍关系", "恋爱关系", "原生家庭", "想家", "未来迷茫", "自我怀疑"],
    moods: [
        { value: 5, label: "晴朗", emoji: "☀️" },
        { value: 4, label: "平静", emoji: "🌤️" },
        { value: 3, label: "有点乱", emoji: "☁️" },
        { value: 2, label: "低落", emoji: "🌧️" },
        { value: 1, label: "快撑不住", emoji: "🌙" }
    ],
    roles: [
        { id: "gentle", label: "温柔陪伴", avatar: "🌼", intro: "适合想先被接住、先被理解。" },
        { id: "clear", label: "理性梳理", avatar: "🍃", intro: "适合需要把问题拆开一点点看。" },
        { id: "spark", label: "鼓劲打气", avatar: "✨", intro: "适合拖延、内耗、想重新启动时。" }
    ],
    chatScenarios: [
        { value: "late-night", label: "深夜情绪低落" },
        { value: "exam", label: "考前焦虑" },
        { value: "dorm", label: "宿舍关系" },
        { value: "love", label: "恋爱困扰" },
        { value: "career", label: "职业迷茫" }
    ],
    chatPresets: [
        {
            id: "night",
            topic: "深夜想倾诉",
            userPrompt: "我现在很晚了还睡不着，脑子里一直反复想一些不好的事情。",
            assistantReply: "先不着急把所有问题都想完。现在最重要的不是想明白，而是先把你从反复旋转的思绪里轻轻放下来。"
        },
        {
            id: "exam",
            topic: "考前压力",
            userPrompt: "我一想到考试就慌，甚至不敢打开书。",
            assistantReply: "这更像是被压力压住了，不是你不努力。我们先把任务缩成今天最小的一步，再把焦虑从身体里退一点。"
        },
        {
            id: "love",
            topic: "恋爱关系",
            userPrompt: "最近关系里的情绪让我很乱，我都不知道自己到底在害怕什么。",
            assistantReply: "我们不急着定义这段关系先对不对，先看看你最常出现的是委屈、害怕失去，还是反复怀疑自己。"
        }
    ],
    crisisKeywords: ["不想活", "活不下去", "自杀", "轻生", "伤害自己", "结束生命", "割腕", "跳楼", "遗书"],
    scenarios: [
        { id: "love", title: "恋爱关系支持站", href: "pages/love.html", visual: "操场看台长椅", summary: "从亲密关系满意度、依恋类型到分手疗愈，给情感困扰一整套支持路径。" },
        { id: "freshman", title: "新生适应支持站", href: "pages/freshman.html", visual: "晚霞中的校门", summary: "适应新环境、建立新关系、处理想家情绪和校园陌生感。" },
        { id: "dorm", title: "宿舍关系支持站", href: "pages/dorm.html", visual: "亮着灯的小台灯", summary: "围绕作息、卫生、边界和沟通，为宿舍日常消耗提供模板和练习。" },
        { id: "exam", title: "考前焦虑支持站", href: "pages/exam.html", visual: "书本与热咖啡", summary: "把备考方法、焦虑缓解和失眠支持做成一个考试季生存包。" },
        { id: "career", title: "职业迷茫支持站", href: "pages/career.html", visual: "通往城市的路牌", summary: "面对考研、求职、考公和比较焦虑，给你一个慢慢理顺方向的地方。" }
    ],
    sceneSites: {
        love: {
            name: "恋爱关系支持站",
            intro: "从喜欢、依赖、边界和分手后的自我价值重建出发，帮助大学生把情感困扰说清楚。",
            sections: [
                { title: "恋爱状态自评", items: ["亲密关系满意度测试", "依恋类型测试", "关系模式识别"] },
                { title: "恋爱观科普", items: ["健康关系特征", "喜欢和依赖的区别", "PUA / 情感操控识别"] },
                { title: "关系经营工具包", items: ["爱的五种语言练习", "情侣沟通话术模板", "异地恋维护指南", "吵架复盘模板"] },
                { title: "分手疗愈专区", items: ["分手情绪疏导音频", "走出失恋指南", "自我价值重建练习", "断联 / 复联心态调整"] },
                { title: "情感树洞", items: ["匿名分享经历", "专业答疑（未开放）"] }
            ]
        },
        freshman: {
            name: "新生适应支持站",
            intro: "把初入大学的不安拆成学习、人际、生活和情绪适应，让陌生感慢慢变成节奏感。",
            sections: [
                { title: "适应力自评", items: ["学习适应", "人际适应", "生活适应", "情绪适应", "适应报告生成"] },
                { title: "校园生活指南", items: ["宿舍生活", "选课 / 考试", "社团选择", "校园福利", "心理咨询中心说明"] },
                { title: "人际破冰工具包", items: ["破冰游戏清单", "第一次聊天话题参考", "边界感建立模板"] },
                { title: "情绪调节练习", items: ["想家情绪音频", "新环境呼吸练习", "写给一年后的自己"] },
                { title: "同伴互助", items: ["新生互助社区（未开放）", "老生带新生答疑（未开放）"] }
            ]
        },
        dorm: {
            name: "宿舍关系支持站",
            intro: "当作息差异、卫生问题和边界侵犯反复出现时，这里帮你把委屈和表达变得更清楚。",
            sections: [
                { title: "宿舍关系困扰自测", items: ["作息差异", "卫生问题", "边界侵犯", "沟通不畅", "矛盾根源定位"] },
                { title: "沟通技巧工具包", items: ["提醒作息模板", "表达不满模板", "拒绝请求模板", "非暴力沟通练习"] },
                { title: "冲突处理指南", items: ["宿舍矛盾处理步骤", "应对冷暴力 / 阴阳怪气", "划定边界不撕破脸"] },
                { title: "心态调整课程", items: ["如何面对合不来的室友", "减少讨好型人格内耗", "接受宿舍不是家"] },
                { title: "匿名树洞", items: ["吐槽宿舍矛盾", "分享解决经验（未开放）"] }
            ]
        },
        exam: {
            name: "考前焦虑支持站",
            intro: "不把焦虑当敌人，而是帮你区分正常紧张与过度焦虑，再把备考节奏一点点拉回来。",
            sections: [
                { title: "考前焦虑自评", items: ["考试焦虑量表", "区分正常紧张与过度焦虑"] },
                { title: "科学备考指南", items: ["期末复习计划", "四六级备考", "考研复习规划", "番茄工作法", "艾宾浩斯记忆法"] },
                { title: "焦虑缓解工具", items: ["呼吸放松音频", "认知重构练习", "失眠助眠引导"] },
                { title: "心态调整课程", items: ["应对自我怀疑", "如何看待考砸了", "避免和别人比进度"] },
                { title: "压力树洞", items: ["匿名倾诉压力", "看到他人经历获得共鸣（未开放）"] }
            ]
        },
        career: {
            name: "职业迷茫支持站",
            intro: "面对职业选择和同辈比较带来的失衡，先从兴趣、价值观和行动清单重新整理方向。",
            sections: [
                { title: "职业迷茫自评", items: ["职业兴趣测试", "职业价值观测试", "职业方向参考报告（未开放）"] },
                { title: "求职干货合集", items: ["简历修改指南", "面试题汇总", "无领导小组讨论技巧", "求职时间线规划"] },
                { title: "焦虑调节工具", items: ["被拒后的心理重建", "行动清单模板", "面试脱敏训练"] },
                { title: "认知重构课程", items: ["面对别人都拿到 offer 的压力", "如何看待第一份工作", "降低职业比较焦虑"] },
                { title: "求职互助社区", items: ["求职经验分享（未开放）", "offer 选择答疑（未开放）", "失败经历树洞（未开放）"] }
            ]
        }
    },
    vipPerks: [
        "全站测评免费",
        "全站文章免费",
        "全站课程免费",
        "全站音频免费",
        "后续更新持续解锁"
    ],
    contact: {
        wechat: "智愈心坊 每日心光",
        douyin: "每日心光"
    },
    supportInfo: {
        campus: [
            "心理中心介绍",
            "校内资源说明",
            "求助流程引导",
            "预约路径说明"
        ],
        consulting: [
            "咨询服务介绍",
            "适用人群说明",
            "预约入口预留",
            "专业帮助引导"
        ]
    },
    hotlines: [
        { name: "全国心理援助热线", phone: "12356", desc: "需要即时倾诉或转介信息时可优先拨打。" },
        { name: "北京心理危机干预热线", phone: "800-810-1117", desc: "适合深夜情绪危机或明显失控时寻求支持。" },
        { name: "生命热线", phone: "400-161-9995", desc: "面向自伤或轻生念头等高风险情况的求助通道。" }
    ],
    faqs: [
        { question: "这个网站能代替专业心理咨询吗？", answer: "不能。智愈心坊更像一个支持入口，帮助你记录、觉察、获得初步建议，并在需要时尽快走向现实中的支持系统。" },
        { question: "为什么有些模块显示未开放？", answer: "当前版本以比赛展示和体验路径为主。没有充足内容支撑的功能会明确标注为“未开放”，避免给用户错误预期。" },
        { question: "我的日记和记录会被上传吗？", answer: "不会。当前版本不接后端，AI日记和测评摘要只会保存在当前浏览器的 localStorage 中。" },
        { question: "什么时候应该优先进入求助中心？", answer: "当你反复出现明显绝望感、自伤想法、无法维持基本学习生活或担心自己独处时的安全，就应该先求助，而不是继续独自消化。" }
    ]
};
