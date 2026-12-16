# Wokwise 交接文档（Handoff）

> 生成时间：2026-12-16 11:38（Asia/Shanghai）
> 最近更新：2026-12-16 15:39（Asia/Shanghai）
> 给接手的新会话：先读本文件，再按需读 [README.md](README.md) / [README.zh-CN.md](README.zh-CN.md)。除非要做新需求，不要重做已经完成并验证的部分。

## 0. 60 秒状态摘要

- **产品**：Wokwise — 面向外国人的英文优先、本地优先中餐互动课。slogan：**Chinese cooking, finally made clear.**
- **工作区**：`E:\Font-End-Projects\Github-Projects\will.iam`（Windows）
- **Git**：分支 `main`，工作区干净，与远端同步；当前提交以 `git log -1` 为准（交接文档提交的父提交/功能基线 = `c2e1255326a4164629635cdd945c425ee514aaf9` `feat: add daily recipe films and native social scheduling`；再往前 `a36f009` 是反馈入口）。
- **线上**：<https://youandme.pub/>（Vercel，主域）；<https://will1989.github.io/youandme.kitchen/>（GitHub Pages 镜像，带子路径）。
- **仓库**：<https://github.com/will1989/youandme.kitchen>（public）。`gh` 已登录 `will1989`，有 `repo`、`workflow` 权限。
- **当前完成的三条线**：
  1. Wokwise 产品本体：6 节课、16 道菜、11 个技法、15 个食材、8 篇 Heritage 专题、My Kitchen、cook-along 计时。
  2. 反馈入口：<https://youandme.pub/feedback/> 已上线；3 个 GitHub Issue 表单 + 免账号邮件入口；菜谱/Heritage 页有上下文反馈链接。
  3. 每日短视频自动化：16 集英文竖屏短片脚本、渲染器、TikTok/X 原生排期适配器、Windows 计划任务全部已做并提交。
- **本机任务**：Windows Task Scheduler `Wokwise Daily Social Scheduler` 处于 Ready；上次 2026-12-16 10:51:26 手动触发成功（LastTaskResult=0）；下次 2026-12-17 10:30。
- **项目 Skill**：2026-12-16 安装 `.agents/skills/software-craft-glossary/`（上游 <https://github.com/Learnmore-smart/software-craft-glossary>，commit `c2de6c2`，MIT，435 terms）。`AGENTS.md` 已加入固定流程：用户反馈界面卡顿 / 操作手感怪 / 页面选项太复杂 / 局部报错拖垮全站 / 怀疑测试假通过时，先调用 `software-craft-glossary`，按 `references/wokwise-feedback-playbook.md` 路由选 1–3 个术语，直接改代码并验证，再用大白话说明用了什么做法。
- **下一轮计划**已用 `node scripts/social/daily.mjs --plan` 验证：会在 2026-12-17 领取 **ep4 `hand-torn-cabbage-charred` → scheduledFor 2026-12-19，render=true**（TikTok 10:10 / X 10:15 待排）。
- **当前没有代码改动待提交**。后续最可能的任务是：监控每日排期、审核尚未看过的 ep4–16 视频静帧、补新一季内容、或按用户新需求迭代产品。

---

## 1. 用户意图、产品边界与硬约束

- 与用户交流一律用**中文**；**产品界面、视频文案、菜谱内容是英文**（中文名/拼音适量点缀）。
- 用户最初要“先读 `https://builder.a7s.ai/start.md`，问我想做什么产品，先在本地做一版能跑的”。后来 pivoted 到 Wokwise，再要求 UX/Apple 式动效、上线、反馈入口、每日自动发短视频。
- 产品原则（不要回退）：
  - 英文优先、local-first、**无账号、无广告、无追踪、无外部 API**（产品网页本身）。
  - 进度只存 `localStorage`，key = **`wokwise:v1`**，结构 `completedLessonIds / cookedRecipeIds / savedRecipeIds`；食材勾选、小测选项仅会话内。
  - Heritage（Food as care）是**文化阅读与日常饮食**：不可写治疗/预防疾病/替代药物；保留 “food, not a prescription” 和个体安全提示。
  - 视觉系统全部 `--a7s-*` tokens（暖米纸/朱砂红/墨绿，暗色对应），不硬编码纯黑纯白。手机 390px、暗色、reduced-motion 都需成立。
  - a7S Builder 规则：Cloudflare 相关只用 `pnpm exec cf`，不要 wrangler；不能擅自创建收费云资源。
  - 用户已明确批准：反馈入口要包含**非 GitHub 反馈途径**；每日英文字幕短视频（可不出镜、可 TTS）**自动发到 TikTok 与 X**。没有批准新增其他平台、账号系统、支付等。
