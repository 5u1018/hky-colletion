# AGENTS.md

本文件为 AI 编码代理与本仓库维护者提供工作指南。修改项目前请先阅读。

## 项目概览

- **项目**：黄可怡 · 个人作品集（单页静态网站）
- **定位**：以简洁的编辑杂志风格，记录和展示影像、图像、链接、文档四类作品。
- **技术栈**：原生 HTML + CSS + JavaScript，无框架、无构建步骤、无运行时依赖。
- **入口**：`index.html`，可直接双击通过 `file://` 打开，也可由任意静态服务器托管。
- **界面语言**：简体中文。所有面向用户的文案保持中文（可保留设计性英文小标签）。
- **视觉关键词**：暖纸色、墨黑、朱砂红、宋体大标题、Instrument Serif 斜体、大量留白、12 栏作品网格。

## 快速开始

```bash
# 方式一：直接打开
# 双击 index.html

# 方式二：本地静态服务器（推荐用于调试）
cd "C:/Users/Administrator/Desktop/作品集"
python -m http.server 4173 --bind 127.0.0.1
# 访问 http://127.0.0.1:4173/index.html
```

项目没有 `package.json`、构建命令、Lint 或内置测试脚本。不要擅自引入构建工具链或包管理器。

## 文件地图

| 路径 | 作用 |
| --- | --- |
| `index.html` | 页面骨架：首屏、作品区、关于、页脚、作品详情 `<dialog>`、右侧管理抽屉及表单。 |
| `styles.css` | 全部样式。顶部 `:root` 为设计变量，文件末尾为响应式与打印/减少动效规则。 |
| `app.js` | 全部交互：数据持久化、渲染、筛选、详情弹窗、管理抽屉、表单校验、示例重置。 |
| `assets/covers/*.svg` | 8 件示例作品的原创封面。 |
| `assets/videos/moment.mp4` | 示例视频（CC0）。 |
| `assets/docs/*.pdf` | 示例文档：`field-notes.pdf`（4 页）、`statement.pdf`（3 页）。 |
| `assets/favicon.svg` | 站点图标。 |
| `.workbuddy-ai/` | 项目记忆与工作区数据，**不是临时缓存，不要删除**。 |

## 架构说明

### JavaScript

- `app.js` 是单个 IIFE（`"use strict"`），没有模块拆分，所有代码挂在同一个闭包内。
- 入口 `init()`：读取资料与作品 → 从 IndexedDB 恢复上传文件的 Object URL → 绑定事件 → 渲染。
- 全局状态集中在 `state`：`works`、`profile`、`filter`、`activeTab`、`editingId`、`sourceModes`、`drawerOpen`、`lastFocused`。
- 渲染函数：`applyProfile()`、`renderHero()`、`renderFilters()`、`renderWorks()`、`renderManageList()`；大部分变更后调用 `renderAll()`。
- 作品详情使用原生 `<dialog id="workDialog">`，由 `openWork(id)` 填充 `#dialogMedia` 与 `#dialogInfo`。
- 管理面板是自定义抽屉 `#adminLayer`，含 Tab（收录作品 / 已有作品 / 基本资料）、焦点陷阱、Esc 关闭、背景滚动锁定。
- 点击打开作品和筛选通过 `document` 事件委托（`[data-open]`、`[data-filter]`）；管理列表操作通过 `#manageList` 委托（`data-action`）。
- 用户输入进入 `innerHTML` 前必须经过 `escapeHTML()`；纯文本更新优先用 `textContent`。

### 作品数据结构

`DEFAULT_WORKS` 与 `normalizeWork()` 定义了作品字段：

```js
{
  id: "work-...",            // 唯一 ID；示例为 demo-*
  title: "作品名称",
  category: "video",         // video | image | link | document
  year: "2026",              // 四位年份
  role: "导演 / 剪辑",
  description: "作品说明",
  cover: "assets/covers/...",// 封面 URL（http(s)、相对路径或空）
  coverKey: null,            // 上传封面的 IndexedDB 键，如 "cover:<id>"
  src: "assets/videos/...",  // 内容 URL（http(s)、相对路径或空）
  srcKey: null,              // 上传内容的 IndexedDB 键，如 "content:<id>"
  linkLabel: "",             // 链接类作品的显示名称
  fileName: "moment.mp4",
  mime: "video/mp4",
  tags: ["标签一", "标签二"], // 最多 8 个
  featured: true,            // 是否精选；首屏取第一个 featured 作品
  createdAt: "ISO 时间",
  updatedAt: "ISO 时间",
  isDemo: true
}
```

