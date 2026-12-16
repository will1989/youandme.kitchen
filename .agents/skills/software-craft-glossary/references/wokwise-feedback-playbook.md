# Wokwise feedback playbook (project overlay)

This is a local routing aid for this repository's copy of Software Craft Glossary. It narrows where to look; the term entry itself is the source of the Diagnostic, Moves, and Verify.

## Required sequence

1. Restate the concrete symptom, then start with the matching row below.
2. Open only the candidate files that fit, then the matching `###` term entries. Read their Ask / Moves / Verify.
3. Choose 1–3 terms for a narrow issue (more only for a broad audit). Explain the chosen term in plain Chinese before using it.
4. Apply the Move directly to code in this repo, respecting `AGENTS.md` and `HANDOFF.md`. If the user only asked for a review, report findings instead.
5. Verify with a real command or observable before/after check, then reply in 大白话: 现象 → 哪个做法（术语 + 一句白话解释）→ 改了什么 → 怎么确认的.

If no term fits after checking, say so and keep debugging with evidence; never invent a meaning or force a term.

## Routing table (paths are relative to the skill root)

| 用户反馈 | 先看这些文件 | 候选用词（按 `###` 标题搜） |
|---|---|---|
| 界面卡顿 — 滚动掉帧、点击/动画慢、输入延迟 | `terms/ux/interaction-and-motion.md`; `terms/ux/perception-and-cognition.md`; `terms/ux/async-states-and-feedback.md`; `terms/ux/layout-stability.md`; `terms/systems/performance-and-resource-flow.md` | Frame budget, Jank, Frequency-gated motion; Perceived latency, Response time limits, Doherty threshold; Pending state, Loading priority, Instant feedback; Layout shift, Cumulative Layout Shift (CLS), Font loading shift; Bottleneck, Debounce / throttle, Queuing delay |
| 操作手感怪 — 拖拽、悬停、点击、切页不如预期 | `terms/ux/interaction-and-motion.md`; `terms/ux/input-forgiveness-and-errors.md`; `terms/ux/async-states-and-feedback.md`; `terms/ux/accessibility-and-inclusion.md` | Direct manipulation, Interruptibility, Velocity handoff, Momentum projection, Hysteresis, Ease-out versus ease-in; Input buffering, Validation timing, Undo over confirm, Forgiving format; Optimistic UI, Rollback, Instant feedback; Hit target size, Focus visibility |
| 页面选项太复杂 — 多、挤、找不到、要猜 | `terms/ux/navigation-and-information-architecture.md`; `terms/ux/perception-and-cognition.md`; `terms/ux/visual-consistency-and-density.md`; `terms/ux/copy-and-content-clarity.md`; `terms/product-and-evolution/product-judgment-and-adoption.md` | Information scent, Progressive disclosure, Content hierarchy; Cognitive load, Hick's law, Recognition over recall, Mental model; Visual hierarchy, Information density; Microcopy, Verb-first labels, One verb per action, Front-loading; Sensible defaults, Escape hatch, Friction log, Paper cuts, Pit of success |
| 局部报错拖垮全站 — 一个组件/请求/数据出错，整页白屏或失效 | `terms/resilience/failure-design-and-flow-control.md`; `terms/ux/async-states-and-feedback.md`; `terms/logic-and-measurement/verification-and-quality.md` | Fault isolation, Graceful degradation, Timeout, Retry with backoff and jitter, Circuit breaker, Backpressure; Complete state coverage, Rollback, Pending state; Regression gates |
| 怀疑测试假通过 — 测试很绿但没证明问题 | `terms/logic-and-measurement/truth-evidence-and-metrics.md`; `terms/logic-and-measurement/verification-and-quality.md` | Vacuously true, Denominator blindness, False positive, False negative, Selection bias, Observer effect, Goodhart's law; Invariants, Property-based testing, Golden / snapshot tests, Visual regression testing, Regression gates |

## Verification hooks in this repository

- Use the real scripts in `package.json`: `pnpm run lint`, `pnpm run typecheck`, `pnpm run test`, `pnpm run test:app`, `pnpm run test:e2e`, and `pnpm run test:social`. Pick the narrowest that covers the change.
- For “test passes falsely”, prove the test can fail: reproduce the bug or write the failing assertion first, then make it pass; inspect assertions for vacuous winners, missing state branches, or wrong denominators.
- Report only observed results. “改完应该好了” is not verification.