- 隐私/安全：仓库不保存平台密码、Cookie、API key。不要向用户索要密钥；本地 Edge 已登录 TikTok/X，自动化通过本机浏览器驱动。

---

## 2. 环境与常用命令

- 本机 Node **v26.15**，项目要求 Node ≥24；pnpm 10.34.5。pnpm 可用绝对路径：
  `C:\Users\wzf\AppData\Local\Temp\dsh-baE2Rt\pnpm-10-34-5\node_modules\.bin\pnpm.cmd`
  （临时目录若消失，系统/项目 pnpm 亦可；Task Scheduler 里 node 为 `C:\dev\.nodejs\node.exe`）
- 本机 workerd 无法建缓存目录，因此 `pnpm dev` 实际是 **Vite Node SSR → http://127.0.0.1:5174/**；`pnpm build` 是可选本地 CF Worker bundle，**线上是 Vercel + GitHub Pages，不是 Cloudflare**。
- 常用验证（最近一次 commit 都通过）：

  ```sh
  pnpm run lint          # Biome；social runtime 有 warning/info 但 exit 0
  pnpm run typecheck     # 生成路由 + tsc --noEmit
  pnpm run test:app      # 24 个 Node 逻辑测试
  pnpm run test:social   # 4 个短视频队列/文案/排期状态测试
  pnpm run test:e2e      # 16 个 Playwright（Chrome，约 60s）
  pnpm test              # build → typecheck → test:app → test:social → test:e2e
  pnpm run build:pages   # GitHub Pages 静态导出
  ```

  - 完整 `pnpm test` 需要几分钟；执行 Playwright 前会等开发服务器，别重复起 dev（端口 5174）。
  - `pnpm run typecheck` 可能改写 `src/routeTree.gen.ts`（移除末尾类型声明）；跑完可 `git checkout -- src/routeTree.gen.ts`。当前工作区已还原干净。
  - 测试数据在 `tests/school/`（24） + `tests/social/automation.test.mjs`（4） + `tests/e2e/wokwise.spec.ts`（16）。
- **Git 推送坑**：普通 `git push` 当前常报 `Recv failure: Connection was reset`；`gh api` 正常。上次 c2e1255 是用 **GitHub Git Data API**（`gh api … git/blobs` → `git/trees` → `git/commits` → `PATCH git/refs/heads/main`）发布的，随后本地重建/对齐对象并把 `refs/remotes/origin/main` 指到远端 commit，所以 `git status -sb` 为 `## main...origin/main` 干净。
  - 以后先尝试：`$env:GIT_CONFIG_GLOBAL='NUL'; $env:GIT_CONFIG_SYSTEM='NUL'; git -c credential.helper= -c "credential.helper=!gh auth git-credential" push origin main`。
  - 若仍网络重置：可重试或走 GitHub API。Git Data 创建 commit 时日期要 RFC3339（如 `+08:00`）；GitHub 会把原始 commit 规范为 UTC 且消息无尾换行，SHA 可能变化；要同步本地需要把 API 返回对象 hash-object -w 后 update-ref，别直接 force push。
  - 配置被 Git 全局 `insteadOf ssh` 干扰时，清 `GIT_CONFIG_GLOBAL/SYSTEM` 环境变量。

---

## 3. 产品结构、关键文件、已完成功能

