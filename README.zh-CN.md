# You & Me Kitchen（中文说明）

**You and Me, One Table, One World.**

You & Me Kitchen 是一个开放的线上厨房，面向世界各地好奇的烹饪者：根植于中国饮食的活态文化遗产，用清楚的技法、诚实的菜谱和一张欢迎每个人的餐桌，带大家学习地道的中餐家常做法。词标下的副标题是 **Chinese cooking, made clear**，首页主标题是 **Chinese cooking, finally made clear.**；这是一门英文优先、local-first 的中餐互动入门课，先用 6 节短课讲清备料、火候、爆香、酱油、翻炒节奏和味道平衡，再用 20 道家常菜、11 项技法和 15 个食材词条，把“为什么这样做”变成能上手的一餐。菜谱保留中文菜名与拼音，教学内容为英文。

另有 **Food as care · The Heritage Kitchen** 文化小专题：8 道日常食养故事，讲食物的来历、做法与餐桌上的人情，不包装成疗法。无账号、无广告；学习进度只存在当前浏览器。生产站只使用无 Cookie 的聚合页面浏览统计（Vercel Web Analytics）来改进 You & Me Kitchen。

完整英文文档见主 [README.md](README.md)。

**线上地址（Vercel）：** <https://youandme.pub/>（备用 <https://wokwise-will1989.vercel.app/>）· **GitHub Pages 镜像：** <https://will1989.github.io/youandme.kitchen/>

![You & Me Kitchen 首页](docs/screenshots/home.png)

| Food as care | 文化故事与安全提示 |
| --- | --- |
| ![Food as care 专题](docs/screenshots/heritage.png) | ![专题食谱页](docs/screenshots/heritage-safety.png) |

## 本地试玩

本地地址：<http://127.0.0.1:5174/>

1. 首页点击 **Start Lesson 01** → 读完短课，在 **One quick question** 选择答案 → **Check answer**。答对会标记该课完成，答错会解释、不会误记进度。课程结尾有对应的练习菜链接。
2. 顶部 **Cookbook** → 可搜索 `fanqie`（无声调拼音）、`tomato`、`wok hei` 或食材名；用 `All dishes` / `Start here` / `Under 20 min` / `Vegetarian` / `Saved` 筛选。整张菜谱卡片都可点击进入详情；右侧心形只收藏，不会跳转，刷新后仍在。
3. 打开任意菜谱（如 `Tomato & Egg Stir-Fry`）→ 左边 **What you need** 可逐项勾选备料；点 **Start cooking** 直接进入第 1 步，`Next step` 逐步推进；随时可点 **View all steps** 回到总览。带计时的步骤有真实厨房计时器（Start / Pause / Reset）；最后点 **Finish & mark cooked**，出现 “Gōngxǐ! You made it.”，并记录已做菜和练习过的技法。
4. **Pantry**：查看 15 个食材的读音、风味、用途、替代品和过敏原提示；`Starter shelf` 只显示 8 个入门常备项。下方 11 项技法卡片可跳转到对应的练习菜。
5. **Heritage → Food as care**：8 篇文化小故事，每篇有来历、Reality check、配料、做法、小贴士和安全提示；可在左侧逐项勾选备料，但不会写入学习进度。
6. **My kitchen**：查看完成课程、做过/收藏的菜、练过的技法及下一步建议。顶部徽章只统计**已完成课程数**（答对一节小测 +1）；做菜、收藏、勾选配料都不会改变它。**Reset my progress** 有两步确认。
7. **反馈**：页脚 **Feedback & issues** 进入反馈页。有 GitHub 账号可选三种引导式 Issue 表单（网站问题 / 菜谱反馈 / 内容建议）；没有账号可点邮件按钮，在常用邮箱里生成一封给作者 `zfw1989@gmail.com` 的私信草稿。菜谱与 Food as care 页面底部也有带菜名的上下文反馈链接。网站不会自动发送任何内容。

手机端（390px）有折叠菜单；全站支持深色模式、键盘焦点、减少动效。首版内容为英文，界面保留中文菜名与关键术语拼音。

## 首版内容

