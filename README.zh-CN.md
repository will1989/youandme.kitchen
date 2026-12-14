# 冰箱清道夫（中文说明）

完整中文使用说明请见 [README.md](README.md)。核心信息：

- 本地地址：<http://127.0.0.1:5174/>
- 本地启动：`pnpm dev`（当前 Windows 环境的 workerd 无法创建缓存目录，因此使用 Vite Node SSR；`pnpm build` 仍为官方 `cf build`）
- 数据：34 道菜谱、45 样食材；冰箱、收藏与买菜清单全部保存在浏览器 `localStorage`（键 `fridge-cleaner:v1`），无账号、无 API、无云部署
- 检查：`pnpm run lint`、`pnpm run typecheck`、`pnpm test`
- 由 a7S Builder v1.0.0（MIT）脚手架生成