运行时还会挂载 `_srcUrl` / `_coverUrl`（IndexedDB Blob 的 Object URL），**不会写入 localStorage**，`saveWorks()` 会剔除。

### 基本资料

`DEFAULT_PROFILE`：`name`、`english`、`role`、`bio`、`aboutLead`、`email`。默认邮箱 `hello@example.com` 是占位地址，正式使用前应通过「管理作品 → 基本资料」替换，或修改 `DEFAULT_PROFILE.email` 及 `index.html` 中对应的初始文案。

### 持久化

- **localStorage**
  - `hky-portfolio-works-v1`：作品元数据数组
  - `hky-portfolio-profile-v1`：基本资料
- **IndexedDB**
  - 数据库：`hky-portfolio-files-v1`，版本 1，对象仓库：`files`
  - 键：`content:<workId>`（上传的作品内容）、`cover:<workId>`（上传的封面或视频首帧）
  - 读取后通过 `getObjectURL()` 缓存为 `blob:` URL；替换、删除、重置时通过 `revokeKey()` / `discardKey()` 清理
- 数据只存在当前浏览器中，不会跨设备同步；清除站点数据会丢失上传内容。
- 修改 `DEFAULT_WORKS` 后，已访问过的浏览器仍会读取 localStorage 中的旧数据；需要用户点击「恢复示例作品」或提升存储键版本（如 `v2`）才能看到新示例。
- `handleResetDemo()` 会清空 IndexedDB、恢复 8 件示例作品并重置作品筛选/编辑状态；**不会重置基本资料**。

### 四类作品与媒体规则

| 类型 | 上传方式 | 链接方式 | 详情展示 |
| --- | --- | --- | --- |
| `video` | 视频文件 | MP4/WebM 直链，或 B 站、YouTube 页面链接 | `<video controls>` / `<iframe>` / 外部打开提示 |
| `image` | 图片文件 | 图片 URL | `<img>` 大图 + 打开原图 |
| `link` | 不支持上传 | 仅 http(s) 链接 | 封面 + 链接信息 + 新窗口打开 |
| `document` | 文档文件 | 文档 URL | PDF 用 `<iframe>` 内嵌预览；其他文档提示打开/下载 |

- 自动封面规则：图片默认原图即封面；视频上传后 `captureVideoFrame()` 尝试截取首帧（约 4 秒超时，取视频 15% 处且不超过 1.5 秒），失败则回退到 `makeFallbackCover()` 生成的 SVG 封面；链接和文档默认使用生成的 SVG 封面。
- 视频链接解析在 `getVideoInfo()`：`youtu.be`、`youtube.com`、`bilibili.com` 的 BV 号转 iframe，其余视为外链。
- 封面可选手动上传或填写 URL；手动封面优先于自动规则。
- 表单提示了建议大小（视频 100MB、图片 10MB、文档 50MB），但**当前代码没有硬性大小校验**；如需限制，应在写入 IndexedDB 前统一实现并同步更新提示文案。
- 表单字段限制：标题 `maxlength=40`、说明 `160`、标签输入 `60`、角色 `24`、链接名称 `30`、年份四位数字；标签按中英文逗号/顿号解析并去重（最多 8 个）。

### 样式与响应式

- 设计变量集中在 `styles.css` 的 `:root`：`--paper`、`--ink`、`--accent`、`--font-serif`、`--font-sans`、`--font-display`、`--container`、`--gutter`、`--ease`、`--header-h`。
- 字体来自 Google Fonts（Noto Serif SC、Noto Sans SC、Instrument Serif），并配置了系统回退字体；离线时仍可正常阅读。
- 断点：`1120px`、`960px`、`760px`、`560px`、`380px`，另有 `prefers-reduced-motion` 与 `print` 规则。
- 网格与卡片：桌面为 12 栏错落布局；卡片使用 `.work-card` / `.work-cover` / `.work-title` / `.work-desc` 等类名。
- 已用 360 / 390 / 768 / 1024 / 1280 / 1440 / 1920 宽度验证无横向溢出；改动布局后请重新检查。

## 编码约定