- **6 节课**：Setup / Heat / Aromatics / Soy / Rhythm / Balance，每节约 4–5 分钟，含短测与一道练习菜。火候课还是 **答案优先的火候速查页**：开篇直接回答 “How hot should a wok be?”，给出三个可观察的信号、太热/太凉时怎么救、安全提示、三道练习菜和可下载的单页速查卡。
- **20 道菜谱**：6 道 `Start here`、11 道 ≤20 分钟、8 道素食；含鱼香肉丝、宫保鸡丁、糖醋里脊，以及 5 分钟即可拌好的火锅蘸料。每道有英文做法、why it matters、设备、配料、带 cue 的步骤与计时。
- **11 项技法**：mise、heat、aromatics、blanch、velvet、steam、braise、slurry、cold-toss、wok-hei、balance。
- **15 个食材词条**：8 个入门款 + 7 个进阶款，含替代、过敏原和木耳食品安全说明。
- 所有图标和首页炒锅插画为本地 SVG；不加载外部字体或图片。
- **The Heritage Kitchen · Food as care**：8 道独立专题食谱——山药莲子粥、陈皮红豆沙、姜枣茶、银耳雪梨羹、黑芝麻糊、小米南瓜粥、四神汤、绿豆百合汤；每道包含文化故事、Reality check、步骤、提示与厨房安全说明。专题不改变 cookbook 的 20 道计数，也不写入课程或做菜进度。

### 数据与隐私

- 学习进度、已做菜与收藏保存在 `localStorage`，键为 `wokwise:v1`；备料勾选和小测选项只在当前页面会话中，不持久化。
- 无账号、支付或产品后端接口；课程与菜谱内容不依赖第三方 API。生产站只接入 **Vercel Web Analytics** 做无 Cookie 的聚合页面浏览统计：不写 Cookie、不建个人画像、不跨站追踪、没有广告像素。Vercel 根据请求生成当天有效的访客计数（每日重置，不跨站关联）；本地开发时 SDK 只输出调试日志，不发统计请求。可选外部链接包括 UNESCO 来源、国家卫健委和香港食物安全中心资料，以及反馈入口（GitHub Issue 或预填邮箱草稿）；只有你主动发送时才会提交内容。

### UNESCO 背景与独立声明

2026 年 12 月，UNESCO 将 “Chinese cuisine: knowledge and practices of the Chinese people regarding the preparation and enjoyment of food” 列入《人类非物质文化遗产代表作名录》。

- 官方条目：<https://ich.unesco.org/en/RL/chinese-cuisine-knowledge-and-practices-of-the-chinese-people-regarding-the-preparation-and-enjoyment-of-food-02444>
- **You & Me Kitchen 是独立学习项目，与 UNESCO 无关联，也未获其认可或背书。** 页面中提及该名录仅作文化背景，并链接官方来源；页脚的 **Chinese Cuisine · Intangible Cultural Heritage** 同样是文化背景说明，不表示 UNESCO 背书。

### Food as care：文化遗产，不是处方

Food as care 讲的是日常饮食传统，不是医疗方案。页面中的气、脾胃、寒热、黑色食物都明确解释为**传统文化视角**，不是诊断或科学测量；不承诺治愈、治疗或预防任何疾病。

- 烹饪前先读每道食谱的安全提示；只用食用级食材和日常厨房用量，本专题不是草药处方。
- 孕期、哺乳期、正在服药或有慢性疾病者，规律食用前先咨询合格临床医生。不要给婴儿草药补品或“补汤”；1 岁以下婴儿不要食用蜂蜜。
- 国家卫健委 2002 年既是食品又是药品的物品名单及 2024 年公告、香港食物安全中心的婴儿肉毒中毒提示，以及 UNESCO 条目都作为来源与背景列在页面中；这些机构均未为 You & Me Kitchen 背书。

## 产品方向

当前决策：**Web 优先**。同一套英文响应式网页覆盖手机、平板、电脑，先以最低成本验证学习体验；暂不做原生 iOS 工程。若验证有效，可先做 PWA，需要上架时再用 Capacitor 复用现有前端。只有通知、相机等能力或应用商店曝光成为核心需求时，再考虑原生。

### 路线图（后续想法，不在 v1）

