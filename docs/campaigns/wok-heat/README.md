# Wok-heat 获客实验 — You & Me Kitchen

> 2027-01-01 更新 · **已开始发布**。这是 4 周的单焦点实验资料包：先把一个具体问题答好，再把它送到会问这个问题的人面前。
>
> **当前发布状态（6/10）：** 速查表已由用户在 Pinterest 手动发布（<https://pin.it/4r2D7lPaD>）；第 1 张食谱卡 Tomato & Egg Stir-Fry 已于 12-28 发布（<https://www.pinterest.com/pin/1149403136196137713/>）；第 2 张 Egg Fried Rice 已于 12-29 11:00 由 Windows 任务发布，公开页 <https://www.pinterest.com/pin/1149403136196202377/> 与图板已核验；第 3 张 Scallion Oil Noodles 于 12-30 11:00 两次遇到 Pinterest 页面加载超时，修复脚本后仅补跑当天一次，11:42 成功，公开页 <https://www.pinterest.com/pin/1149403136196289860/> 已核验（HANDOFF §5.22）；第 4 张 Hand-Torn Cabbage 于 12-31 11:00 自动任务标题保存超时（无 pending、无发布，告警邮件也未送达），现场验证后仅补跑当天一次，11:34 成功并公开核验 <https://www.pinterest.com/pin/1149403136196370809/>（HANDOFF §5.24）。第 5 张 Mapo Tofu 于 2027-01-01 11:00 由 Windows 任务记录发布成功，11:31 公开验收确认标题、追踪链接和图板（<https://www.pinterest.com/pin/1149403136196457417/>）。第 6 张 Pepper Pork Stir-Fry 于 2027-01-02 11:00 自动任务发布成功，11:31 公开验收确认标题、追踪链接与图板（<https://www.pinterest.com/pin/1149403136196539425/>）。余 4 张从 2027-01-03 起每天 11:00 由任务 `You and Me Kitchen Daily Pinterest Scheduler` 最多发 1 张；机器可读状态以 [`pinterest/state.json`](../../../pinterest/state.json) 为准。

## 为什么押这一题

Google Search Console 在 2026-12-24 的历史快照只有 **9 次展示、0 次点击**；其中 `/learn/heat/` 拿到 3 次展示，查询提示里出现过 “wok heat”。这只够当作**选题线索**，不能当成需求已被验证，也不是 3 次访问。先给它 4 周，让一个页面和一种分发方式积累足够数据。

目标不是“多几个点赞”。**主指标：首个 30 天至少 100 次来自外部渠道的真实访客**（先看 Reddit 与 Pinterest）。**次指标：练习菜谱页是否有人接着看**。不买广告、不扩新一季、不改已排到 12 月 31 日的 TikTok/X。

## 已经交付的素材