- **保持零构建、零依赖**：除非用户明确要求，不引入 React/Vue、打包器、CSS 预处理器或第三方 JS 库。
- **路径使用相对路径**：确保 `file://` 直接打开与任意子目录部署都能工作；不要写死以 `/` 开头的绝对路径。
- **HTML 转义**：任何作品标题、标签、角色、说明、文件名、URL 等动态数据拼入 HTML 时必须 `escapeHTML()`；不要用用户输入直接拼事件属性或脚本。
- **JS 风格**：2 空格缩进、双引号、分号、`const`/`let`、函数表达式与 `async/await`；保持 IIFE 内的局部作用域；新增逻辑放在对应注释分区。
- **CSS 风格**：2 空格缩进；优先使用 `:root` 变量与语义化类名；避免内联样式与不必要的 `!important`；新增响应式规则放在文件末尾对应断点内。
- **文案与语气**：简洁、克制、编辑感；按钮文案使用中文，避免夸张营销语。
- **可访问性**：保留 `aria-label`、`aria-selected`、`aria-pressed`、`role`、焦点可见样式、Esc 关闭、焦点陷阱与 `prefers-reduced-motion` 支持。

## 常见修改指引

### 新增或调整作品类型

需要同时检查以下位置，避免遗漏：

1. `app.js`：`CATEGORIES`、`CATEGORY_ORDER`、`ICONS`
2. `index.html`：`#typePicker` 单选项、对应 `.source-block[data-source]` 与文件输入
3. `app.js`：`selectedCategory()`、`sourceFileInput()`、`sourceUrlInput()`、`sourceNameEl()`、`setCategory()`、`updateSourceVisibility()`、`handleWorkSubmit()` 中的内容/封面分支
4. `app.js`：`mediaHTML()`、`infoHTML()`、`renderFilters()`、`renderManageList()`
5. `styles.css`：类型标签、卡片比例与详情媒体样式

### 修改示例作品或封面

- 示例作品集中在 `app.js` 的 `DEFAULT_WORKS`；示例素材放 `assets/`。
- 封面为 `assets/covers/*.svg`，新增时保持与现有暖纸/墨黑/朱砂红视觉一致。
- 如改动默认示例且希望老用户自动看到，需提升 `STORAGE_KEYS` 版本或提供迁移逻辑。

### 调整视觉样式

- 先改变量，再改组件；避免在组件里散落硬编码颜色。
- 改完至少检查：首屏精选、作品网格错落布局、详情弹窗、管理抽屉、移动端 390px 布局。
- 标题换行使用 `text-wrap: balance`，正文描述使用 `text-wrap: pretty`；长英文/URL 用 `overflow-wrap: anywhere` 防止撑破。

### 调整基本资料

- 同步修改 `DEFAULT_PROFILE`、`index.html` 中初始文案与 `fillProfileForm()` / `handleProfileSubmit()` 的字段；`applyProfile()` 负责把资料映射到页面各处。

## 验证清单

仓库没有内置自动化测试。改动后请用浏览器手工验证，或编写临时 Playwright 脚本验证后删除，不要把临时文件留在仓库。重点覆盖：

- [ ] 直接双击 `index.html`（`file://`）与通过本地 HTTP 服务打开均正常，控制台无报错。
- [ ] 四类作品详情：视频可播放（直链/iframe/上传）、图片可查看、链接可跳转、PDF 可内嵌预览。
- [ ] 添加 / 编辑 / 删除作品后刷新仍保留；替换或删除后 IndexedDB 中旧文件被清理。
- [ ] 上传视频后自动截取首帧封面；图片原图即封面；链接与文档生成回退封面。
- [ ] 类型筛选数量正确，空状态与「收录一件作品」正常。
- [ ] 精选切换、上移/下移、恢复示例作品（两次确认）正常。
- [ ] 基本资料修改后首屏、关于、页脚、复制邮箱同步更新。
- [ ] 360 / 390 / 768 / 1024 / 1440 / 1920 宽度无横向溢出；移动端详情弹窗与管理抽屉不超出视口。
- [ ] 键盘操作：Tab 焦点顺序、Esc 关闭抽屉、焦点返回触发按钮。

## 安全与边界

- 本项目没有后端、登录、权限或服务端校验；管理入口对访问者可见，仅适合个人本地使用或作为纯展示站点。
- 不要提交任何密钥、令牌或真实用户上传文件到仓库。
- 外部链接只允许 `http://` / `https://`；新增外链或 iframe 来源时保持域名白名单思维，不要允许 `javascript:` 等协议。
- 不要在未确认的情况下删除 `.workbuddy-ai/`、`assets/` 或用户通过管理面板保存的浏览器数据。
