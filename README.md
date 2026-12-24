# Rooftop Rumble — YYC3-Connorsmash

![YYC³ Family Banner](public/yyc3-family.png)

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

**中文** | [English](#english)

[![CI](https://github.com/YYC-Cube/YYC3-Connorsmash/actions/workflows/ci.yml/badge.svg)](https://github.com/YYC-Cube/YYC3-Connorsmash/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-green.svg)](package.json)
[![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)](https://vite.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tested with Vitest](https://img.shields.io/badge/tested_with-Vitest_5-729b1b?logo=vitest&logoColor=white)](tests/smoke.test.ts)
[![Contributing](https://img.shields.io/badge/contributions-welcome-orange)](CONTRIBUTING.md)
[![Code of Conduct](https://img.shields.io/badge/code_of_conduct-required-red)](CODE_OF_CONDUCT.md)
[![Security Policy](https://img.shields.io/badge/security-policy-blueviolet)](SECURITY.md)
[![Coverage](https://img.shields.io/badge/coverage-46%25-yellow)](./vitest.config.ts) <!-- yyc3:coverage-badge -->

Rooftop Rumble（Knockout Arcade）是一款原创街机平台格斗游戏：可挑战 CPU，或与好友共享键盘双人对战。基于 React 19 + Vite 8 + Tailwind CSS 4，纯浏览器本地运行。Developed by **YYC³ Team** · YYC³ (YanYuCloudCube™).

## 🌍 设计语言 · Design Language

**双语全局全维度覆盖 / Bilingual global coverage in all dimensions**

- 当前语种 / Current language：**中文 / Chinese**（默认显示 / default display）
- 副语种 / Secondary language：English
- 可安装 YYC³ 自研语言包 / Installable YYC³ self-developed i18n package：

```bash
npm i @yyc3/i18n-core
```

> @yyc3/i18n-core 是 YYC³（YanYuCloudCube）智能应用链中的国际化基础设施层，为整个生态提供多语言、AI翻译、MCP协议集成能力。它不仅是一个独立的 i18n 框架，更是 YYC³ 生态「五高五标五化五维」核心理念在国际化领域的具体落地。
>
> @yyc3/i18n-core is the i18n infrastructure layer of the YYC³ (YanYuCloudCube) intelligent application chain, providing multilingual support, AI translation and MCP protocol integration. It is not only an independent i18n framework, but also a concrete implementation of the YYC³ "Five-High, Five-Standard, Five-Transformation, Five-Dimension" core philosophy in the internationalization domain.

## 特性

- **完整格斗引擎**（`src/App.tsx`，684 行）：`requestAnimationFrame` 驱动的固定步进游戏循环（`step()`），含命中判定（`applyHit`）、击退、血量与 120 秒计时。
- **8 位可选角色**：VEX / BOLT / CINDER / MOTH / RIME / ORBIT / RIVET / ECHO，各有风格定位（Rushdown / Ranged / Heavyweight / Aerial 等）、速度、重量与专属普通技/特殊技。
- **3 个战斗场地**：City（天台）/ Foundry / Sanctum，各自平台布局与场景绘制（memo 化场景组件）。
- **单人 CPU 对战与本地双人**：键盘控制（ControlKeys/Keycap 提示），RosterPicker 选人、StagePicker 选场。
- **纯代码视觉**：SVG 精灵与程序化场景，无图片资源；WebAudio 蜂鸣音效。
- **对局流程**：暂停、重开、胜负结算与阵容锁定（Lineup）。

## 快速开始

```bash
pnpm install
pnpm run dev
pnpm exec tsc --noEmit
pnpm run test
pnpm run build
```

## 架构

```mermaid
flowchart LR
    A["index.html → src/main.tsx 入口"] --> B["src/App.tsx 游戏宿主"]
    B --> C["freshGame / step 游戏状态机"]
    B --> D["rAF 游戏循环与键盘输入"]
    C --> E["Arena 场景渲染（3 场地）"]
    B --> F["RosterPicker / StagePicker / PlayerCard"]
```

| 模块 | 职责 |
| --- | --- |
| `index.html` | 挂载点（`#root`），SEO 描述与标题 |
| `src/main.tsx` | React 应用入口 |
| `src/App.tsx` | 游戏状态机、rAF 循环、角色/场地数据、命中判定、全部 UI |
| `src/index.css` | Tailwind CSS 4 样式 |
| `tests/smoke.test.ts` | 基线冒烟测试（挂载点与包名校验） |

## 安全与隐私

- 纯本地单机游戏：无账号、无联网对战、无上传、无遥测，全部数据仅存于浏览器内存。

## 文档

<!-- yyc3:dev-docs -->
> 📘 开发者文档：[目录索引](./docs/yyc3-connorsmash/README.md) · [架构说明](./docs/yyc3-connorsmash/yyc3-connorsmash-架构说明.md) · [快速开始与构建测试](./docs/yyc3-connorsmash/yyc3-connorsmash-快速开始-构建测试.md) · [发布运维与 FAQ](./docs/yyc3-connorsmash/yyc3-connorsmash-发布运维-FAQ.md) · [文档总索引](./docs/README.md)


| 文档 | 说明 |
| --- | --- |
| [CONTRIBUTING.md](CONTRIBUTING.md) | 贡献指南 |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | 社区行为准则 |
| [SECURITY.md](SECURITY.md) | 安全政策 |
| [docs/logs](docs/logs) | 会话日志 |

## 许可证

MIT — 见 [LICENSE](LICENSE)。

---

## English

Rooftop Rumble (Knockout Arcade) is an original arcade platform fighter: challenge the CPU or share a keyboard for local 2-player matches. Built with React 19, Vite 8 and Tailwind CSS 4, fully local in the browser. Developed by **YYC³ Team** · YYC³ (YanYuCloudCube™).

### Features

- **Complete fighting engine** (`src/App.tsx`, 684 lines): a fixed-step game loop driven by `requestAnimationFrame` (`step()`), with hit detection (`applyHit`), knockback, health and a 120-second timer.
- **8 playable characters**: VEX / BOLT / CINDER / MOTH / RIME / ORBIT / RIVET / ECHO — each with a style (Rushdown / Ranged / Heavyweight / Aerial…), speed, weight and dedicated normal/special moves.
- **3 battle stages**: City (rooftop) / Foundry / Sanctum, each with its own platform layout and scenery (memoized stage components).
- **CPU vs. local 2-player modes**: keyboard controls (ControlKeys/Keycap hints), RosterPicker and StagePicker screens.
- **Code-only visuals**: SVG sprites and procedural scenery, no image assets; WebAudio beeps for sound.
- **Match flow**: pause, restart, win/lose settlement and lineup locking.

### Quick Start

```bash
pnpm install
pnpm run dev
pnpm exec tsc --noEmit
pnpm run test
pnpm run build
```

### Architecture

```mermaid
flowchart LR
    A["index.html → src/main.tsx entry"] --> B["src/App.tsx game host"]
    B --> C["freshGame / step game state machine"]
    B --> D["rAF loop and keyboard input"]
    C --> E["Arena stage rendering (3 stages)"]
    B --> F["RosterPicker / StagePicker / PlayerCard"]
```

### Security / Privacy

- Fully local single-player game: no accounts, no online matchmaking, no uploads, no telemetry — everything lives in browser memory.

### License

MIT — see [LICENSE](LICENSE).

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
