const express = require("express");
const path = require("path");
const fs = require("fs");
const session = require("express-session");
const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const SQLiteStoreFactory = require("better-sqlite3-session-store");
const { execFile } = require("child_process");
const os = require("os");

function loadEnvFile(filePath) {
    if (!fs.existsSync(filePath)) {
        return;
    }

    const content = fs.readFileSync(filePath, "utf8");
    content.split(/\r?\n/).forEach((line) => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) {
            return;
        }
        const separatorIndex = trimmed.indexOf("=");
        if (separatorIndex < 0) {
            return;
        }
        const key = trimmed.slice(0, separatorIndex).trim();
        if (!key || process.env[key]) {
            return;
        }
        let value = trimmed.slice(separatorIndex + 1).trim();
        if ((value.startsWith("\"") && value.endsWith("\"")) || (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
        }
        process.env[key] = value;
    });
}

loadEnvFile(path.join(__dirname, ".env.local"));
loadEnvFile(path.join(__dirname, ".env"));

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const rootDir = __dirname;
const dataDir = path.join(rootDir, "data");
const dbPath = path.join(dataDir, "app.db");
const SQLiteStore = SQLiteStoreFactory(session);
const KIMI_API_KEY = process.env.KIMI_API_KEY || process.env.MOONSHOT_API_KEY || process.env.OPENAI_API_KEY || "";
const KIMI_MODEL = process.env.KIMI_MODEL || process.env.MOONSHOT_MODEL || "kimi-k2.5";
const KIMI_BASE_URL = process.env.KIMI_BASE_URL || "https://api.moonshot.cn/v1";
const chatCrisisKeywords = ["不想活", "活不下去", "自杀", "轻生", "伤害自己", "结束生命", "割腕", "跳楼", "遗书"];

fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(dbPath);
db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    nickname TEXT,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    last_login_at TEXT
);

CREATE TABLE IF NOT EXISTS verification_codes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL,
    code TEXT NOT NULL,
    purpose TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_verification_email_purpose
ON verification_codes (email, purpose, created_at DESC);
`);

const userColumns = db.prepare(`PRAGMA table_info(users)`).all().map((item) => item.name);
if (!userColumns.includes("nickname")) {
    db.exec(`ALTER TABLE users ADD COLUMN nickname TEXT`);
}

const store = new SQLiteStore({
    client: db,
    expired: {
        clear: true,
        intervalMs: 15 * 60 * 1000
    }
});

const findUserById = db.prepare(`
SELECT id, email, nickname
FROM users
WHERE id = ?
`);

const findUserByEmail = db.prepare(`
SELECT id, email, nickname, password_hash
FROM users
WHERE email = ?
`);

const createUser = db.prepare(`
INSERT INTO users (email, nickname, password_hash, created_at, updated_at)
VALUES (@email, @nickname, @password_hash, @created_at, @updated_at)
`);

const updateLastLogin = db.prepare(`
UPDATE users
SET last_login_at = @last_login_at, updated_at = @updated_at
WHERE id = @id
`);

const clearCodesForEmail = db.prepare(`
DELETE FROM verification_codes
WHERE email = ? AND purpose = ?
`);

const createCode = db.prepare(`
INSERT INTO verification_codes (email, code, purpose, expires_at, created_at)
VALUES (@email, @code, @purpose, @expires_at, @created_at)
`);

const findLatestCode = db.prepare(`
SELECT id, email, code, purpose, expires_at, created_at
FROM verification_codes
WHERE email = ? AND purpose = ?
ORDER BY created_at DESC
LIMIT 1
`);

const clearExpiredCodes = db.prepare(`
DELETE FROM verification_codes
WHERE expires_at < ?
`);

function nowIso() {
    return new Date().toISOString();
}

function normalizeEmail(email) {
    return `${email || ""}`.trim().toLowerCase();
}

function normalizeNickname(nickname) {
    return `${nickname || ""}`.trim().slice(0, 24);
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function buildSessionPayload(user) {
    return {
        authenticated: Boolean(user),
        user: user ? { id: user.id, email: user.email, nickname: user.nickname || "" } : null
    };
}

function normalizeChatText(value, maxLength = 1200) {
    return `${value || ""}`.replace(/\s+/g, " ").trim().slice(0, maxLength);
}

function hasCrisisKeywords(text) {
    return chatCrisisKeywords.some((keyword) => text.includes(keyword));
}

function buildCompanionPrompt({ nickname, roleTone, scenarioLabel, history, message }) {
    const roleMap = {
        gentle: "语气更温柔、包裹感更强，像深夜里稳定陪伴的朋友。",
        clear: "语气清晰、帮助梳理问题，但不要冷硬，不要像老师训导。",
        spark: "语气鼓劲一点，帮助用户看到眼前可以迈出的最小一步。"
    };

    const transcript = history.length
        ? history.map((item) => `${item.role === "assistant" ? "小悠" : "用户"}：${item.text}`).join("\n")
        : "暂无历史消息。";

    return `