1. **分享**：后续可选分享到 TikTok / X / Instagram，遵守各平台当前分享接口与政策；v1 应用内不接入平台 SDK，不放广告追踪像素。站外每日短视频排期是单独的本机自动化，见下文。
2. **食材 / 炊具导购**：后续可加清晰标注的购买链接；如有联盟关系会明示，不因佣金改变教学推荐。
3. **广告**：等有真实使用与验证后再考虑；会明确标识，不破坏本地优先与隐私承诺。
4. **垂直商城**：更后期、在需求被验证后考虑；v1 没有购物车或支付。
5. **多语言**：目前不做。先以英文验证核心学习体验；以后再做简体 / 繁体中文时，繁体需做地区用词审校，并应为各语言设置可被索引的独立 URL，而不是只在客户端切换。

## 开发与验证

要求 Node.js 24+（本机 26.15）、pnpm 10.34.5、Chrome（E2E 使用已安装的 Chrome channel）。

```sh
pnpm install
pnpm dev        # Vite Node SSR → http://127.0.0.1:5174/
pnpm build      # 官方 cf build → Cloudflare Worker bundle（不自动部署）
pnpm run build:pages  # GitHub Pages 静态预渲染 → dist-pages/client/
```

当前 Windows 机器的 `workerd` 无法创建缓存目录，因此 `pnpm dev` 使用 Vite 内置 Node 开发服务器。`vite.config.ts` 仅在 `command === 'build'` 时接入 Cloudflare Vite 插件，`pnpm build` 仍使用官方 `cf` CLI 生成本地 Worker bundle。`pnpm build` 仅本地生成 Worker bundle；线上主站部署在 Vercel，GitHub Pages 为静态镜像，未部署到 Cloudflare。

### Vercel 部署

- Vercel 项目 **wokwise** 已关联 GitHub 仓库 `will1989/youandme.kitchen`：推送到 `main` 自动触发生产部署，其他分支生成预览部署。
- 生产地址：<https://youandme.pub/>（备用 <https://wokwise-will1989.vercel.app/> 与 <https://wokwise-flax.vercel.app/>）。Vercel 使用根路径：`vercel.json` 指定 `pnpm run build:vercel`、输出目录 `dist-pages/client`、`trailingSlash: true`；`scripts/build-vercel.mjs` 强制 `WOKWISE_BASE_PATH=/`，不会带入 GitHub Pages 的 `/youandme.kitchen/` 前缀。
- 41 个路由各自输出预渲染 HTML，另有品牌化 `404.html`；**不使用把所有路径 rewrite 到 `/index.html` 的 SPA 写法**，以免破坏深链刷新和搜索收录。
- **自定义域名：** <https://youandme.pub/> 已在 Vercel 上线并启用 HTTPS，<https://www.youandme.pub/> 以 308 重定向到根域。阿里云解析配置的是 Vercel 推荐的记录：`A @ 216.198.79.1`、`A @ 64.29.17.1`、`CNAME www → abcb33405b7b4622.vercel-dns-017.com`；`www` 也已加入 Vercel 项目并设置为跳转到根域。Vercel 显示根域为 A 记录配置、`www` 为 CNAME 配置（`misconfigured: false`）。新注册域名在完成实名认证前可能处于 `clientHold`；注册局发布 NS 委派后，Vercel 才能验证域名并签发 HTTPS 证书。
- 本地也可以用 `pnpm run build:vercel` 验证根路径静态构建；GitHub Pages 仍用 `node scripts/build-pages.mjs` 默认的项目路径。

### 流量统计与搜索发现