### 路由（生产 37 个预渲染页面，无 SPA catch-all）
`/`、`/learn`、`/learn/$lessonId`（6 节）、`/cook`、`/cook/$recipeId`（16 道）、`/pantry`、`/my-kitchen`、`/heritage`、`/heritage/$heritageId`（8 篇）、`/feedback`。另有品牌化 404。`src/routeTree.gen.ts` 自动生成。

### 目录/职责
- `src/school/`：
  - 数据/逻辑：`types.ts`, `recipes.ts`(16), `lessons.ts`(6), `guides.ts`(11 技法/15 食材), `heritage.ts`(8), `logic.ts`, `store.ts`, `feedback.ts`, `share.ts`。
  - 页面组件：`HomePage.tsx`, `LearnPage.tsx`, `LessonPage.tsx`, `CookPage.tsx`, `RecipePage.tsx`, `PantryPage.tsx`, `MyKitchenPage.tsx`, `HeritagePage.tsx`, `HeritageRecipePage.tsx`, `FeedbackPage.tsx`, `components.tsx`, `icons.tsx`, `illustrations.tsx`。
- `src/routes/`：TanStack Start 文件路由；`__root.tsx` 管 SSR head、hydrate progress、`html[data-hydrated=true]`、页脚。
- `src/style.css`：唯一大样式文件（各页面、暗色、移动、动效、feedback、social 独立 CSS 不在这里）。
- `public/og/wokwise-og.png`：1200×630 OG/Twitter 图；`site.config.json`。
- `.github/ISSUE_TEMPLATE/`：`bug-report.yml`、`recipe-feedback.yml`、`content-suggestion.yml`、`config.yml`。
- `.agents/skills/software-craft-glossary/`：Software Craft Glossary skill（435 术语，MIT）；本地在 `SKILL.md` 加了中文触发词与 Wokwise overlay，并新增 `references/wokwise-feedback-playbook.md`（五类反馈 → 术语文件路由 + 验证钩子）。
- `docs/screenshots/`：产品截图（含 `feedback.png`、桌面/移动/暗色等）。
- `scripts/build-pages.mjs`, `scripts/build-vercel.mjs`：静态导出；`scripts/generate-routes.mjs`, `scripts/test.mjs`。
- `scripts/social/`、`social/`：本次新增的短视频自动化（见 §5）。

### 已做且必须保留的 UX/行为
- 菜谱/Heritage **整卡可点**：标题 `.dish-title-link::after` 拉伸层；“See recipe / Read the story”是 `span aria-hidden`，不是第二个可聚焦链接；心形 Save 独立可点不跳转。
- Cook-along：`RecipePage.tsx` 的 `cookStarted/cookCurrent/cookFinished`；hero 按钮 Start/Continue/Cook it again；步骤切换 focus 到 `fieldset.cook-step-card` + aria-live；计时器用 wall-clock；View all steps 可返回总览；最后一步完成自动 mark cooked。
- 移动菜单延迟卸载 + scrim + inert + body lock + focus 返回；`prefers-reduced-motion` 降低动效；press scale、心形 pop 等有统一 tokens。
- My Kitchen header badge 只统计“小测答对的完成课时”，带 `lessons` 单位；MyKitchen 有 “How progress works.” 说明（quiz 才算课时；dishes 在 Finish & marked cooked 后；heart 保存；ingredient ticks 只是当下）。重置需二次确认。
- Cookbook 移动端筛选条 sticky 在 header 下；Saved 排前面且可横向滚动；390px 无横向溢出。
- Feedback 页：`/feedback/`。`feedback.ts` 生成 GitHub issue URL（预填模板/上下文）和 mailto（`zfw1989@gmail.com`，带 recipe/page）；3 个 issue 表单（站点问题/菜谱反馈/内容建议）；无 GitHub 可点 “Email your feedback”；RecipePage 末尾与 HeritageRecipePage safety 声明后各有 `.recipe-feedback`。已上线且 E2E 测过。
- OG 分享：`shareMeta({title,description,path?,type?})` 输出完整 og/twitter；og:image `https://youandme.pub/og/wokwise-og.png`；X 预览可用 `?v=2` 破旧缓存。

