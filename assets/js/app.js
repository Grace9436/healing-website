(function () {
    const app = window.AppData;
    const currentPage = document.body.dataset.page || "home";
    const scenePage = document.body.dataset.scenePage || "";
    const isSubPage = /\/pages\//.test(window.location.pathname);
    const basePath = isSubPage ? ".." : ".";
    const assessmentBank = window.AssessmentBank || { optionLabels: [], tests: {} };
    const sceneContentBank = window.SceneContentBank || null;
    const isAssessmentDetail = document.body.hasAttribute("data-assessment-detail");
    const authPages = ["login", "register", "auth"];
    const homePath = "/index.html";
    const loginPath = "/pages/login.html";
    const registerPath = "/pages/register.html";
    let authState = {
        checked: false,
        authenticated: false,
        user: null
    };

    function withBase(href) {
        if (/^(https?:|#)/.test(href)) {
            return href;
        }
        return `${basePath}/${href}`.replace("/./", "/");
    }

    function currentRequestPath() {
        const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
        return current === "/" ? homePath : current;
    }

    function loginPageHref(redirectPath = currentRequestPath()) {
        return `${loginPath}?redirect=${encodeURIComponent(redirectPath)}`;
    }

    function registerPageHref(redirectPath = currentRequestPath()) {
        return `${registerPath}?redirect=${encodeURIComponent(redirectPath)}`;
    }

    function resolvePostAuthTarget() {
        const redirect = new URLSearchParams(window.location.search).get("redirect");
        if (!redirect) {
            return homePath;
        }
        return redirect.startsWith("/") ? redirect : `/${redirect.replace(/^\/+/, "")}`;
    }

    function userLabel() {
        if (!authState.user) {
            return "个人中心";
        }
        if (authState.user.nickname) {
            return authState.user.nickname;
        }
        if (!authState.user.email) {
            return "个人中心";
        }
        return authState.user.email.split("@")[0] || authState.user.email;
    }

    async function requestJson(url, options = {}) {
        const response = await fetch(url, {
            credentials: "same-origin",
            headers: {
                "Content-Type": "application/json",
                ...(options.headers || {})
            },
            ...options
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(payload.message || "请求失败，请稍后重试。");
        }
        return payload;
    }

    async function fetchSessionState() {
        try {
            const payload = await requestJson("/api/auth/session", { method: "GET" });
            authState = {
                checked: true,
                authenticated: Boolean(payload.authenticated),
                user: payload.user || null
            };
        } catch (error) {
            authState = {
                checked: true,
                authenticated: false,
                user: null
            };
        }
        return authState;
    }

    async function guardAuth() {
        await fetchSessionState();
        if (authPages.includes(currentPage)) {
            if (authState.authenticated) {
                window.location.replace(resolvePostAuthTarget());
                return false;
            }
            return true;
        }
        if (!authState.authenticated) {
            window.location.replace(loginPageHref());
            return false;
        }
        return true;
    }

    async function logoutAndRedirect() {
        try {
            await requestJson("/api/auth/logout", { method: "POST" });
        } catch (error) {
            // Ignore and force redirect to auth page.
        }
        window.location.replace(loginPath);
    }

    function readStore(key, fallback) {
        try {
            const raw = window.localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (error) {
            return fallback;
        }
    }

    function writeStore(key, value) {
        window.localStorage.setItem(key, JSON.stringify(value));
    }

    function detectCrisis(text) {
        return app.crisisKeywords.some((keyword) => text.includes(keyword));
    }

    function formatDate(value) {
        const date = new Date(value);
        return `${date.getMonth() + 1}月${date.getDate()}日`;
    }

    function moodMeta(score) {
        return app.moods.find((item) => item.value === score) || app.moods[2];
    }

    function formatPercent(score) {
        return `${Math.round(score)}%`;
    }

    function resolvePaymentMeta(accessValue) {
        const value = `${accessValue || ""}`.trim();
        if (!value || value === "\u514D\u8D39" || value === "\u514D\u8D39\u6587\u7AE0" || value === "\u5F00\u653E\u4F53\u9A8C") {
            return {
                isPaid: false,
                kind: "free",
                label: "",
                href: "",
                helperText: "\u65E0\u9700\u4ED8\u8D39"
            };
        }
        if (value === "\u4F1A\u5458\u514D\u8D39") {
            return {
                isPaid: true,
                kind: "member",
                label: "\u5F00\u901A\u4F1A\u5458",
                href: "pages/vip.html",
                helperText: "\u4F1A\u5458\u89E3\u9501"
            };
        }
        if (value === "\u5355\u9879\u4ED8\u8D39" || value === "\u4ED8\u8D39\u4E13\u680F" || /^\u00A5\d+(\.\d+)?$/.test(value) || /^\uFFE5\d+(\.\d+)?$/.test(value)) {
            return {
                isPaid: true,
                kind: "single",
                label: "\u7ACB\u5373\u89E3\u9501",
                href: "pages/contact.html",
                helperText: "\u5355\u9879\u4ED8\u8D39"
            };
        }
        return {
            isPaid: false,
            kind: "free",
            label: "",
            href: "",
            helperText: value
        };
    }

    function renderPaymentButton(accessValue, className = "btn btn-ghost") {
        const payment = resolvePaymentMeta(accessValue);
        if (!payment.isPaid) {
            return "";
        }
        return `<a class="${className}" href="${withBase(payment.href)}">${payment.label}</a>`;
    }

    function renderHeader() {
        const mount = document.querySelector("[data-site-header]");
        if (!mount) {
            return;
        }

        const navLinks = app.nav.map((item) => {
            const active = item.id === currentPage ? " is-active" : "";
            return `<a class="nav-link${active}" href="${withBase(item.href)}">${item.label}</a>`;
        }).join("");

        const utilityLinks = app.utilityLinks.map((item) => `<a href="${withBase(item.href)}">${item.label}</a>`).join("");
        const helpAction = authState.authenticated
            ? `<a class="btn btn-soft" href="${withBase("pages/help.html")}">求助中心</a>`
            : "";
        const authAction = authState.authenticated
            ? `
                <div class="user-entry">
                    <span class="user-pill">${userLabel()}</span>
                    <button class="btn btn-soft btn-compact" type="button" data-logout-trigger>退出登录</button>
                </div>
            `
            : `<a class="btn btn-soft" href="${loginPageHref()}">登录</a>`;
        const mobileAuthAction = authState.authenticated
            ? `
                <div class="mobile-auth">
                    <span class="user-pill">${userLabel()}</span>
                    <button class="btn btn-soft btn-compact" type="button" data-logout-trigger>退出登录</button>
                </div>
            `
            : `<a class="btn btn-soft" href="${loginPageHref()}">登录</a>`;

        mount.innerHTML = `
            <header class="site-header">
                <div class="container">
                    <div class="nav-row">
                        <a class="brand" href="${withBase("index.html")}">
                            <span class="brand-mark">🌿</span>
                            <span class="brand-copy">
                                <strong>${app.brand.name}</strong>
                                <span>${app.brand.subtitle}</span>
                            </span>
                        </a>
                        <nav class="nav-links" aria-label="主导航">${navLinks}</nav>
                        <div class="nav-actions">
                            ${helpAction}
                            ${authAction}
                            <button class="menu-toggle" type="button" aria-label="打开菜单" data-menu-toggle>
                                <span></span><span></span><span></span>
                            </button>
                        </div>
                    </div>
                    <div class="mobile-panel" data-mobile-panel>
                        <div class="mobile-links">${navLinks}${utilityLinks}</div>
                        <div class="mobile-actions">${mobileAuthAction}</div>
                    </div>
                </div>
            </header>
        `;

        const toggle = mount.querySelector("[data-menu-toggle]");
        const panel = mount.querySelector("[data-mobile-panel]");
        toggle.addEventListener("click", () => panel.classList.toggle("is-open"));
        mount.querySelectorAll("[data-logout-trigger]").forEach((button) => {
            button.addEventListener("click", logoutAndRedirect);
        });
    }

    function renderFooter() {
        const mount = document.querySelector("[data-site-footer]");
        if (!mount) {
            return;
        }

        mount.innerHTML = `
            <footer class="footer">
                <div class="container">
                    <div class="footer-card soft-card">
                        <div>
                            <div class="brand">
                                <span class="brand-mark">🌼</span>
                                <span class="brand-copy">
                                    <strong>${app.brand.name}</strong>
                                    <span>${app.brand.tagline}</span>
                                </span>
                            </div>
                            <p class="footer-note">
                                智愈心坊把心理测评、AI陪伴、心理文章、五大场景支持和校园资源说明组织成更柔和的体验路径，
                                让大学生在不同情绪状态下都能找到一个更接近自己的入口。
                            </p>
                        </div>
                        <div>
                            <div class="footer-links">
                                ${app.nav.map((item) => `<a href="${withBase(item.href)}">${item.label}</a>`).join("")}
                            </div>
                            <div class="footer-links" style="margin-top:12px;">
                                ${app.utilityLinks.map((item) => `<a href="${withBase(item.href)}">${item.label}</a>`).join("")}
                            </div>
                            <p class="footer-note">
                                温馨提示：本网站提供心理支持与内容引导，不提供医疗诊断。若出现明显危险，请优先联系现实中的可信赖对象或热线。
                            </p>
                        </div>
                    </div>
                </div>
            </footer>
        `;
    }

    function renderFloatingActions() {
        const mount = document.querySelector("[data-floating-actions]");
        if (!mount || authPages.includes(currentPage)) {
            return;
        }
        mount.innerHTML = `
            <div class="floating-actions">
                <a class="btn btn-primary" href="${withBase("pages/companion.html")}">AI陪伴</a>
                <a class="btn btn-soft" href="${withBase("pages/help.html")}">立即求助</a>
            </div>
        `;
    }

    function renderNextSteps() {
        const mount = document.querySelector("[data-next-steps]");
        if (!mount) {
            return;
        }
        const configs = {
            companion: [
                { title: "把情绪写进日记", copy: "把刚刚说出来的内容落到纸面，方便后续看到变化。", href: "pages/diary.html" },
                { title: "去做一个测评", copy: "如果你想更明确一点地认识最近的状态，可以继续到心理测评。", href: "pages/assessment.html" },
                { title: "转到求助中心", copy: "当你已经明显撑不住时，优先求助比继续独自处理更重要。", href: "pages/help.html" }
            ],
            diary: [
                { title: "让小悠继续接住你", copy: "如果写完后情绪还在翻涌，可以切回 AI 陪伴继续说。", href: "pages/companion.html" },
                { title: "戴上耳机去冥想", copy: "想先让身体慢下来时，可以直接进入冥想音频库。", href: "pages/meditation.html" },
                { title: "去五大场景支持站", copy: "把感受放到更具体的校园问题里，能更快找到行动建议。", href: "pages/scenes.html" }
            ],
            meditation: [
                { title: "练习后写一句话", copy: "把练习前后的差别记下来，更容易形成自我觉察。", href: "pages/diary.html" },
                { title: "去文章区慢慢读", copy: "如果你想继续理解自己的状态，可以转去心理文章。", href: "pages/articles.html" },
                { title: "看考试或恋爱场景站", copy: "把音频和具体情境结合，会更接近真实使用场景。", href: "pages/scenes.html" }
            ],
            assessment: [
                { title: "进入五大场景支持", copy: "测评后直接去对应场景，把结论转成行动。", href: "pages/scenes.html" },
                { title: "打开相关文章", copy: "如果你想先通过内容理解自己，可以去心理文章区继续看。", href: "pages/articles.html" },
                { title: "查看会员方案", copy: "有持续使用需求时，可以看看全站解锁方式。", href: "pages/vip.html" }
            ],
            articles: [
                { title: "去做相关测评", copy: "读完文章后，适合继续用心理测评确认自己当前的状态。", href: "pages/assessment.html" },
                { title: "切到AI陪伴", copy: "如果你更想被回应，而不是继续阅读，可以直接去对话。", href: "pages/companion.html" },
                { title: "看五大场景站", copy: "把抽象文章落到具体校园困扰上，会更容易执行。", href: "pages/scenes.html" }
            ],
            vip: [
                { title: "回首页看八大入口", copy: "先确认哪些内容你最常会用到，再决定是否长期解锁。", href: "index.html" },
                { title: "去心理文章区看看", copy: "会员价值主要来自内容沉淀和长期陪伴，文章区最能体现这一点。", href: "pages/articles.html" },
                { title: "联系我们", copy: "如果你需要合作、咨询或了解内容矩阵，可以直接联系。", href: "pages/contact.html" }
            ],
            contact: [
                { title: "回首页", copy: "继续查看八大模块和场景化入口设计。", href: "index.html" },
                { title: "看永久会员", copy: "如果你已经认可平台内容体系，可以继续了解会员方案。", href: "pages/vip.html" },
                { title: "进入求助中心", copy: "当你的需求不是了解品牌，而是马上被支持，请直接进入求助中心。", href: "pages/help.html" }
            ],
            campus: [
                { title: "看求助中心", copy: "求助入口和热线信息应始终比制度说明更靠前。", href: "pages/help.html" },
                { title: "回到首页", copy: "继续浏览其他模块，找到更贴近当下情绪状态的入口。", href: "index.html" },
                { title: "联系我们", copy: "如果你是校方或内容合作方，可从这里继续沟通。", href: "pages/contact.html" }
            ],
            consulting: [
                { title: "优先进入求助中心", copy: "若你此刻已经明显失控，请先转向现实支持。", href: "pages/help.html" },
                { title: "先用AI说第一句话", copy: "如果你还在犹豫是否寻求专业帮助，可以先用 AI 陪伴打开表达。", href: "pages/companion.html" },
                { title: "联系我们", copy: "咨询服务未开放时，品牌渠道会承担解释和引导功能。", href: "pages/contact.html" }
            ],
            courses: [
                { title: "结合五大场景继续看", copy: "课程适合先建立理解，具体困扰仍然要回到恋爱、宿舍、考试等场景里落地。", href: "pages/scenes.html" },
                { title: "了解会员方案", copy: "如果你想解锁会员课程或持续更新内容，可以继续看会员页。", href: "pages/vip.html" },
                { title: "回到心理文章区", copy: "想进一步阅读图文版心理内容时，可以切回文章区继续吸收。", href: "pages/articles.html" }
            ],
            help: [
                { title: "和小悠说第一句话", copy: "如果你还不想立刻联系别人，可以先从倾诉开始。", href: "pages/companion.html" },
                { title: "写下当下状态", copy: "把此刻的感受写下来，能帮助你更快知道需要什么。", href: "pages/diary.html" },
                { title: "回首页重新选择入口", copy: "当情绪稳定一点后，可以再回首页看其他模块。", href: "index.html" }
            ]
        };

        const items = configs[currentPage];
        if (!items) {
            return;
        }

        mount.innerHTML = `
            <div class="section-head">
                <span class="eyebrow">下一步推荐</span>
                <h2 class="section-title">别一次解决全部，只往前一步</h2>
                <p class="section-copy">每个页面都应该自然地把你带向下一个合适入口，而不是把你丢回首页重新寻找。</p>
            </div>
            <div class="next-grid">
                ${items.map((item) => `
                    <a class="soft-card next-card" href="${withBase(item.href)}">
                        <strong>${item.title}</strong>
                        <p class="card-copy">${item.copy}</p>
                        <span class="mini-link">继续前往 →</span>
                    </a>
                `).join("")}
            </div>
        `;
    }

    function initReveal() {
        const nodes = document.querySelectorAll(".fade-up");
        if (!("IntersectionObserver" in window)) {
            nodes.forEach((item) => item.classList.add("is-visible"));
            return;
        }
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        nodes.forEach((item) => observer.observe(item));
    }

    function initHome() {
        const stats = document.querySelector("[data-home-stats]");
        const modules = document.querySelector("[data-module-grid]");
        const scenes = document.querySelector("[data-scene-grid]");
        const comfort = document.querySelector("[data-home-comfort]");
        const extra = document.querySelector("[data-extra-entry-grid]");

        if (stats) {
            stats.innerHTML = app.homeStats.map((item) => `
                <article class="stat-card fade-up">
                    <div class="stat-value">${item.value}</div>
                    <div class="stat-label">${item.label}</div>
                </article>
            `).join("");
        }

        if (modules) {
            modules.innerHTML = app.modules.map((item) => `
                <a class="module-card fade-up" href="${withBase(item.href)}">
                    <span class="module-status ${item.status === "未开放" ? "is-closed" : item.status === "部分开放" ? "is-partial" : ""}">${item.status}</span>
                    <div class="card-icon">${item.icon}</div>
                    <h3 class="card-title">${item.title}</h3>
                    <p class="card-copy">${item.summary}</p>
                    <div class="scene-note">
                        <strong>${item.sceneTitle}</strong>
                        <span>${item.sceneCopy}</span>
                    </div>
                    <div class="tags">${item.tags.map((tag) => `<span class="chip">${tag}</span>`).join("")}</div>
                </a>
            `).join("");
        }

        if (comfort) {
            comfort.innerHTML = `
                <section class="comfort-scroll soft-card fade-up">
                    <div class="comfort-scroll-inner">
                        <span class="eyebrow">${app.homeComfort.introEyebrow}</span>
                        <h2 class="comfort-hero">${app.homeComfort.heroLine}</h2>
                        <p class="comfort-support">${app.homeComfort.supportingCopy}</p>
                        <div class="comfort-lines">
                            ${app.homeComfort.lines.map((line, index) => `
                                <p class="comfort-line${index === 0 ? " is-strong" : ""}${index === app.homeComfort.lines.length - 1 ? " is-soft" : ""}">
                                    ${line}
                                </p>
                            `).join("")}
                        </div>
                        <p class="comfort-closing">${app.homeComfort.closingLine}</p>
                    </div>
                </section>
            `;
        }

        if (scenes) {
            scenes.innerHTML = app.scenarios.map((item) => `
                <a class="scene-card fade-up" href="${withBase(item.href)}">
                    <span class="eyebrow">${item.visual}</span>
                    <h3 class="card-title">${item.title}</h3>
                    <p class="card-copy">${item.summary}</p>
                    <span class="mini-link">进入支持站 →</span>
                </a>
            `).join("");
        }

        if (extra) {
            extra.innerHTML = `
                <a class="soft-card action-card fade-up" href="${withBase("pages/vip.html")}">
                    <strong>永久会员</strong>
                    <p class="card-copy">适合想长期使用测评、文章、音频与后续课程内容的用户。</p>
                </a>
                <a class="soft-card action-card fade-up" href="${withBase("pages/contact.html")}">
                    <strong>联系我们</strong>
                    <p class="card-copy">公众号、抖音和品牌说明会持续承担触达与导流角色。</p>
                </a>
            `;
        }
    }

    function initCompanion() {
        const roleRow = document.querySelector("[data-role-row]");
        const presetRow = document.querySelector("[data-preset-row]");
        const select = document.querySelector("[data-chat-scenario]");
        const messages = document.querySelector("[data-chat-messages]");
        const form = document.querySelector("[data-chat-form]");
        const input = document.querySelector("[data-chat-input]");
        const crisis = document.querySelector("[data-crisis-banner]");
        const submitButton = form ? form.querySelector('button[type="submit"]') : null;
        let currentRole = readStore(app.storageKeys.chatRole, "gentle");
        const history = [];

        const welcomeMap = {
            gentle: "我是小悠。这里像一盏深夜的暖光灯，不催你快点好起来，只先陪你把情绪放下来。",
            clear: "我是小悠。我们可以像整理书桌一样，把你脑里的事情一层层理顺。",
            spark: "我是小悠。先别要求自己一下子翻盘，我们先把今天最小的一步找出来。"
        };

        function appendMessage(kind, text, options = {}) {
            const avatar = kind === "user" ? "你" : app.roles.find((item) => item.id === currentRole).avatar;
            const node = document.createElement("div");
            node.className = `message${kind === "user" ? " is-user" : ""}${options.loading ? " is-loading" : ""}`;
            node.innerHTML = `<div class="avatar">${avatar}</div><div class="bubble">${text}</div>`;
            messages.appendChild(node);
            messages.scrollTop = messages.scrollHeight;
            if (!options.skipHistory) {
                history.push({ role: kind === "user" ? "user" : "assistant", text });
                if (history.length > 10) {
                    history.splice(0, history.length - 10);
                }
            }
            return node;
        }

        function assistantReply(text) {
            const scenario = select.value ? select.options[select.selectedIndex].text : "这件事";
            if (currentRole === "gentle") {
                return `你已经把最难的一步做了，就是把${scenario}说出来。现在先不用急着解决全部，我们先把此刻最重的那一块放下来。`;
            }
            if (currentRole === "clear") {
                return `我们先分两层看：一层是事实，一层是你脑子里放大的担心。关于“${text.slice(0, 16)}”，哪一层更让你喘不过气？`;
            }
            return `你不是非得马上变得很强。关于${scenario}，今天只做一件 10 分钟能完成的小事，完成后就算往前一步。`;
        }

        async function fetchAssistantReply(text) {
            const scenarioLabel = select.value ? select.options[select.selectedIndex].text : "";
            try {
                const payload = await requestJson("/api/assistant/chat", {
                    method: "POST",
                    body: JSON.stringify({
                        message: text,
                        roleTone: currentRole,
                        scenarioLabel,
                        history
                    })
                });
                return {
                    text: payload.reply || assistantReply(text),
                    crisis: Boolean(payload.crisis)
                };
            } catch (error) {
                const normalizedError = `${error.message || ""}`.toLowerCase();
                if (normalizedError.includes("api key") || normalizedError.includes("unauthorized") || normalizedError.includes("401") || normalizedError.includes("未经授权")) {
                    return {
                        text: "当前 Kimi 对话服务还没有真正接通。请先检查 Kimi API key 是否有效，接通后我就能用真实模型继续陪你聊。",
                        crisis: false,
                        fallbackError: error.message
                    };
                }
                return {
                    text: assistantReply(text),
                    crisis: false,
                    fallbackError: error.message
                };
            }
        }

        async function sendToAssistant(text) {
            const isCrisis = detectCrisis(text);
            crisis.classList.toggle("is-visible", isCrisis);
            if (submitButton) {
                submitButton.disabled = true;
            }

            const loadingNode = appendMessage("ai", "小悠正在整理回应…", { loading: true, skipHistory: true });
            const result = await fetchAssistantReply(text);
            loadingNode.querySelector(".bubble").textContent = result.text;
            loadingNode.classList.remove("is-loading");

            history.push({ role: "assistant", text: result.text });
            if (history.length > 10) {
                history.splice(0, history.length - 10);
            }

            crisis.classList.toggle("is-visible", isCrisis || result.crisis);
            if (submitButton) {
                submitButton.disabled = false;
            }
        }

        function renderRoles() {
            roleRow.innerHTML = app.roles.map((role) => `
                <button class="role-chip${role.id === currentRole ? " is-active" : ""}" type="button" data-role="${role.id}">
                    ${role.avatar} ${role.label}
                </button>
            `).join("");
            roleRow.querySelectorAll("[data-role]").forEach((button) => {
                button.addEventListener("click", () => {
                    currentRole = button.dataset.role;
                    writeStore(app.storageKeys.chatRole, currentRole);
                    renderRoles();
                    appendMessage("ai", welcomeMap[currentRole]);
                });
            });
        }

        select.innerHTML = `<option value="">选择你现在最像哪种状态</option>${app.chatScenarios.map((item) => `<option value="${item.value}">${item.label}</option>`).join("")}`;
        renderRoles();
        appendMessage("ai", welcomeMap[currentRole]);

        presetRow.innerHTML = app.chatPresets.map((item) => `<button class="preset-chip" type="button" data-preset="${item.id}">${item.topic}</button>`).join("");
        presetRow.querySelectorAll("[data-preset]").forEach((button) => {
            button.addEventListener("click", async () => {
                const preset = app.chatPresets.find((item) => item.id === button.dataset.preset);
                appendMessage("user", preset.userPrompt);
                await sendToAssistant(preset.userPrompt);
            });
        });

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            const text = input.value.trim();
            if (!text) {
                return;
            }
            appendMessage("user", text);
            input.value = "";
            await sendToAssistant(text);
        });
    }

    function initDiary() {
        const moodRow = document.querySelector("[data-mood-row]");
        const tagRow = document.querySelector("[data-tag-row]");
        const form = document.querySelector("[data-diary-form]");
        const note = document.querySelector("[data-diary-note]");
        const range = document.querySelector("[data-stress-range]");
        const output = document.querySelector("[data-stress-output]");
        const entriesBox = document.querySelector("[data-entry-list]");
        const chart = document.querySelector("[data-chart]");
        const summary = document.querySelector("[data-ai-summary]");
        const growth = document.querySelector("[data-growth-state]");
        const crisis = document.querySelector("[data-crisis-banner]");
        let currentMood = 4;
        const currentTags = new Set();

        function entries() {
            return readStore(app.storageKeys.diaryEntries, []);
        }

        function aiSummaryText(entry) {
            const mood = moodMeta(entry.mood).label;
            const tags = entry.tags.length ? entry.tags.join("、") : "未添加标签";
            return `今天更像「${mood}」，主要围绕${tags}。建议先做一件最能让身体放松的小事，再决定要不要继续处理问题。`;
        }

        function renderMood() {
            moodRow.innerHTML = app.moods.map((item) => `
                <button class="mood-chip${item.value === currentMood ? " is-active" : ""}" type="button" data-mood="${item.value}" aria-pressed="${item.value === currentMood}">
                    ${item.emoji} ${item.label}
                </button>
            `).join("");
            moodRow.querySelectorAll("[data-mood]").forEach((button) => {
                button.addEventListener("click", () => {
                    currentMood = Number(button.dataset.mood);
                    renderMood();
                });
            });
        }

        function renderTags() {
            tagRow.innerHTML = app.diaryTags.map((tag) => `
                <button class="tag${currentTags.has(tag) ? " is-active" : ""}" type="button" data-tag="${tag}" aria-pressed="${currentTags.has(tag)}">${tag}</button>
            `).join("");
            tagRow.querySelectorAll("[data-tag]").forEach((button) => {
                button.addEventListener("click", () => {
                    const value = button.dataset.tag;
                    if (currentTags.has(value)) {
                        currentTags.delete(value);
                    } else {
                        currentTags.add(value);
                    }
                    renderTags();
                });
            });
        }

        function renderEntries() {
            const list = entries();
            const reversed = list.slice().reverse();
            entriesBox.innerHTML = reversed.length ? reversed.slice(0, 4).map((entry) => {
                const meta = moodMeta(entry.mood);
                return `
                    <article class="journal-card">
                        <div class="journal-head">
                            <div class="journal-date">${formatDate(entry.date)}</div>
                            <div class="journal-state">
                                <span>${meta.emoji} ${meta.label}</span>
                                <span>压力 ${entry.stressLevel}/10</span>
                            </div>
                        </div>
                        <p class="journal-note">${entry.note}</p>
                        <div class="tags journal-tags">${entry.tags.length ? entry.tags.map((tag) => `<span class="chip">${tag}</span>`).join("") : `<span class="chip">未添加标签</span>`}</div>
                    </article>
                `;
            }).join("") : `<article class="journal-card"><p class="card-copy">今天还没有新的情绪种子。写下一句话，花园就会开始长出来。</p></article>`;

            const recent = list.slice(-7);
            chart.innerHTML = recent.length ? recent.map((entry) => `
                <div class="chart-col">
                    <div class="chart-bar" style="height:${20 + entry.mood * 28}px"></div>
                    <div class="chart-label">${formatDate(entry.date)}</div>
                </div>
            `).join("") : `<p class="card-copy">连续记录几天后，这里会出现你的情绪天气变化。</p>`;

            const last = list[list.length - 1];
            summary.textContent = last ? aiSummaryText(last) : "写完今天的记录后，这里会出现一条温柔的 AI 摘要反馈。";

            const growthState = {
                totalEntries: list.length,
                streakDays: new Set(list.map((item) => new Date(item.date).toDateString())).size,
                audioLinks: Math.max(1, Math.floor(list.length / 2))
            };
            writeStore(app.storageKeys.growthState, growthState);
            growth.innerHTML = `
                <div class="metrics-grid">
                    <div class="metric-card"><strong>${growthState.totalEntries}</strong><span>已记录情绪种子</span></div>
                    <div class="metric-card"><strong>${growthState.streakDays}</strong><span>连续照顾自己的天数</span></div>
                    <div class="metric-card"><strong>${growthState.audioLinks}</strong><span>可继续衔接的音频练习</span></div>
                </div>
            `;
        }

        range.addEventListener("input", () => {
            output.textContent = range.value;
        });

        renderMood();
        renderTags();
        renderEntries();

        form.addEventListener("submit", (event) => {
            event.preventDefault();
            const text = note.value.trim();
            if (!text) {
                return;
            }
            const list = entries();
            list.push({
                date: new Date().toISOString(),
                mood: currentMood,
                tags: Array.from(currentTags),
                note: text,
                stressLevel: Number(range.value)
            });
            writeStore(app.storageKeys.diaryEntries, list);
            crisis.classList.toggle("is-visible", detectCrisis(text));
            note.value = "";
            range.value = "5";
            output.textContent = "5";
            currentMood = 4;
            currentTags.clear();
            renderMood();
            renderTags();
            renderEntries();
        });
    }

    function initMeditation() {
        const filterRow = document.querySelector("[data-filter-row]");
        const list = document.querySelector("[data-track-grid]");
        const player = document.querySelector("[data-player]");
        let currentFilter = "\u5168\u90E8";
        let currentTrack = app.tracks[0];
        let currentAudio = null;

        function formatAudioTime(value) {
            const seconds = Math.max(0, Math.floor(value || 0));
            const mins = Math.floor(seconds / 60);
            const secs = String(seconds % 60).padStart(2, "0");
            return `${String(mins).padStart(2, "0")}:${secs}`;
        }

        function renderPlayer() {
            if (currentAudio) {
                currentAudio.pause();
                currentAudio = null;
            }
            const paymentButton = renderPaymentButton(currentTrack.access);
            player.innerHTML = `
                <div class="player-cover">
                    <div>
                        <span class="eyebrow">${currentTrack.category}</span>
                        <h2 class="section-title player-title">${currentTrack.title}</h2>
                        <p class="section-copy">${currentTrack.summary}</p>
                    </div>
                </div>
                <div class="progress-row"><span data-audio-current>00:00</span><span data-audio-duration>${currentTrack.duration}</span></div>
                <div class="player-progress"><span data-audio-progress></span></div>
                <div class="inline-actions player-actions" style="margin-top:18px;">
                    <button class="btn btn-primary" type="button" data-play-toggle>\u5F00\u59CB\u8046\u542C</button>
                    ${paymentButton}
                    <span class="chip">${currentTrack.access}</span>
                </div>
                <div class="player-source">
                    <span>\u97F3\u9891\u6765\u6E90\uFF1A<a href="${currentTrack.sourceUrl}" target="_blank" rel="noreferrer">${currentTrack.sourceName}</a></span>
                    <span>${currentTrack.license}</span>
                </div>
                <audio preload="metadata" data-track-audio src="${withBase(currentTrack.src)}"></audio>
            `;

            const audio = player.querySelector("[data-track-audio]");
            const button = player.querySelector("[data-play-toggle]");
            const progress = player.querySelector("[data-audio-progress]");
            const currentTime = player.querySelector("[data-audio-current]");
            const duration = player.querySelector("[data-audio-duration]");
            currentAudio = audio;

            audio.addEventListener("loadedmetadata", () => {
                if (Number.isFinite(audio.duration) && audio.duration > 0) {
                    duration.textContent = formatAudioTime(audio.duration);
                }
            });

            audio.addEventListener("timeupdate", () => {
                currentTime.textContent = formatAudioTime(audio.currentTime);
                if (Number.isFinite(audio.duration) && audio.duration > 0) {
                    progress.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
                }
            });

            audio.addEventListener("play", () => {
                button.textContent = "\u6682\u505C\u8046\u542C";
            });

            function resetPlayer() {
                button.textContent = "\u5F00\u59CB\u8046\u542C";
                progress.style.width = "0%";
                currentTime.textContent = "00:00";
                audio.currentTime = 0;
            }

            audio.addEventListener("pause", () => {
                if (audio.ended) {
                    resetPlayer();
                    return;
                }
                button.textContent = "\u7EE7\u7EED\u8046\u542C";
            });

            audio.addEventListener("ended", resetPlayer);

            button.addEventListener("click", async () => {
                try {
                    if (audio.paused) {
                        await audio.play();
                    } else {
                        audio.pause();
                    }
                } catch (error) {
                    button.textContent = "\u64AD\u653E\u5931\u8D25";
                }
            });
        }

        function renderFilters() {
            filterRow.innerHTML = app.trackCategories.map((item) => `
                <button class="filter-chip${item === currentFilter ? " is-active" : ""}" type="button" data-filter="${item}">${item}</button>
            `).join("");
            filterRow.querySelectorAll("[data-filter]").forEach((button) => {
                button.addEventListener("click", () => {
                    currentFilter = button.dataset.filter;
                    renderFilters();
                    renderTracks();
                });
            });
        }

        function renderTracks() {
            const items = currentFilter === "\u5168\u90E8" ? app.tracks : app.tracks.filter((item) => item.category === currentFilter);
            list.innerHTML = items.map((item) => `
                <article class="track-card">
                    <span class="module-status ${item.access === "\u514D\u8D39" ? "" : "is-partial"}">${item.access}</span>
                    <h3 class="card-title">${item.title}</h3>
                    <p class="card-copy">${item.summary}</p>
                    <div class="tags">
                        <span class="chip">${item.category}</span>
                        <span class="chip">${item.duration}</span>
                        <span class="chip">${item.moodTag}</span>
                    </div>
                    <div class="card-actions">
                        <button class="btn btn-soft" type="button" data-track="${item.id}">\u8FDB\u5165\u97F3\u9891\u573A\u666F</button>
                        ${renderPaymentButton(item.access)}
                    </div>
                </article>
            `).join("");

            list.querySelectorAll("[data-track]").forEach((button) => {
                button.addEventListener("click", () => {
                    currentTrack = app.tracks.find((item) => item.id === button.dataset.track);
                    renderPlayer();
                });
            });
        }
        renderFilters();
        renderTracks();
        renderPlayer();
    }


    function initAssessment() {
        const filterRow = document.querySelector("[data-assessment-filters]");
        const list = document.querySelector("[data-assessment-grid]");
        const result = document.querySelector("[data-assessment-demo-result]");
        if (!filterRow || !list || !result) {
            return;
        }
        let currentFilter = "\u5168\u90E8";

        function renderFilters() {
            filterRow.innerHTML = app.assessmentCategories.map((item) => `
                <button class="filter-chip${item === currentFilter ? " is-active" : ""}" type="button" data-filter="${item}">${item}</button>
            `).join("");
            filterRow.querySelectorAll("[data-filter]").forEach((button) => {
                button.addEventListener("click", () => {
                    currentFilter = button.dataset.filter;
                    renderFilters();
                    renderCards();
                });
            });
        }

        function renderCards() {
            const items = currentFilter === "\u5168\u90E8" ? app.assessmentCards : app.assessmentCards.filter((item) => item.category === currentFilter);
            list.innerHTML = items.map((item) => `
                <article class="content-card assessment-entry-card">
                    <span class="module-status ${item.price === "\u514D\u8D39" ? "" : "is-partial"}">${item.price === "\u514D\u8D39" ? item.status : item.price}</span>
                    <div class="cover-badge">${item.cover}</div>
                    <h3 class="card-title">${item.title}</h3>
                    <p class="card-copy">${item.summary}</p>
                    <div class="inline-actions">
                        <span class="chip">${assessmentBank.tests[item.id] ? `${assessmentBank.tests[item.id].questionCount} \u9898` : "\u672A\u5F00\u653E"}</span>
                        <span class="chip">${assessmentBank.tests[item.id] ? `${assessmentBank.tests[item.id].dimensions.length} \u4E2A\u7EF4\u5EA6` : "\u7ED3\u6784\u9884\u7559"}</span>
                    </div>
                    <div class="content-meta">
                        <span>${item.category}</span>
                        <span>${resolvePaymentMeta(item.price).helperText}</span>
                        <span>${item.users}</span>
                    </div>
                    <div class="card-actions">
                        <a class="btn btn-soft" href="${withBase(item.href)}">\u8FDB\u5165\u6D4B\u8BC4</a>
                        ${renderPaymentButton(item.price)}
                    </div>
                </article>
            `).join("");
        }

        const availableCount = app.assessmentCards.filter((item) => assessmentBank.tests[item.id]).length;
        result.innerHTML = `
            <div class="soft-card" style="padding:24px;">
                <span class="eyebrow">\u6D4B\u8BC4\u8BF4\u660E</span>
                <h3 class="card-title" style="margin-top:14px;">\u5B8C\u6574\u9898\u5E93\u5DF2\u63A5\u5165</h3>
                <p class="card-copy">\u5F53\u524D\u9875\u6BCF\u4E00\u4E2A\u6D4B\u8BC4\u90FD\u53EF\u8FDB\u5165\u72EC\u7ACB\u7B54\u9898\u9875\u3002\u9898\u76EE\u6309 5 \u4E2A\u7EF4\u5EA6\u62C6\u5206\uFF0C\u6BCF\u7EC4 10 \u9898\uFF0C\u7EDF\u4E00\u4F7F\u7528 5 \u70B9\u91CF\u8868\uFF0C\u5E76\u660E\u786E\u6807\u6CE8\u201C\u4EC5\u7528\u4E8E\u81EA\u6211\u89C9\u5BDF\uFF0C\u4E0D\u66FF\u4EE3\u4E13\u4E1A\u8BCA\u65AD\u201D\u3002</p>
                <div class="inline-actions">
                    <span class="chip">${availableCount} \u4E2A\u9898\u5E93\u5DF2\u4E0A\u7EBF</span>
                    <span class="chip">\u5355\u4E2A\u6D4B\u8BC4\u7EA6 50 \u9898</span>
                </div>
            </div>
        `;

        renderFilters();
        renderCards();
    }


    function initAssessmentDetail() {
        const titleNode = document.querySelector("[data-assessment-title]");
        const introNode = document.querySelector("[data-assessment-intro]");
        const summaryCard = document.querySelector("[data-assessment-summary-card]");
        const referencesNode = document.querySelector("[data-assessment-references]");
        const stepsNode = document.querySelector("[data-assessment-steps]");
        const progressBar = document.querySelector("[data-assessment-progress-bar]");
        const progressText = document.querySelector("[data-assessment-progress-text]");
        const sectionIndex = document.querySelector("[data-assessment-section-index]");
        const sectionTitle = document.querySelector("[data-assessment-section-title]");
        const sectionCopy = document.querySelector("[data-assessment-section-copy]");
        const questionsNode = document.querySelector("[data-assessment-questions]");
        const errorNode = document.querySelector("[data-assessment-error]");
        const prevButton = document.querySelector("[data-assessment-prev]");
        const nextButton = document.querySelector("[data-assessment-next]");
        const resultSection = document.querySelector("[data-assessment-result-section]");
        const resultMain = document.querySelector("[data-assessment-result-main]");
        const resultSide = document.querySelector("[data-assessment-result-side]");

        if (!titleNode || !introNode || !summaryCard || !referencesNode || !stepsNode || !progressBar || !progressText || !sectionIndex || !sectionTitle || !sectionCopy || !questionsNode || !errorNode || !prevButton || !nextButton || !resultSection || !resultMain || !resultSide) {
            return;
        }

        const params = new URLSearchParams(window.location.search);
        const testId = params.get("id");
        const test = assessmentBank.tests[testId];
        const card = app.assessmentCards.find((item) => item.id === testId);

        if (!test || !card) {
            titleNode.textContent = "测评未找到";
            introNode.textContent = "请从专业心理测评列表重新进入可用题库。";
            summaryCard.innerHTML = `
                <strong>当前状态</strong>
                <p class="card-copy">链接参数无效或题库尚未初始化。返回测评列表后重新选择一个模块即可。</p>
            `;
            referencesNode.innerHTML = `<p class="card-copy">本页未加载到有效的测评数据。</p>`;
            stepsNode.innerHTML = "";
            questionsNode.innerHTML = `
                <article class="question-card">
                    <h3 class="card-title">没有可显示的题目</h3>
                    <p class="card-copy">请返回测评列表，重新进入一个可用测评。</p>
                    <div class="inline-actions"><a class="btn btn-primary" href="${withBase("pages/assessment.html")}">返回心理测评</a></div>
                </article>
            `;
            prevButton.hidden = true;
            nextButton.hidden = true;
            return;
        }

        const answers = {};
        let currentStep = 0;
        let submitted = false;

        titleNode.textContent = test.title;
        introNode.textContent = test.disclaimer;
        summaryCard.innerHTML = `
            <strong>${card.cover}</strong>
            <p class="card-copy">${card.summary}</p>
            <div class="inline-actions">
                <span class="chip">${test.questionCount} \u9898</span>
                <span class="chip">${test.dimensions.length} \u4E2A\u7EF4\u5EA6</span>
                <span class="chip">${test.minutes}</span>
            </div>
            <div class="inline-actions detail-actions">
                ${renderPaymentButton(card.price)}
            </div>
        `;
        referencesNode.innerHTML = `
            <p class="card-copy">本题库基于成熟心理学构念改写为站内自评版，避免直接照搬版权量表原题。</p>
            <ul class="reference-list">
                ${test.references.map((item) => `<li>${item}</li>`).join("")}
            </ul>
        `;

        function getStepQuestions(stepIndex) {
            const dimension = test.dimensions[stepIndex];
            return test.questions.filter((question) => question.dimensionKey === dimension.key);
        }

        function getAnsweredCount(questionList) {
            return questionList.filter((question) => answers[question.id]).length;
        }

        function computeScores() {
            const dimensionScores = test.dimensions.map((dimension) => {
                const relatedQuestions = test.questions.filter((question) => question.dimensionKey === dimension.key);
                const total = relatedQuestions.reduce((sum, question) => {
                    const rawValue = answers[question.id];
                    const score = question.reverse ? 6 - rawValue : rawValue;
                    return sum + score;
                }, 0);
                const average = total / relatedQuestions.length;
                const percent = ((average - 1) / 4) * 100;
                return {
                    key: dimension.key,
                    label: dimension.label,
                    description: dimension.description,
                    average,
                    percent
                };
            });

            const overallAverage = dimensionScores.reduce((sum, item) => sum + item.average, 0) / dimensionScores.length;
            return {
                overallAverage,
                overallPercent: ((overallAverage - 1) / 4) * 100,
                dimensions: dimensionScores
            };
        }

        function resolveBand(percent) {
            if (test.scoreModel === "strength") {
                return test.bands.find((band) => percent >= band.min) || test.bands[test.bands.length - 1];
            }
            return test.bands.find((band) => percent <= band.max) || test.bands[test.bands.length - 1];
        }

        function saveHistory(payload) {
            const history = readStore(app.storageKeys.assessmentHistory, []);
            history.unshift(payload);
            writeStore(app.storageKeys.assessmentHistory, history.slice(0, 12));
        }

        function renderSteps() {
            stepsNode.innerHTML = test.dimensions.map((dimension, index) => {
                const count = getAnsweredCount(getStepQuestions(index));
                const activeClass = index === currentStep ? " is-active" : "";
                const doneClass = count === 10 ? " is-done" : "";
                return `
                    <button class="assessment-step${activeClass}${doneClass}" type="button" data-step="${index}">
                        <strong>${dimension.label}</strong>
                        <span>${count} / 10</span>
                    </button>
                `;
            }).join("");

            stepsNode.querySelectorAll("[data-step]").forEach((button) => {
                button.addEventListener("click", () => {
                    const targetStep = Number(button.dataset.step);
                    if (targetStep <= currentStep || submitted) {
                        currentStep = targetStep;
                        errorNode.hidden = true;
                        renderCurrentStep();
                    }
                });
            });
        }

        function renderProgress() {
            const answered = Object.keys(answers).length;
            const percent = (answered / test.questionCount) * 100;
            progressBar.style.width = `${percent}%`;
            progressText.textContent = `${answered} / ${test.questionCount} 已完成`;
        }

        function renderCurrentStep() {
            const dimension = test.dimensions[currentStep];
            const stepQuestions = getStepQuestions(currentStep);
            sectionIndex.textContent = `第 ${currentStep + 1} 组 / 共 ${test.dimensions.length} 组`;
            sectionTitle.textContent = dimension.label;
            sectionCopy.textContent = dimension.description;
            questionsNode.innerHTML = stepQuestions.map((question, index) => `
                <article class="question-card">
                    <div class="question-top">
                        <span class="question-index">${currentStep * 10 + index + 1}</span>
                        <strong>${question.text}</strong>
                    </div>
                    <div class="option-grid">
                        ${assessmentBank.optionLabels.map((option) => `
                            <button
                                class="option-pill${answers[question.id] === option.value ? " is-selected" : ""}"
                                type="button"
                                data-answer-id="${question.id}"
                                data-answer-value="${option.value}"
                            >
                                <span>${option.value}</span>
                                <span>${option.label}</span>
                            </button>
                        `).join("")}
                    </div>
                </article>
            `).join("");

            questionsNode.querySelectorAll("[data-answer-id]").forEach((button) => {
                button.addEventListener("click", () => {
                    answers[button.dataset.answerId] = Number(button.dataset.answerValue);
                    errorNode.hidden = true;
                    renderProgress();
                    renderSteps();
                    renderCurrentStep();
                });
            });

            prevButton.disabled = currentStep === 0;
            nextButton.textContent = currentStep === test.dimensions.length - 1 ? "提交并生成结果" : "下一组";
        }

        function renderResult() {
            const scores = computeScores();
            const historyPayload = {
                id: testId,
                title: test.title,
                completedAt: new Date().toISOString(),
                scoreModel: test.scoreModel,
                overallPercent: scores.overallPercent,
                dimensions: scores.dimensions.map((item) => ({
                    label: item.label,
                    percent: Math.round(item.percent)
                }))
            };
            saveHistory(historyPayload);
            submitted = true;
            resultSection.hidden = false;

            if (test.scoreModel === "profile") {
                const topDimensions = [...scores.dimensions].sort((a, b) => b.percent - a.percent).slice(0, 3);
                resultMain.innerHTML = `
                    <span class="eyebrow">价值偏好结果</span>
                    <h2 class="page-title" style="font-size:2rem; margin-top:12px;">你的前三职业价值</h2>
                    <div class="result-value-stack">
                        ${topDimensions.map((item, index) => `
                            <div class="result-highlight">
                                <strong>TOP ${index + 1} · ${item.label}</strong>
                                <span>${item.description}</span>
                            </div>
                        `).join("")}
                    </div>
                    <p class="card-copy">这不是判断你适合哪份工作的标准答案，而是提醒你未来做选择时，不要忽视自己真正看重的东西。</p>
                    <div class="recommendation-list">
                        ${test.recommendations.map((item) => `<div class="recommendation-item">${item}</div>`).join("")}
                    </div>
                    <div class="inline-actions detail-actions">
                        ${renderPaymentButton(card.price)}
                    </div>
                `;
            } else {
                const band = resolveBand(scores.overallPercent);
                resultMain.innerHTML = `
                    <span class="eyebrow">结果建议</span>
                    <h2 class="page-title" style="font-size:2rem; margin-top:12px;">${band.title}</h2>
                    <div class="result-score">
                        <strong>${formatPercent(scores.overallPercent)}</strong>
                        <span>综合指数</span>
                    </div>
                    <p class="card-copy">${band.copy}</p>
                    <div class="recommendation-list">
                        ${test.recommendations.map((item) => `<div class="recommendation-item">${item}</div>`).join("")}
                    </div>
                    <div class="inline-actions detail-actions">
                        ${renderPaymentButton(card.price)}
                    </div>
                `;
            }

            resultSide.innerHTML = `
                <span class="eyebrow">维度分布</span>
                <h3 class="panel-title" style="margin-top:12px;">${test.scoreModel === "profile" ? "你的价值雷达" : "最需要关注的维度"}</h3>
                <div class="dimension-bars">
                    ${scores.dimensions.map((item) => `
                        <div class="dimension-bar-item">
                            <div class="progress-row">
                                <strong>${item.label}</strong>
                                <span>${formatPercent(item.percent)}</span>
                            </div>
                            <div class="progress-bar"><span style="width:${item.percent}%;"></span></div>
                            <p class="card-copy">${item.description}</p>
                        </div>
                    `).join("")}
                </div>
            `;

            resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }

        prevButton.addEventListener("click", () => {
            if (currentStep > 0) {
                currentStep -= 1;
                errorNode.hidden = true;
                renderSteps();
                renderCurrentStep();
            }
        });

        nextButton.addEventListener("click", () => {
            const stepQuestions = getStepQuestions(currentStep);
            const isCurrentStepComplete = stepQuestions.every((question) => answers[question.id]);
            if (!isCurrentStepComplete) {
                errorNode.hidden = false;
                return;
            }
            if (currentStep === test.dimensions.length - 1) {
                if (!submitted) {
                    renderResult();
                }
                return;
            }
            currentStep += 1;
            errorNode.hidden = true;
            renderSteps();
            renderCurrentStep();
        });

        renderSteps();
        renderProgress();
        renderCurrentStep();
    }

    function initArticles() {
        const filters = document.querySelector("[data-article-filters]");
        const grid = document.querySelector("[data-article-grid]");
        let currentFilter = "\u5168\u90E8";

        function renderFilters() {
            filters.innerHTML = app.articleCategories.map((item) => `
                <button class="filter-chip${item === currentFilter ? " is-active" : ""}" type="button" data-filter="${item}">${item}</button>
            `).join("");
            filters.querySelectorAll("[data-filter]").forEach((button) => {
                button.addEventListener("click", () => {
                    currentFilter = button.dataset.filter;
                    renderFilters();
                    renderCards();
                });
            });
        }

        function renderCards() {
            const items = currentFilter === "\u5168\u90E8" ? app.articleCards : app.articleCards.filter((item) => item.category === currentFilter);
            grid.innerHTML = items.map((item) => `
                <article class="content-card">
                    <span class="module-status ${item.state === "\u672A\u5F00\u653E" ? "is-closed" : item.state === "\u4ED8\u8D39\u4E13\u680F" || item.state === "\u4F1A\u5458\u514D\u8D39" ? "is-partial" : ""}">${item.state}</span>
                    <div class="cover-badge">${item.cover}</div>
                    <h3 class="card-title">${item.title}</h3>
                    <p class="card-copy">${item.summary}</p>
                    <div class="content-meta">
                        <span>${item.category}</span>
                        <span>${item.views}</span>
                    </div>
                    <div class="card-actions">
                        <a class="btn btn-soft" href="${withBase(item.href)}">\u67E5\u770B\u5185\u5BB9</a>
                        ${renderPaymentButton(item.state)}
                    </div>
                </article>
            `).join("");
        }

        renderFilters();
        renderCards();
    }

    function initCourses() {
        const player = document.querySelector("[data-course-player]");
        const grid = document.querySelector("[data-course-grid]");
        if (!player || !grid || !app.courseVideos || !app.courseVideos.length) {
            return;
        }

        let currentCourse = app.courseVideos[0];
        let currentVideo = null;

        function formatVideoTime(value) {
            const totalSeconds = Math.max(0, Math.floor(value || 0));
            const minutes = Math.floor(totalSeconds / 60);
            const seconds = String(totalSeconds % 60).padStart(2, "0");
            return `${String(minutes).padStart(2, "0")}:${seconds}`;
        }

        function statusLabel(course) {
            return course.access === "\u514D\u8D39" ? "\u5F00\u653E\u4F53\u9A8C" : course.access;
        }

        function actionLabel(course) {
            return course.access === "\u514D\u8D39" ? "\u5F00\u59CB\u5B66\u4E60" : "\u8BD5\u770B\u8BFE\u7A0B";
        }

        function accessMeta(course) {
            return resolvePaymentMeta(course.access).helperText;
        }

        function renderPlayer() {
            if (currentVideo) {
                currentVideo.pause();
                currentVideo = null;
            }
            const paymentButton = renderPaymentButton(currentCourse.access);

            player.innerHTML = `
                <div class="course-player-grid">
                    <div class="course-player-copy">
                        <span class="eyebrow">${currentCourse.category}</span>
                        <h2 class="section-title player-title">${currentCourse.title}</h2>
                        <p class="section-copy">${currentCourse.summary}</p>
                        <div class="inline-actions">
                            ${currentCourse.tags.map((tag) => `<span class="chip">${tag}</span>`).join("")}
                        </div>
                        <div class="course-player-meta">
                            <span>${currentCourse.cover}</span>
                            <span>${accessMeta(currentCourse)}</span>
                            <span>${currentCourse.duration}</span>
                        </div>
                    </div>
                    <div class="course-video-shell">
                        <span class="module-status ${currentCourse.access === "\u514D\u8D39" ? "" : "is-partial"}">${statusLabel(currentCourse)}</span>
                        <video class="course-video" controls playsinline preload="metadata" data-course-video ${currentCourse.poster ? `poster="${withBase(currentCourse.poster)}"` : ""}>
                            <source src="${withBase(currentCourse.videoSrc)}" type="video/mp4">
                        </video>
                        <div class="course-video-fallback" data-course-fallback hidden>
                            <strong>\u5F53\u524D\u6F14\u793A\u89C6\u9891\u6682\u65F6\u4E0D\u53EF\u7528</strong>
                            <span>\u4F60\u4ECD\u7136\u53EF\u4EE5\u7EE7\u7EED\u6D4F\u89C8\u8BFE\u7A0B\u7B80\u4ECB\u3001\u6807\u7B7E\u548C\u89E3\u9501\u65B9\u5F0F\u3002</span>
                        </div>
                        <div class="progress-row course-progress-row">
                            <span data-course-current>00:00</span>
                            <span data-course-duration>${currentCourse.duration}</span>
                        </div>
                        <div class="player-progress course-progress"><span data-course-progress></span></div>
                        <div class="inline-actions course-actions">
                            <button class="btn btn-primary" type="button" data-course-play>${actionLabel(currentCourse)}</button>
                            ${paymentButton}
                            <span class="chip">${statusLabel(currentCourse)}</span>
                        </div>
                    </div>
                </div>
            `;

            const video = player.querySelector("[data-course-video]");
            const playButton = player.querySelector("[data-course-play]");
            const currentTime = player.querySelector("[data-course-current]");
            const duration = player.querySelector("[data-course-duration]");
            const progress = player.querySelector("[data-course-progress]");
            const fallback = player.querySelector("[data-course-fallback]");
            currentVideo = video;

            video.addEventListener("loadedmetadata", () => {
                if (Number.isFinite(video.duration) && video.duration > 0) {
                    duration.textContent = formatVideoTime(video.duration);
                }
            });

            video.addEventListener("timeupdate", () => {
                currentTime.textContent = formatVideoTime(video.currentTime);
                if (Number.isFinite(video.duration) && video.duration > 0) {
                    progress.style.width = `${(video.currentTime / video.duration) * 100}%`;
                }
            });

            video.addEventListener("play", () => {
                playButton.textContent = "\u6682\u505C\u8BFE\u7A0B";
            });

            video.addEventListener("pause", () => {
                if (!video.ended) {
                    playButton.textContent = currentCourse.access === "\u514D\u8D39" ? "\u7EE7\u7EED\u5B66\u4E60" : "\u7EE7\u7EED\u8BD5\u770B";
                }
            });

            video.addEventListener("ended", () => {
                playButton.textContent = actionLabel(currentCourse);
                currentTime.textContent = "00:00";
                progress.style.width = "0%";
                video.currentTime = 0;
            });

            video.addEventListener("error", () => {
                playButton.textContent = "\u89C6\u9891\u7F3A\u5931";
                playButton.disabled = true;
                fallback.hidden = false;
            });

            playButton.addEventListener("click", async () => {
                try {
                    if (video.paused) {
                        await video.play();
                    } else {
                        video.pause();
                    }
                } catch (error) {
                    playButton.textContent = "\u64AD\u653E\u5931\u8D25";
                }
            });
        }

        function renderGrid() {
            grid.innerHTML = app.courseVideos.map((course) => `
                <article class="content-card course-card${course.id === currentCourse.id ? " is-active" : ""}">
                    <span class="module-status ${course.access === "\u514D\u8D39" ? "" : "is-partial"}">${statusLabel(course)}</span>
                    <div class="cover-badge">${course.cover}</div>
                    <h3 class="card-title">${course.title}</h3>
                    <p class="card-copy">${course.summary}</p>
                    <div class="tags">
                        <span class="chip">${course.category}</span>
                        <span class="chip">${course.duration}</span>
                    </div>
                    <div class="content-meta">
                        <span>${course.category}</span>
                        <span>${accessMeta(course)}</span>
                        <span>${course.tags[0]}</span>
                    </div>
                    <div class="card-actions">
                        <button class="btn btn-soft" type="button" data-course="${course.id}">\u5207\u6362\u8BFE\u7A0B</button>
                        ${renderPaymentButton(course.access)}
                    </div>
                </article>
            `).join("");

            grid.querySelectorAll("[data-course]").forEach((button) => {
                button.addEventListener("click", () => {
                    currentCourse = app.courseVideos.find((course) => course.id === button.dataset.course);
                    renderPlayer();
                    renderGrid();
                });
            });
        }

        renderPlayer();
        renderGrid();
    }

    function initAuth() {
        const loginForm = document.querySelector("[data-login-form]");
        const registerForm = document.querySelector("[data-register-form]");
        const message = document.querySelector("[data-auth-message]");
        const sendCodeButton = document.querySelector("[data-send-code]");
        const forgotPasswordButton = document.querySelector("[data-forgot-password]");
        const authNavLinks = document.querySelectorAll("[data-auth-nav]");

        if (!message || (!loginForm && !registerForm)) {
            return;
        }

        function normalizeAccount(value) {
            return `${value || ""}`.trim();
        }

        function isPhone(value) {
            return /^1\d{10}$/.test(value);
        }

        function setMessage(text, type = "info") {
            if (!text) {
                message.hidden = true;
                message.textContent = "";
                message.className = "auth-message";
                return;
            }
            message.hidden = false;
            message.textContent = text;
            message.className = `auth-message is-${type}`;
        }

        authNavLinks.forEach((link) => {
            const target = link.dataset.authNav;
            if (target === "login") {
                link.href = loginPageHref(resolvePostAuthTarget());
            }
            if (target === "register") {
                link.href = registerPageHref(resolvePostAuthTarget());
            }
        });

        if (forgotPasswordButton) {
            forgotPasswordButton.addEventListener("click", () => {
                setMessage("找回密码功能将在后续版本开放，当前请使用已注册邮箱和密码登录。", "info");
            });
        }

        if (sendCodeButton && registerForm) {
            sendCodeButton.addEventListener("click", async () => {
                const emailInput = registerForm.querySelector('input[name="email"]');
                const email = normalizeAccount(emailInput.value);
                if (!email) {
                    setMessage("请先输入邮箱，再发送验证码。", "error");
                    return;
                }
                if (isPhone(email)) {
                    setMessage("手机号验证码入口已预留，当前演示版请先使用邮箱注册。", "info");
                    return;
                }
                sendCodeButton.disabled = true;
                setMessage("正在发送验证码，请稍候…", "info");
                try {
                    const payload = await requestJson("/api/auth/send-code", {
                        method: "POST",
                        body: JSON.stringify({ email })
                    });
                    setMessage(payload.message || "验证码已发送，请查看服务端日志。", "success");
                } catch (error) {
                    setMessage(error.message, "error");
                } finally {
                    sendCodeButton.disabled = false;
                }
            });
        }

        if (loginForm) {
            loginForm.addEventListener("submit", async (event) => {
                event.preventDefault();
                const formData = new FormData(loginForm);
                const submitButton = loginForm.querySelector('button[type="submit"]');
                const account = normalizeAccount(formData.get("email"));
                if (isPhone(account)) {
                    setMessage("当前演示版请先使用邮箱登录，手机号登录将后续接入。", "info");
                    return;
                }
                submitButton.disabled = true;
                setMessage("正在登录，请稍候…", "info");
                try {
                    const payload = await requestJson("/api/auth/login", {
                        method: "POST",
                        body: JSON.stringify({
                            email: account,
                            password: formData.get("password"),
                            rememberMe: formData.get("rememberMe") === "true"
                        })
                    });
                    setMessage(payload.message || "登录成功，正在跳转…", "success");
                    window.location.replace(resolvePostAuthTarget());
                } catch (error) {
                    setMessage(error.message, "error");
                } finally {
                    submitButton.disabled = false;
                }
            });
        }

        if (registerForm) {
            registerForm.addEventListener("submit", async (event) => {
                event.preventDefault();
                const formData = new FormData(registerForm);
                const submitButton = registerForm.querySelector('button[type="submit"]');
                const account = normalizeAccount(formData.get("email"));
                if (isPhone(account)) {
                    setMessage("手机号注册入口已预留，当前演示版请先使用邮箱完成注册。", "info");
                    return;
                }
                submitButton.disabled = true;
                setMessage("正在创建账号，请稍候…", "info");
                try {
                    const payload = await requestJson("/api/auth/register", {
                        method: "POST",
                        body: JSON.stringify({
                            nickname: formData.get("nickname"),
                            email: account,
                            password: formData.get("password"),
                            confirmPassword: formData.get("confirmPassword"),
                            code: formData.get("code")
                        })
                    });
                    setMessage(payload.message || "注册成功，正在跳转…", "success");
                    window.location.replace(resolvePostAuthTarget());
                } catch (error) {
                    setMessage(error.message, "error");
                } finally {
                    submitButton.disabled = false;
                }
            });
        }
    }

    function initVip() {
        const perks = document.querySelector("[data-vip-perks]");
        if (!perks) {
            return;
        }
        perks.innerHTML = app.vipPerks.map((item) => `<div class="vip-perk"><span>✦</span><span>${item}</span></div>`).join("");
    }

    function initContact() {
        const channels = document.querySelector("[data-contact-channels]");
        if (!channels) {
            return;
        }
        channels.innerHTML = `
            <article class="contact-card">
                <span class="eyebrow">微信公众号</span>
                <h3 class="card-title">${app.contact.wechat}</h3>
                <p class="card-copy">承接图文内容、心理文章专题和品牌说明，适合长期触达和内容沉淀。</p>
            </article>
            <article class="contact-card">
                <span class="eyebrow">抖音账号</span>
                <h3 class="card-title">${app.contact.douyin}</h3>
                <p class="card-copy">承接短视频内容传播，让平台在大学生的碎片时间里持续出现。</p>
            </article>
        `;
    }

    function initScenes() {
        const grid = document.querySelector("[data-scenes-overview]");
        if (!grid) {
            return;
        }
        grid.innerHTML = app.scenarios.map((item) => `
            <a class="scene-card" href="${withBase(item.href)}">
                <span class="eyebrow">${item.visual}</span>
                <h3 class="card-title">${item.title}</h3>
                <p class="card-copy">${item.summary}</p>
                <span class="mini-link">进入支持站 →</span>
            </a>
        `).join("");
    }

    function initSceneSite() {
        const site = app.sceneSites[scenePage];
        if (!site) {
            return;
        }
        const intro = document.querySelector("[data-scene-site-intro]");
        const sections = document.querySelector("[data-scene-site-sections]");

        intro.textContent = site.intro;
        sections.innerHTML = site.sections.map((section) => `
            <section class="detail-card">
                <h2 class="panel-title">${section.title}</h2>
                <div class="scene-resource-list">
                    ${section.items.map((item, index) => {
                        const content = sceneContentBank ? sceneContentBank.get(scenePage, section.title, item) : null;
                        const title = item.replace("（未开放）", "");
                        return `
                            <article class="scene-resource${index === 0 ? " is-open" : ""}">
                                <button class="scene-resource-toggle" type="button">
                                    <span>${title}</span>
                                    <span class="scene-resource-meta">
                                        ${content && content.preview ? `<span class="module-status is-partial">展示版</span>` : ""}
                                        <span class="scene-resource-arrow">${index === 0 ? "−" : "+"}</span>
                                    </span>
                                </button>
                                <div class="scene-resource-body"${index === 0 ? "" : " hidden"}>
                                    ${content ? `
                                        <p class="card-copy">${content.summary}</p>
                                        <div class="scene-resource-grid">
                                            <div class="scene-resource-block">
                                                <strong>你会看到</strong>
                                                <ul>
                                                    ${content.highlights.map((line) => `<li>${line}</li>`).join("")}
                                                </ul>
                                            </div>
                                            <div class="scene-resource-block">
                                                <strong>现在可以做</strong>
                                                <ul>
                                                    ${content.actions.map((line) => `<li>${line}</li>`).join("")}
                                                </ul>
                                            </div>
                                        </div>
                                        ${content.cta ? `<div class="inline-actions"><a class="btn btn-soft" href="${withBase(content.cta.href)}">${content.cta.label}</a></div>` : ""}
                                    ` : `<p class="card-copy">内容准备中。</p>`}
                                </div>
                            </article>
                        `;
                    }).join("")}
                </div>
            </section>
        `).join("");

        sections.querySelectorAll(".scene-resource-toggle").forEach((button) => {
            button.addEventListener("click", () => {
                const item = button.closest(".scene-resource");
                const body = item.querySelector(".scene-resource-body");
                const arrow = item.querySelector(".scene-resource-arrow");
                const willOpen = body.hidden;
                body.hidden = !willOpen;
                item.classList.toggle("is-open", willOpen);
                arrow.textContent = willOpen ? "−" : "+";
            });
        });
    }

    function initCampus() {
        const mount = document.querySelector("[data-campus-support]");
        if (!mount) {
            return;
        }
        mount.innerHTML = app.supportInfo.campus.map((item) => `<div class="soft-card section-item"><span class="module-status is-closed">未开放</span><span>${item}</span></div>`).join("");
    }

    function initConsulting() {
        const mount = document.querySelector("[data-consulting-support]");
        if (!mount) {
            return;
        }
        mount.innerHTML = app.supportInfo.consulting.map((item) => `<div class="soft-card section-item"><span class="module-status is-closed">未开放</span><span>${item}</span></div>`).join("");
    }

    function initHelp() {
        const hotline = document.querySelector("[data-hotline-list]");
        const faq = document.querySelector("[data-faq-list]");
        hotline.innerHTML = app.hotlines.map((item) => `
            <article class="help-card">
                <h3 class="card-title">${item.name}</h3>
                <p class="card-copy">${item.desc}</p>
                <strong class="tone-warm">${item.phone}</strong>
            </article>
        `).join("");
        faq.innerHTML = app.faqs.map((item) => `
            <article class="faq-item">
                <button class="faq-question" type="button">
                    <span>${item.question}</span>
                    <span>+</span>
                </button>
                <div class="faq-answer">${item.answer}</div>
            </article>
        `).join("");
        faq.querySelectorAll(".faq-item").forEach((node) => {
            node.querySelector(".faq-question").addEventListener("click", () => node.classList.toggle("is-open"));
        });
    }

    async function bootstrap() {
        const canContinue = await guardAuth();
        if (!canContinue) {
            return;
        }

        renderHeader();
        renderFooter();
        renderFloatingActions();
        renderNextSteps();

        if (authPages.includes(currentPage)) initAuth();
        if (currentPage === "home") initHome();
        if (currentPage === "companion") initCompanion();
        if (currentPage === "diary") initDiary();
        if (currentPage === "meditation") initMeditation();
        if (currentPage === "assessment" && isAssessmentDetail) initAssessmentDetail();
        if (currentPage === "assessment" && !isAssessmentDetail) initAssessment();
        if (currentPage === "articles") initArticles();
        if (currentPage === "courses") initCourses();
        if (currentPage === "vip") initVip();
        if (currentPage === "contact") initContact();
        if (currentPage === "scenes") initScenes();
        if (currentPage === "campus") initCampus();
        if (currentPage === "consulting") initConsulting();
        if (currentPage === "help") initHelp();
        if (scenePage) initSceneSite();

        initReveal();
    }

    bootstrap();
})();