- 生产项目已启用 **Vercel Web Analytics**。`src/routes/__root.tsx` 中的 `<Analytics />` 在首屏加载和客户端路由切换时各记一次页面浏览。它是无 Cookie 的聚合统计；Hobby 套餐含每月 50,000 次事件与 30 天历史，**不支持 Custom Events 或 UTM 报表**，看板只有页面浏览、热门页面/来源、国家、设备、浏览器、操作系统等。完成课时只改本地状态、不换路由，所以不能把页面浏览当作课程完成转化。
- **搜索入口**：`pnpm run generate:discovery` 根据课程、菜谱与 Heritage 数据重写已提交的 `public/robots.txt` 和 `public/sitemap.xml`。sitemap 列出全部 41 个带尾斜线的规范 URL；两个文件在开发服务器可直接访问，也会随静态构建复制到 `dist-pages/client/`。公开路由或数据变动后需重新生成。
- **来源标记**：社媒文案（不是站内链接）给菜谱链接加 `utm_source=x` 或 `utm_source=tiktok`；从 2026-12-25 的 ep10 起生效；已预约的 ep1–9 平台文案仍保留旧的未标记链接，本地 episode JSON 则统一重生成。`xCharacterCount()` 按 X 对 t.co 链接固定计 23 字符来检查 280 字符限制。这些 UTM 链接为后续来源分析做准备；Hobby 看板不提供 UTM 报表，不能把当前数据当作来源归因。
- **火候流量试点**：从 Search Console 早期的 `/learn/heat/` 曝光信号出发，做 4 周单点实验。见[活动说明](docs/campaigns/wok-heat/README.md)：30 天外部访客 KPI、14 天停止/换钩子门槛、[11 条 Pinterest 帖](docs/campaigns/wok-heat/pinterest-posts.md)、[诚实的 Reddit 回复草稿](docs/campaigns/wok-heat/reddit-replies.md)、[UTM 链接清单](docs/campaigns/wok-heat/links.csv)和[记录表](docs/campaigns/wok-heat/tracker.csv)。速查表已由用户手动发布，其余 10 张食谱卡由下面的本地 Pinterest 自动任务每天发 1 张；Reddit 回复仍由人手动发。Hobby 看板没有 UTM 报表或完成课时事件，只能看得到的来源访客/页面浏览，页面浏览不等于完成转化。[首周数据复盘](docs/campaigns/wok-heat/review-2026-12-29.md)认为样本太早且混入多项改动，先继续观察、不启动 CTA 实验；文中记录基线、1/5 复查门槛，以及回应 Bing 告警的首页 meta description 修复。

### GitHub Pages 部署

- 项目页：<https://will1989.github.io/youandme.kitchen/>；目前**未绑定自定义域名**。
- [`.github/workflows/pages.yml`](.github/workflows/pages.yml) 在每次推送到 `main` 或手动触发时构建、上传并部署 `dist-pages/client/`。
- `pnpm run build:pages` 预渲染 41 个路由（首页、learn、cook、pantry、my-kitchen、feedback、6 节课、20 道菜，加上 `/heritage/` 专题页与 8 篇故事），生成品牌化 `404.html` 兜底页和 `.nojekyll`。它把 `WOKWISE_BASE_PATH` 传给 Vite 与 TanStack Router；本地默认 `/youandme.kitchen/`，CI 使用 `actions/configure-pages` 的 `base_path` 输出，因此同一套代码可在项目子路径或自定义域名根路径运行。根路径模式已在本地用 `WOKWISE_BASE_PATH=/` 验证。
- 这个 GitHub Pages 镜像**未绑定自定义域名**；对外自定义域名由 Vercel 提供。以后若 Pages 也要用自定义域名，可在仓库 **Settings → Pages → Custom domain** 添加域名并按 GitHub 提示配置 DNS，等验证后开启 **Enforce HTTPS**，再重跑 `Deploy to GitHub Pages` workflow；届时 `scripts/build-pages.mjs` 会自动把 base 规范化为 `/`。

### 每日短视频自动化（本地）

短视频季在 [`social/episodes/`](social/episodes/) 与 [`social/queue.json`](social/queue.json)：16 条英文竖屏（1080×1920、30fps）做菜短片，英文大字幕直接烧进视频，配 Windows 本地 SAPI 英文配音，复用 You & Me Kitchen 自制插画与配色，结尾引导 <https://youandme.pub>。这套是本地自动化工具，不属于线上网页应用，不会部署到 Vercel 或 Pages。

```sh
node scripts/social/render-video.mjs social/episodes/003-garlic-broccoli.json
# 加 --stills 只输出检查用的静帧，不出 MP4
node scripts/social/daily.mjs --plan       # 查看下一次会处理哪一集，不产生修改
node scripts/social/daily.mjs              # 必要时先渲染，再过原生界面排期 TikTok 与 X
node scripts/social/daily.mjs --today=2026-12-16 --plan
```

