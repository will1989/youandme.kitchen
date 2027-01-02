# You & Me Kitchen 交接文档（Handoff）

> 生成时间：2026-12-16 11:38（Asia/Shanghai）
> 最近更新：2027-01-02 11:31（Asia/Shanghai）
> 给接手的新会话：先读本文件，再按需读 [README.md](README.md) / [README.zh-CN.md](README.zh-CN.md)。除非要做新需求，不要重做已经完成并验证的部分。

## 0. 60 秒状态摘要

- **产品**：You & Me Kitchen — 面向外国人的英文优先、本地优先中餐互动课。副标题：**Chinese cooking, made clear**；slogan：**You and Me, One Table, One World.**（首页 H1 保留 Chinese cooking, finally made clear.）。原 Wokwise 只保留为内部技术标识。
- **工作区**：`E:\Font-End-Projects\Github-Projects\will.iam`（Windows）
- **Git**：分支 `main`，工作区干净，与远端同步；当前提交以 `git log -1` 为准（2026-12-28 品牌切换提交 `7fe0db0`、火候获客试点提交 `8519b8b`、Pinterest 每日自动化提交 `1491bf6`，验收见 §5.14 / §5.16 / §5.17；2026-12-29 周复盘/首页摘要提交 `5071ce6`，见 §5.20；2026-12-30 Pinterest 页面加载超时修复与补跑提交 `929d933`，见 §5.22；2026-12-24 评审修复见 §5.9，失败邮件告警见 §5.10，每日运行账本见 §5.2 / §5.8；2027-01-01 赛季收尾见 §5.25）。
- **线上**：<https://youandme.pub/>（Vercel，主域）；<https://will1989.github.io/youandme.kitchen/>（GitHub Pages 镜像，带子路径）。
- **仓库**：<https://github.com/will1989/youandme.kitchen>（public）。`gh` 已登录 `will1989`，有 `repo`、`workflow` 权限。
- **当前完成的三条线**：
  1. You & Me Kitchen 产品本体：6 节课、20 道菜、11 个技法、15 个食材、8 篇 Heritage 专题、My Kitchen、cook-along 计时。
  2. 反馈入口：<https://youandme.pub/feedback/> 已上线；3 个 GitHub Issue 表单 + 免账号邮件入口；菜谱/Heritage 页有上下文反馈链接。
  3. 每日短视频自动化：16 集英文竖屏短片脚本、渲染器、TikTok/X 原生排期适配器、Windows 计划任务全部已做并提交。
- **2026-12-22 增菜**：在 `src/school/recipes.ts` 的 fish-fragrant-eggplant 后、braised-pork-belly 前新增 `fish-fragrant-pork`（鱼香肉丝，L2，30 min）、`kung-pao-chicken`（宫保鸡丁，L2，25 min）、`sweet-sour-pork-tenderloin`（糖醋里脊，L3，50 min，Weekend fry）。三道均非 starter、非素食，复用既有 11 技法/15 食材，没有新增技法或食材 ID；cookbook 从 16 增至 19（当时逻辑测试 25 个；本轮新增 metadata 后 `test:app` 共 31 个，见 §5.9）。页面文案和 meta 描述均改为 19 / 由 `RECIPES.length` 派生（模板 `site.config.json` 已在 §5.9 删除）。
- **本机任务**：Windows Task Scheduler `Wokwise Daily Social Scheduler`（内部任务名保留）使用 `scripts/social/daily-with-alert.mjs`，每天 10:30 领取并预约下一集（不是发帖时间）。**2027-01-01 10:30 自动运行按预期 LastTaskResult 2（QUEUE EXHAUSTED，静默不发信）：16 集已全部排完且 `social/state.json` 16 集 / 32 条平台记录仍为 scheduled，lastCompletedRunDate=2026-12-29；NextRunTime 2027-01-02 10:30，missed 0。** 平台实际发布交叉核验：TikTok Studio 作品页确认 ep16 于 12-31 08:00 放出，X 公共主页有 12-31 对应帖子；TikTok 仅渲染最新 7 条，未逐条重核 16 条。赛季事故与复盘见 §5.25。
- **项目 Skill**：2026-12-16 安装 `.agents/skills/software-craft-glossary/`（上游 <https://github.com/Learnmore-smart/software-craft-glossary>，commit `c2de6c2`，MIT，435 terms）。`AGENTS.md` 已加入固定流程：用户反馈界面卡顿 / 操作手感怪 / 页面选项太复杂 / 局部报错拖垮全站 / 怀疑测试假通过时，先调用 `software-craft-glossary`，按 `references/wokwise-feedback-playbook.md` 路由选 1–3 个术语，直接改代码并验证，再用大白话说明用了什么做法。
- **下一轮计划**：16 集队列已全部排完，暂无新一季；**2027-01-01 赛季收尾结论为不原样续季**：先让已授权的 Pinterest 队列按计划完成到 2027-01-06、按 2027-01-05 12:00 的预注册门槛复查；在持续真实站外访问与下一步行为出现前，不创建新 episode/queue、不自动扩产。社媒 daily 与每日 10:45 提醒已结束（10:30 任务继续每天静默 exit 2）。详见 §5.25。
- **2026-12-22 增长基础已落地**：Vercel Web Analytics 已启用并接入 `<Analytics />`；`public/robots.txt` 与 41 条 canonical URL 的 `public/sitemap.xml` 已生成；ep10 起社媒文案带 `utm_source`（ep1–9 已预约的线上文案不改）。上线 commit `3d6bc29`；2026-12-23 的排期稳定性修复也已提交（§5.8）。2026-12-29 首周复盘已完成，见 §5.20；样本不足先继续观察，不启动 CTA 实验。
- **2026-12-29 首周数据复盘**：Vercel 35 访客 / 54 浏览 / 83% 跳出（含至少 1 个 12/22 自测），GSC 48 展示 / 0 点击，Bing 0；样本小且期间改动多，决定**继续观察，不启动 CTA 实验**。回应 Bing 告警把首页 description 从 221 缩到 141 字符并加回归测试（`5071ce6` 已上线）；已设 1/5 12:00 复查门槛，详见 §5.20。
- **2026-12-24 评审修复已落地**：`src/school/pageMeta.ts` 统一 40 页 title/description/canonical/og:url（详情来自内容记录、unknown id 不给 canonical）；CI 增加 `test:social` 与 `test:e2e`；清掉 a7S 模板死代码并把 `AGENTS.md` 重写为 Wokwise 专属规则；详细数字与验证见 §5.9。没有改社媒账本或既有预约。
- **2026-12-25 新增第 20 道菜**：Hot Pot Dipping Sauce（火锅蘸料，5 分钟，L1，4 人份，9 种配料，4 步）。在 `src/school/recipes.ts` 追加；只加入 cookbook，不改 16 集社媒 queue 或既有预约。当前站内 20 道菜、41 个 canonical 路由，sitemap 已重生成；详见 §5.11。
- **2026-12-28 品牌全量切换**：公开名称统一为 **You & Me Kitchen**（副标题 Chinese cooking, made clear；slogan **You and Me, One Table, One World.**；页脚 Chinese Cuisine · Intangible Cultural Heritage）；仍用 https://youandme.pub/，不改域名、路由、canonical 路径或学习进度 key。新增 `src/school/brand.ts` 单一来源、首页公共厨房宣言带和餐桌/地球插画；全部 41 页标题、description、OG/Twitter 元数据、邮件告警、Issue 模板、README 与 32 张文档截图同步。内部 `wokwise:v1` / `WOKWISE_*` / Vercel 项目 / Windows 任务 / 邮件配置路径保留；详见 §5.14。
- **2026-12-28 域名结论**：用户决定**继续保持 https://youandme.pub/**，不迁到 youandme.kitchen。原因：现阶段的瓶颈是内容关注度与分发，不是域名；换域不能解决这个问题。评估过程只读，不改 canonical、社交链接、邮件、DNS 或部署；后续聚焦内容和注意力，不再把换域当作待办（§5.15）。
- **2026-12-28 下午 火候获客试点（已上线）**：`/learn/heat/` 已做直答版（如何判断锅够热、三条线索、过热/过冷补救与安全提示、3 个练习菜谱链接）；配套 1080×1620 cheat sheet、10 张 1000×1500 Pinterest 食谱卡、11 条 Pinterest 文案、3 条 Reddit 回复草稿、UTM 链接和追踪表。速查表由用户手动发布（<https://pin.it/4r2D7lPaD>，不重发）；食谱 Pin 已有 **6 张** recorded：番茄炒蛋 12-28、蛋炒饭 12-29、葱油拌面 12-30、Hand-Torn Cabbage 12-31（后两次为超时修复后仅补当天）、Mapo Tofu 2027-01-01 11:00 自动任务（state/log 已记 published，11:31 公开 Pin 与图板均已验收）和 Pepper Pork Stir-Fry 2027-01-02 11:00 自动任务（11:31 公开 Pin 与图板已验收）。`pinterest/state.json` **6/10**，余下 4 张到 1/6 由 Windows 任务每日 11:00 发布。赛季全窗口数据与结论见 §5.25。页面与素材见 §5.16。
- **Pinterest 每日任务**：Windows 任务 `You and Me Kitchen Daily Pinterest Scheduler` 于 2026-12-29–2027-01-06 每天 11:00 运行 `scripts/pinterest/publish-with-alert.mjs`，按 `pinterest/state.json` 每天 1 张（截至 2027-01-02 11:00 已记 **6/10**，pending null，lastCompletedRunDate 2027-01-02；1/2 Pepper Pork Stir-Fry 自动任务 exit 0，下一张以只读 `pinterest:plan` 为准）。失败处理边界与 12-31 补跑见 §5.24，此前事故见 §5.17 / §5.22。DSH 11:30 验收持续到 1/6，真实失败复用 Gmail 告警（曾 SMTP timeout 未送达，必须靠验收兜底）；只读 `pnpm run pinterest:plan`，`pnpm run test:pinterest` 13 个测试。
- **2027-01-01 赛季收尾（11:15）**：交付与索引有进展，但获客未验证——**不原样续季**；先完成 Pinterest 已授权队列到 1/6，1/5 12:00 按预注册门槛决定是否做 CTA 小实验；详见 §5.25 与 [review-2027-01-01.md](docs/campaigns/wok-heat/review-2027-01-01.md)。
- **2026-12-24 失败邮件告警已接入并验证**：Windows 任务 action 现为 `scripts/social/daily-with-alert.mjs`（内部运行原 daily）；真实失败立即尝试 Gmail SMTP 邮件到默认 `zfw1989@gmail.com`，成功与队列用尽（exit 2）不发信。密码只以 DPAPI 密文存仓库外 `%LOCALAPPDATA%\Wokwise\mail-alert.json`。用户已在 15:25 完成本机配置，15:26 运行 `pnpm run social:test-alert`，Gmail 接受测试邮件（messageId `<37150cad-d355-5ddb-ba7a-f4669c6fa4df@gmail.com>`）。**2026-12-25 10:48 首次真实失败已触发发送尝试，但 Gmail SMTP 报 `Connection timeout`，本次邮件未送达**；**2026-12-28 10:33:11 真实 TikTok 超时失败后失败邮件已发送（messageId `<45d76c1a-725e-7a3d-3f9d-5969cee4a07d@gmail.com>`），告警链路已实证，详见 §5.14**。

---

## 1. 用户意图、产品边界与硬约束

- 与用户交流一律用**中文**；**产品界面、视频文案、菜谱内容是英文**（中文名/拼音适量点缀）。
- 用户最初要“先读 `https://builder.a7s.ai/start.md`，问我想做什么产品，先在本地做一版能跑的”。后来 pivoted 到 Wokwise，再要求 UX/Apple 式动效、上线、反馈入口、每日自动发短视频。
- 产品原则（不要回退）：
  - 英文优先、local-first、**无账号、无广告、无外部业务 API**。用户 2026-12-22 同意的四项建议里包含：生产站只接入 Vercel Web Analytics 的无 Cookie 聚合页面浏览统计；不做个人画像、跨站追踪或广告像素。
  - 进度只存 `localStorage`，key = **`wokwise:v1`**，结构 `completedLessonIds / cookedRecipeIds / savedRecipeIds`；食材勾选、小测选项仅会话内。
  - Heritage（Food as care）是**文化阅读与日常饮食**：不可写治疗/预防疾病/替代药物；保留 “food, not a prescription” 和个体安全提示。
  - 视觉系统全部 `--a7s-*` tokens（暖米纸/朱砂红/墨绿，暗色对应），不硬编码纯黑纯白。手机 390px、暗色、reduced-motion 都需成立。
  - a7S Builder 规则：Cloudflare 相关只用 `pnpm exec cf`，不要 wrangler；不能擅自创建收费云资源。
  - 用户已明确批准：反馈入口要包含**非 GitHub 反馈途径**；每日英文字幕短视频（可不出镜、可 TTS）**自动发到 TikTok 与 X**。没有批准新增其他平台、账号系统、支付等。
- 隐私/安全：仓库不保存平台密码、Cookie、API key。不要向用户索要密钥；本地 Edge 已登录 TikTok/X，自动化通过本机浏览器驱动。

---

## 2. 环境与常用命令

- 本机 Node **v26.15**，项目要求 Node ≥24；pnpm 10.34.5。2026-12-18 实测可用 `C:\dev\nodejs\pnpm.cmd`（`pnpm --version` 10.34.5）；旧的 temp pnpm 路径已消失，`C:\dev\.nodejs\pnpm.exe` 走 corepack 会报 CommandNotFound。（Task Scheduler 里 node 为 `C:\dev\.nodejs\node.exe`）
- 本机 workerd 无法建缓存目录，因此 `pnpm dev` 实际是 **Vite Node SSR → http://127.0.0.1:5174/**；`pnpm build` 是可选本地 CF Worker bundle，**线上是 Vercel + GitHub Pages，不是 Cloudflare**。
- 常用验证（最近一次 commit 都通过）：

  ```sh
  pnpm run lint          # Biome；social runtime 有 warning/info 但 exit 0
  pnpm run typecheck     # 生成路由 + tsc --noEmit
  pnpm run test:app      # 35 个 Node 测试（逻辑、元数据、discovery）
  pnpm run test:social   # 19 个短视频队列/文案/排期状态/失败告警测试
  pnpm run test:pinterest # 13 个 Pinterest 队列/阅读器/失败告警包装测试
  pnpm run test:e2e      # 21 个 Playwright（本地 Chrome，约 1.3 分钟；CI 用 Chromium）
  pnpm test              # build → typecheck → test:app → test:social → test:pinterest → test:e2e
  pnpm run build:pages   # GitHub Pages 静态导出
  ```

  - 完整 `pnpm test` 需要几分钟；执行 Playwright 前会等开发服务器，别重复起 dev（端口 5174）。
  - `pnpm run typecheck` 可能改写 `src/routeTree.gen.ts`（移除末尾类型声明）；跑完可 `git checkout -- src/routeTree.gen.ts`。当前工作区已还原干净。
  - 测试数据在 `tests/school/`（35，含 `logic.test.ts` 与 `metadata.test.ts`） + `tests/social/automation.test.mjs`（9） + `tests/social/mail-alert.test.mjs`（10） + `tests/pinterest/`（13，Pinterest 队列/发布器/失败告警包装） + `tests/e2e/wokwise.spec.ts`（21）。
- **Git 推送坑**：普通 `git push` 当前常报 `Recv failure: Connection was reset`；`gh api` 正常。上次 c2e1255 是用 **GitHub Git Data API**（`gh api … git/blobs` → `git/trees` → `git/commits` → `PATCH git/refs/heads/main`）发布的，随后本地重建/对齐对象并把 `refs/remotes/origin/main` 指到远端 commit，所以 `git status -sb` 为 `## main...origin/main` 干净。
  - 以后先尝试：`$env:GIT_CONFIG_GLOBAL='NUL'; $env:GIT_CONFIG_SYSTEM='NUL'; git -c credential.helper= -c "credential.helper=!gh auth git-credential" push origin main`。
  - 若仍网络重置：可重试或走 GitHub API。Git Data 创建 commit 时日期要 RFC3339（如 `+08:00`）；2026-12-22 实测 GitHub 保留 `+0800` 时区，但会去掉 message 末尾的换行，导致 SHA 与本地 commit 不同；要同步本地需要按 API 返回的 tree/parents/message/metadata 重建 raw commit 并 `git hash-object -w -t commit --stdin`，再用 `git update-ref` 对齐 main / origin/main，别直接 force push。
  - 配置被 Git 全局 `insteadOf ssh` 干扰时，清 `GIT_CONFIG_GLOBAL/SYSTEM` 环境变量。

---

## 3. 产品结构、关键文件、已完成功能

### 路由（生产 41 个预渲染页面，无 SPA catch-all）
`/`、`/learn`、`/learn/$lessonId`（6 节）、`/cook`、`/cook/$recipeId`（20 道）、`/pantry`、`/my-kitchen`、`/heritage`、`/heritage/$heritageId`（8 篇）、`/feedback`。另有品牌化 404。`src/routeTree.gen.ts` 自动生成。

### 目录/职责
- `src/school/`：
  - 数据/逻辑：`types.ts`, `recipes.ts`(20), `lessons.ts`(6), `guides.ts`(11 技法/15 食材), `heritage.ts`(8), `wokHeat.ts`（火候直答）、`logic.ts`, `store.ts`, `feedback.ts`, `share.ts`, `pageMeta.ts`（41 页 head 元数据的唯一数据源）, `discovery.ts`（站点 41 条 canonical path 与 robots/sitemap 生成）。
  - 页面组件：`HomePage.tsx`, `LearnPage.tsx`, `LessonPage.tsx`, `LessonQuickGuide.tsx`, `CookPage.tsx`, `RecipePage.tsx`, `PantryPage.tsx`, `MyKitchenPage.tsx`, `HeritagePage.tsx`, `HeritageRecipePage.tsx`, `FeedbackPage.tsx`, `components.tsx`, `icons.tsx`, `illustrations.tsx`。