### 测试/视觉状态
- 最近一次完整 `pnpm test`：**24 + 4 + 16 全 pass**，lint 仅 11 warning + 5 info（无 error），typecheck pass。
- 仅有 ep1–ep3 被实际渲染并发布过；产品截图和视频截图在临时目录不入库。`social/out/` 与 `social/logs/` 已 gitignore。
- 此前遗留的无害事项：`workerd` 限制仍存在；多语言未做（有意）；save/unsave/reset 无 undo toast；`social/video-runtime.js` 还有 lint warnings 不影响 exit 0。

---

## 4. 部署、域名、账号与已上线内容

- **Vercel**：team id `team_0cZIAbhKSZfAbL6A2YTep4to`，project `wokwise` id `prj_0puPaKx8XChLL2sy8Osgy8Js3ZLT`；链接 GitHub `will1989/youandme.kitchen` 的 `main`，push 自动部署。`vercel.json`：framework null, buildCommand `pnpm run build:vercel`, outputDirectory `dist-pages/client`, trailingSlash true；`scripts/build-vercel.mjs` 强制 `WOKWISE_BASE_PATH=/`。不要加 SPA catch-all。
- **域名**：`youandme.pub`（Vercel HTTPS 已 live，www 308→apex）。DNS 在阿里云，`dnsnext.console.aliyun.com`；记录：`A @ 216.198.79.1`、`A @ 64.29.17.1`、`CNAME www → abcb33405b7b4622.vercel-dns-017.com`；注册商 HiChina，到期 2027-12-15。无需动 DNS。
- **GitHub Pages**：`pages.yml` 每次 main push 触发；`ci.yml` 跑 lint/typecheck/test/build:pages。c2e1255 的 CI `Lint, Typecheck, Unit Tests & Build` 与 Pages 相关 checks 全 success。Pages 镜像未绑定自定义域，只作为镜像。
- **GitHub 仓库/账号**：`will1989/youandme.kitchen`；账户简介/主页 README（仓库 `will1989/will1989`）此前也更新并展示了 Wokwise 上线；这不属于本仓库当前未完成工作。
- **社媒**：TikTok `@will_iam_51`（显示名 will），X `@will_i_am_51`（显示名 will · i am）。Edge 里均已登录。TikTok Studio 在**香港出口会 404/不支持**，当前依赖**美国西雅图 VPN**；TikTok 界面为中文，X 界面中文。
- **已验证的线上内容**：
  - `/feedback/` live 200，标题正确，GitHub 3 个表单 + mailto、recipe/heritage 上下文链接、移动+暗色+无 overflow 都做过 QA。
  - 2026-12-16 约 10:52 检查：ep1 已在 TikTok 主页公开显示（无预约遮罩）且 X 主页显示 “35 分钟前” 的帖子，带链接预览卡。TikTok 第1条 id `7719714219142171917`；第2条 `7719718002836524302`；第3条 `7719725701171121422`（以页面为准）。
  - 2026-12-17/18 的 ep2/ep3 由平台原生排期，未虚构“已发布”。

---

## 5. 每日短视频自动化（本次新增的核心后续工作）