你是“智愈心坊”的 AI 心理陪伴助手“小悠”，服务对象主要是在校大学生。

你的目标：
1. 先接住情绪，再帮对方把当下最重的一块说清楚。
2. 回复要温柔、具体、不说教，不要像客服或心理学教材。
3. 不要做医疗诊断，不要承诺治疗，不要声称自己是医生。
4. 如果用户只是焦虑、低落、内耗，优先给一段被理解的回应，再给 1 到 2 个非常小、可以立刻做的建议。
5. 不要用生硬的列表堆砌，也不要输出太长。

当前用户昵称：${nickname || "同学"}
当前陪伴语气：${roleMap[roleTone] || roleMap.gentle}
当前场景：${scenarioLabel || "未特别说明"}

最近对话：
${transcript}

用户最新消息：
${message}

请直接输出小悠要发送给用户的一段中文回复，控制在 90 到 180 字之间。
`;
}

function extractResponseText(payload) {
    if (Array.isArray(payload.choices) && payload.choices.length) {
        const first = payload.choices[0];
        if (first && first.message && typeof first.message.content === "string" && first.message.content.trim()) {
            return first.message.content.trim();
        }
    }

    if (typeof payload.output_text === "string" && payload.output_text.trim()) {
        return payload.output_text.trim();
    }

    if (Array.isArray(payload.output)) {
        const fragments = [];
        payload.output.forEach((item) => {
            if (!Array.isArray(item.content)) {
                return;
            }
            item.content.forEach((contentItem) => {
                if (typeof contentItem.text === "string" && contentItem.text.trim()) {
                    fragments.push(contentItem.text.trim());
                } else if (typeof contentItem.output_text === "string" && contentItem.output_text.trim()) {
                    fragments.push(contentItem.output_text.trim());
                }
            });
        });
        if (fragments.length) {
            return fragments.join("\n").trim();
        }
    }

    return "";
}

function requestKimi(body) {
    return new Promise((resolve, reject) => {
        const tempFile = path.join(os.tmpdir(), `kimi-request-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
        fs.writeFileSync(tempFile, JSON.stringify(body), "utf8");

        const args = [
            "-sS",
            `${KIMI_BASE_URL}/chat/completions`,
            "-H",
            `Authorization: Bearer ${KIMI_API_KEY}`,
            "-H",
            "Content-Type: application/json",
            "--data-binary",
            `@${tempFile}`,
            "--max-time",
            "40",
            "-w",
            "\n%{http_code}"
        ];

        execFile("curl.exe", args, {
            cwd: rootDir,
            windowsHide: true,
            maxBuffer: 1024 * 1024 * 4
        }, (error, stdout, stderr) => {
            try {
                if (fs.existsSync(tempFile)) {
                    fs.unlinkSync(tempFile);
                }
            } catch (cleanupError) {
                // ignore cleanup error
            }

            if (error && !stdout) {
                reject(error);
                return;
            }

            const output = `${stdout || ""}`.trim();
            const splitIndex = output.lastIndexOf("\n");
            const bodyText = splitIndex >= 0 ? output.slice(0, splitIndex).trim() : output;
            const statusText = splitIndex >= 0 ? output.slice(splitIndex + 1).trim() : "";
            const status = Number(statusText) || 0;

            if (status >= 200 && status < 300) {
                try {
                    resolve({ ok: true, payload: JSON.parse(bodyText) });
                } catch (parseError) {
                    reject(parseError);
                }
                return;
            }

            resolve({
                ok: false,
                status,
                message: (stderr || bodyText || "AI 对话服务暂时不可用，请稍后再试。").trim(),
                errorBody: bodyText
            });
        });
    });
}

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(session({
    secret: process.env.SESSION_SECRET || "zyxf-demo-session-secret",
    resave: false,
    saveUninitialized: false,
    store,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000
    }
}));