- `src/routes/`：TanStack Start 文件路由；`__root.tsx` 管 SSR head、hydrate progress、`html[data-hydrated=true]`、页脚；`<Analytics />` 挂在 `<Scripts />` 前。
- `src/style.css`：唯一大样式文件（各页面、暗色、移动、动效、feedback、social 独立 CSS 不在这里）。
- `public/og/you-and-me-kitchen-og.png`：1200×630 的新品牌 OG/Twitter 图（旧 wokwise-og 已删除）；`public/guides/wok-heat-cheat-sheet.png`：1080×1620 火候速查卡；`public/robots.txt`、`public/sitemap.xml` 是 generated discovery files。
- `.github/ISSUE_TEMPLATE/`：`bug-report.yml`、`recipe-feedback.yml`、`content-suggestion.yml`、`config.yml`。
- `.agents/skills/software-craft-glossary/`：Software Craft Glossary skill（435 术语，MIT）；本地在 `SKILL.md` 加了中文触发词与 Wokwise overlay，并新增 `references/wokwise-feedback-playbook.md`（五类反馈 → 术语文件路由 + 验证钩子）。
- `docs/screenshots/`：产品截图（含 `feedback.png`、桌面/移动/暗色等）；`docs/campaigns/wok-heat/`：火候试点 runbook、Pinterest 文案、Reddit 草稿、UTM links.csv / tracker.csv 与 10 张 `pins/*.png`。
- `scripts/build-pages.mjs`, `scripts/build-vercel.mjs`：静态导出；`scripts/generate-routes.mjs`, `scripts/generate-discovery.mjs`, `scripts/test.mjs`；`scripts/generate-wok-heat-cheat-sheet.mjs`、`scripts/generate-pinterest-recipe-cards.mjs` 为获客素材生成器（`pnpm run generate:heat-sheet` / `generate:pins`）。
- `scripts/social/`、`social/`：短视频自动化（见 §5）；`scripts/social/links.mjs` 提供 UTM recipe URL 与 `xCharacterCount`。失败告警在 `scripts/social/daily-with-alert.mjs`、`mail-alert.mjs`、`setup-mail-alert.ps1`（§5.10）。

### 已做且必须保留的 UX/行为
- 菜谱/Heritage **整卡可点**：标题 `.dish-title-link::after` 拉伸层；“See recipe / Read the story”是 `span aria-hidden`，不是第二个可聚焦链接；心形 Save 独立可点不跳转。
- Cook-along：`RecipePage.tsx` 的 `cookStarted/cookCurrent/cookFinished`；hero 按钮 Start/Continue/Cook it again；步骤切换 focus 到 `fieldset.cook-step-card` + aria-live；计时器用 wall-clock；View all steps 可返回总览；最后一步完成自动 mark cooked。
- 移动菜单延迟卸载 + scrim + inert + body lock + focus 返回；`prefers-reduced-motion` 降低动效；press scale、心形 pop 等有统一 tokens。
- My Kitchen header badge 只统计“小测答对的完成课时”，带 `lessons` 单位；MyKitchen 有 “How progress works.” 说明（quiz 才算课时；dishes 在 Finish & marked cooked 后；heart 保存；ingredient ticks 只是当下）。重置需二次确认。
- Cookbook 移动端筛选条 sticky 在 header 下；Saved 排前面且可横向滚动；390px 无横向溢出。
- Feedback 页：`/feedback/`。`feedback.ts` 生成 GitHub issue URL（预填模板/上下文）和 mailto（`zfw1989@gmail.com`，带 recipe/page）；3 个 issue 表单（站点问题/菜谱反馈/内容建议）；无 GitHub 可点 “Email your feedback”；RecipePage 末尾与 HeritageRecipePage safety 声明后各有 `.recipe-feedback`。已上线且 E2E 测过。
- OG 分享：`shareMeta({title,description,path?,type?})` 输出完整 og/twitter；og:image `https://youandme.pub/og/you-and-me-kitchen-og.png`；X 预览可用 `?v=2` 破旧缓存。

### 测试/视觉状态
- 2026-12-16 完整 `pnpm test` 基线：**24 + 4 + 16 全 pass**，lint 仅 11 warning + 5 info（无 error），typecheck pass。2026-12-18 排期改动后 `pnpm run test:social` **5 pass**，lint 无 error。2026-12-22 X 新内联排期适配后 `pnpm run test:social` **6 pass**、`pnpm run typecheck` exit 0、`pnpm run lint` exit 0（仍是 11 warnings / 5 infos；typecheck 后又还原 `src/routeTree.gen.ts` 的自动改写）。
- 2026-12-22 增菜验证：`pnpm run test:app` **25 pass / 0 fail**；`pnpm run test:e2e` **17 pass**（约 1.5 分钟，新增三菜搜索→打开→完整步骤的 E2E，其余既有测试也通过）；`pnpm run build:pages` **Prerendered 40 pages / Exported 41 HTML files**（含 404），三条新菜路由均已生成；`pnpm run typecheck`、`pnpm run lint`、`git diff --check` 均 exit 0（lint 仍是既有 11 warnings / 5 infos）。typecheck 后已还原 `src/routeTree.gen.ts` 的自动改写。 补修首页/菜谱页/My Kitchen、route meta 与 `site.config.json` 剩余的 “sixteen” 文案后，又重跑 `test:app` 25 pass、`test:e2e` 17 pass（新增 19 文案和 description 断言）、`typecheck` exit 0、`lint` exit 0、`build:pages` 41 HTML files 且导出产物无 “sixteen”。
- **2026-12-24 评审修复验证**：`test:app` 31 pass / 0 fail、`test:social` 9 pass / 0 fail、`test:e2e` 19 passed（1.2 分钟）、`typecheck` / `lint` / `build:pages` / `build:vercel` / `build` 均 exit 0；`lint` 仍是相同 baseline 11 warnings / 5 infos，详见 §5.9。
- **2026-12-25 火锅蘸料菜谱验证**：`test:app` **32 pass / 0 fail**、`test:e2e` **20 passed**（约 1.3 分钟）、`typecheck` / `lint` / `build:pages` / `build:vercel` 均 exit 0；lint 仍是既有 11 warnings / 5 infos。两个静态构建均 **Prerendered 41 pages / Exported 43 HTML files**，包含新的 `/cook/hot-pot-dipping-sauce/`。typecheck 后已还原 `src/routeTree.gen.ts` 的自动改写，详见 §5.11。
- ep1–16 已有 `social/out/<slug>/final.mp4` 并被平台原生预约（仅 ep1 已人工确认上线）；ep16 于 12-29 10:30 自动渲染（6,557,594 B）。ep4–16 尚未做人眼逐集静帧 QA。产品截图和视频截图在临时目录不入库；`social/out/` 与 `social/logs/` 已 gitignore。
- 此前遗留的无害事项：`workerd` 限制仍存在；多语言未做（有意）；save/unsave/reset 无 undo toast；`social/video-runtime.js` 还有 lint warnings 不影响 exit 0。

---

## 4. 部署、域名、账号与已上线内容

- **Vercel**：team id `team_0cZIAbhKSZfAbL6A2YTep4to`，project `wokwise` id `prj_0puPaKx8XChLL2sy8Osgy8Js3ZLT`；链接 GitHub `will1989/youandme.kitchen` 的 `main`，push 自动部署。`vercel.json`：framework null, buildCommand `pnpm run build:vercel`, outputDirectory `dist-pages/client`, trailingSlash true；`scripts/build-vercel.mjs` 强制 `WOKWISE_BASE_PATH=/`。不要加 SPA catch-all。
- **域名**：`youandme.pub`（Vercel HTTPS 已 live，www 308→apex）。DNS 在阿里云，`dnsnext.console.aliyun.com`；记录：`A @ 216.198.79.1`、`A @ 64.29.17.1`、`CNAME www → abcb33405b7b4622.vercel-dns-017.com`；注册商 HiChina，到期 2027-12-15。无需动 DNS。
- **GitHub Pages**：`pages.yml` 每次 main push 触发；`ci.yml` 跑 lint、typecheck、test:app、test:social、build、build:pages、build:vercel 与 test:e2e（Playwright Chromium）。c2e1255 的 CI `Lint, Typecheck, Unit Tests & Build` 与 Pages 相关 checks 全 success。Pages 镜像未绑定自定义域，只作为镜像。
- **GitHub 仓库/账号**：`will1989/youandme.kitchen`；账户简介/主页 README（仓库 `will1989/will1989`）此前也更新并展示了 Wokwise 上线；这不属于本仓库当前未完成工作。
- **社媒**：TikTok `@will_iam_51`（显示名 will），X `@will_i_am_51`（显示名 will · i am）。Edge 里均已登录。TikTok Studio 在**香港出口会 404/不支持**，当前依赖**美国西雅图 VPN**；TikTok 界面为中文，X 界面中文。
- **已验证的线上内容**：
  - `/feedback/` live 200，标题正确，GitHub 3 个表单 + mailto、recipe/heritage 上下文链接、移动+暗色+无 overflow 都做过 QA。
  - 2026-12-16 约 10:52 检查：ep1 已在 TikTok 主页公开显示（无预约遮罩）且 X 主页显示 “35 分钟前” 的帖子，带链接预览卡。TikTok 第1条 id `7719714219142171917`；第2条 `7719718002836524302`；第3条 `7719725701171121422`（以页面为准）。
  - 2026-12-17/18 的 ep2/ep3 由平台原生排期，未虚构“已发布”。

---

## 5. 每日短视频自动化（本次新增的核心后续工作）

### 5.1 流水线与文件
- `social/episodes/001-…json` … `016-…json`：16 集脚本/文案。每集 5 scenes（hook、3 个 step、outro）、英文 narration、屏上大字/小字/字幕、TikTok caption（≤2200）、X post（按 t.co 链接权重 ≤280）、hashtags、CTA `youandme.pub`；自 ep10 起菜谱链接带 `utm_source=x|tiktok`。配色沿用原品牌（Wokwise 历史命名）的暖纸、朱红与墨绿。
- `social/queue.json`：16 集有序队列（`episode`, `slug`, `title`, `file`），时区 `Asia/Shanghai`，2026-12-18 起 TikTok 08:00 / X 04:00；ep1–4 保留已经原生预约的 10:10 / 10:15。
- `social/state.json`：**唯一已执行排期账本**。每排完一个平台立即写入；重试依据它跳过已成功平台，防止重复发。
- `scripts/social/daily.mjs`：每日入口。
  - 先找 partial（state 中有但某平台未 scheduled）；否则找队列里第一个未入 state 的集。
  - `scheduledFor = max(today+1, 已排最大日期+1)`；渲染到 `social/out/<slug>/final.mp4`（若不存在/小于 500KB/早于源 JSON 或 renderer mtime 或 `--force-render`），再由平台排期。
  - `lastCompletedRunDate === today && !partial` 时幂等跳过。
  - 参数：`--plan`（不改 state；仍会追加一行日志）、`--today=YYYY-MM-DD`、`--now=<ISO>`、`--force-render`。默认用真实时间。
  - 排完写 `entry.*.status='scheduled'`、`completedRunDate/lastCompletedRunDate`。日志在 `social/logs/YYYY-MM-DD.log`（ignored）。
  - 失败行为：当前平台 `status='failed'` + error 字段并 exit 1；下次同一天/以后重跑优先处理 partial，已成功平台 skip。若 queue 全排完，日志 `QUEUE EXHAUSTED — …Add more episodes…` 并 exit code **2**。
- `scripts/social/daily-with-alert.mjs`：Windows 任务实际 action（2026-12-24 起）；包住 daily 子进程，25 分钟超时；exit 0 / exit 2 不发信，仅真实失败发邮件。`mail-alert.mjs` 负责脱敏、DPAPI 解密、Gmail SMTP 与 `--test`。详见 §5.10。
- `scripts/social/render-video.mjs`：
  - `node scripts/social/render-video.mjs social/episodes/004-hand-torn-cabbage.json --stills`（静帧）；不加 `--stills` 渲染完整 MP4。可 `--fps`、`--out`。
  - 纯本地：Windows SAPI Zira（`scripts/social/tts.ps1`）→ ffmpeg 处理音频/视频；Playwright Chromium 逐帧渲染；ffmpeg 在 `C:\Users\wzf\AppData\Local\Microsoft\WinGet\Links\ffmpeg.exe`，可用 `FFMPEG_PATH/FFPROBE_PATH` 覆盖；SAPI 用 `Microsoft Zira Desktop`。
  - 输出 `<out>/final.mp4`、`captions.srt`、`meta.json`、`stills/`、`work/`；`social/out/` 被忽略。视频 1080×1920、30fps、H.264/AAC，约 35–44s。
- `social/video.css`、`social/video-runtime.js`：视频版的品牌视觉与确定性帧动画。runtime 曾为 lint 全面 const/let 现代化；之后已用 ep3 `--stills` 验证仍可渲染。
- `scripts/social/browser.mjs`：本地 `huashu-chrome` MCP bridge 适配。`huashu-chrome@1.4.2` 已固定为 devDependency；`HUASHU_HOME` 默认指向本仓库 `node_modules/huashu-chrome`，可 `HUASHU_CHROME_HOME` 覆盖。**该路径必须 `realpathSync()` 后再 `createRequire`**（pnpm junction 下直接 createRequire 找不到 `@modelcontextprotocol/sdk/client/index.js`）；2026-12-23 10:30 任务就是因旧 npx 缓存目录被清空、在写日志前报 `Cannot find module ...` 失败。自动连本地扩展（127.0.0.1:8899）并返回 `call/evaluate/waitUntil/screenshot/closeTabs/close`。`evaluate` 会把结果包成 JSON 字符串并递归解包——**不要改回直接 eval 对象**。
- `scripts/social/publishers.mjs`：
  - **TikTok**：开 `https://www.tiktok.com/tiktokstudio/upload?lang=en` 新后台 tab → 自动丢弃残留草稿（如出现“过往编辑…继续编辑？”点“放弃”）→ `upload` MP4 → 等“已上传”（5MB 慢时可能 1–2 分钟，deadline 360s）→ Draft.js 需真实 Ctrl+A + 合成 `ClipboardEvent` paste 写 caption（bridge `type` 无效）→ 检查 caption 实际保存 → 选“预约发布” → 自定义日历/时间 picker（js click 打开；原生 setter 写隐藏 input 后 dispatch input/change）→ 点发布 → 等 toast → 关闭本 tab。
  - 时间选择坑（2026-12-18）：TikTok 时间选项 aria-label 是补零的（`Hours 08` / `Minutes 00`），但内容管理器中的时间不补零（`8:00`）。`timeOptionLabel` / `tiktokClockLabel` 已处理并有单测；改时间后必须核对平台内容管理器实际行。
  - **X 旧版流程（保留兼容）**：开 `https://x.com/home` → 如果 compose 对话框没自动出现，真实 click `a[data-testid="SideNav_NewTweet_Button"], button[data-testid="SideNav_NewTweet_Button"]` → 确保 `/compose` 下 `[role=dialog] [data-testid=tweetTextarea_0]` → 合成 paste 文本 → click `[data-testid="scheduleOption"]` → 等排期输入 `[data-testid="scheduleDateField"]/[scheduleTimeField]`（原生值 setter）→ click `[data-testid="tweetButton"]` 前先按 Escape 消掉可能挡住的原生/自定义 popover；然后再次真实 click `tweetButton` → 等 toast “你的帖子将在 … 发送” 并验证 dialog 关闭。
  - **X 新版内联 composer（2026-12-22 实测）**：`https://x.com/home` 现在直接出现 `[data-composer="v1"] textarea`，不再有 `SideNav_NewTweet_Button` 或旧 dialog。点工具栏 `预排期帖子` 后出现 `[role=dialog]` 日历：日期按钮 `aria-label` 形如 `2026年12月23日星期三`（由 `xCalendarLabel` 生成），时间用 `input[type=time]`；`[role=option][aria-selected=true]` 文本不补零（`4:00`）。`scheduleX` 检测到内联 textarea 后走 `scheduleXInline`：textarea 原生 setter + input → 点预排期/日期、设时间 → 点 dialog 主按钮 `安排表` → 等 composer 指示条 `将于 ... 4:00 发送` → 点 composer 内 enabled 主按钮（class 含 `bg-btn-primary`）→ 等 textarea 清空且 body 出现 `你的帖子将在 ... 发送`。旧 dialog/contenteditable 分支原样保留；两边仍要避开 `verification timeout` 就重排。
  - **X 清理注意**：失败尝试若已在 textarea 写了草稿，关 tab 会弹 Edge `是否离开网站?`（“你所做的更改可能未保存。”）。先确认只是自己失败尝试的未发草稿（不要点主按钮），清空 textarea（native setter + input）+ 关闭弹层后再 `tabs close`。`browser.closeTabs` 仍吞 close 超时错误。2026-12-22 两次失败遗留的 tab 1902454560 / 1902454562 已清理，Wokwise 无残留标签；X 预排期列表只读确认 ep8/ep9 各一次。
  - 近期修复的坑（保留）：不要直接新开 `/compose/post`，有时空白/“Try again”；开 X 标签多了要关闭旧的。X 排期按钮状态读 `{domDisabled, ariaDisabled, label}`，仅拒绝 `domDisabled===true || ariaDisabled==='true' || !label`。TikTok `button` 文本用中文界面；界面变英文要同步选择器。
- Windows Task Scheduler：
  - Name `Wokwise Daily Social Scheduler`，State Ready；action `C:\dev\.nodejs\node.exe` arguments `"E:\Font-End-Projects\Github-Projects\will.iam\scripts\social\daily-with-alert.mjs"`（2026-12-24 15:01 起；之前是 `daily.mjs`），WorkingDirectory = repo；Trigger Daily 10:30；Principal `wzf` interactive limited；AllowStartIfOnBatteries / DontStopIfGoingOnBatteries / StartWhenAvailable / MultipleInstances IgnoreNew / 30m limit。
- 2026-12-25 事件（历史）：09:43 任务被删除（事件 141），已从备份恢复为 `daily-with-alert.mjs`；10:48 首次补跑撞上 `NO_EXTENSION`，TikTok 未排、X pending，失败邮件因 `Connection timeout` 未送达（LastTaskResult=1）；15:57 手动补排 ep12 两平台，15:58:51 任务幂等运行成功，`LastTaskResult=0`、`NextRunTime=2026-12-26 10:30:00`。state 到 ep12、lastCompletedRunDate=2026-12-25。10:30 trigger 未改：只负责领取/预约下一集，真正发布时间看 queue/state 的 08:00 / 04:00；详见 §5.2 / §5.8.1 / §5.10。最新一次运行（12-28 TikTok 超时并补齐）见 §5.14。
  - 前提：电脑开机联网、`wzf` 登录、Edge 登录、**美国 VPN**。若某天 10:30 没跑：当天下一集不会自动排，后续手动 `node scripts/social/daily.mjs` 只往前排**一集**，不会一次补多天。已由平台排好的帖子不受本机关机影响，平台定时发布。

### 5.2 当前状态（截至 2026-12-29 10:46）
`social/state.json`（已提交）中：