- 渲染使用本机 `ffmpeg`、Windows 语音 `Microsoft Zira Desktop` 和 Playwright 的 Chromium；产物在 `social/out/<slug>/final.mp4` 及 `captions.srt`、`meta.json`，大文件和运行日志已 gitignore。实际已经排期到哪一集记录在 [`social/state.json`](social/state.json)。
- 发布不调用平台发帖 API，也不在仓库保存任何密码/Cookie/API key：通过本机已登录账号的 Edge + `huashu-chrome` 扩展，在 **TikTok Studio** 和 **X** 原生排期界面操作。当前 TikTok Studio 需要美国 VPN，并需安装 `huashu-chrome` 扩展；适配代码见 [`scripts/social/`](scripts/social/)。
- 每天跑一次：领取下一集未排期（或只排了一半）的短片。从 2026-12-18 起预约到北京时间 **08:00（TikTok）/04:00（X）**；第 1–4 集保留已经排好的 10:10/10:15 不改。冬季这两档是美国前一日的 19:00 ET / 16:00 PT（TikTok）和 15:00 ET / 12:00 PT（X）；美国夏令时后，同样北京时间在美国当地会晚 1 小时。`scheduledFor` 始终是北京时间日期。挑选依据和来源见 [`HANDOFF.md`](HANDOFF.md) §5.4。每成功一个平台就立即落盘状态；重试会跳过已预约平台，不会重复发。失败写入 `social/logs/YYYY-MM-DD.log`，可安全重跑。平台界面变化时可能需要更新选择器；第 16 集排完后需补充新内容。
- 本机已注册 Windows 任务计划程序任务 **Wokwise Daily Social Scheduler**：每天本地时间 **10:30**（中国标准时间）、仅在用户 `wzf` 登录会话中运行 `node scripts/social/daily-with-alert.mjs`。需要电脑开机联网、Edge 两个账号保持登录、VPN 保持在美国。已排期到哪一集、哪一天以 [`social/state.json`](social/state.json) 为准（当前快照见 [HANDOFF.md](HANDOFF.md) §5.2）；后续每天会往后预约下一集。10:30 只是预约作业的运行时间，不是发帖时间。真正发布由平台自己的定时器完成，不依赖本机定时任务在那一刻开机。
- **失败邮件告警（2026-12-24 已在本机配置并测试）**：从 2026-12-24 起，Windows 任务实际运行 `scripts/social/daily-with-alert.mjs`，它把 `daily.mjs` 原样作为子进程运行；只有真实失败（非零退出、超时或启动崩溃）才会向配置的收件人（默认 `zfw1989@gmail.com`）尝试发 Gmail SMTP 邮件，成功与队列用尽（exit 2）不发。Gmail 应用专用密码只存在仓库外的 `%LOCALAPPDATA%\Wokwise\mail-alert.json`，用 Windows DPAPI 按当前用户加密，绝不入仓库或聊天。本机已于 15:25 完成配置，15:26 的测试邮件被 Gmail 接受。2026-12-25 首次真实失败触发了发送尝试，但 Gmail SMTP 连接超时（`Connection timeout`），该次邮件未送达。如需重配，在你自己的终端运行 `pnpm run social:setup-alert`（隐藏输入；需开启两步验证后创建 16 位 Google 应用专用密码），再运行 `pnpm run social:test-alert` 发一封测试邮件。10:45 的 DSH 复查仍是兜底。发信本身失败时保留原退出码，并把本次尝试写进当日日志。详见 [HANDOFF.md](HANDOFF.md) §5.10。

### 每日 Pinterest 食谱卡（本地自动化）

2026-12-28 用户发掉速查表后，Pinterest 余下工作改为按已批准的[文案包](docs/campaigns/wok-heat/pinterest-posts.md)每天发 1 张食谱卡。创建任务时，第 1 张 Tomato & Egg Stir-Fry 已在本机实际发布，并在公开看板核验：<https://www.pinterest.com/pin/1149403136196137713/>。用户手动发的速查表单独记录，不在自动化队列里，不会被重发。