### 5.1 流水线与文件
- `social/episodes/001-…json` … `016-…json`：16 集脚本/文案。每集 5 scenes（hook、3 个 step、outro）、英文 narration、屏上大字/小字/字幕、TikTok caption（≤2200）、X post（≤280）、hashtags、CTA `youandme.pub`；配色沿用 Wokwise。
- `social/queue.json`：16 集有序队列（`episode`, `slug`, `title`, `file`），时区 `Asia/Shanghai`，TikTok 10:10 / X 10:15。
- `social/state.json`：**唯一已执行排期账本**。每排完一个平台立即写入；重试依据它跳过已成功平台，防止重复发。
- `scripts/social/daily.mjs`：每日入口。
  - 先找 partial（state 中有但某平台未 scheduled）；否则找队列里第一个未入 state 的集。
  - `scheduledFor = max(today+1, 已排最大日期+1)`；渲染到 `social/out/<slug>/final.mp4`（若不存在/小于 500KB/早于源 JSON 或 renderer mtime 或 `--force-render`），再由平台排期。
  - `lastCompletedRunDate === today && !partial` 时幂等跳过。
  - 参数：`--plan`（不改 state；仍会追加一行日志）、`--today=YYYY-MM-DD`、`--now=<ISO>`、`--force-render`。默认用真实时间。
  - 排完写 `entry.*.status='scheduled'`、`completedRunDate/lastCompletedRunDate`。日志在 `social/logs/YYYY-MM-DD.log`（ignored）。
  - 失败行为：当前平台 `status='failed'` + error 字段并 exit 1；下次同一天/以后重跑优先处理 partial，已成功平台 skip。若 queue 全排完，日志 `QUEUE EXHAUSTED — …Add more episodes…` 并 exit code **2**。
- `scripts/social/render-video.mjs`：
  - `node scripts/social/render-video.mjs social/episodes/004-hand-torn-cabbage.json --stills`（静帧）；不加 `--stills` 渲染完整 MP4。可 `--fps`、`--out`。
  - 纯本地：Windows SAPI Zira（`scripts/social/tts.ps1`）→ ffmpeg 处理音频/视频；Playwright Chromium 逐帧渲染；ffmpeg 在 `C:\Users\wzf\AppData\Local\Microsoft\WinGet\Links\ffmpeg.exe`，可用 `FFMPEG_PATH/FFPROBE_PATH` 覆盖；SAPI 用 `Microsoft Zira Desktop`。
  - 输出 `<out>/final.mp4`、`captions.srt`、`meta.json`、`stills/`、`work/`；`social/out/` 被忽略。视频 1080×1920、30fps、H.264/AAC，约 35–44s。
- `social/video.css`、`social/video-runtime.js`：视频版的品牌视觉与确定性帧动画。runtime 曾为 lint 全面 const/let 现代化；之后已用 ep3 `--stills` 验证仍可渲染。
- `scripts/social/browser.mjs`：本地 `huashu-chrome` MCP bridge 适配。`HUASHU_HOME` 默认 `C:\Users\wzf\AppData\Local\npm-cache\_npx\459c632c3c993076\node_modules\huashu-chrome`，可 `HUASHU_CHROME_HOME` 覆盖；自动连本地扩展（127.0.0.1:8899）并返回 `call/evaluate/waitUntil/screenshot/closeTabs/close`。`evaluate` 会把结果包成 JSON 字符串并递归解包——**不要改回直接 eval 对象**。
- `scripts/social/publishers.mjs`：
  - **TikTok**：开 `https://www.tiktok.com/tiktokstudio/upload?lang=en` 新后台 tab → 自动丢弃残留草稿（如出现“过往编辑…继续编辑？”点“放弃”）→ `upload` MP4 → 等“已上传”（5MB 慢时可能 1–2 分钟，deadline 360s）→ Draft.js 需真实 Ctrl+A + 合成 `ClipboardEvent` paste 写 caption（bridge `type` 无效）→ 检查 caption 实际保存 → 选“预约发布” → 自定义日历/时间 picker（js click 打开；原生 setter 写隐藏 input 后 dispatch input/change）→ 点发布 → 等 toast → 关闭本 tab。
  - **X**：开 `https://x.com/home` → 如果 compose 对话框没自动出现，真实 click `a[data-testid="SideNav_NewTweet_Button"], button[data-testid="SideNav_NewTweet_Button"]` → 确保 `/compose` 下 `[role=dialog] [data-testid=tweetTextarea_0]` → 合成 paste 文本 → click `[data-testid="scheduleOption"]` → 等排期输入 `[data-testid="scheduleDateField"]/[scheduleTimeField]`（原生值 setter）→ click `[data-testid="tweetButton"]` 前先按 Escape 消掉可能挡住的原生/自定义 popover；然后再次真实 click `tweetButton` → 等 toast “你的帖子将在 … 发送” 并验证 dialog 关闭。
  - 近期修复的坑（保留）：不要直接新开 `/compose/post`，有时空白/“Try again”；开 X 标签多了要关闭旧的。X 排期按钮状态读 `{domDisabled, ariaDisabled, label}`，仅拒绝 `domDisabled===true || ariaDisabled==='true' || !label`。TikTok `button` 文本用中文界面；界面变英文要同步选择器。