| 集 | slug | scheduledFor | TikTok | X |
|---|---|---|---|---|
| 01 | `tomato-egg-3-habits` | 2026-12-16 | scheduled 10:10，id `7719714219142171917` | scheduled 10:15 |
| 02 | `egg-fried-rice-3-habits` | 2026-12-17 | scheduled 10:10 | scheduled 10:15 |
| 03 | `garlic-broccoli-bright` | 2026-12-18 | scheduled 10:10，confirmation `2026-12-18` | scheduled 10:15，confirmation `将于 2026年12月18日周五 上午10:15 发布` |
| 04 | `hand-torn-cabbage-charred` | 2026-12-19 | scheduled 10:10，confirmation `2026-12-19` | scheduled 10:15，confirmation `将于 2026年12月19日周六 上午10:15 发布` |
| 05 | `scallion-oil-noodles-slow` | 2026-12-20 | scheduled 08:00，confirmation `2026-12-20` | scheduled 04:00，confirmation `将于 2026年12月20日周日 上午4:00 发布` |
| 06 | `tomato-tofu-soup-twenty` | 2026-12-21 | scheduled 08:00，confirmation `2026-12-21` | scheduled 04:00，confirmation `将于 2026年12月21日周一 上午4:00 发布` |
| 07 | `seaweed-egg-drop-ribbons` | 2026-12-22 | scheduled 08:00，confirmation `2026-12-22` | scheduled 04:00，confirmation `将于 2026年12月22日周二 上午4:00 发布` |
| 08 | `cucumber-wood-ear-crisp` | 2026-12-23 | scheduled 08:00，confirmation `2026-12-23` | scheduled 04:00，confirmation `将于 2026年12月23日周三 4:00 发送`（人工补排） |
| 09 | `mapo-tofu-glossy` | 2026-12-24 | scheduled 08:00，confirmation `2026-12-24` | scheduled 04:00，confirmation `将于 2026年12月24日周四 4:00 发送` |
| 10 | `home-braised-tofu-golden` | 2026-12-25 | scheduled 08:00，confirmation `2026-12-25` | scheduled 04:00，confirmation `将于 2026年12月25日周五 4:00 发送`（人工补排） |
| 11 | `steamed-sea-bass-pure` | 2026-12-26 | scheduled 08:00，confirmation `2026-12-26` | scheduled 04:00，confirmation `将于 2026年12月26日周六 4:00 发送` |
| 12 | `pepper-pork-stir-fry` | 2026-12-27 | scheduled 08:00，confirmation `2026-12-27` | scheduled 04:00，confirmation `将于 2026年12月27日周日 4:00 发送` |
| 13 | `shrimp-scrambled-eggs-silky` | 2026-12-28 | scheduled 08:00，confirmation `2026-12-28` | scheduled 04:00，confirmation `将于 2026年12月28日周一 4:00 发送` |
| 14 | `fish-fragrant-eggplant-yuxiang` | 2026-12-29 | scheduled 08:00，confirmation `2026-12-29` | scheduled 04:00，confirmation `将于 2026年12月29日周二 4:00 发送` |
| 15 | `red-braised-pork-belly` | 2026-12-30 | scheduled 08:00，confirmation `2026-12-30`（10:30 首次超时，10:35 手动重试） | scheduled 04:00，confirmation `将于 2026年12月30日周三 4:00 发送`（10:35 手动重试） |
| 16 | `potato-beef-stew-one-pot` | 2026-12-31 | scheduled 08:00，confirmation `2026-12-31` | scheduled 04:00，confirmation `将于 2026年12月31日周四 4:00 发送` |

- `lastCompletedRunDate: "2026-12-29"`；`completedRunDate`：ep3 12-16、ep4 12-17、ep5 12-18、ep6 12-19、ep7 12-20、ep8/ep9 12-22、ep10 12-23、ep11 12-24、ep12 12-25、ep13 12-26、ep14 12-27、ep15 12-28、ep16 12-29。ep1/2 没有 `completedRunDate`。ep8 TikTok 由 12-21 10:30 自动排，ep8 X 因旧选择器失败后于 12-22 人工用 X 新 UI 补排；ep10 TikTok 由 12-23 10:53 补排，X 因 picker 超时后于当日人工补排；两次都校准 state 后才记 completed。ep11 由 12-24 10:30 的 Windows 任务自动完成全流程；ep12 由 12-25 手动重试补排两个平台（见 §5.8.1）；ep13 由 12-26 10:30、ep14 由 12-27 10:30 的 Windows 任务自动完成全流程（见 §5.12 / §5.13）；ep15 由 12-28 10:30 的 Windows 任务启动，但 TikTok 上传超时，10:35 手动重试 partial 路径后两平台成功（见 §5.14）；ep16 由 12-29 10:30 的 Windows 任务自动完成全流程（见 §5.18）。
- **2026-12-18 发布时段调整**：从 ep5 起 TikTok 北京时间 08:00、X 04:00（queue/state 顶层 `tiktokTime` / `xTime`），ep1–4 已原生预约的历史时间不改。换算和理由见 §5.4。
- 脚本不会把平台实际发布状态回写（仍是 `scheduled`）。12-16 约 10:52 曾人工打开公开主页确认 ep1 在 TikTok 和 X 都真实可见；此后未逐条复核 ep2–10。若用户问“发了吗”，请打开 `https://www.tiktok.com/@will_iam_51`（需登录的 Edge 才能看到预约遮罩）与 `https://x.com/will_i_am_51` 实际核对；不要只读 state 断言已发布。
- 2026-12-18 09:11 从 TikTok Studio 内容管理页只读看到 ep5 行 `12月20日 8:00 (GMT+8) Shanghai`；X 排期确认 toast 为 `将于 2026年12月20日周日 上午4:00 发布`。TikTok 脚本曾因 UI 时间字符串不补零先记 failed，人工核实真实已排后校准 state 并只补 X；**以后遇 verification timeout 先人工核实，不能直接重跑 TikTok 预约**。详见 §5.4。
- `social/out/<slug>/final.mp4` 现有 ep1–16（ep15 由 12-28 10:35 手动重试渲染，6,954,615 B；ep16 由 12-29 10:30 自动渲染，6,557,594 B）；ep4–16 尚未做人眼逐集静帧视觉 QA。只读 `--plan` 现返回 exit 2 / QUEUE EXHAUSTED（16 集全部 scheduled，无下一个待渲染）。`social/out` 与 `social/logs` 被 gitignore。
- **赛季排期已满**：ep1–16 分别排在 2026-12-16–2026-12-31，全部两平台状态为 scheduled（ep1–4 保留历史 10:10 / 10:15，ep5 起 TikTok 08:00 / X 04:00）；队列已空。不要为测试重跑 daily；若要续季，先新增 episode JSON 和 queue。

### 5.3 接手后建议做/不要做
- 先只读检查：`git status`、`node scripts/social/daily.mjs --plan`、`Get-ScheduledTaskInfo -TaskName 'Wokwise Daily Social Scheduler'`、看 `social/logs/<date>.log`。
- **不要为了“测试”跑无 `--plan` 的 daily**：今天已完成后会幂等跳过，但未来日期/清理 state 可能提前消耗队列或造成重复风险。只在确实要排下一集或排错需重试时运行 daily。
- 建议继续抽检静帧（特别 ep4/ep6/ep14 等长标题或长步骤文案）：`node scripts/social/render-video.mjs social/episodes/004-hand-torn-cabbage.json --stills`，看 `social/out/hand-torn-cabbage-charred/stills/*.jpg` 是否有换行溢出/截断。目前 ep1–10 已出片并预约（ep4–10 由每日任务自动渲染，尚未做人眼静帧 QA）；ep1 TikTok 首次上传的 caption 校验后来改为正规（之前 `type` 写入失败，已修，后续 ep2/3 成功）。如发现版式问题，修 `social/video.css`/JSON 后重新 `--stills`，并注意**已排期的不要重发**。
- 若要延长赛季：新增 episode JSON（必须 `slug`、5 scenes、`posts.tiktok/x` 长度限制、`narration`、`captions`），把 `{episode,slug,title,file}` 加到 `social/queue.json`；`pnpm run test:social` 会检查有序、唯一日期、长度、state 引用等；`state.json` 不要手动伪造 scheduled。可直接复制下一集改，或参考 `scripts/social/author-season.mjs`（生成 003–016 的脚本）。
- 2026-12-18 例外：TikTok 已真实预约但 waitUntil 超时后 state 记 failed；先到平台内容管理页确认 ep5 实际存在，才把该平台 state 校正为 scheduled 并只重跑 X。绝不可凭空伪造 scheduled。
- 若某天任务失败：先查 `social/logs/YYYY-MM-DD.log` + `social/state.json` 的 `failed`/`error`。修复后重跑 `node scripts/social/daily.mjs`（同一天会优先 partial；如 lastCompletedRunDate 已是今天且无 partial 才幂等跳过）。若 state 已有某平台 `scheduled` 而实际平台没排上，需人工去平台核实/清理后再改 state，避免错漏。
- **verification timeout 先人工核实再决定**：日志若是 waitUntil/内容管理器验证超时，先去平台内容管理页确认真实是否已排；已排则只校正 state 并重跑 partial（会跳过已 scheduled 的平台），不要整集重排，否则可能重复预约。
- 不要删除 `social/state.json` 或 `scripts/social/`；不要 force push / reset；不要改动已上线 DNS/Vercel/GitHub 设置。
- 若平台出现验证码/风控/登录失效：停止自动化，告知用户手动完成；不要尝试绕过验证码。
- `social/logs` 与 `social/out` 不入库是刻意的；新内容只提交 JSON/queue/state/脚本/文档（`state.json` 是运行状态账本，仍在本仓库跟踪）。

### 5.4 发布时段评估与调整（2026-12-18）

- 用户问是否挪到美东凌晨 1 点并授权评估+修改。结论：**不选凌晨 1 点**。公开 2026 汇总：TikTok 工作日当地 6–9 PM 较强、凌晨 12–6 点多建议避开（Omnisocials: https://omnisocials.com/best-time-to-post-on-tiktok）；X 的较强窗口为当地 12–6 PM（Sprout Social: https://sproutsocial.com/insights/best-times-to-post-on-twitter/）。账号自己的 TikTok 7 天观看 69、观众 0，后台“12/16 3–4am 最活跃”样本太小，未采信。
- 原北京时间 10:10/10:15 = 美东冬季前一日 21:10/21:15（美西 18:10），太晚。新值 `tiktokTime: "08:00"`、`xTime: "04:00"`（Asia/Shanghai，queue.json 和 state.json 顶层）：冬季 TikTok = 美东前日 19:00 / 美西 16:00，X = 美东前日 15:00 / 美西 12:00；夏令时后同北京时间分别变美东 20:00/16:00（美西 17:00/13:00），仍处晚/下午窗口。`scheduledFor` 始终是北京时间日期。
- ep1–4 已原生预约的历史时间和 confirmation 不改；从 ep5 起新槽。`daily.mjs` fallback 改 08:00/04:00；`tests/social/automation.test.mjs` 加新槽、legacy 三集旧槽、零填充/内容管理器时间格式回归。
- Windows 任务每日 10:30 的 trigger 未改；它只是领取下一集并渲染/预约的作业时间，预约成功后平台自主定时发布。本次仅更新 task Description（原描述还写 10:10/10:15），用 Schedule.Service COM 注册（Set-ScheduledTask -Description 参数不存在）。XML 备份/改后在 ignored `social/logs/scheduled-task-backup-2026-12-18.xml`、`scheduled-task-after-2026-12-18.xml`。
- 实跑（手动 `Start-ScheduledTask`）：ep5 两次撞 UI 格式后成功。TikTok 时间选项 aria-label 用补零（`Hours 08` / `Minutes 00`），原代码直接插小时只对 10 等两位数有效；用 `timeOptionLabel` 修。提交后内容管理器显示不补零（`12月20日 8:00 (GMT+8) Shanghai`），waitUntil 等的 `08:00` 超时导致 state.failed；去内容页只读确认已排后按实际改 state.tiktok 为 scheduled，再重跑只排 X。用 `tiktokClockLabel` 兼容不补零显示。最终日志：`DONE episode 5: TikTok 2026-12-20 08:00 GMT+8 · X 2026-12-20 04:00 GMT+8`，task LastTaskResult 0，lastCompletedRunDate=2026-12-18。
- `node scripts/social/daily.mjs --today=2026-12-18 --plan` 输出 next ep6 `tomato-tofu-soup-twenty` → 2026-12-21，TikTok 08:00 / X 04:00 pending，render=true。

### 5.5 X 主页改版与内联排期适配（2026-12-22）

- 12-21 与 12-22 的 10:30 自动任务连续失败，日志报 `Timed out waiting for X home or compose`：TikTok 已排 ep8、X 未排。旧代码等 `SideNav_NewTweet_Button` / dialog `tweetTextarea_0`，X 已改为主页内联 `[data-composer="v1"] textarea` + `预排期帖子` 日历弹层；不是登录或网络失效。
- 12-22 人工在 X 新 UI 补排 ep8（2026-12-23 04:00，confirmation `将于 2026年12月23日周三 4:00 发送`），把 state 的 ep8.x 从 failed 校准为 scheduled，并补 `completedRunDate`/`lastCompletedRunDate` = 2026-12-22；再用 `node scripts/social/daily.mjs --today=2026-12-22` 走新代码补排 ep9（TikTok 2026-12-24 08:00、X 2026-12-24 04:00）。日志 `DONE episode 9: TikTok 2026-12-24 08:00 GMT+8 · X 2026-12-24 04:00 GMT+8`。
- 从 X 预约列表只读核对：仅 ep8、ep9 两条且各一次，无重复预约。
- 代码：`scripts/social/publishers.mjs` 新增 `xCalendarLabel(date)` 与 async `scheduleXInline(browser, { tabId, text, date, time, log })`；`scheduleX` 的 readiness 加入内联 textarea，有则走新流程，否则保留旧路径。新流程用原生 textarea setter + input，选日期、设时间并验证选中槽不补零，等 `将于 ... 发送` 指示条，提交后等 textarea 清空及 toast `你的帖子将在 ... 发送`。`tests/social/automation.test.mjs` 新增日历 label 单测（共 6 tests）。`pnpm run test:social` 6 pass；`node --check scripts/social/publishers.mjs`、`pnpm run typecheck`、`pnpm run lint` 均 exit 0（lint 仍 11 warnings / 5 infos）。
- 失败尝试的残留：两次失败在 X tab 1902454560、1902454562 留下未发草稿；关标签时 Edge 弹 `是否离开网站?`，`tabs close` 超时 32s（`browser.closeTabs` 吞错）。已确认不是已有预约后，清空草稿并关闭这两个 tab；Wokwise 无残留标签。尚未加自动清空草稿的防泄漏逻辑，后续可考虑。
- 以上是 2026-12-22 时点。2026-12-23 补排后已 `LastTaskResult=0`，下一次自动运行 2026-12-24 10:30；详见 §5.8。

---

### 5.6 无 Cookie 数据、搜索入口与 UTM（2026-12-22）

- 用户已同意并追问落实 2026-12-22 四项增长建议。**第 1 项（Analytics + UTM）与第 2 项（robots/sitemap）本轮已落地**；第 3 项等约一周真实数据后再选一个 CTA/入口实验；第 4 项保持现有排期到 2026-12-31，不扩第二季。
- **Vercel Web Analytics**：在 Vercel 项目 `will1989/wokwise` → Analytics 选 Hobby（Included in your plan）开启，不是 Pro。Hobby 含 50,000 events/月、30 天历史、无 Custom Events、无 UTM Parameters 报表；超额不收费但会暂停采集。统计是无 Cookie 聚合 page views（通过 request 哈希识别，单日重置），不跨站、不画像。**启用前的 demo 数据（Visitors 13,274 等）绝不能引用**。
  - `@vercel/analytics@2.0.1` 已在 dependencies。`src/routes/__root.tsx` 在 `<Scripts />` 前渲染裸 `<Analytics />`（不传 route prop），让官方脚本自动记初始 pageview 并跟 pushState/popstate 的客户端 route change。dev 模式加载 debug 脚本，只在 console 打 `[view]`、不发请求（localhost 测试不会污染生产）。
  - 只测 page views。课程完成是同一路由里的 localStorage 状态，不会触发 pageview；Hobby 没有 Custom Events，所以目前不能从它得到“首页→课程→完成”的转化漏斗或 UTM 来源归因。UTM 链接留作后续（升级或自建）归因；**不能宣称 Hobby 已有来源/转化报告**。
- **搜索入口**：新增 `src/school/discovery.ts`（当前 `SITE_PATHS` 41 个 trailing-slash 路径，2026-12-22 当时 40 个 + `renderDiscoveryFiles` 调 `src/seo.ts` 的 renderRobotsTxt / renderSitemapXml）和 `scripts/generate-discovery.mjs`，生成 committed `public/robots.txt`、`public/sitemap.xml`；`pnpm run generate:discovery` 可重建。dev 与两种 static export 都从 public 自动提供。sitemap 在 2026-12-22 当时含 40 个 `<loc>`（19 菜 + 6 课 + index + cook + pantry + my-kitchen + heritage index + 8 heritage + feedback）；2026-12-25 增菜后现为 41 个（20 菜），见 §5.11。**Google Search Console 已提交成功（40 个 URL）；Bing Webmaster 已通过 GSC 导入验证（Owner）并成功处理同一 sitemap（40 URL）；IndexNow 也返回 202（40 URL）。**
- **UTM**：`scripts/social/links.mjs` 的 `trackedRecipeUrl(recipe, source)` 产出 `https://youandme.pub/cook/<slug>/?utm_source=x|tiktok`；`xCharacterCount(text)` 按 X 的 t.co 每条链接固定 23 字符计算 280 上限。`scripts/social/author-season.mjs` 已用上述 helper；**16 份本地 episode JSON 的 X/TikTok 链接统一重生成**（canonical recipeUrl 未改）。ep1–9 已在平台预约，平台上的文案仍是旧的无 UTM 链接，state 不改；**首个带 UTM 上线的是 ep10（2026-12-25）**。不要重排 ep1–9。
- 验证（2026-12-22）：`pnpm run test:app` 27 pass / 0 fail；`pnpm run test:social` 7 pass；`pnpm run test:e2e` 18 pass（约 1.2 分钟，新增 Analytics 挂载 + robots/sitemap 冒烟测试）；`pnpm run typecheck`、`pnpm run lint`、`pnpm run build`、`git diff --check` 均 exit 0（lint 仍是既有 11 warnings / 5 infos）；`build:pages` 和 `build:vercel` 均 Prerendered 40 pages / Exported 41 HTML files，产物含 robots.txt 与 40 个 `<loc>` 的 sitemap。dev 实测 `<Analytics />` 脚本加载，初始和客户端导航各发一次 `[view]` 调试日志。
- **已上线验证**：`3d6bc29` push 后 GitHub CI / Deploy to GitHub Pages 均 success，Vercel Production 与 GitHub Pages deployment 均 success。Live `https://youandme.pub/robots.txt` 200（151 B）、`/sitemap.xml` 200（3062 B，40 个 `<loc>`）、`/_vercel/insights/script.js` 200。普通 Chrome 里打开首页再点 `/learn` 看到两个 `/_vercel/insights/view` fetch 均 200；随后 Vercel Analytics 显示真实数据（不再是 demo）：Visitors 1、Page Views 2，Pages `/` 1 与 `/learn` 1，United States 100%、Desktop 100%、Windows 100%，Referrers/UTM 无数据。**这是本次验收浏览自己的访问，不能当作自然流量。**

