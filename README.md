# 冰箱清道夫

**打开冰箱，今晚有着落了。**

给下班不想纠结吃什么的做饭新手：勾一勾冰箱里已有的食材，它按「用得上得多、缺得少」把菜谱排好，再告诉你今晚怎么开火、还缺哪几样要买。不用注册，不接第三方 API，下厨数据只存在你自己的浏览器里。

## 现在就能试

本地地址：<http://127.0.0.1:5174/>

1. 在左侧「我的冰箱」点选 **番茄**、**鸡蛋**（也可以直接点一个「懒人一键」预设）。右侧菜单会立刻重排，排在第一的是现在就能做的 **番茄炒蛋**。
2. 卡片上会写已有几样、还缺什么。点「缺料入清单」把某道菜还缺的食材加入右上角「买菜清单」；买齐哪些就勾哪些，再点「把已买的放进冰箱」，冰箱和菜单会同步更新。
3. 点「看做法」进入菜谱详情：现有 / 还缺 / 可选食材分组、分步做法、小窍门都在这儿，每完成一步点一下打勾。收藏、冰箱和买菜清单都会留在本机，刷新也不丢。

想清空重来，点「清空」即可。食材名字旁边带 `+` 的直接点选，已选中的再点一次就拿出来。

## 首版里有什么

- **34 道家常菜**：番茄炒蛋、青椒土豆丝、番茄鸡蛋面、麻婆豆腐、土豆炖牛肉、清蒸鲈鱼、三明治……涵盖快手小炒、汤羹、蒸菜、主食和凉菜，素菜 19 道、20 分钟内 27 道。
- **45 样可选食材**：按蛋奶豆、蔬菜、肉禽水产、主食、香辛干货分类，支持按名字搜索。
- **聪明的默认项**：盐、食用油、白糖、生抽、老抽、料酒、香醋、淀粉、白胡椒粉、清水默认家里都有，不计入缺料，也不会跑进买菜清单；葱姜蒜等按普通食材勾选，配方里的「可选」食材不影响能不能做。
- **好用的排序与筛选**：只计必需食材；匹配度越高、缺得越少，排得越靠前。支持「现在就能做」「20 分钟内」「素菜」「我的收藏」。选了食材后默认只显示用得上的菜，可点「展开全部菜谱」。
- **用起来顺手**：手机窄屏、深色模式、键盘操作与减少动效都已适配。买菜清单用原生复选框，能真打勾，也能把买到的东西一键放回冰箱。

没有账号、支付、数据库或外部模型调用。本地存储键名为 `fridge-cleaner:v1`；清空浏览器站点数据就能彻底重置。

## 本地开发

要求 Node.js 24+（本机为 26）和 pnpm 10.34.5。

```sh
pnpm install
pnpm dev        # Vite Node SSR → http://127.0.0.1:5174/
pnpm build      # 官方 cf（Cloudflare Workers）构建
```

当前这台 Windows 机器的 workerd 无法创建 Worker 缓存目录，所以 `pnpm dev` 使用 Vite 自带的 Node SSR（`vite.config.ts` 只在 build 时接入 Cloudflare 插件；同时关闭了本地无法运行的 runtime types 生成）。`pnpm dev:cf` 保留给 workerd 正常的环境。`pnpm build` 已验证可以通过，未做任何云端部署。

常用检查：

```sh
pnpm run lint       # Biome
pnpm run typecheck  # 生成路由 + tsc
pnpm run test:app   # 数据/匹配/购物清单逻辑单测（38 条）
pnpm run test:e2e   # Playwright + 本机 Chrome（6 条流程）
pnpm test           # build → typecheck → test:app → test:e2e
```

E2E 复用了正在运行的开发服务器，`playwright.config.ts` 里配置了 `reuseExistingServer`。测试覆盖了选食材后菜单重排、缺料加入清单、勾选已买并放回冰箱、详情页步骤打勾与收藏、刷新持久化、筛选与搜索、空状态、损坏的本地存储、390px 窄屏不截断/不横向溢出、深色主题和控制台无报错。

## 目录速览

- `src/fridge/data.ts` — 食材目录、预设与 34 道菜谱数据
- `src/fridge/logic.ts` — 匹配评分、筛选、购物清单与存储容错
- `src/fridge/store.ts` — 外部 store、localStorage 同步、toast 与清单抽屉状态
- `src/fridge/HomePage.tsx`、`RecipePage.tsx`、`components.tsx`、`icons.tsx` — 界面
- `src/style.css` — 全部产品样式与 `--a7s-*` 设计变量
- `tests/fridge/logic.test.ts`、`tests/e2e/fridge.spec.ts` — 自动化测试
- `docs/screenshots/` — 最终界面截图

## 来源与许可

本项目由 **a7S Builder v1.0.0**（MIT，[A7s-AI/a7s-builder](https://github.com/A7s-AI/a7s-builder)）脚手架生成，按 MIT 许可发布，详见 `LICENSE`。产品数据、界面与逻辑为本项目原创。