- [`pinterest/queue.json`](pinterest/queue.json) 是 10 张菜谱卡的顺序队列；[`pinterest/state.json`](pinterest/state.json) 是唯一发布账本（`docs/campaigns/wok-heat/tracker.csv` 是人工流量指标记录，不是发布状态）。目标 board 是 [Chinese Home Cooking, Made Clear](https://www.pinterest.com/zfw1989/chinese-home-cooking-made-clear/)。
- Windows 任务 **You and Me Kitchen Daily Pinterest Scheduler** 每天 **11:00（Asia/Shanghai）** 在已登录用户的会话里运行 `node scripts/pinterest/publish-with-alert.mjs`；从 2026-12-29 起，到 2027-01-06 止。它需要电脑开机、联网和 Edge 保持 Pinterest 登录。首张是 `egg-fried-rice`，按队列到 2027-01-06 处理完 `potato-beef-stew`；每个上海自然日最多成功发 1 张，全部完成后静默 exit 2，不发信。真实失败会沿用短视频调度器的 Gmail 失败告警。另有一条 11:30 的 DSH 验收检查结果。
- 发布用 `huashu-chrome` 操作本机已登录的 Edge 原生界面，仓库不保存 Pinterest 密码或 Cookie。自动保存后、点击 Publish 前，脚本核对标题、链接、描述、alt、目标 board 和可用按钮；**只有在公开 board 按完全一致的标题看到 Pin 后才写 `published`**。点击后结果不确定时保留 `pending`，下次运行时只查看 board，不会再自动点 Publish，因此重试不会重复发帖。
- 只读检查：`pnpm run pinterest:plan`（不打开浏览器、不改状态）和 `pnpm run test:pinterest`。不要把真正发布脚本当测试来跑，也不要手改 `pinterest/state.json` 假装已发布。`pinterest/logs/` 已 gitignore。

```sh
pnpm run lint         # Biome
pnpm run typecheck    # 生成路由 + tsc --noEmit
pnpm run test:app     # 35 个 Node 测试（逻辑、元数据、发现文件）
pnpm run test:social  # 19 个短视频队列、文案长度、排期状态与失败告警检查
pnpm run test:pinterest # 13 个 Pinterest 队列、账本、每日闸门、浏览器安全与失败告警检查
pnpm run test:e2e     # 21 个 Playwright 端到端测试
pnpm test             # build → typecheck → test:app → test:social → test:pinterest → test:e2e
pnpm run build:pages  # GitHub Pages workflow 使用的静态导出
pnpm run generate:discovery # 从路由数据重写 public/robots.txt 与 public/sitemap.xml
pnpm run generate:heat-sheet # 重生成 1080×1620 的 Pinterest 火候速查卡
pnpm run generate:pins       # 重生成 docs/campaigns/wok-heat/pins/ 的 10 张菜谱卡片
pnpm run pinterest:plan       # 只读：下一张到期的 Pin（不打开浏览器、不改状态）
```

CI 会跑 lint、typecheck、`test:app`、`test:social`、`test:pinterest`、两种静态构建与 Playwright Chromium 的 `test:e2e`（`PLAYWRIGHT_CHANNEL=chromium`）。本地 `test:e2e` 默认使用已安装的 Google Chrome。

技术栈：TanStack Start + React 19 + Vite 8 + TypeScript + 原生 CSS（全部自定义属性用 `--a7s-*`）；Vercel 托管生产站，GitHub Pages 为静态镜像。`src/school/` 放领域数据、逻辑、store 与页面组件（含 `heritage.ts`、`heritage` 页面、`feedback.ts` 与 `FeedbackPage.tsx`）；`src/routes/` 是文件路由；`.github/ISSUE_TEMPLATE/` 是引导式反馈表单；`tests/school/`、`tests/social/`、`tests/pinterest/` 与 `tests/e2e/` 是测试；`docs/screenshots/` 为当前产品截图（含课程、菜谱、计时、My kitchen、Heritage 专题、反馈页、移动端与暗色）；`src/school/wokHeat.ts` 与 `LessonQuickGuide.tsx` 是火候直答页的数据与呈现；`docs/campaigns/wok-heat/` 是流量试点的说明、帖子、UTM 链接、记录表和卡片；`scripts/generate-wok-heat-cheat-sheet.mjs` 与 `scripts/generate-pinterest-recipe-cards.mjs` 从内容数据生成这些图片；`scripts/pinterest/`、`pinterest/` 是 Pinterest 的队列、状态账本、看板核验发布器和失败告警包装器；`scripts/social/` 与 `social/` 是本地每日短视频的渲染、文案与排期状态。

## 归属与许可

使用 **a7S Builder v1.0.0** 开源脚手架（MIT）生成，原许可保留在 [LICENSE](LICENSE)。