- **Google Search Console（完成）**：2026-12-22 用 HTML file 验证 URL-prefix property `https://youandme.pub/`，验证成功（Ownership verified）。验证文件 `public/google98a3de22e9cbcf3d.html` 含 `google-site-verification: google98a3de22e9cbcf3d.html`（54 B，commit `461963b`；e2e 断言 200 且 trim 后精确匹配）。已提交 `https://youandme.pub/sitemap.xml`：GSC 状态 **成功**，上次读取 2026-12-22，**已发现网页 40**，视频 0。首次提交后列表缓存短暂显示“无法抓取 0”，详情已显示成功、40 网页；用 `navigate action:"reload"` 刷新后列表为成功。Googlebot 与 Bingbot UA 直接请求 robots.txt (151 B) / sitemap.xml (3062 B) 均 200。GSC 概览提示约 1 天后出数据，2026-12-22 当时暂无 performance / 网页索引覆盖；**验证 HTML 文件要保留**。Chrome tab `1902454918` 停在 GSC 站点地图成功页。
- **Google Search Console 首次曝光（2026-12-23 18:03 复查）**：效果报告（3 个月筛选选中，但当前只显示 2026-12-21 一天；上次更新约 3.5 小时前）总点击 **0**、总展示 **5**、CTR **0%**、平均排名 **20.8**。网页：`/learn/heat/` 3 次展示、`/learn/rhythm/` 2 次展示，均 0 点击；可见查询 `how to fry rhythm`、`wok heat` 各 1 次展示（表格只列这 2 条；GSC 查询表不覆盖全部展示，不能把 1+1 当总展示）。**网页索引编制报告仍显示“正在处理数据，请过 1 天左右再来查看”，尚无已收录数**；站点地图 12/23 仍为成功，上次读取 2026-12-23，已发现网页 40、视频 0。**曝光不等于访问或点击，尚未确认已收录。** 12/24 18:00 已设 GSC 索引复查提醒；下次结合索引与 Analytics 复盘。
- **Google Search Console 2026-12-24 18:02–18:08 复查（索引报告已出数）**：`网页索引编制` 报告不再显示“正在处理数据”，上次更新 2026-12-21。「所有已知网页」归类 **已编入索引 12、未编入索引 7（2 个原因）**。已编入索引：`/`、`/learn/`、`/cook/`、`/pantry/`、`/my-kitchen/`、`/cook/tomato-egg/` 及全部 6 个课程页（`/learn/aromatics/`、`/learn/heat/`、`/learn/rhythm/`、`/learn/balance/`、`/learn/soy/`、`/learn/setup/`）。未编入索引：① **网页会自动重定向 4 个**（`/learn/aromatics`、`/learn/heat`、`/learn/rhythm`、`/cook`，均是无尾斜杠 URL，预期重定向到 canonical 尾斜杠版本，来源“网站”）；② **已抓取 - 尚未编入索引 3 个**（`/cook/potato-beef-stew/`、`/cook/home-braised-tofu/`、`/heritage/millet-pumpkin-porridge/`，均 12/22 抓取，来源 Google 系统；只按报告记录，不能推断质量差或已解决）。报告归类 12+7=19 个已知网页，与 sitemap 的 40 个已发现 URL 不是同一口径，页面未解释差异。效果报告（3 个月筛选，上次更新约 3 小时前，图表覆盖 2026-12-21 至 12-22）：**总点击 0、总展示 9、平均 CTR 0%、平均排名 14.8**；分日 12/22 0 点击/4 展示，12/21 0 点击/5 展示（12/21 与 12/23 时相同）。网页维度：`/learn/rhythm/` 0/4、`/learn/heat/` 0/3、`/learn/soy/` 0/1、`/learn/setup/` 0/1（合计 9）；可见查询 `how to fry rhythm` 0/2、`wokwise` 0/1、`wok heat` 0/1（查询表只显示 3 行，合计 4 不是总展示）。**展示不是访问或点击，尚无搜索点击；本次未复查 sitemap（上次 12/23 成功 40 URL）。** 下一次用现有 12/29 12:00 复盘提醒结合 Analytics 看，不急着改站点或文案。
- **IndexNow → Bing URL 通知（2026-12-22）**：`public/76324cc5afb9091ad33f79e18bb25133.txt` 是 32 hex IndexNow key（文件内容与文件名一致，32 B），e2e 断言 200 且内容精确匹配，build:vercel 已确认随站点发布；key 文件不是秘密。上线后向 `POST https://api.indexnow.org/indexnow` 发送 host `youandme.pub`、keyLocation 与线上 sitemap 的 40 个 canonical URL，返回 **HTTP 202 Accepted**（URL received；key validation pending）。**202 只表示已收到，不能写成已收录。**
- **Bing Webmaster Tools（完成，2026-12-22 15:05）**：用户完成 Google 手机验证授权后重开 tab `1902454932`，成功登录 Bing Webmaster。登录选择层是 closed shadow DOM（snapshot 读不到内部项）：viewport 1912×987，截图 1147×592 是 0.6 倍，要按截图坐标 × 1/0.6 点 CSS 坐标（登录后选择 Google 的坐标 x=933,y=532）。从 Google Search Console 导入：页面列出 2 个已验证网站（global-resource-express 与 youandme.pub），只保留 youandme.pub 的勾选（用 eval 取消 `#row127-0-checkbox`），再点弹层最下方“导入”。POST `/webmasters/api/site/AddGSCSites?offsetHour=-6` 返回 `{"VerifiedSites":["https://youandme.pub/"],"UnverifiedSites":[]}`；usersites 确认 `youandme.pub` Owner、`IsVerified:true`、`VerificationMethod:18`、GSCEmail `zfw1989@gmail.com`、First/LastSuccessfullyVerified `2026-12-22T07:05:00.3060406Z`。Bing 网站地图显示：已知网站地图 1、错误 0、警告 0、已发现总 URL 40；`https://youandme.pub/sitemap.xml` 状态 **成功**，上次提交/爬网 2026-12-22。搜索性能页要求 48 小时（约 12/24 15:05 后）再看，暂无收录/展示数据。URL 检查 `https://youandme.pub/` 显示 **已发现但未爬网 / 该 URL 无法在必应上显示**（发现时间 2026-12-15）；“实时 URL”测试 15:08 显示“我们可以获取此 URL 的内容，但无法处理”，HTTP 200、text/html、Vercel、br，HTML 标签页空白；独立 fetch 也未见 noindex/robots（但 head 当前无 `<link rel="canonical">`）。已点“请求编制索引”并成功提交（今日剩余配额 100 URL）：**这只是请求，不等于已收录**；此警告原因未定，48h 后复查 Search Performance / URL Inspection，必要时提交 Bing Webmaster Support。`huashu-chrome__reload` 是重载共享扩展，不是页面刷新；以后用 `navigate({action:"reload"})`。
- **Bing 2026-12-24 15:17–15:22 复查（canonical 上线后）**：Search Performance 已可查看（不再提示等 48 小时）；当前选中「3 月」，显示总点击 0、总展示 0、平均 CTR 0%、数据日期 December 21, 2026，关键词表「无可用数据」。URL Inspection 的「必应索引」仍是已发现但未爬网 / 该 URL 无法在必应上显示（发现时间 15 Dec 2026）；但 15:21 的「实时 URL」结果已从 12/22 的“能获取内容但无法处理”变为 **该 URL 可以由必应编制索引**（“只要该页面通过了质量检查，并且必应对其进行了索引编制，它就可以显示在必应搜索结果中”）。同一结果报告 1 个 SEO/GEO 问题：**Meta Description 太长或太短**（1 个实例）；首页 description 现为 185 字符（`src/school/pageMeta.ts:33-36`），尚未改。结论：canonical/og:url 修复后实时抓取判定已恢复，但仍未确认被爬或收录；等 Bing 重爬，12/29 再复查，仍“已发现但未爬网”则找 Bing Webmaster Support，并评估缩短首页 description。今天未重复点“请求编制索引”（12/22 已成功提交），也未改 `social/state.json`。Bing 新首页是 `/webmasters/home?siteUrl=...`，旧 `/webmasters/overview` 显示“未找到任何页面”。

### 5.7 已设的后续复查提醒（2026-12-22）

用户说“你自己安排好，别误事儿就行”后，已用 DSH `schedule_create` 建了这些复查提醒（target 均为 this_session）。早先的 12/23 GSC、12/24 Bing、12/24 GSC、12/29 周复盘、12/31 前社媒每日 10:45 提醒，以及 **2027-01-01 11:00 赛季收尾**均已触发并 ended。**2027-01-01 11:15 再查 `schedule_list`：active 2 条——Pinterest 每日 11:30 验收（今天 11:30 下一次，至 1/6）、2027-01-05 12:00 数据复查。**要改后续计划时用 `schedule_list` 重新确认。
（12/28 已加入 Pinterest 验收提醒；2026-12-29 12:17 新加 1/5 复查提醒；2027-01-01 11:15 赛季收尾复盘时复核，见 §5.25。）

- 每日 10:45（12/23–12/31，共 9 次）社媒排期与收录监控：`schedule-4b9f7b29-967c-4fdc-945f-94cf66f02563`。确认当天 10:30 Windows 任务是否成功、state/log 和两平台状态；失败只补失败平台，禁止重排已 scheduled 的帖子。 **2026-12-31 10:45 已触发并 ended。**
- 12/23 18:00 GSC 收录复查：`schedule-d4e20d0f-3124-4ddd-8ca8-a0e2ae51e636`。
- 12/24 15:10 Bing 索引异常复查：`schedule-c622f122-1e15-4729-9e27-1cd80ecac7df`。
- 12/24 18:00 GSC 索引复查（12/23 效果已有首批 5 曝光但索引报告仍处理中；另 12/24 15:10 Bing 复查）：`schedule-73e5c35d-e75e-4e51-b6e0-88be3d0bcac6`。 **已于 2026-12-24 18:02–18:08 执行并出数（见 §5.6）；提醒已 ended。**
- 12/29 12:00 一周数据复盘与实验选择：`schedule-24b42e09-c6be-48dc-8ae7-81451db2a142`。 **已于 2026-12-29 12:00 执行（§5.20）；提醒已 ended。**
- 2027-01-01 11:00 赛季收尾与续季评估：`schedule-e7010165-3af4-462e-928d-cd36bb446b57`。 **2027-01-01 11:00 已触发并 ended；结论与数据见 §5.25。**
- 2027-01-05 12:00 首周后中间数据复查（预注册 CTA 实验门槛）：`schedule-3c03b525-86e3-4349-b8ef-0088d21cf3f0`。按 §5.20 读完整日 Vercel 等数据，只有达到门槛才实施唯一候选：零进度首页主 CTA 改为 `How hot should a wok be?` → `/learn/heat/`，保留 Continue Lesson 和 cook 次 CTA；否则继续观察。指标、观察窗、护栏与回退见 §5.20 和 review-2026-12-29.md。
- 每日 11:30（2026-12-29 至 2027-01-06，共 9 次）Pinterest 发布验收：`schedule-4464ad7a-6d13-446d-91fe-8ff2e6276211`（You & Me Kitchen Pinterest 每日发布验收）——**2027-01-01 11:15 复查时仍 active，下一次为今天 11:30**。读 `Get-ScheduledTaskInfo -TaskName 'You and Me Kitchen Daily Pinterest Scheduler'`、`pinterest/logs/YYYY-MM-DD.log` 与 `pinterest/state.json`，确认当天应发 1 张已写 `published` + `pinUrl`；pending 时绝对不重按发布，具体边界见 §5.17；不能改 `social/state.json`。

这些 DSH 提醒只在 Host 运行时投递；若停机，只补最近一次。真正的每日预约仍由 Windows 任务 `Wokwise Daily Social Scheduler`（每天 10:30）独立执行，DSH 提醒只负责复查/修复；不要把它们当发布器。 Pinterest 的实际发布由 Windows 任务 `You and Me Kitchen Daily Pinterest Scheduler`（每天 11:00）独立执行；11:30 的提醒同样只做验收。

### 5.8 12-23 排期事故与修复（2026-12-23）

- 10:45 每日提醒发现 Windows 10:30 任务 LastTaskResult=1、没有 `social/logs/2026-12-23.log`，state 仍停在 12-22 / 9 集。手动用 node 复现 `Error: Cannot find module '@modelcontextprotocol/sdk/client/index.js'`：旧 HUASHU_HOME 指向的 npx 缓存已被清空，daily 在写日志前就失败。修法：`huashu-chrome@1.4.2` 固定为 devDependency；`browser.mjs` 的 HUASHU_HOME 默认改为仓库 `node_modules/huashu-chrome`，并用 `realpathSync()` 解析 pnpm junction 后再 `createRequire`。修后 `node scripts/social/daily.mjs --plan` exit 0，目标 ep10 `home-braised-tofu-golden` → 2026-12-25。
- 首次手动 Start-ScheduledTask：渲染出 ep10 final.mp4（6,085,798 B），TikTok 成功（2026-12-25 08:00，confirmation `2026-12-25`）；X 随后报 `Error: X post is too long: 289 > 280`。这是守卫误用了 raw text.length：X 按 t.co 权重计，ep10 用 xCharacterCount 是 255。已改为用 xCharacterCount，新增 fake-browser 单测确认 289 raw（加权 ≤280）会进入排期路径，而真实加权 >280 被拒。**TikTok 已 scheduled，没有重排。**
- 再次重试只排 X（TikTok skip），日志在 `scheduleXInline` 等 `[role=dialog] input[type=time]` 处超时：`Timed out waiting for X schedule picker`，此时 composer 文本已填。人工在同一个 tab 重新点“预排期帖子”后 dialog 正常出现，用正常流程把 X 排到 2026-12-25 04:00（confirmation `将于 2026年12月25日周五 4:00 发送`）。只读确认“预排期的帖子”列表只剩 ep9（12-24 04:00）与 ep10（12-25 04:00）各 1 条，ep10 文案带 `utm_source=x`；**不要重排**。
- state 已按平台实际确认校准：ep10.x = { status: 'scheduled', date: '2026-12-25', time: '04:00', confirmation: '将于 2026年12月25日周五 4:00 发送' }，ep10.completedRunDate = '2026-12-23'，state.lastCompletedRunDate = '2026-12-23'。ep1–10 两平台 all scheduled，日期不重复。
- 代码修复：新增 `export async function ensureXSchedulePickerOpen(browser, tabId, log = () => {})`（在 `scripts/social/publishers.mjs`），最多 3 次：已有 time input 直接返回；有 dialog 没 time input 报错；无 dialog 才重新点按钮并 waitUntil 10s。失败才重试（并先重查 dialog，避免把迟到打开的 dialog 关掉）；`scheduleXInline` 改用它。`tests/social/automation.test.mjs` 新增 `X schedule picker opening retries a missed click without closing a late dialog`，最终 test:social 9 pass/0 fail，lint 11 warnings/5 infos 仍 exit 0，typecheck exit 0（生成后还原 src/routeTree.gen.ts）。
- 恢复验证：11:03:42 手动 Start-ScheduledTask 时已经完成，日志幂等 `Already completed a daily run for 2026-12-23; nothing to do.`，`Get-ScheduledTaskInfo` LastTaskResult=0、NextRunTime 2026-12-24 10:30:00，下次 `Next: episode 11 … steamed-sea-bass-pure → 2026-12-26`；没有新增预约。
- **留给用户的 X 草稿**：补排过程中留下的 X tab 1902455133 后来出现了用户自己的未发草稿（起头“2026年快要结束了，…”），不是自动化残留。不要清空、关闭或操作这个 tab；其他用户标签同理。
- **2026-12-24 10:30 自动运行成功**：LastRunTime 10:30:01、LastTaskResult=0，NextRunTime 2026-12-25 10:30:00；`social/logs/2026-12-24.log` 记录 `Next: episode 11 … steamed-sea-bass-pure → 2026-12-26`、Rendered final.mp4 6,881,210 bytes、TikTok `scheduled` 08:00、X `scheduled` 04:00、`DONE episode 11`（02:32:37Z）。state 已写 ep11，lastCompletedRunDate=2026-12-24；这是修复后的第一次无人值守自动成功，未重排任何已预约平台。

### 5.8.1 12-25 计划任务被删除、NO_EXTENSION 与 ep12 补排（2026-12-25）

- 10:45 每日提醒核查：`Get-ScheduledTaskInfo` 报任务不存在，`social/logs/2026-12-25.log` 不存在，state 仍停在 12-24 / 11 集。TaskScheduler Operational 日志：**12/25 09:43:07 事件 141，由 TECH\wzf 删除任务** `\Wokwise Daily Social Scheduler`；09:44:47 系统启动。不是 daily 脚本报错；日志没有说明删除的动因。
- 恢复：读取当天切换告警通道前的备份 `C:\Users\wzf\AppData\Local\Wokwise\backups\Wokwise Daily Social Scheduler-2026-12-24-pre-alert.xml`，只把 action 文本改为 `scripts/social/daily-with-alert.mjs`，另存 `...-2026-12-25-restored-with-alert.xml`，用 `schtasks.exe /Create /TN 'Wokwise Daily Social Scheduler' /XML ... /F` 注册成功。Execute `C:\dev\.nodejs\node.exe`，WorkingDirectory 仓库，每日 10:30，StartWhenAvailable=true，30 分钟限制；注册后 NextRunTime 是 2026-12-26 10:30。
- 10:48:16–10:50:51 首次 `Start-ScheduledTask`：先渲染 ep12 `final.mp4`（6,088,577 B，10:49:58），然后 TikTok 报 `tabs failed: [NO_EXTENSION] 扩展没连上桥。...`（10:50:34Z），X 仍 pending；state 记 ep12 TikTok failed / X pending，lastCompletedRunDate 仍 12-24。wrapper 尝试发失败邮件，但日志 `[mail-alert] failure email could NOT be sent: Error: Connection timeout`（10:50:50Z），**邮件未送达**；LastTaskResult=1。10:51 `huashu-chrome doctor` 显示桥 pid 26528 / port 8899 握手正常，扩展已恢复在线（最近连接 10:51:02）。
- 15:57 恢复后 `node scripts/social/daily.mjs --plan` 只读显示 ep12 TikTok failed、X pending、复用已生成的 final.mp4。15:57:46–15:58:43 直接运行 `node scripts/social/daily.mjs`，exit 0：TikTok 丢弃早先未保存草稿并上传，scheduled 2026-12-27 08:00（confirmation `2026-12-27`）；X scheduled 2026-12-27 04:00（confirmation `将于 2026年12月27日周日 4:00 发送`）；日志 `DONE episode 12: TikTok 2026-12-27 08:00 GMT+8 · X 2026-12-27 04:00 GMT+8`。未触碰 ep1–11 或已预约日期/平台；state 两平台 scheduled，lastCompletedRunDate=2026-12-25。
- 15:58:51 再 `Start-ScheduledTask`：日志幂等 `Already completed a daily run for 2026-12-25; nothing to do.`，未新增预约。Get-ScheduledTaskInfo：LastRunTime 15:58:51、LastTaskResult=0、NextRunTime 2026-12-26 10:30；下一集 ep13 → 2026-12-28。