- Windows Task Scheduler：
  - Name `Wokwise Daily Social Scheduler`，State Ready；action `C:\dev\.nodejs\node.exe` arguments `"E:\Font-End-Projects\Github-Projects\will.iam\scripts\social\daily.mjs"`，WorkingDirectory = repo；Trigger Daily 10:30；Principal `wzf` interactive limited；AllowStartIfOnBatteries / DontStopIfGoingOnBatteries / StartWhenAvailable / MultipleInstances IgnoreNew / 30m limit。
  - 上次运行 2026-12-16 10:51:26 LastTaskResult 0（手动 `Start-ScheduledTask` 实测幂等），下次 2026-12-17 10:30。改脚本/状态时无需重新注册任务，只要路径不变。
  - 前提：电脑开机联网、`wzf` 登录、Edge 登录、**美国 VPN**。若某天 10:30 没跑：当天下一集不会自动排，后续手动 `node scripts/social/daily.mjs` 只往前排**一集**，不会一次补多天。已由平台排好的帖子不受本机关机影响，平台定时发布。

### 5.2 当前状态（截至 2026-12-16 11:38）
`social/state.json`（已提交）中：

| 集 | slug | scheduledFor | TikTok | X |
|---|---|---|---|---|
| 01 | `tomato-egg-3-habits` | 2026-12-16 | scheduled 10:10，id `7719714219142171917` | scheduled 10:15 |
| 02 | `egg-fried-rice-3-habits` | 2026-12-17 | scheduled 10:10 | scheduled 10:15 |
| 03 | `garlic-broccoli-bright` | 2026-12-18 | scheduled 10:10，confirmation `2026-12-18` | scheduled 10:15，confirmation `将于 2026年12月18日周五 上午10:15 发布` |

- `lastCompletedRunDate: "2026-12-16"`；ep3 `completedRunDate: "2026-12-16"`。
- 脚本不会把平台实际发布状态回写（仍是 `scheduled`）。12-16 约 10:52 **已人工打开公开主页确认 ep1 在 TikTok 和 X 都真实可见**；ep2/3 到时间由平台发。若用户问“发了吗”，请打开 `https://www.tiktok.com/@will_iam_51`（需登录的 Edge 才能看到预约遮罩）与 `https://x.com/will_i_am_51` 实际核对；不要只读 state 断言已发布。
- 目前仅 ep1–3 有 `social/out/<slug>/final.mp4`（ignored）；ep4–16 只有 JSON，未渲染、未做逐集静帧视觉 QA。`--plan` 日志（11:38）确认下一集是 ep4、render=true。
- 如果每天 10:30 都正常运行：ep4=2026-12-19，…，**ep16=2026-12-31**。之后需要扩展队列/内容。剩余队列顺序：
  4 `hand-torn-cabbage-charred` → 5 `scallion-oil-noodles-slow` → 6 `tomato-tofu-soup-twenty` → 7 `seaweed-egg-drop-ribbons` → 8 `cucumber-wood-ear-crisp` → 9 `mapo-tofu-glossy` → 10 `home-braised-tofu-golden` → 11 `steamed-sea-bass-pure` → 12 `pepper-pork-stir-fry` → 13 `shrimp-scrambled-eggs-silky` → 14 `fish-fragrant-eggplant-yuxiang` → 15 `red-braised-pork-belly` → 16 `potato-beef-stew-one-pot`。

