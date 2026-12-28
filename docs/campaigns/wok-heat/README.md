# Wok-heat 获客实验 — You & Me Kitchen

> 2026-12-28 准备完成 · **未发布**。这是 4 周的单焦点实验资料包：先把一个具体问题答好，再把它送到会问这个问题的人面前。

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
| [`tracker.csv`](tracker.csv) | 手动日报/周报表格模板（留空，等你发布后填） |

相关入口实现：`src/school/LessonQuickGuide.tsx`、`src/school/wokHeat.ts`；答案页只在 `/learn/heat/` 启用，其他 5 课结构不变。

## 这一周先做什么（Day 1 = 你实际发布第一条的日期）

- **Day 1：** 在 Pinterest 发第 1 张速查表，复制 [`pinterest-posts.md`](pinterest-posts.md) 的链接。把帖子的公开 URL 填到 [`tracker.csv`](tracker.csv)。
- **Day 2–11：** 每天一张菜谱卡，按 `pinterest-posts.md` 的顺序或挑你当天想推的菜；该文件给出每张的标题、描述、alt text 和链接。一天只花约 10 分钟，不要一天把 10 张全发完。
- **有合适问题时：** 去 Reddit 认领一个真实的 “stir-fry steams / how hot a wok / oil smoking” 问题，读版规后按 [`reddit-replies.md`](reddit-replies.md) 用自己的口吻回答。**没问题就不要硬回帖**。版规不许放链接时只贴纯文字，不放链接。不要自发链接帖、不要私信、不要刷票。
- **先别做：** 买广告、再开新平台、扩新一季短视频、把 10 张图重复发到多个 board。现有 TikTok/X 预约照常跑。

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
pnpm run test:app              # 34 个 Node 测试
pnpm run test:e2e              # 21 个 Playwright 测试
```

- 两张素材都从同一份数据生成：速查表来自 `WOK_HEAT_GUIDE`；菜谱卡来自 `RECIPES` 与 `TECHNIQUE_MAP`。改文案后重跑，不要只改 PNG。
- 生成脚本会检查尺寸与是否超出版面；其他测试会检查 `/learn/heat/` 的标题/描述、三信号、两条补救、安全文案、3 个练习链接、速查表 200 与移动端无横向溢出。
- 使用前先确认线上 `/learn/heat/` 与 `/guides/wok-heat-cheat-sheet.png` 已随部署上线。