### 5.9 评审修复：页级元数据、CI 与模板清理（2026-12-24）

- 动因：当日 OpenCode 评审指出详情页 title/description 写死、全站缺 canonical、CI 少跑 social/e2e、仓库仍带 a7S 模板死代码。用户批准按顺序处理；本轮只改站点与工程配置，没有改社媒账本、既有排期或平台文案。
- **元数据**：新增 `src/school/pageMeta.ts` 作为 40 个已知页面 head 的唯一数据源。`src/routes/cook.$recipeId.tsx`、`learn.$lessonId.tsx`、`heritage.$heritageId.tsx` 的 route `head` 从各自内容记录取 title 与 description，并输出 canonical、og:url 与 share tags；7 个静态页也使用同一套页面数据。canonical 与 og:url 同为 `https://youandme.pub` 上的绝对、trailing-slash URL。40 页的 title 和 description 各自唯一；未知 recipe / lesson / heritage id 显示 not-found title，且不输出 canonical 或 og:url。
- **测试**：新增 `tests/school/metadata.test.ts`（40 页 title/description 唯一、canonical 与 og:url 一致、三类详情由内容记录派生、unknown id 不广告 canonical）；`tests/e2e/wokwise.spec.ts` 增加详情页 canonical/og:url 测试，现共 19 条。`test:app` 脚本跑 logic + metadata 共 31 条；`tests/media/ts-resolution.mjs` 移到 `tests/ts-resolution.mjs`。
- **CI/文档**：`.github/workflows/ci.yml` 在原有 lint/typecheck/test:app/build/build:pages/build:vercel 之外运行 test:social；随后安装 Playwright Chromium，并以 `PLAYWRIGHT_CHANNEL=chromium` 跑 `test:e2e`。README 两个语言版本改为 31 / 9 / 19 并补 CI 说明，判定已预约集数不再硬编码。GitHub repository description 也从旧的 16 recipes 更新为当前 19。
- **模板清理**：删除 28 个不再引用的 a7S 模板路径（`src/admin`、`src/media`、`src/studio`、`src/legal`、`src/components`、`src/features`、`migrations/`、`media/`、`site.config.json`、`starter.json`、`.dev.vars.example`、Cloudflare 部署脚本与模板文档等）；`src/seo.ts` 只留 robots/sitemap 需要的函数；`vite.config.ts` 去掉模板 globals；`cloudflare.config.ts` 缩成最小无服务 Worker 配置（可选 `pnpm build` 仍通过）；`src/server.ts` 简化。`AGENTS.md` 整篇重写为 Wokwise 专属规则，保留 feedback→software-craft-glossary 的固定流程、local-first、Analytics 限制、Heritage 边界、设计 tokens、每日排期安全纪律与验证命令。
- **验证（2026-12-24 14:15）**：`lint` exit 0（既有 11 warnings / 5 infos）、`typecheck` exit 0、`test:app` 31 pass / 0 fail、`test:social` 9 pass / 0 fail、`test:e2e` 19 passed（约 1.2 分钟）、`build:pages` / `build:vercel` / `build` 均 exit 0。静态导出 40 页 + `404.html` + Google 验证 HTML，共 42 个 HTML；`src/routeTree.gen.ts` 的生成 churn 已还原。
- 后续复查：Bing 已在 12/24 15:21 复查（实时 URL 可编入索引，但索引仍“已发现但未爬网”，见 §5.6）；GSC 已于 12/24 18:02–18:08 复查：已编入索引 12、未编入 7，效果 0 点击 / 9 展示 / 平均排名 14.8（见 §5.6）。下一次 12/29 12:00 结合 Analytics 数据选一个 CTA 实验尚未到点。失败即时告警通道已选定 Gmail、接入并通过真实测试邮件，见 §5.10。

### 5.10 每日任务失败邮件告警（2026-12-24）

- 用户选择邮件通道（m03528）；目标：10:30 Windows 任务**真实失败就发**，成功不打扰，10:45 DSH 复查继续兜底。没有改 daily 的排期逻辑，`social/state.json` 未动。
- Windows 任务 `Wokwise Daily Social Scheduler` 的 action 从 `scripts/social/daily.mjs` 改成 `scripts/social/daily-with-alert.mjs`；Execute 仍为 `C:\dev\.nodejs\node.exe`，WorkingDirectory 仍为仓库，触发时间 / Principal / 设置不变。改前完整 XML 备份在 `C:\Users\wzf\AppData\Local\Wokwise\backups\Wokwise Daily Social Scheduler-2026-12-24-pre-alert.xml`。
- `scripts/social/daily-with-alert.mjs`: 使用原来的 node 和参数 spawn `scripts/social/daily.mjs`，25 分钟子进程超时（先 terminate，5 秒后 SIGKILL）；stdout 继承并写回 stderr 尾部最多 12000 字符。`classifyOutcome`: exit 0 = `success`；exit 2（队列用尽）= `queue-exhausted`，两者不发信；其他包括 signal / timeout / spawn 异常 = `failure`，写一封包含上海日期、退出码/时长、state 摘要与该日日志尾部（6000 字符）的邮件并尝试发送。发送成功在当日 log 追加 `[mail-alert] failure email sent for ... (messageId: ...)`；发送失败也只追加脱敏错误并 console.error，不改原失败退出码。日志读不到也会发信。
- `scripts/social/mail-alert.mjs`: 主题前缀 `Wokwise daily scheduling FAILED`；`sanitizeAlertText` 去 ANSI 并脱敏 cookie / authorization / password / token / api key / secret / bearer；`buildDailyFailureEmail` / `buildTestEmail`；配置 `version:1, account, recipient, passwordDpapi`；密码是 CurrentUser DPAPI 密文，解密走 powershell.exe 的 stdin，不落磁盘明文；Nodemailer SMTP 为 `smtp.gmail.com:465` secure。`node scripts/social/mail-alert.mjs --test` 发测试邮件，缺配置则 exit 1。
- `scripts/social/setup-mail-alert.ps1`: 用 `Read-Host -AsSecureString` 隐藏输入 Google 应用专用密码，去空白并校验 16 位字母数字，DPAPI 加密，无 BOM JSON 写到 `%LOCALAPPDATA%\Wokwise\mail-alert.json`（仓库外）；默认 account/recipient 均 `zfw1989@gmail.com`。需先在 https://myaccount.google.com/apppasswords 创建应用专用密码（要求两步验证）；**绝不能在聊天里发密码或提交该文件**。临时目录 + dummy 密码验证过读写/解密 roundtrip 成功，临时文件已删。2026-12-24 15:25 用户在自己的终端运行 `pnpm run social:setup-alert` 成功，DPAPI 密文配置已写到上述仓库外路径；15:26 用户运行 `pnpm run social:test-alert`，终端输出 `Test email accepted by Gmail for zfw1989@gmail.com (messageId: <37150cad-d355-5ddb-ba7a-f4669c6fa4df@gmail.com>).`。Gmail 已接受测试邮件；没有验证收件箱，也没有记录或引用密码。
- 新增 `tests/social/mail-alert.test.mjs`（10 tests：日期/分类/脱敏/邮件内容、成功与 queue-exhausted 不发信、失败发信并写 log、投递失败保留退出码 7、spawn 崩溃无 log 仍发、缺配置报错、DPAPI roundtrip、transport factory）；`pnpm run test:social` 跑 automation + mail-alert 共 **19 pass / 0 fail**。`pnpm run lint` exit 0（既有 11 warnings / 5 infos）。`node scripts/social/daily-with-alert.mjs --plan` exit 0 且不发信。
- 任务切换后 15:01:49 通过 `Start-ScheduledTask` 跑了一次（当天已完成，安全）：幂等日志 `Already completed a daily run for 2026-12-24; nothing to do.`，LastTaskResult=0、NextRunTime=2026-12-25 10:30:00，未新增预约、state 不变。截至 12/24 真实失败路径仅由单测覆盖；15:26 的 test-alert 测试邮件已被 Gmail 接受，不能声称真实失败告警已端到端投递。
- 本机告警配置已完成：15:25 setup-alert 成功，15:26 test-alert 被 Gmail 接受（见上）。之后真实 daily 失败会尝试即时发信，10:45 DSH 复查仍是兜底。没有为测试重跑 daily，也没有改任何预约。
- **2026-12-25 10:48 真实失败首次触发告警**：因当天 09:43 任务被删除后恢复，10:48 补跑撞上 `NO_EXTENSION`，wrapper 按设计尝试发送失败邮件，但日志 `[mail-alert] failure email could NOT be sent: Error: Connection timeout`（10:50:50Z），这次邮件未送达。不能声称真实失败告警已端到端成功；之后人工补排成功（§5.8.1），失败记录仍在 `social/logs/2026-12-25.log`。后续需核查 Gmail SMTP 连接，10:45 DSH 复查仍为兜底。

### 5.11 新增 Hot Pot Dipping Sauce 菜谱（2026-12-25）

- 用户 m04328 提供英文做法、押韵短视频文案和精简海报文案，要求加入冬季 Hot Pot Dipping Sauce。决定只把它落为第 20 道 cookbook 菜谱，不改 16 集 social queue、不新增短视频预约，也不新建海报前端（站内原本没有海报功能；既有排期按 §5.6 / §5.7 保持到 12/31）。
- `src/school/recipes.ts` 在 `potato-beef-stew` 后追加 id `hot-pot-dipping-sauce`：Hot Pot Dipping Sauce / 火锅蘸料 / 拼音 huǒguō zhànliào / `Hot pot` / tone tomato / level 1 / 5 min / 4 servings / starter false / vegetarian false。9 种配料：toasted sesame oil 3 tbsp、rice vinegar ½ tbsp、oyster sauce 1 tbsp、garlic 1 clove、scallion 1、bird's eye chilies 1–2、cilantro 2 tbsp、toasted sesame seeds 1 tsp、crushed roasted peanuts 1 tbsp。4 步：先拌油醋蚝油，再加入香料与碎料并计时 5 分钟，试味补酸/咸，上桌前拌匀；复用既有 `mise`、`balance`，未增加技法或食材 ID。
- Tips 里说明 cilantro 即 coriander，并写清花生/芝麻过敏原及蚝油含贝类提示；可用 vegetarian mushroom stir-fry sauce 替换蚝油。菜谱不宣称健康疗效。
- `src/school/pageMeta.ts` 的首页/菜谱总览 description 改为从 `RECIPES.length` 派生；`src/school/HomePage.tsx` 的路径说明改 “from 5 minutes”，hero 文案改 “From 5-minute dips to slow braises”。`public/sitemap.xml` 由 `pnpm run generate:discovery` 重建为 **41** 条 URL，新增 `https://youandme.pub/cook/hot-pot-dipping-sauce/`。README、README.zh-CN、AGENTS 与当前状态计数同步到 20 道菜 / 41 路由。
- 新增/更新的回归覆盖：`tests/school/logic.test.ts` 锁住该菜的各配料用量、层级与技法；`tests/school/metadata.test.ts` 断言 41 个页面和 34 个详情页；`tests/e2e/wokwise.spec.ts` 用 `huoguo zhanliao` 搜索、打开新菜并验证 4 步 / 9 配料。验证：`test:app` 32 pass / 0 fail、`test:e2e` 20 passed（约 1.3 分钟）、`typecheck` / `lint` / `build:pages` / `build:vercel` 均 exit 0（lint 既有 11 warnings / 5 infos）；两个静态构建均 Prerendered 41 pages / Exported 43 HTML files。typecheck 后还原了自动改写的 `src/routeTree.gen.ts`。
- 未改动 `social/state.json` 或外部搜索后台；新一轮 sitemap 为 41 条 URL，下一次 12/29 复盘时顺带看 GSC / Bing 是否发现新增 URL。提交 / 发现都不等于已收录，本轮没有重排或发布任何社媒帖子。

### 5.12 2026-12-26 每日排期成功（ep13）

- 10:45 每日复查：`Get-ScheduledTaskInfo -TaskName 'Wokwise Daily Social Scheduler'` 显示 LastRunTime 2026-12-26 10:30:01、LastTaskResult 0、NextRunTime 2026-12-27 10:30:00、State Ready、MissedRuns 0。任务 action 仍为 `scripts/social/daily-with-alert.mjs`（`C:\dev\.nodejs\node.exe`，工作目录为仓库根目录）。
- `social/logs/2026-12-26.log`：自动渲染 ep13 `shrimp-scrambled-eggs-silky` → `social/out/shrimp-scrambled-eggs-silky/final.mp4`（6,201,390 B）；TikTok scheduled 2026-12-28 08:00 GMT+8、X scheduled 2026-12-28 04:00 GMT+8，并写 `DONE episode 13`。日志还显示清除了早先尝试残留的 TikTok 未保存草稿，没有重排已 scheduled 的平台。
- `social/state.json`：`lastCompletedRunDate` 2026-12-25 → 2026-12-26；新增第 13 集 ep13，TikTok/X 均 scheduled 且 date=2026-12-28 / time=08:00、04:00，completedRunDate=2026-12-26；ep1–12 未被改动。`pnpm run test:social` 19 pass / 0 fail；`node scripts/social/daily.mjs --plan` 显示下一集 ep14 `fish-fragrant-eggplant-yuxiang` → 2026-12-29。
- 今日无到期的专项 GSC/Bing/7 天数据复查；`schedule_list` 仍只有 3 条 active（下一每日 12/27、12/29 12:00 复盘、2027-01-01 11:00 终局）。本次只记录并提交账本/文档，没有手动调用 daily，也没有独立核验平台实际发布；`scheduled` 只表示平台预约成功。

### 5.13 2026-12-27 每日排期成功（ep14）

- 10:45 每日复查：`Get-ScheduledTaskInfo -TaskName 'Wokwise Daily Social Scheduler'` 显示 LastRunTime 2026-12-27 10:30:01、LastTaskResult 0、NextRunTime 2026-12-28 10:30:00、State Ready、NumberOfMissedRuns 0。任务 action 仍为 `scripts/social/daily-with-alert.mjs`（`C:\dev\.nodejs\node.exe`，工作目录为仓库根目录）。
- `social/logs/2026-12-27.log`：自动领取并渲染 ep14 `fish-fragrant-eggplant-yuxiang` → `social/out/fish-fragrant-eggplant-yuxiang/final.mp4`（6,831,511 B）；TikTok scheduled 2026-12-29 08:00 GMT+8、X scheduled 2026-12-29 04:00 GMT+8，并写 `DONE episode 14`。日志还显示清除了早先尝试残留的 TikTok 未保存草稿；没有重排已 scheduled 的平台。
- `social/state.json`：`lastCompletedRunDate` 2026-12-26 → 2026-12-27；新增 ep14，TikTok/X 均 scheduled 且 date=2026-12-29 / time=08:00、04:00，completedRunDate=2026-12-27；ep1–13 未被改动。`pnpm run test:social` 19 pass / 0 fail；只读 `node scripts/social/daily.mjs --plan` 显示下一集 ep15 `red-braised-pork-belly` → 2026-12-30，TikTok/X pending 08:00/04:00，render=true。
- 今日无到期的专项 GSC/Bing/7 天数据复查；`schedule_list` 仍只有 3 条 active（下一每日 12/28、12/29 12:00 复盘、2027-01-01 11:00 终局）。本次只记录并提交账本/文档，未手动运行 daily 预约（仅只读 `--plan`），也没有独立核验平台实际发布；`scheduled` 只表示平台预约成功。

### 5.14 2026-12-28 You & Me Kitchen 品牌切换与 ep15 首次超时补排

- **用户批准立即全量换牌**：公开名称统一为 **You & Me Kitchen**；副标题 **Chinese cooking, made clear**；slogan **You and Me, One Table, One World.**；页脚 **Chinese Cuisine · Intangible Cultural Heritage** 配独立 UNESCO 声明。首页 H1 保留 Chinese cooking, finally made clear.。主域、路由/canonical、localStorage、追踪和内容计数（6/20/11/15/8/41）均未改。
- **实现**：新增 `src/school/brand.ts` 品牌常量单一来源；`src/school/HomePage.tsx` 替换 hero lead、加入公共厨房宣言带，`src/school/illustrations.tsx` 新增 `TableGlobeIllustration`（纯 SVG、`--a7s-*` token）；`components.tsx` 页头/页脚、`__root.tsx`、`pageMeta.ts`、`share.ts`、feedback/heritage 文案全部换牌。新 OG `public/og/you-and-me-kitchen-og.png`（1200×630，真首页截图，285,538 B；删旧 `wokwise-og.png`）；`favicon.svg` 标题、Issue 模板、邮件告警主题/发件名、视频模板文字/预约标签、README/README.zh-CN/AGENTS/测试同步。表格/较长的 wordmark 在中间宽度会挤：只调整 1000px 以下导航内边距、520px 以下品牌字号；390px 仍保留 `0/6 lessons` 计数。实测 320–1440 多宽度无横向溢出。
- **32 张 docs/screenshots 全部重拍**：1440×1000（含 home-full 1440×5317、my-kitchen-full 1440×3403、pantry-full 1440×6460），7 张 780×1688 移动截图；状态由真实交互生成（1/6 课、答对测验、计时器 00:39、煮完屏幕、暗色/移动菜单），不再含旧品牌或 16 道菜旧数字。只留在 git 的最终图，不放生成脚本/临时截图。
- **保留的内部标识（刻意不改）**：`wokwise:v1`、`WOKWISE_*` env、Vercel project/alias、Cloudflare/package 名、Windows 任务名、`%LOCALAPPDATA%\Wokwise\mail-alert.json`、`__WOKWISE_TL__`/`__WOKWISE_READY__`、`references/wokwise-feedback-playbook.md`。源码里唯一旧名是 `src/school/logic.ts:3` 的进度 key。历史交接记录不改写。
- **2026-12-28 10:30 每日任务失败与恢复**：Windows 任务 LastRunTime 10:30:01，LastTaskResult **1**（NextRunTime 2026-12-29 10:30:00）；`social/logs/2026-12-28.log` 记 ep15 `red-braised-pork-belly` 在 02:31:51Z 渲染 6,931,708 B，02:33:07 TikTok FAILED `Timed out waiting for TikTok uploader`，X 尚 pending；02:33:11 失败邮件已发送。state 只写 TikTok failed、X pending，lastCompletedRunDate 仍 2026-12-27。**10:35 手动 `node scripts/social/daily.mjs` 走进度 partial 路径**（跳过已 scheduled 的平台，只重试 failed/pending）：清旧 TikTok 草稿、重新渲染（6,954,615 B）、TikTok 确认 2026-12-30 08:00、X 确认 `将于 2026年12月30日周三 4:00 发送`，`DONE episode 15`。state：15 集，ep15 两平台 scheduled，lastCompletedRunDate/completedRunDate=2026-12-28。手动重试不改 Windows LastTaskResult（仍 1）；只读 `--plan` 下一集 ep16 `potato-beef-stew-one-pot` → 2026-12-31，render=true。此前已排的 ep1–14 视频仍是旧品牌画面/文件（没有重排）；ep15 重试时因 renderer 已换牌而重渲成新片。scheduled ≠ 已实际发布。
- **本轮验证（已清理 .local、停本地 dev 后）**：`pnpm run test:app` 32 pass / 0 fail（9 suites，含 41 页元数据）、`pnpm run test:social` 19 pass / 0 fail、`pnpm run test:e2e` **20 passed (1.3m)**、`pnpm run typecheck` exit 0（随后还原自动生成的 routeTree churn）、`pnpm run lint` exit 0（仅既有 11 warnings / 5 infos）、`pnpm run build:pages` 与 `pnpm run build:vercel` exit 0（Prerendered 41 pages，Exported 43 HTML files = 41 页 + 404 + Search Console 验证文件）；dist-pages 的首页 `<title>`/description/og:site_name/og:image 均为新品牌，`og/you-and-me-kitchen-og.png` 存在、旧 OG 不存在。`git diff --check` 无错。
- **发布验收（2026-12-28 10:51）**：已提交 `7fe0db0 feat: rebrand site as You & Me Kitchen` 并 push origin/main；GitHub CI run 52212220020 success、Deploy to GitHub Pages run 52212220162 success。Vercel 与 GitHub Pages 的 `/`、`/cook/tomato-egg/`、`/heritage/yam-lotus-congee/` 均 200：`<title>` 为新品牌（例：`Tomato &amp; Egg Stir-Fry Recipe · You &amp; Me Kitchen`），HTML 中旧品牌大写 Wokwise 为 0。两边 `/og/you-and-me-kitchen-og.png` 200 / image/png / 285,538 B，旧 `/og/wokwise-og.png` 404；robots 200、sitemap 200 且 41 个 loc。此条为部署后补记，其后 docs 提交只记录验收。