| 素材 | 用途 |
| --- | --- |
| [Wok-heat 答案页](https://youandme.pub/learn/heat/) | 首屏下方直接回答 **How hot should a wok be?**：干锅水滴、油纹、葱段三信号；包含过热/过冷补救、安全提示、3 个练习菜谱与一页速查表入口 |
| [`public/guides/wok-heat-cheat-sheet.png`](../../../public/guides/wok-heat-cheat-sheet.png) | 1080×1620 竖版速查表；Pinterest 第 1 张，也是答案页里的可下载图片 |
| [`pins/`](pins/) 十张 1000×1500 菜谱卡 | 每张用真实菜谱数据生成（名称、拼音、时间、份数、食材/步骤数、技法、描述、why），指向对应菜谱；不是截图或假 UI |
| [`pinterest-posts.md`](pinterest-posts.md) | 11 条可直接复制的标题、描述、alt text、先后顺序与带参链接 |
| [`reddit-replies.md`](reddit-replies.md) | 3 份先给完整帮助、最后才披露作者身份的回复草稿；附发帖前检查清单 |
| [`links.csv`](links.csv) | 14 条带参链接（11 条 Pinterest、3 条 Reddit）与对应位置 |
| [`tracker.csv`](tracker.csv) | 人工记录访客/页浏览指标的表格（不是发布账本；自动发布状态看 `pinterest/state.json`） |
| [`pinterest/queue.json`](../../../pinterest/queue.json) / [`pinterest/state.json`](../../../pinterest/state.json) | Pinterest 10 条食谱内容的队列与发布账本；速率限制、去重与核验由发布脚本负责 |

相关入口实现：`src/school/LessonQuickGuide.tsx`、`src/school/wokHeat.ts`；答案页只在 `/learn/heat/` 启用，其他 5 课结构不变。

- **首周复盘（2026-12-29）：** [review-2026-12-29.md](review-2026-12-29.md) 记录 Vercel / GSC / Bing / TikTok 的实际读数与限制。样本仍小且窗口混入多项改动，因此继续观察、不启动 CTA 实验；文中预注册了 1/5 的复查门槛与唯一候选。唯一代码改动是缩短首页 meta description，回应 Bing 的“Meta Description 太长或太短”。
- **赛季收尾复盘（2027-01-01）：** [review-2027-01-01.md](review-2027-01-01.md) 汇总赛季交付、Vercel / GSC / Bing / TikTok 的实际读数与限制。结论是交付完成但获客未验证：**不原样续下一季**，先完成已授权的 Pinterest 队列到 1/6，再按 1/5 门槛复查；没有创建新季内容、排期或付费资源。

## 发布节奏（2026-12-28 起）

- **Day 1 已完成：** 2026-12-28 用户已手动发布火候速查表（<https://pin.it/4r2D7lPaD>）；同日的 1 张食谱卡 Tomato & Egg Stir-Fry 也已发布并核验。自动化队列不包含速查表，不会再发它；`pinterest/state.json` 只把已核验的 10 条食谱内容计入。
- **Day 2–10（2026-12-29 → 2027-01-06）：** Windows 任务 `You and Me Kitchen Daily Pinterest Scheduler` 每天 **11:00 Asia/Shanghai** 运行，在已登录的 Edge 里只发当天到期的一张卡，顺序见 `pinterest/queue.json`。每天最多一张，不补发多张、不重复发；全部 10 张已发布后会自动静默结束（进程退出码 2）。任务仅在电脑开机、联网、Edge 保持登录时能运行；错过会由 Windows「仅在错过时启动」机制在可用时启动，但当天仍然只发 1 张。
- **自动发布如何核验：** 脚本先在自己的公开 board `Chinese Home Cooking, Made Clear` 按**完全一致的标题**查重；已存在就补记账本，不点击发布。否则才上传本地 PNG、填标题/描述/alt/带 UTM 的链接、等自动保存完成后验证 6 项再点击「发布」。只有随后在公开 board 看到同名 Pin，才把 `status: published` 和 URL 写进 `pinterest/state.json`。若点击后结果不确定，会留下 `pending`；下一次只查看 board，**绝不自动再点发布**。
- **查看进度（只读）：** 运行 `pnpm run pinterest:plan` 可看今天是否到期与下一张；不会打开浏览器、不会改状态。`pinterest/state.json` 的 `lastCompletedRunDate` 每天最多前进一步。`pinterest/logs/YYYY-MM-DD.log`（已 gitignore）记录每次尝试；失败会向已配置的邮箱发告警。每天的 DSH 11:30 验收会查看任务结果、日志和公开 board。
- **有合适问题时（仍由人手动）：** 去 Reddit 认领一个真实的 “stir-fry steams / how hot a wok / oil smoking” 问题，读版规后按 [`reddit-replies.md`](reddit-replies.md) 用自己的口吻回答。**没问题就不要硬回帖**。版规不许放链接时只贴纯文字，不放链接。不要自发链接帖、不要私信、不要刷票。
- **先别做：** 买广告、再开新平台、扩新一季短视频、把 10 张图重复发到多个 board。现有 TikTok/X 预约照常跑；`social/state.json` 与它们无关，不要改。

## 14 天与 30 天的闸门

在 Vercel → Web Analytics 看 **Top Referrers** 和 **Top Pages**；数据有延迟，每次只记录前一天之前完整日的数据。

- **Day 14：** 看每个渠道的累计外部引荐访客。如果某个渠道 **少于 20 位外部访客**，且对应页面没有可见起色：换一个钩子（换标题开头/换问题/换首图），不要扩大发布量。
- **Day 30：** 看全渠道累计外部访客是否达到 **100**；并把 `/learn/heat/` 的页面浏览与 3 个练习菜谱页（`/cook/egg-fried-rice/`、`/cook/hand-torn-cabbage/`、`/cook/pepper-pork/`）的浏览作粗方向参考。若达到 100 且练习页确有上升，把带来最多外部访客的那条做法再做四周；若全渠道不到 100，换标题开头/首图/问题也只再小试一次，没有起色就停，不扩渠道、不投钱。

### 量什么，怎么记

- **只相信后台原话。** 当前是 Vercel Hobby：可以看到 page views、top pages、referrers、国家/设备等，**没有 Custom Events、没有 UTM 报告、没有用户级漏斗**。所以 UTM 参数是给链接留来源标记/未来工具用的；**不要声称 Vercel 后台能按 UTM 分组**，也不要把 page view 说成“有人学完了”。课程完成写在浏览器本地，页面不知道。
- **真实访客数**只看 Vercel 的 Visitors / Referrers。自己点自己的链接、测试或社媒预览不算；referrer 被隐私模式抹掉时可能落入 direct，不要把 direct 全算作战绩。
- **次指标只作方向。** 3 个练习菜谱页的 pageviews 变化只说明“有人继续逛”有多一点迹象，无法把某位读者配回某个 Reddit 回复。若硬要说“继续率”，只能叫**页浏览比例粗代理**，不能叫转化率，也不能用来证明课程完成。
- **每周手动抄一次**到 [`tracker.csv`](tracker.csv)：`date`、`post_url`（已发内容）、`referrer_visitors`、`linked_recipe_pageviews`、`notes`（换了什么开头/收到了什么提问）。Vercel Hobby 只留 30 天历史，第 28 天前务必截一次图或抄下汇总。
- 台账：每天或每周固定一个时间，只看前一日的完整数据；Reddit 有回答时再看。**不要为了记数专门点击自己的链接**，也别把自家浏览器打开的页面混进结果。

## 复现与检查

```sh
pnpm run generate:heat-sheet   # 重生成 1080×1620 的速查表 PNG
pnpm run generate:pins         # 重生成 10 张菜谱卡 PNG（playwright + Chrome）
pnpm run test:app              # 35 个 Node 测试
pnpm run test:pinterest       # 13 个 Pinterest 队列/账本/速率限制/浏览器安全与告警测试
pnpm run test:e2e              # 21 个 Playwright 测试
pnpm run pinterest:plan        # 只读查看下一条 Pinterest 日程，不改状态
```

- 两张素材都从同一份数据生成：速查表来自 `WOK_HEAT_GUIDE`；菜谱卡来自 `RECIPES` 与 `TECHNIQUE_MAP`。改文案后重跑，不要只改 PNG。
- 生成脚本会检查尺寸与是否超出版面；其他测试会检查 `/learn/heat/` 的标题/描述、三信号、两条补救、安全文案、3 个练习链接、速查表 200 与移动端无横向溢出。
- 使用前先确认线上 `/learn/heat/` 与 `/guides/wok-heat-cheat-sheet.png` 已随部署上线。
- Pinterest 自动发布实现：`pinterest/queue.json`、`pinterest/state.json`、`scripts/pinterest/{lib,publish,publish-with-alert}.mjs` 与 `tests/pinterest/*.test.mjs`。不要为测试运行会真正发布的命令；只读用 `--plan`。`pinterest-posts.md` 仍是文案的单一来源，`tests/pinterest/automation.test.mjs` 会逐条比对队列与文案。
- **脚本重试边界：** 每次运行只在 `state.pending` 为空且队列尚有未发布项时发当天那 1 张；`pending` 存在时只查 board，发现即补记为 `published`，未发现则失败退出、保留 `pending` 等人工确认。不要手改账本去「修」一个还没在 board 上看见的 Pin。