### 5.3 接手后建议做/不要做
- 先只读检查：`git status`、`node scripts/social/daily.mjs --plan`、`Get-ScheduledTaskInfo -TaskName 'Wokwise Daily Social Scheduler'`、看 `social/logs/<date>.log`。
- **不要为了“测试”跑无 `--plan` 的 daily**：今天已完成后会幂等跳过，但未来日期/清理 state 可能提前消耗队列或造成重复风险。只在确实要排下一集或排错需重试时运行 daily。
- 建议先为 ep4–16 抽检静帧（特别 ep4/ep6/ep14 等长标题或长步骤文案）：`node scripts/social/render-video.mjs social/episodes/004-hand-torn-cabbage.json --stills`，看 `social/out/hand-torn-cabbage-charred/stills/*.jpg` 是否有换行溢出/截断。目前验证过的成片只有 ep1（TikTok/X）、ep2（TikTok）、ep3 的静帧；ep1 TikTok 首次上传的 caption 校验后来改为正规（之前 `type` 写入失败，已修，后续 ep2/3 成功）。如发现版式问题，修 `social/video.css`/JSON 后重新 `--stills`，并注意**已排期的不要重发**。
- 若要延长赛季：新增 episode JSON（必须 `slug`、5 scenes、`posts.tiktok/x` 长度限制、`narration`、`captions`），把 `{episode,slug,title,file}` 加到 `social/queue.json`；`pnpm run test:social` 会检查有序、唯一日期、长度、state 引用等；`state.json` 不要手动伪造 scheduled。可直接复制下一集改，或参考 `scripts/social/author-season.mjs`（生成 003–016 的脚本）。
- 若某天任务失败：先查 `social/logs/YYYY-MM-DD.log` + `social/state.json` 的 `failed`/`error`。修复后重跑 `node scripts/social/daily.mjs`（同一天会优先 partial；如 lastCompletedRunDate 已是今天且无 partial 才幂等跳过）。若 state 已有某平台 `scheduled` 而实际平台没排上，需人工去平台核实/清理后再改 state，避免错漏。
- 不要删除 `social/state.json` 或 `scripts/social/`；不要 force push / reset；不要改动已上线 DNS/Vercel/GitHub 设置。
- 若平台出现验证码/风控/登录失效：停止自动化，告知用户手动完成；不要尝试绕过验证码。
- `social/logs` 与 `social/out` 不入库是刻意的；新内容只提交 JSON/queue/state/脚本/文档（`state.json` 是运行状态账本，仍在本仓库跟踪）。

---

## 6. 交接检查清单（新会话开场可直接执行）

```powershell
Set-Location 'E:\Font-End-Projects\Github-Projects\will.iam'
git status -sb
git log -3 --oneline
Get-Content social/state.json -Raw
node scripts/social/daily.mjs --plan
Get-ScheduledTaskInfo -TaskName 'Wokwise Daily Social Scheduler' | Select-Object LastRunTime,LastTaskResult,NextRunTime
Get-Content 'social/logs\<today>.log' -Tail 30 -ErrorAction SilentlyContinue
```

需要改产品或做新任务时先读 [README.md](README.md) 的 Development / Daily social videos，并保持本文件更新（交接状态变化时请追加/改写日期与事实，不要重写历史结论）。

## 7. 当前已知未完成项 / 后续可选项

1. **每日任务运行监控**：12/17 10:30 起每天确认日志 `DONE episode N…`、state 更新、平台实际发布；处理可能的 TikTok/X UI 变更或 VPN/登录失效。
2. **ep4–16 成片 QA / 渲染**：尚未逐集出片和审图；每日任务会临时渲染，若要提前审核可先 `--stills`。
3. **赛季续期**：16 集排完后需要新增 episode + queue（或用户指示换其他内容/平台）。
4. **非紧急 backlog**：save/unsave undo、reset undo、更多多语言、更多反馈数据/邮件列表等均未要求，先与用户确认再做。
5. **Skill 上游更新**：改 `.agents/skills/software-craft-glossary/` 前先看本地 overlay / playbook；重拉上游会覆盖 `SKILL.md` 的中文 description 与 Wokwise overlay，需重新合入。