### 5.15 2026-12-28 用户决定：不换域名

- 评估过把主域迁到 `youandme.kitchen`（12-28 下午）：当时 RDAP 404、DNS 无记录，说明可注册；Porkbun 标价首年 $8.24、续费 $58.19/年，溢价状态需结账时确认。代码有 153 行旧域名引用（32 文件），主域常量、sitemap/robots、反馈邮件正文、社媒 link/口播/渲染字卡、X 链接校验与测试需改；旧域名还须长期续费重定向，且 ep1–15 已排视频文案无法改。GSC 当时仅 12 页入索引、0 点击、9 展示，所以换域不是当前收益最高的杠杆。
- **用户 15:18 明确决定：先保持现状，不换域名**——现在的问题是网站内容关注度太少，不是换域名能解决的，域名不是本质问题。故不购买 `.kitchen`，不改站内任何 URL/元数据/社媒链接，也不重开此案。接下来按 §5.7 的 12-29 12:00 复盘和既有提醒看数据，聚焦内容、入口与分发实验。此决定仅记录在文档，无产品变更。

### 5.16 2026-12-28 下午 火候直答页与获客试点资料包

> 时点说明：以下记载截至 2026-12-28 15:50。16:20 后用户已手动发布速查表、番茄炒蛋已发布；余下 9 张的自动化见下方 §5.17。

- **用户批准**：用户 m05467 回复“开始”，同意以 `/learn/heat/` 为第一个获客实验：先解决“How hot should a wok be?”的搜索直答，再配一张速查卡、10 张食谱卡、Reddit 有价值回复草稿、UTM 与追踪表。首个 30 天主指标：至少 100 次来自外部渠道的真实访客；若渠道到第 14 天仍 <20 访客或几乎没人继续点下一课，就换钩子，不靠曝光或发帖量自我安慰。Vercel Hobby 只有 pageviews/referrers/top pages，**没有 Custom Events、没有 UTM 报表**；UTM 链接只是标记与将来升级用，不能声称 Hobby 按 UTM 归类，不把 page view 当课程完成。12/24 GSC 基线是 0 点击、9 展示（/learn/heat/ 3 展示、查询 wok heat 1 次），这只是弱线索，不是需求已被验证。
- **代码**：新增 `src/school/wokHeat.ts` 的 `WOK_HEAT_GUIDE` 与 `src/school/LessonQuickGuide.tsx`；`types.ts` 加可选 `searchTitle` / `searchDescription` / `quickGuide`（`KitchenQuickGuide` 等类型）；`lessons.ts` 只在 heat 课挂这两个搜索字段与 `quickGuide`，`pageMeta.ts` 用搜索专用标题/描述，H1 仍是 “Read your wok's heat”。`LessonPage.tsx` 在 hero 文案后渲染直答，侧栏加 “The quick answer ↓” 锚点 `#lesson-quick-answer`；内容含：没有单一刻度、干锅水滴约 1 秒咝响蒸发、油面闪光起纹、葱入锅即咝响；三个 cue、Too hot/Too cool 两条补救、干燥锅试验/热油不可加水的安全句、3 个练习菜谱链接（Egg Fried Rice / Hand-Torn Cabbage with Black Vinegar / Pepper Pork Stir-Fry），以及速查卡链接。`src/style.css` 新增 quick-guide 卡片和响应式/暗色 token 样式。
- **素材**：`public/guides/wok-heat-cheat-sheet.png`，1080×1620、346,553 B，由 `scripts/generate-wok-heat-cheat-sheet.mjs`（`pnpm run generate:heat-sheet`）从同一份 WOK_HEAT_GUIDE 生成。`docs/campaigns/wok-heat/pins/` 10 张 1000×1500 Pinterest 卡（tomato-egg、egg-fried-rice、scallion-oil-noodles、hand-torn-cabbage、mapo-tofu、pepper-pork、kung-pao-chicken、sweet-sour-pork-tenderloin、braised-pork-belly、potato-beef-stew），`scripts/generate-pinterest-recipe-cards.mjs`（`pnpm run generate:pins`）用真实 recipe 数据、why 与技法生成；pin08 的 footerBottom 是 1477.1（其余 1450.0），仍在 1500 内。`docs/campaigns/wok-heat/README.md` 是中文 runbook；`pinterest-posts.md` 有 Day1 火候卡 + 10 张每日食谱卡的标题/描述/alt/UTM 链接；`reddit-replies.md` 有 3 条人工回复模板（先读版规、不相关就不发、不私信、标明作者身份）；`links.csv` 14 条 UTM 链接、`tracker.csv` 为人工追踪表。**截至 15:50 没有外部平台自动发布，当时由用户手动发布；后续见 §5.17。** 不改现有 TikTok/X 排期或 state。
- **验证**：`pnpm run test:app` 34 pass / 0 fail（9 suites）；`test:social` 19 pass / 0 fail；`test:e2e` 21 passed (1.3m)（新用例检查直答标题/meta、三条 cue、补给、安全、3 条练习菜谱链接、锚点跳转、390px 布局和速查卡 200 image/png；为消除 Vite 的无扩展名警告把 lessons.ts 的 import 改成 `./wokHeat.ts`，再跑全量 E2E 通过）。`pnpm run typecheck` / `lint` exit 0（lint 仍是既有 11 warnings / 5 infos）；`build:pages` 和 `build:vercel` exit 0，均 Prerendered 41 pages / Exported 43 HTML files；构建出的 heat 页有 2 次 `lesson-quick-answer`、4 次 “How hot should a wok be?”、1 次速查卡引用，副本图在正确路径 346,553 B。两个 `generate:*` 脚本均 exit 0 且重跑哈希相同：速查卡 `CBD54DB838624A94F6BECEEFC459C94D9BD19E3D86529FB1E771818AAE577C8C`，tomato-egg pin `FFC2C7769945031916DEB4056EA8EB645EDD8B77C73CA61A2AF548B03BCC1DF3`。README / README.zh-CN / AGENTS 已把计数改 34 app + 21 e2e，并记录新 generator 命令和 campaign 入口。
- **发布验收（2026-12-28 15:50）**：提交 `8519b8b531859c044d43be89fcae53a5da49e1a1`（`feat: add wok-heat answer guide and acquisition kit`，33 files changed）已 push origin/main；GitHub CI run 52250520487 success、Deploy to GitHub Pages run 52250520529 success。Vercel 与 GitHub Pages 的 `/learn/heat/` 均 200，title `How hot should a wok be? Read your wok's heat · You & Me Kitchen`、canonical `https://youandme.pub/learn/heat/`、直答内容/练习链接/速查卡引用均在。两边 `/guides/wok-heat-cheat-sheet.png` 均 200 image/png、346,553 B、1080×1620，SHA-256 与本地一致（`cbd54db8…`）；首页仍为新品牌，sitemap 仍 200 且 41 个 loc。未改 social/state.json，未在外部平台发帖；之后只补记本条文档。
- **接下来（手工分发）**：上线已验证；按 `docs/campaigns/wok-heat/README.md` 的 Day1 手工发火候速查卡（→ `/learn/heat/`），Day2–11 每天 1 张食谱卡，Reddit 只在真有相关问题帖时回复；每日/每周看 Vercel Top Referrers + Top Pages 并填 tracker.csv（Day 28 前导出，30 天历史）。下次常规复盘仍是 2026-12-29 12:00；距 30 天窗口结束还有约一个月。

### 5.17 2026-12-28 下午 Pinterest 自动发布（余下 9 张，每天 11:00）

- **用户授权（m05846）与实际状态**：用户 Edge 已登录，并已手动发火候速查表 https://pin.it/4r2D7lPaD，要求余下的用 Windows 定时或自动任务完成。**永远不要重发这张手动 Pin**，也不把它算进 `pinterest/state.json` 的自动队列。已在登录的 Edge 上新建公开图板 `Chinese Home Cooking, Made Clear`（https://www.pinterest.com/zfw1989/chinese-home-cooking-made-clear/）。第一次发布番茄炒蛋在编辑器还显示“正在保存...”时点了发布，进度到 17% 后归零、主页和图板均无这张 Pin；重新上传并在界面真正显示 `已保存` 后才点 `发布`（显示 `发布完成`），公开页 https://www.pinterest.com/pin/1149403136196137713/ 及图板均能确认标题与 UTM 链接。故在 2026-12-28 当时账本只将 `recipe-tomato-egg` 标为 published，余 9 张未发（12-29 首跑见 §5.19）。
- **自动化**：`pinterest/queue.json` 保存 10 张食谱卡（含已发的番茄炒蛋，标题/描述/替代文本/图片/UTM 链接来自已批准稿）；`pinterest/state.json` 是唯一账本（初始：`startDate: 2026-12-29`、`lastCompletedRunDate: 2026-12-28`、`pending: null`、仅 `recipe-tomato-egg` 已 published；12-29 后状态见 §5.19）。`scripts/pinterest/lib.mjs` / `publish.mjs` 按 Asia/Shanghai 日期每天只发 1 张，写前记 `pending`；若上次留下 pending，下一次只在图板按标题核对，找到才写 published，否则停止且**绝不再次点击发布**。无可发队列时 exit 2。`publish-with-alert.mjs` 是 Windows 任务包装（20 分钟超时）：只给真实失败发一封 Gmail（复用 `scripts/social/mail-alert.mjs` 的现有 DPAPI 配置），成功和队列耗尽静默；邮件失败不掩盖原退出码。不动 `social/state.json`、TikTok/X 队列、页面或社媒排期。`pnpm run pinterest:plan` 仅只读查看；**禁止为测试运行真实 publisher 或触发任务**。
- **Windows 任务**：名称 `You and Me Kitchen Daily Pinterest Scheduler`，Workdir 为仓库，执行 `C:\dev\nodejs\node.exe` + `scripts/pinterest/publish-with-alert.mjs`，每天 **11:00 Asia/Shanghai**，2026-12-29–2027-01-06 共 9 次（StartBoundary 2026-12-29 11:00，EndBoundary **2027-01-06 23:59**；16:55 复核发现首次注册把 EndBoundary 写成 1/7 23:59、会多触发 1 个空跑日，已用 Set-ScheduledTask 改到 1/6 23:59 并复核）。State Ready，NextRunTime **2026-12-30 11:00**，LastRunTime **2026-12-29 11:00:01**，LastTaskResult **0**，NumberOfMissedRuns 0（注册时首次运行前为 267011；12-29 首跑成功详见 §5.19）。安排：12/29 egg-fried-rice；12/30 scallion-oil-noodles；12/31 hand-torn-cabbage；1/1 mapo-tofu；1/2 pepper-pork；1/3 kung-pao-chicken；1/4 sweet-sour-pork-tenderloin；1/5 braised-pork-belly；1/6 potato-beef-stew。以上是已定日程；截至 12-29 实际已发布 2/10（番茄 + 蛋炒饭），其余 8 张仍待后续每天执行；scheduled/armed ≠ 已发布。
- **DSH 验收提醒**：`schedule-4464ad7a-6d13-446d-91fe-8ff2e6276211`，每日 11:30（2026-12-29–2027-01-06，共 9 次）target this_session，active；`schedule_list` 复核共 4 条 active（另三条见 §5.7）。提醒只读 `Get-ScheduledTaskInfo -TaskName 'You and Me Kitchen Daily Pinterest Scheduler'`、`pinterest/state.json`、`pinterest/logs/YYYY-MM-DD.log` 并核对图板当天是否真发布；如 pending 绝不重按发布，失败不要伪改账本。文档/README/AGENTS 已补该流程；`scripts/test.mjs` 与 CI 加 `test:pinterest`；轨迹与打卡流程见 `docs/campaigns/wok-heat/README.md`。
- **本轮验证（清理 .local、停 dev 后）**：`pnpm run test:pinterest` **12 pass / 0 fail**（7 个队列/发布器/核对 + 5 个包装告警），`test:app` 34/34、`test:social` 19/19、`test:e2e` **21 passed (1.5m)**；`pnpm run lint` exit 0（修掉新增的 3 条警告后回到既有 11 warnings / 5 infos）；`pnpm run typecheck` exit 0（已还原自动生成的 `src/routeTree.gen.ts` 格式 churn）；`pnpm run build:pages`、`pnpm run build:vercel` 均 exit 0（41 页 + 404 + Search Console 文件，共 43 HTML），heat 直答与速查卡引用仍在；`git diff --check` 通过。只关闭了我们本次开的两张 Pinterest 标签页，用户原个人主页 tab 未动。

- **发布验收（2026-12-28 16:59）**：提交 `1491bf6c73631f04d9379f38f77ac43919b2d4c8`（`feat: automate daily Pinterest recipe pins`，19 files changed）已 push origin/main；CI run 52261078214 success，Deploy to GitHub Pages run 52261078218 success。普通 SSH push 两次被 `Connection reset ... port 22` 拒绝，改用一次性 HTTPS URL + gh credential helper 成功：`git -c credential.helper= -c "credential.helper=!gh auth git-credential" -c remote.origin.url=https://github.com/will1989/youandme.kitchen.git push origin main`（远端配置仍是 SSH URL）。HEAD = origin/main；`git status --short` 空。Vercel/Pages 的 `/learn/heat/` 均 200，quick guide 在；双方 `/guides/wok-heat-cheat-sheet.png` 均 200 image/png 346,553 B；GitHub raw 该提交的 `pinterest/state.json` 200、395 B（startDate 2026-12-29，lastCompletedRunDate 2026-12-28，pending null），**当时首次自动化运行尚未发生**（12-29 11:00 首跑见 §5.19）。

**给下一次验收的最短命令**：`Get-ScheduledTaskInfo -TaskName 'You and Me Kitchen Daily Pinterest Scheduler' | Select-Object LastRunTime,LastTaskResult,NextRunTime`；`pnpm run pinterest:plan`（只读，12-29 首跑完成后显示 already completed today，下一张 recipe-scallion-oil-noodles）；`Get-Content pinterest/state.json -Raw`。成功时当天账本应有新的 published pinUrl 且 pending=null。若状态仍 pending，不重试重按，只记录并请示；若真实失败先看日志和图板再按 §5.17 的边界处理。

### 5.18 2026-12-29 最后一集自动排期（16 集赛季排完）

- 10:45 每日检查：`Get-ScheduledTaskInfo -TaskName 'Wokwise Daily Social Scheduler'` → LastRunTime 2026-12-29 10:30:01，LastTaskResult **0**，NextRunTime 2026-12-30 10:30:00，NumberOfMissedRuns 0。`social/logs/2026-12-29.log`：Next episode 16 `potato-beef-stew-one-pot` → 2026-12-31；10:31:48 渲染 `social/out/potato-beef-stew-one-pot/final.mp4` **6,557,594 B**；TikTok scheduled 2026-12-31 08:00 GMT+8（confirmation `2026-12-31`），X confirmation `将于 2026年12月31日周四 4:00 发送`；02:32:58Z DONE episode 16。没有超时/重试。
- `social/state.json` 新增 `potato-beef-stew-one-pot`（episode 16，scheduledFor 2026-12-31，两平台 scheduled，completedRunDate 2026-12-29）；`lastCompletedRunDate` 2026-12-28 → 2026-12-29。16 条全部两平台 scheduled，无 pending，16 个不同 scheduledFor 日期、每平台各一条。只读 `node scripts/social/daily.mjs --plan` 返回 exit 2 / `QUEUE EXHAUSTED — all episodes in social/queue.json are scheduled. Add more episodes before the next daily run.`；没有触发真实发布。
- 这次只做只读检查与文档/账本记录，没有改代码、没有重排任何已 scheduled 平台。**12-31 是平台定时发布时间，不是保证已送达；scheduled ≠ 已发布。** 后续 12-30 10:30 的任务应无集可排。下一次专项复查为今天 12:00 的一周数据复盘；Pinterest 首跑 11:00 与 11:30 验收结果见 §5.19（成功，蛋炒饭）。

### 5.19 2026-12-29 11:00 Pinterest 自动化首次实跑验收