app.get("/api/auth/session", (req, res) => {
    const userId = req.session.userId;
    if (!userId) {
        return res.json(buildSessionPayload(null));
    }

    const user = findUserById.get(userId);
    if (!user) {
        req.session.destroy(() => {});
        return res.json(buildSessionPayload(null));
    }

    return res.json(buildSessionPayload(user));
});

app.post("/api/auth/send-code", (req, res) => {
    const email = normalizeEmail(req.body.email);
    if (!isValidEmail(email)) {
        return res.status(400).json({ message: "请输入有效的邮箱地址。" });
    }

    clearExpiredCodes.run(nowIso());
    clearCodesForEmail.run(email, "register");

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const createdAt = nowIso();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    createCode.run({
        email,
        code,
        purpose: "register",
        expires_at: expiresAt,
        created_at: createdAt
    });

    console.log(`[auth] 演示验证码 ${email}: ${code}`);
    return res.json({
        message: "验证码已发送到演示通道。当前版本请查看服务端日志获取验证码。"
    });
});

app.post("/api/auth/register", async (req, res) => {
    const email = normalizeEmail(req.body.email);
    const nickname = normalizeNickname(req.body.nickname);
    const password = `${req.body.password || ""}`;
    const confirmPassword = `${req.body.confirmPassword || ""}`;
    const code = `${req.body.code || ""}`.trim();

    if (!nickname) {
        return res.status(400).json({ message: "请先输入昵称。" });
    }
    if (!isValidEmail(email)) {
        return res.status(400).json({ message: "当前版本请先使用邮箱注册。" });
    }
    if (password.length < 6) {
        return res.status(400).json({ message: "密码至少需要 6 位。" });
    }
    if (password !== confirmPassword) {
        return res.status(400).json({ message: "两次输入的密码不一致。" });
    }
    if (!/^\d{6}$/.test(code)) {
        return res.status(400).json({ message: "请输入 6 位验证码。" });
    }
    if (findUserByEmail.get(email)) {
        return res.status(409).json({ message: "该邮箱已注册，请直接登录。" });
    }

    clearExpiredCodes.run(nowIso());
    const latestCode = findLatestCode.get(email, "register");
    if (!latestCode || latestCode.code !== code || latestCode.expires_at < nowIso()) {
        return res.status(400).json({ message: "验证码无效或已过期，请重新发送。" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const createdAt = nowIso();
    const result = createUser.run({
        email,
        nickname,
        password_hash: passwordHash,
        created_at: createdAt,
        updated_at: createdAt
    });

    req.session.userId = result.lastInsertRowid;
    return res.status(201).json({
        message: "注册成功，已为你自动登录。",
        user: {
            id: result.lastInsertRowid,
            email,
            nickname
        }
    });
});

app.post("/api/auth/login", async (req, res) => {
    const email = normalizeEmail(req.body.email);
    const password = `${req.body.password || ""}`;
    const rememberMe = Boolean(req.body.rememberMe);

    if (!isValidEmail(email) || !password) {
        return res.status(400).json({ message: "请输入邮箱和密码。" });
    }

    const user = findUserByEmail.get(email);
    if (!user) {
        return res.status(401).json({ message: "邮箱或密码不正确。" });
    }

    const matches = await bcrypt.compare(password, user.password_hash);
    if (!matches) {
        return res.status(401).json({ message: "邮箱或密码不正确。" });
    }

    req.session.userId = user.id;
    req.session.cookie.maxAge = rememberMe
        ? 30 * 24 * 60 * 60 * 1000
        : 7 * 24 * 60 * 60 * 1000;

    updateLastLogin.run({
        id: user.id,
        last_login_at: nowIso(),
        updated_at: nowIso()
    });

    return res.json({
        message: "登录成功。",
        user: {
            id: user.id,
            email: user.email,
            nickname: user.nickname || ""
        }
    });
});

app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({ message: "退出失败，请稍后重试。" });
        }
        res.clearCookie("connect.sid");
        return res.json({ message: "已退出登录。" });
    });
});