- 11:32 检查：Windows 任务 `You and Me Kitchen Daily Pinterest Scheduler` → LastRunTime **2026-12-29 11:00:01**，LastTaskResult **0**，NextRunTime **2026-12-30 11:00:00**，NumberOfMissedRuns 0；TaskScheduler Operational 事件显示 11:00:01 启动、return code 0、11:00:41 成功结束。`pinterest/logs/2026-12-29.log`：Next recipe-egg-fried-rice (2/10)，composer tab `1902457209`，字段验证后没有抓到明确成功文本，脚本按规则转核图板，03:00:39Z `DONE: recipe-egg-fried-rice -> https://www.pinterest.com/pin/1149403136196202377/`。
- `pinterest/state.json`：`lastCompletedRunDate` 2026-12-28 → **2026-12-29**，`pending: null`；`recipe-egg-fried-rice` 为 `status: published`、`publishedOn: 2026-12-29`、pinUrl 同上、标题 `Egg Fried Rice: 15-Minute Comfort, One Wok`；加上 12-28 的 `recipe-tomato-egg` 共 **2/10**。`pnpm run pinterest:plan` 只读输出：already completed today (2026-12-29). Next pin: `recipe-scallion-oil-noodles`；PLAN ONLY，无浏览器、无状态更改。
- 独立复核（只开/关我们自己的临时 tab `1902457228`）：公开 Pin 页快照为上述标题，世界可见；页面上的 3 个站外链接均为 `https://youandme.pub/cook/egg-fried-rice/?utm_source=pinterest&utm_medium=social&utm_campaign=wok-heat-2026&utm_content=recipe-egg-fried-rice`；公开图板 `Chinese Home Cooking, Made Clear` 显示「公开图板 2 张 Pin 图」，列出 Egg Fried Rice 和 Tomato & Egg Stir-Fry 两张。用户手动速查表不在自动账本、未重发；未改 `social/state.json`，没有手动触发或重试发布。
- 下一张计划 **2026-12-30 11:00** 自动发布 `recipe-scallion-oil-noodles`（3/10），其后 `hand-torn-cabbage`（12-31）… 到 `potato-beef-stew`（2027-01-06）。本次只验收并记录文档/账本；没有改代码、没有重跑任务。
- 11:35 CI 抓到一个真实测试缺陷（非数据错误）：`tests/pinterest/automation.test.mjs` 的 gate 测试把会每天前进的 `pinterest/state.json` 当固定种子，首跑后 `b047fb2` 的 CI 52441844284 失败（2 条：还断言日期停在 12-28、仍只有 1 张）。已把 gate 测试固定到内存初始状态 `initialState`；对真实账本只断言稳定不变量（保留已经公开验证的番茄条目、只引用队列中的菜谱、状态/标题/链接/日期字段合法）；这样以后每天正常发布不会把 CI 测红。`pnpm run test:pinterest` 12/12 通过。

---

### 5.20 2026-12-29 12:00 首周数据复盘：继续观察，修首页摘要（2026-12-29）

- 12:00 的 DSH 一周复盘提醒 `schedule-24b42e09-c6be-48dc-8ae7-81451db2a142` 已执行；完整证据、局限和预注册见 [`docs/campaigns/wok-heat/review-2026-12-29.md`](docs/campaigns/wok-heat/review-2026-12-29.md)。看板只读，未改账号、广告、排期或付费套餐。
- **Vercel（Production，Last 7 Days，12/22 中午–12/29 中午，含不完整 12/29）**：Visitors **35**、Page Views **54**、Bounce Rate **83%**。其中至少 1 visitor / 2 views 是 12/22 我们自己验收（`/`、`/learn`），剩余也无法逐条判定自然/自测；顶部 `+3.4K%`/`+800%` 是极小的前期基数，不引用。Events 显示 No custom events，Hobby 无 UTM 来源报表。Pages：`/` 28 visitors / 34 views；`/cook` 5/6；`/cook/hot-pot-dipping-sauce` 3/4；`/heritage` 2/2；`/pantry` 2/2；`/heritage/mung-bean-lily-soup` 1/1；`/heritage/yam-lotus-congee` 1/1；`/learn` 1/1；`/learn/heat` 1/1；`/learn/setup` 1/1；`/my-kitchen` 1/1。Views 和是 54；Visitors 行和 46 因同人跨页，不可当全站唯一数。Referrers 只有 github.com 1、pinterest.com 1。Countries US69%/中国9%/法国9%/印度6%/孟加拉3%；Desktop74%/Mobile26%。
- **GSC 效果（可见 12/21–12/27，早于 12/24 metadata/12/28 改品牌+热页+Pinterest）**：0 clicks、**48 impressions**、CTR 0%、平均排名 46.5（12/24 为 9 展示/0 点击/14.8）。主要展示页：ginger-jujube-tea 11/pos53.5、braised-pork-belly 8/79.5、`/` 7/6.7、learn/aromatics 7/81.1、learn/heat 5/30.4、learn/rhythm 4/6.5、learn/setup 2/10；查询 jujube tea 7、chinese aromatics 6、wokwise 5、how to fry rhythm 2、wok heat 2，另多条 braised pork belly 长尾各1。界面 13 页展示和 50 ≠ 总48、可见查询和34 ≠ 总48（匿名/未显示行），不硬加。本次未重查索引覆盖（12/24: 已入12/未入7）。
- **Bing**：7日搜索性能（12/21–27）0点击0展示。URL Inspection首页仍是自12/15已发现未爬网/无法显示，但实时URL仍“可以由必应编制索引”，且唯一SEO/GEO告警是 **Meta Description 太长或太短（1实例）**；未重复点请求索引。
- **社媒**：TikTok Studio 过去7天（12/21–27）观看 **332**（+108.8%，+173）、主页访问 **0**（-100%）、赞1、分享0；推荐93.7%、搜索6.3%；可见内容前7播放和307≠总332。高播放不等于站内访问，这一窗口仍以旧品牌/旧文案为主。X `/i/analytics` 不可用且 analytics.twitter.com 需 Premium，未买；只有公开主页计数（106帖/134following/3followers），无帖级曝光/点击，不能评价 X。
- **决策：证据不足，继续观察，不启动新的首页 CTA 实验。** 样本小、含已知自测，且窗口同时混入品牌/metadata/火候页/Pinterest 等 12/28 改动，Hobby 也没有自定义事件/完成转化可测。继续现有火候试点至 30 天；不叠加第二个改动。
- **替代行动（不是实验）**：Bing 实测首页 description 从 221 字符（41页中最高）收到长度告警；已把 `src/school/pageMeta.ts` 主页 description 改成动态141字符：`Learn authentic Chinese home cooking at You & Me Kitchen: 6 short lessons, 20 everyday dishes and a practical pantry guide. Free, no account.`。未改其他描述/title/canonical，未改 HomePage/CTA。新增回归测试锁 ≤160 字和关键事实；`test:app` 34→**35** (9 suites)。
- **预注册唯一候选（尚未实施）**：只有 1/5 12:00 复查时，12/29 后完整日≥7 天、主页访客≥25、课程详情 views（`/learn/heat/`+`/learn/setup/`）/主页访客 ≤10/100 才启动。改动仅零进度首页 hero CTA `Start Lesson 01` → 文案 `How hot should a wok be?` + href `/learn/heat/`；保留返回者 Continue Lesson 和次要 cook CTA。目前基线约 7.1 次详情 views/100主页访客（28主页访客；详情共2views，仅粗代理非漏斗）。上线后观察14完整日且主页访客≥100再判断：成功线相对等长基线≥+50%；护栏看全站 Visitors/Bounce 不恶化。回退仅还原这一个 HomePage 条件与对应 e2e。
- **新增 DSH 复查提醒**：`schedule-3c03b525-86e3-4349-b8ef-0088d21cf3f0`，2027-01-05 12:00 Asia/Shanghai，标题 `Wokwise 1/5 数据复查与预注册 CTA 门槛`，target 本会话；按 §5.20 门槛先复查再决定是否实施候选。没有购买 Pro 或新资源。
- **验证与发布（已完成）**：`pnpm run lint` exit0（既有 11 warnings/5 infos）；`pnpm run typecheck` exit0（生成器 9 行格式 churn 已 revert）；`pnpm run test:app` **35/35**（9 suites），`test:social` 19/19，`test:pinterest` 12/12，`pnpm run test:e2e` **21 passed (1.3m)**；`build:pages`、`build:vercel` 都 exit0（Prerendered 41、Exported 43 HTML；dist 首页 meta description 为新 141 字符句）。`git diff --check` 通过。提交 **`5071ce6` fix: shorten homepage search description**（8 files，+135/-17）已推送 origin/main；CI run `52448069199`、Deploy to GitHub Pages run `52448069216` 均 success。部署后实测 `https://youandme.pub/` 与 `https://will1989.github.io/youandme.kitchen/` 均 200，homepage description=141 新句；两站 /learn/heat/ 仍 200，标题与 quickGuide 内容未动。部署后重试 Bing URL Inspection 页面时多次扩展 32s 超时，**本次未能重测该 description 告警是否消除**；不要据此说 Bing 已收录。本文档验证记录随后另作 docs commit。


### 5.21 2026-12-30 10:45 社媒日检：队列排完后的预期静默（2026-12-30）

- 每日 10:45 提醒 `schedule-4b9f7b29-967c-4fdc-945f-94cf66f02563` 触发。`Get-ScheduledTaskInfo -TaskName 'Wokwise Daily Social Scheduler'`：LastRunTime **2026-12-30 10:30:01**、LastTaskResult **2**、NextRunTime **2026-12-31 10:30:00**、NumberOfMissedRuns 0，State Ready；Action 仍为 `C:\dev\.nodejs\node.exe` 运行 repo 内 `scripts/social/daily-with-alert.mjs`。
- `social/logs/2026-12-30.log` 的 02:30:03Z 行：`QUEUE EXHAUSTED — all episodes in social/queue.json are scheduled. Add more episodes before the next daily run.`。`social/state.json` 未变化：lastCompletedRunDate 仍 2026-12-29；16 集全部在账本；最后一集 ep16 `potato-beef-stew-one-pot` scheduledFor 2026-12-31，TikTok 08:00、X 04:00 均 scheduled。今天无新集、无新增预约、无平台改约。
- 只读 `node scripts/social/daily.mjs --plan` 也返回 **exit 2 / QUEUE EXHAUSTED**（它日志追加了第二条同文案队列耗尽记录，state 未改）。**exit 2 是 wrapper 的队列用尽静默码，不是失败，不发邮件、不补排、不重跑。**
- 今天没有到期的 GSC/Bing/周复盘专项（schedule_list：Pinterest 验收下一轮 12/30 11:30，社媒下一轮 12/31 10:45，赛季收尾 2027-01-01 11:00，1/5 数据复查 12:00）。未改代码、未手动触发任务、未建云资源。12/31 10:30 预计再次静默 exit 2；2027-01-01 11:00 的赛季收尾再评估是否续季。

### 5.22 2026-12-30 Pinterest 两次加载超时：修复页面 hydration 等待，仅补跑当天，3/10（2026-12-30）

- **11:30 验收起点**：`Get-ScheduledTaskInfo -TaskName 'You and Me Kitchen Daily Pinterest Scheduler'` → LastRunTime **2026-12-30 11:00:01**、LastTaskResult **1**、NextRunTime **2026-12-31 11:00:00**、NumberOfMissedRuns 0。`pinterest/state.json` 仍为 lastCompletedRunDate **2026-12-29**、`pending: null`、2 张已发布；当天 due 是 `recipe-scallion-oil-noodles`（3/10，标题 `Scallion Oil Noodles: The 15-Minute Bowl Tastes Big`）。`pinterest/logs/2026-12-30.log` 03:00:38.666Z：`Timed out reading board https://www.pinterest.com/zfw1989/chinese-home-cooking-made-clear/. Saw rows: false.`，栈 `scanBoardFor` → `run`；03:00:45.492Z 发出失败邮件 `<e3de51d0-cbd9-94a5-8763-4cb692db11d3@gmail.com>`。发生在看板预检且从未设置 pending，**没有提交发布、没有重复 Pin、没有动 social/TikTok/X**。
- **根因一（看板假渲染）**：只读复现显示新开的 Pinterest 看板标签页最早只挂 2 个没有可访问标题的推荐链接（label 为空），真正的 Pin 行要 hydration 后才出现；沿用通用 bridge `scroll` 反复轮询 53 秒仍得到 2 行无 label（query 轮询 60 秒也一样）。安静等约 5 秒后在标签页内执行 `window.scrollTo(0, document.documentElement.scrollHeight)`，约 3 秒后出现两条带标题的已发布 Pin。旧逻辑还用 `rows.length` 判断“看板已加载”，会把无标题占位链接当已加载，过早断言“无同名”。
- **修复一**：`scripts/pinterest/lib.mjs` 新增 `hasLabeledPinRows(rows)`；`scripts/pinterest/publish.mjs` 的 `readBoardRows` 改用标签页内真正滚动；`scanBoardFor` 先安静等最多 5 秒，只有带标题行才算已加载。`stopWhenAbsent: true` 仅用于 pending 核对与发前查重（看板确定加载且无同名才继续），发布后核验保持继续轮询直到同名出现。`tests/pinterest/automation.test.mjs` 加回归：无标题占位链接不算已加载图板，带标题行才可匹配；新增 `hasLabeledPinRows` 的测试不计新文件，只多 1 条，`test:pinterest` 12 → **13 pass**。
- **根因二（composer 加载更晚）**：修好看板后，11:38:57 的首次授权补跑越过预检，11:39:08 打开 composer，却在 11:40:09 报 `Timed out waiting for Pinterest composer`（`waitFor` → `browser.waitUntil`）；同样没有 pending 或提交，失败邮件 `<d65d668c-fa39-984f-2acd-abf84ce59cfc@gmail.com>`。新的只读标签页测到 composer 前 5 秒是空白侧栏，约 15 秒（资源加载延续约 15.9 秒）才出现上传输入；安静等待 12 秒后探测则在约 15 秒就绪，而原来每秒一次 evaluate 的紧凑轮询 60 秒仍没看见。
- **修复二**：`waitFor` 改为自己的少量探测循环（默认每 2 秒、超时带最后探测错误），composer 单独先 `sleep(12000)` 再每 3 秒查一次、最多 60 秒；不再一开始就密集 evaluate。`node --check`、lint exit0、`test:pinterest` 13/13。
- **仅补跑当天一次，成功**：`pending:null`、独立看板核对仅有既有两张，按 HANDOFF 规则在 11:42:38.700 直接运行一次 `node scripts/pinterest/publish-with-alert.mjs`。日志：03:42:49.941Z composer tab 1902457804 → 03:43:28.893Z `All fields verified. Title: Scallion Oil Noodles: The 15-Minute Bowl Tastes Big` → 无明确成功文案，转查公开看板 → **03:43:39.120Z `DONE: recipe-scallion-oil-noodles -> https://www.pinterest.com/pin/1149403136196289860/`**，命令 exit 0。这是当天唯一一次成功发布，没有重排其他日期、没有发第二张、没有再次点发布。
- **公开核验与账本**：独立打开上述 Pin，页面 title 与 h1 均为 `Scallion Oil Noodles: The 15-Minute Bowl Tastes Big`，作者 wu zhanfeng；页面唯一外链精确为 `https://youandme.pub/cook/scallion-oil-noodles/?utm_source=pinterest&utm_medium=social&utm_campaign=wok-heat-2026&utm_content=recipe-scallion-oil-noodles`。`pinterest/state.json` 现 `lastCompletedRunDate: 2026-12-30`、`pending: null`、三张 published：tomato-egg（12-28）、egg-fried-rice（12-29）、scallion-oil-noodles（12-30，`pinUrl` 如上）。Windows 任务信息仍是今早那次失败的 **LastTaskResult 1**（直接补跑不改写 Task Scheduler 上一次结果）；下一次计划运行 **12-31 11:00**，只读 `publish.mjs --plan --today=2026-12-31` 给出 `recipe-hand-torn-cabbage`（4/10，余 7 张至 2027-01-06）。两份失败邮件已按预期发送，没有成功后的伪失败告警。
- **提交、验证与部署（11:50 补记）**：修复、测试、账本与文档已提交 `929d933da159529339e280e32bbb4448bc4bc80a` 并 push（`f54e740..929d933`）。本地最终 `lint` exit 0、`typecheck` exit 0（生成的 routeTree 已在验证后还原）、`test:pinterest` **13 pass**、`test:app` **35 pass**、`test:social` **19 pass**；GitHub CI run [52673731401](https://github.com/will1989/youandme.kitchen/actions/runs/52673731401) **success**，Deploy to GitHub Pages run [52673731423](https://github.com/will1989/youandme.kitchen/actions/runs/52673731423) **success**。临时 `.local` 与本轮自己的 Pinterest 验收标签页已关闭/清理；工作区干净。下一步仅为 2026-12-31 11:00 的任务运行与 11:30 验收，无额外补发。

### 5.23 2026-12-31 10:45 社媒日检：排期满 16 集后的最后一日静默

- 最后一天每日 10:45 检查：`Get-ScheduledTaskInfo -TaskName 'Wokwise Daily Social Scheduler'` → LastRunTime **2026-12-31 10:30:01**、LastTaskResult **2**、NextRunTime **2027-01-01 10:30:00**、NumberOfMissedRuns 0。`social/logs/2026-12-31.log`（02:30:03.662Z）只有 `QUEUE EXHAUSTED — all episodes in social/queue.json are scheduled. Add more episodes before the next daily run.`。exit 2 是队列用尽的预期静默码（不发送失败邮件），不是新异常。
- `social/state.json` 未变：lastCompletedRunDate 仍为 **2026-12-29**，16 集全部 TikTok 与 X 都 `scheduled`；今日 ep16 `potato-beef-stew-one-pot` 的 scheduledFor=2026-12-31（TikTok 08:00 / X 04:00），没有新增或改约。16 集排期已全部用完，10:30 任务之后继续静默 exit 2。`scheduled` 仍只是平台预约成功，本次未独立核对平台实际发布时间/状态。
- `schedule_list`（active）只剩 3 条：今日 11:30 Pinterest 验收、2027-01-01 11:00 赛季收尾、2027-01-05 12:00 数据复查；每日 10:45 提醒已 ended。今天无到期的 GSC/Bing/7 天专项，未跑真实 daily 发布/预约，未改 social 账本、代码或云端资源。只更新 HANDOFF。

### 5.24 2026-12-31 11:00 Pinterest 自动任务标题保存超时：现场验证正常，仅补跑当天一次成功

- `Get-ScheduledTaskInfo -TaskName 'You and Me Kitchen Daily Pinterest Scheduler'`：LastRunTime **2026-12-31 11:00:01**、LastTaskResult **1**、NextRunTime **2027-01-01 11:00:00**、NumberOfMissedRuns 0。`pinterest/logs/2026-12-31.log`：03:00:03.896Z 开始 `recipe-hand-torn-cabbage`（4/10）；03:00:18.733Z 开 composer tab1902458094；03:01:05.050Z `FAILED: Error: Timed out waiting for title saved`，栈为 `waitFor scripts/pinterest/publish.mjs:158:11` → `waitForSaved :163:5` → `run :218:5`；03:01:23.972Z 失败邮件也发送失败：`failure email could NOT be sent: Error: Connection timeout`（Gmail SMTP 与这次保存超时同时异常，所以 11:30 检查是兜底）。Windows TaskScheduler Operational 日志显示 11:00:01 启动 pid40652、11:01:24 完成并返回 2147942401（任务结果 1）。
- 检查账本 `pinterest/state.json`：当时 lastCompletedRunDate **2026-12-30**、pending **null**、3/10（tomato-egg、egg-fried-rice、scallion-oil-noodles），没有 hand-torn-cabbage。代码只在点击 Publish 前写 pending（publish.mjs:244），且超时点在标题自动保存阶段；公开看板 HTTP 200 的 HTML 中 Hand-Torn Cabbage 标题出现 **0** 次。因此这是没有 pending 标记的普通失败，没有 Pin 发出。
- 现场只读诊断：新开我们自己的 composer 标签 1902458136，等待足够久后页面正常（draft 列表 3 条、没有 Hand-Torn；图板默认 Chinese Home Cooking, Made Clear）。手工上传 `docs/campaigns/wok-heat/pins/hand-torn-cabbage.png`、输入原定标题后仅约 1.6 秒即显示 `更改已保存！`，URL/描述/替代文本也都立即保存；通过 `scripts/social/browser.mjs` 的真实 `browser.evaluate` 检查 saved 也返回 true。没有点 Publish。诊断时产生的第 4 条临时草稿已从侧栏自己的菜单删除（只删 Hand-Torn 这条，原有 3 条未动），该标签也关闭。**未改代码，也未复现代码缺陷；按瞬时异常处理。**
- 经过上述现场验证后，按 HANDOFF 的当日失败规则只补跑今天一次：本地 11:33:31 运行 `node scripts/pinterest/publish-with-alert.mjs`（无其他参数）。日志：03:33:31.565Z Next recipe-hand-torn-cabbage；03:33:44.741Z Composer tab1902458165；03:34:16.321Z `All fields verified`，标题准确；03:34:16.736Z 转到看板核对；03:34:28.023Z `DONE: recipe-hand-torn-cabbage -> https://www.pinterest.com/pin/1149403136196370809/`，exit 0。
- `pinterest/state.json` 由此更新：lastCompletedRunDate **2026-12-31**、pending null，**4/10** 已 published，新增 `recipe-hand-torn-cabbage` publishedOn 2026-12-31 + 上述 pinUrl；余 6 张，下一张 **2027-01-01 11:00 `recipe-mapo-tofu`（5/10，Mapo Tofu: Silky, Fiery & Ready in 25 Minutes）**。没有手动触发任务、没有重排其他日期；早上自动运行的 LastTaskResult 1 会保留到 2027-01-01 下一次计划运行（人工补跑不会改它）。
- 公开核验：新开我们自己的 Pin 标签，`https://www.pinterest.com/pin/1149403136196370809/` 的页面 h1/title 为 `Hand-Torn Cabbage with Black Vinegar: 15-Minute Wok Side`；页面上唯一的外链是 `https://youandme.pub/cook/hand-torn-cabbage/?utm_source=pinterest&utm_medium=social&utm_campaign=wok-heat-2026&utm_content=recipe-hand-torn-cabbage`。HTTP 200、标题在 HTML 中出现 3 次；HANDOFF 更新后关闭所有本轮创建的标签页。未改 social/state.json、TikTok/X 或用户手动发布的火候速查表 Pin（https://pin.it/4r2D7lPaD）。
- 本次只改 `pinterest/state.json` 与本文件/文档；现场诊断后没有可复现缺陷所以**无源代码或测试改动**。`.local/` 仅本轮诊断截图与 probe 文件，已删除。随后 `pnpm run lint` exit 0（既有告警基线）、`pnpm run test:pinterest` 13 pass/0 fail、`pnpm run test:app` 35 pass/0 fail、`pnpm run test:social` 19 pass/0 fail，`git diff --check` 通过。提交 `e1b0f76b14cb116c235b1b6aad0ed716d9280772` 已推送 origin/main；CI run 52895637061 success、Deploy to GitHub Pages run 52895637046 success。

---

### 5.25 2027-01-01 赛季收尾：交付完成，获客未验证；不原样续季

- 触发 2027-01-01 11:00 的赛季收尾提醒。完整表与边界见 [`docs/campaigns/wok-heat/review-2027-01-01.md`](docs/campaigns/wok-heat/review-2027-01-01.md)；本轮只读查看 Vercel/GSC/Bing/TikTok/X，未买 Pro、未发新帖、未改 TikTok/X 预约、未建新云资源。**结论：不原样续下一季。** 先让已授权的 Pinterest 队列完成到 1/6，1/5 12:00 按预注册门槛复查；拿到持续真实站外访客与下一步行为前，不创建新 episode/queue。
- **交付与任务**：`social/state.json` 16 集、**32/32 条平台记录 scheduled**，lastCompletedRunDate 2026-12-29，ep16 `potato-beef-stew-one-pot` 预约 2026-12-31。Windows `Wokwise Daily Social Scheduler`：LastRunTime 2027-01-01 10:30:01、LastTaskResult **2**（QUEUE EXHAUSTED，按设计静默不发信）、NextRunTime 2027-01-02 10:30、missed 0；`social/logs/2027-01-01.log` 只有排完提示，state 未变。TikTok Studio「作品」页确认 ep16 于 12-31 08:00 实际发出（35 观看、0 赞）；X 公共主页有 12-31 `Potato & Beef Stew Recipe · You & Me Kitchen` 帖，公开帖数 106（12-29）→**114**、3 followers。TikTok 只渲染最近 7 条、X 只读可见最新几条，**未逐条人工核完 16 条**；账本仍是平台预约状态，不能写成逐条 published。
- **Pinterest**：2027-01-01 11:00 自动任务 LastRunTime 11:00:01、**LastTaskResult 0**、NextRunTime 2027-01-02 11:00、missed 0；日志 03:00:58Z All fields verified → 03:01:10Z `DONE: recipe-mapo-tofu -> https://www.pinterest.com/pin/1149403136196457417/`（5/10，11:31 公开 Pin 与图板均已核验）。state/账本 lastCompletedRunDate 2027-01-01、pending null、pins 5/10 published（再加 12-31 hand-torn-cabbage）；余下 5 张到 1/6，下一张以只读 `pnpm run pinterest:plan` 为准。未改 social/state.json、TikTok/X 或用户手动速查表 Pin。
- **Vercel（只读）**：Last 7 Days（12/25 至 1/1 上午）：**34 visitors / 57 page views / 85% bounce**；自定义 12/22 11:00–1/1 11:59（自上线以来）：**47 / 77 / 83%**（至少含 12/22 我们验收的 1 访客 2 浏览；不可当 47 位独立自然用户）。全窗口 Pages：`/` 40v/47pv；`/cook` 6/7；`/cook/hot-pot-dipping-sauce` 3/4；`/heritage` 2/2；`/learn/heat` 2/3；`/learn/setup` 2/3；`/pantry` 2/2；其余 `/heritage/mung-bean-lily-soup`、`/heritage/yam-lotus-congee`、`/learn`、`/my-kitchen` 各1/1，`/learn/aromatics` 1/2、`/learn/rhythm` 1/1、`/learn/soy` 1/2（pv 合计77，visitor 行不可相加）。来源只显示 github.com 1、pinterest.com 1；Hobby 仍无 custom events/UTM 报表，page view 不是完成或归因。7 天课程详情 views（heat3+setup2）÷ 主页访客30 ≈16.7/100，方向高于门槛10，但窗口不符合1/5门槛，不能提前判定。
- **Google Search Console**：效果覆盖 2026-12-21–30：**0 clicks / 137 impressions / CTR 0% / 平均排名 44.7**（12-29 是 0/48/46.5）；索引覆盖 **已编入索引36、未编入索引8**（自动重定向4、已发现未编4、已抓取未编0；12-24 为12/7）。主要展示页/排名：ginger-jujube-tea 41/31.7、braised-pork-belly16/83.0、首页12/6.2、tomato-tofu-soup10/75.9、four-treasure-soup9/10.3、learn/aromatics9/65.3、learn/heat5/30.4、learn/rhythm4/6.5；主要查询：jujube tea28/27.3、wokwise10/6.5、chinese aromatics6/83.2、braised pork belly5/91.6、tomato tofu soup4/83.5。明细合计与总展示有出入，不强行求和；展示增长仍未带来点击。Bing 页面显示 0 clicks/0 impressions，首页仍“已发现但未爬网／该 URL 无法在必应上显示”（29 Dec 保存检查；本轮未重请求索引）。
- **TikTok / X**：TikTok Studio 滚动28天：**587观看、1主页访问、2赞、0评论、0分享**；最近7天230观看（前一周332；-20.1%）、主页访问0、赞0；推荐94.4%/搜索5.6%。观看未转成官网访问。X `/i/analytics` 未找到，analytics.twitter.com 此前要 Premium；不买，也不猜曝光/点击。
- **判断与后续**：一季把站点、英文字幕短片与 Pinterest 自动发布做出来，Google 索引增长是实绩；但整段可见期 0 搜索点击、Vercel 47 visitors/83% bounce、TikTok 587观看仅1主页访问，没有任何“把陌生人带到下一步”的证据，且自动化多次需人工兜底。故不扩产、不把已索引/已播放当成功。下一步：1/5 12:00 按 §5.20 预注册门槛判断是否做唯一首页 CTA 实验；继续 Pinterest 至1/6；若未来30天要有 ≥100 位来自站外渠道的真实访客和可见下一步行为（约 ≥25% 进入课程/菜谱），才另提续季小批量试验。不达标就继续观察/改进现有页面，不再原样产16集。
- **提醒状态**：2027-01-01 11:15 `schedule_list` active只剩2条：Pinterest每日11:30验收（今天11:30下次，至1/6；id schedule-4464ad7a-6d13-446d-91fe-8ff2e6276211）与1/5 12:00数据复查（schedule-3c03b525-86e3-4349-b8ef-0088d21cf3f0）。赛季收尾提醒已触发 ended；社媒每日10:45早已 ended。
- 本轮无源代码改动；`pinterest/state.json` 的1/1自动更新与 docs/campaigns/wok-heat/README.md、新 review-2027-01-01.md、HANDOFF.md 已提交并推送 `2085634a0eedc7f0a83dea14bf51a47be26aaf8e`（`docs: record 2027 season wrap-up and recommendation`）。
- 收尾验证（2027-01-01 11:20）：`pnpm run lint` exit 0（既有 11 warnings / 5 infos）、`pnpm run test:app` 35 pass / 0 fail、`pnpm run test:social` 19 pass / 0 fail、`pnpm run test:pinterest` 13 pass / 0 fail，`git diff --check` 通过。推送后的 CI run 53081091858 success、Deploy to GitHub Pages run 53081091918 success；工作区干净，main 与 origin/main 同步。
- **2027-01-01 11:30 Pinterest 验收**：Task Scheduler Operational 显示 11:00:01 启动、11:01:12 以 return code 0 结束；`Get-ScheduledTaskInfo` 复查 LastTaskResult **0**、NextRunTime 2027-01-02 11:00、missed 0。`pinterest/state.json`：lastCompletedRunDate 2027-01-01、pending null、**5/10 published**。11:31 用自己开的只读标签核验公开 Pin <https://www.pinterest.com/pin/1149403136196457417/>：页面 title/h1 为 `Mapo Tofu: Silky, Fiery & Ready in 25 Minutes`，指向 `youandme.pub` 的链接去重后只有 `https://youandme.pub/cook/mapo-tofu/?utm_source=pinterest&utm_medium=social&utm_campaign=wok-heat-2026&utm_content=recipe-mapo-tofu`；公开图板显示 5 张 Pin 且按链接找到这张标题。只读 `pnpm run pinterest:plan`：already completed today，下一张 **recipe-pepper-pork**（2027-01-02 11:00）。未重跑任务、未改 state/social/TikTok/X/用户速查表，标签已关闭。验收后 `schedule_list` 显示 active 仍为 2 条：Pinterest 验收下一次 2027-01-02 11:30，以及 2027-01-05 12:00 数据复查。


### 5.26 2027-01-02 11:00 Pinterest 自动发布：Pepper Pork Stir-Fry，6/10，验收通过

- 11:30 验收：`Get-ScheduledTaskInfo` → LastRunTime 2027-01-02 11:00:01、LastTaskResult **0**、NextRunTime 2027-01-03 11:00:00、NumberOfMissedRuns 0；Task Scheduler Operational 事件显示 11:00:01 启动、11:01:01 return code 0 成功结束。`pinterest/logs/2027-01-02.log`：03:00:02Z Next `recipe-pepper-pork`（6/10）；03:00:48Z All fields verified，标题 `Pepper Pork Stir-Fry: Your First Proper Wok Dinner`；03:00:59Z `DONE: recipe-pepper-pork -> https://www.pinterest.com/pin/1149403136196539425/`。`pinterest/state.json`：lastCompletedRunDate 2027-01-02、pending null、6/10 published，新增 `recipe-pepper-pork`（publishedOn 2027-01-02）及上述 pinUrl。
- 11:31 公开验收：https://www.pinterest.com/pin/1149403136196539425/ 的 title/h1 为 `Pepper Pork Stir-Fry: Your First Proper Wok Dinner`；指向 `youandme.pub` 的链接去重后只有 `https://youandme.pub/cook/pepper-pork/?utm_source=pinterest&utm_medium=social&utm_campaign=wok-heat-2026&utm_content=recipe-pepper-pork`；公开图板显示 6 张 Pin 且按链接找到该标题。只读 `pnpm run pinterest:plan`：already completed today（2027-01-02），下一张 **recipe-kung-pao-chicken**。`schedule_list` active：Pinterest 验收下一次 2027-01-03 11:30、2027-01-05 12:00 数据复查。没有手动触发/重跑任务，未改 `social/state.json`、TikTok/X 或用户速查表 Pin；临时标签已关闭。


## 6. 交接检查清单（新会话开场可直接执行）

```powershell
Set-Location 'E:\Font-End-Projects\Github-Projects\will.iam'
git status -sb
git log -3 --oneline
Get-Content social/state.json -Raw
node scripts/social/daily.mjs --plan
Get-ScheduledTaskInfo -TaskName 'Wokwise Daily Social Scheduler' | Select-Object LastRunTime,LastTaskResult,NextRunTime
Get-Content 'social/logs\<today>.log' -Tail 30 -ErrorAction SilentlyContinue
Get-ScheduledTaskInfo -TaskName 'You and Me Kitchen Daily Pinterest Scheduler' | Select-Object LastRunTime,LastTaskResult,NextRunTime
pnpm run pinterest:plan  # read-only
Get-Content pinterest/state.json -Raw
Get-Content 'pinterest/logs/<today>.log' -Tail 30 -ErrorAction SilentlyContinue
```

需要改产品或做新任务时先读 [README.md](README.md) 的 Development / Daily social videos，并保持本文件更新（交接状态变化时请追加/改写日期与事实，不要重写历史结论）。

## 7. 当前已知未完成项 / 后续可选项

1. **测量与搜索（2027-01-01 11:00 赛季收尾见 §5.25 与 [review-2027-01-01.md](docs/campaigns/wok-heat/review-2027-01-01.md)）**：Vercel 全窗口（12/22–1/1 上午）47 visitors /77 page views /83% bounce；Last7Days 34/57/85%。GSC 12/21–30 137 展示、0 点击、CTR0%、平均排名44.7；索引已编入36、未编8（12/24 是12/7）。Bing 首页仍已发现未爬网/无法显示（29 Dec保存的检查），TikTok 28天587观看/1主页访问/2赞。本轮是只读快照，不能把pageview/展示/播放当完成。**不原样续季**；下一步仅按已预注册的 **1/5 12:00** 门槛复查（§5.20 §5.7），达标才实施唯一候选零进度首页 CTA，否则继续观察；Pinterest授权队列跑至1/6。未买Pro。
2. **每日任务运行监控（队列已排完）**：16 集已全部 `scheduled`，2027-01-01 10:30 任务 LastTaskResult **2**（静默队列用尽）、next 1/2 10:30、missed 0；不能把 `scheduled` 当逐条实发，TikTok Studio/X 已见 12-31 ep16 实际贴文。除非用户批准新一季，不新增 episode/queue。
3. **ep4–16 成片 QA**：ep1–16 已渲染并预约（ep16 于 12-29 10:30 自动渲染为 6,557,594 B），ep4–16 尚未做人眼逐集 QA。
4. **赛季续期（2027-01-01 已有建议，未获新一季批准）**：**不原样续季**；先让已授权 Pinterest 队列到 1/6，1/5 按预注册门槛，之后看是否持续真实站外访客/下一步行为（见 §5.25）。不要自行录制或排新季。
5. **非紧急 backlog**：save/unsave undo、reset undo、更多多语言、更多反馈数据/邮件列表等均未要求，先与用户确认再做。
6. **Skill 上游更新**：改 `.agents/skills/software-craft-glossary/` 前先看本地 overlay / playbook；重拉上游会覆盖 `SKILL.md` 的中文 description 与本地 overlay，需重新合入。
7. **域名（已决定，不再待办）**：2026-12-28 用户选择继续使用 https://youandme.pub/，不迁 youandme.kitchen；原因是当前要解决内容关注度，不是域名。不要主动重提购买/迁移。
8. **火候获客试点进行中（2026-12-28 起）**：代码/素材/文档已上线。火候速查表由用户手动发布（https://pin.it/4r2D7lPaD，不重发）；截至 2027-01-02 11:00 账本 **6/10** published：番茄炒蛋12-28、蛋炒饭12-29、葱油拌面12-30、Hand-Torn Cabbage12-31、Mapo Tofu 2027-01-01（11:31 已公开核验）、Pepper Pork Stir-Fry 2027-01-02（11:31 已公开核验 Pin 与图板）。余下4张到1/6由任务每日11:00按队列发布；Reddit仍纯人工。30天≥100真实站外访客，14天检查钩子；Hobby无UTM/完成事件。全窗口数据与续季结论见§5.25。
9. **Pinterest 每日自动发布进行中（6/10，截至 2027-01-02 11:00）**：12-29 11:00 自动发布蛋炒饭并公开核验（§5.19）；12-30 两次加载超时，修复后仅补跑当天一次发布葱油拌面并公开核验（§5.22）；12-31 自动运行标题保存超时后现场验证并仅补跑当天一次，Hand-Torn Cabbage 公开核验（§5.24）；2027-01-01 11:00 自动任务成功记录 Mapo Tofu（5/10，LastTaskResult 0；11:31 公开 Pin 与图板已核验）；2027-01-02 11:00 自动任务成功记录 Pepper Pork Stir-Fry（6/10，LastTaskResult 0；11:31 公开 Pin 与图板已核验，下一张 recipe-kung-pao-chicken）。余下4张到1/6，每天11:30的DSH验收继续核对 state/log/任务与公开 Pin；不要手动触发任务；pending 不重按，真实失败先读日志/图板并保留退出码。**不要动 `social/state.json`。**