app.post("/api/assistant/chat", async (req, res) => {
    const userId = req.session.userId;
    if (!userId) {
        return res.status(401).json({ message: "请先登录后再继续和小悠对话。" });
    }

    if (!KIMI_API_KEY) {
        return res.status(503).json({ message: "当前尚未配置 Kimi 对话服务，请稍后重试。" });
    }

    const user = findUserById.get(userId);
    const message = normalizeChatText(req.body.message);
    const roleTone = normalizeChatText(req.body.roleTone, 24) || "gentle";
    const scenarioLabel = normalizeChatText(req.body.scenarioLabel, 60);
    const history = Array.isArray(req.body.history)
        ? req.body.history
            .slice(-8)
            .map((item) => ({
                role: item && item.role === "assistant" ? "assistant" : "user",
                text: normalizeChatText(item ? item.text : "", 500)
            }))
            .filter((item) => item.text)
        : [];

    if (!message) {
        return res.status(400).json({ message: "请先输入你想对小悠说的话。" });
    }

    if (hasCrisisKeywords(message)) {
        return res.json({
            reply: "听起来你现在已经非常难受了。先不要一个人继续扛着，请立刻联系身边可信赖的人、校内老师或求助热线，让现实中的支持先接住你。你不需要独自面对这一刻。",
            crisis: true,
            source: "local-safety"
        });
    }

    try {
        const prompt = buildCompanionPrompt({
            nickname: user && user.nickname,
            roleTone,
            scenarioLabel,
            history,
            message
        });

        const response = await requestKimi({
            model: KIMI_MODEL,
            messages: [
                {
                    role: "system",
                    content: "你是智愈心坊的 AI 心理陪伴助手小悠，擅长用温柔、具体、不说教的方式陪伴大学生。"
                },
                {
                    role: "user",
                    content: prompt
                }
            ],
            temperature: 1
        });

        if (!response.ok) {
            let apiMessage = response.message || "AI 对话服务暂时不可用，请稍后再试。";
            if (response.errorBody) {
                try {
                    const errorPayload = JSON.parse(response.errorBody);
                    if (errorPayload.error && errorPayload.error.message) {
                        apiMessage = errorPayload.error.message;
                    }
                } catch (error) {
                    // keep fallback message
                }
            }
            if ((response.status || 0) === 401) {
                apiMessage = "当前 Kimi API key 无效、已失效，或没有可用权限，请检查配置后再试。";
            } else if ((response.status || 0) === 429) {
                apiMessage = "AI 对话服务当前请求过多或额度不足，请稍后再试。";
            }
            return res.status(response.status || 502).json({ message: apiMessage });
        }

        const reply = extractResponseText(response.payload || {});
        if (!reply) {
            return res.status(502).json({ message: "AI 暂时没有返回可用内容，请稍后再试。" });
        }

        return res.json({
            reply,
            crisis: false,
            source: "kimi",
            model: KIMI_MODEL
        });
    } catch (error) {
        return res.status(500).json({ message: "AI 对话服务暂时不可用，请稍后再试。" });
    }
});

app.use(express.static(rootDir));

app.get("/", (req, res) => {
    res.sendFile(path.join(rootDir, "index.html"));
});

app.use((req, res) => {
    res.status(404).sendFile(path.join(rootDir, "pages", "login.html"));
});

app.listen(PORT, () => {
    console.log(`智愈心坊服务已启动: http://localhost:${PORT}`);
});
