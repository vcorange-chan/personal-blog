# 博客发布指南

## 1. 目前支持的内容格式

### 1.1 正式博客文章

当前 content collection 读取：

```text
src/content/posts/**/*.md
src/content/posts/**/*.mdx
```

所以正式博客文章支持：

```text
Markdown: .md
MDX: .mdx
```

文章必须带 frontmatter，例如：

```yaml
---
title: "文章标题"
date: 2026-06-05
category: tech
subcategory: rust
tags:
  - rust
lang: zh
description: "文章描述"
draft: false
---
```

### 1.2 交互 HTML

完整 HTML 文件不直接放进 content collection。

推荐方式：

```text
public/interactive/example.html
src/content/posts/.../example.md
```

在 Markdown wrapper 中用 iframe：

```html
<iframe src="/interactive/example.html"></iframe>
```

如果是交互课件、动画、工具页面，frontmatter 加：

```yaml
layout: immersive
```

这样页面会使用宽屏沉浸式布局，不会被普通文章窄正文压缩。

#### 完整 HTML 页面（`interactiveFile`）

把完整 `.html` 放到 `public/uploads/`，文章 frontmatter 写 `layout: immersive` 和 `interactiveFile: /uploads/文件名.html`。

- **不含脚本的静态页面**：构建时直接内嵌进文章页的普通 DOM（不再使用 shadow root / `<template>`），正文就是页面里的普通文字，搜索引擎和读者都能直接读到；按完整内容高度显示（没有内部滚动条），`position: sticky` 的导航会吸附在浏览器窗口顶部，`#锚点` 链接可用（脚本会扣掉吸顶导航的高度）。样式隔离方式：文档自带 CSS 的每个选择器都加上 `.embedded-document ` 前缀；`html`/`body`/`:root` 选择器改写到内嵌容器上；`:target` 由脚本模拟；`@font-face` 会提到页面级；站点自己的元素样式用 `all: revert` 挡在外面（内联 SVG 内部除外），所以显示效果与单独打开该 HTML 一致。`lang` 属性会被保留（用于 CJK 字形和标点排版）。相对路径会按文件所在位置（`/uploads/`）解析。注意：内嵌 HTML 的 `id` 现在和页面共用同一个命名空间，不要使用 `main`、`main-header`、`blog-hero`、`to-top-btn`、`footer_links`（构建时会警告）。
- **含 `<script>`、`<iframe>`、`<link rel=stylesheet>`、`on*` 属性、`<form>`、`javascript:` 链接、`@import` 等的页面**：自动退回原来的沙箱 iframe（`sandbox="allow-scripts allow-popups"`，固定高度 85vh）。构建日志会打印 `[EmbeddedDocument] … using sandboxed iframe (原因)`。
- **多语言互链**：在两篇文章的 frontmatter 里互相声明 `translations`（键是目标语言，值是目标文章的 content id），文章页顶部会显示对方语言的链接（如 “English version →” / “中文版 →”）。目标不存在或是草稿时构建会报错。
- **immersive 文章**不再显示博客自己的标题区（日期、标题、作者），只保留顶部的语言链接和阅读时间；页面 `<title>`、SEO 和结构化数据不变。
- **阅读时间**：带 `interactiveFile` 的文章按内嵌 HTML 的可见文字在构建时估算（跳过 `<style>`、SVG 和 `<nav>`），中文约 350 字/分钟，英文约 200 词/分钟。
- **系列显示名**：`src/data/series.ts` 可以把系列 slug 映射到显示名（如 `economics-and-business` → “Economics and Business”），URL 不变；未列出的系列仍显示原 slug。
- 注意：内嵌页面里的 `position: fixed` 元素会相对浏览器窗口定位；`vh`/`@media` 按浏览器窗口计算；不支持 `<link>` 外部样式表，样式请写在 `<style>` 里。

### 1.3 图片和静态资源

图片、音频、PDF、下载文件等放在：

```text
public/
```

例如：

```text
public/images/algebra/P16.jpg
```

文章中引用：

```markdown
![P16](/images/algebra/P16.jpg)
```

## 2. 写完文章后的标准流程

### 2.1 本地检查

```powershell
npm run build
```

### 2.2 同步 GitHub

```powershell
git add .
git commit -m "Add new blog post"
git push
```

GitHub 保存源码和文章，但不会自动部署 VPS。

### 2.3 部署 VPS

```powershell
npm run deploy
```

这个命令会：

1. 运行 `npm run build`。
2. 打包 `dist/`。
3. 上传并部署到新 Seoul VPS：

```text
https://blog.cliffordchen.org/
```

4. 上传同一份包到旧 Sydney VPS：

```text
vps:~/blog-dist.tar
```

5. 如果旧 Sydney VPS 需要 sudo 密码，脚本会输出手动命令。

## 3. 旧 Sydney VPS 手动部署

由于旧 Sydney VPS 的 sudo 需要密码，`npm run deploy` 不能自动替换主站。

脚本会输出类似命令：

```bash
ssh vps
set -e; sudo install -d -o caddy -g caddy '/var/www/cliffordchen.org'; backup='/var/www/cliffordchen.org'.before-deploy.$(date -u +%Y%m%d-%H%M%S); sudo cp -a '/var/www/cliffordchen.org' "$backup"; sudo find '/var/www/cliffordchen.org' -mindepth 1 -maxdepth 1 -exec rm -rf {} +; sudo tar -xf ~/blog-dist.tar -C '/var/www/cliffordchen.org'; sudo chown -R caddy:caddy '/var/www/cliffordchen.org'; curl -fsSI 'https://cliffordchen.org/' >/dev/null
```

复制执行即可。

## 4. 部署脚本配置

脚本位置：

```text
scripts/deploy-blog.mjs
```

默认目标：

```text
BLOG_WEB_HOST=web-vps
BLOG_SYDNEY_HOST=vps
BLOG_WEB_ROOT=/var/www/cliffordchen.org
BLOG_SYDNEY_ROOT=/var/www/cliffordchen.org
```

如需临时覆盖：

```powershell
$env:BLOG_WEB_HOST="web-vps"
npm run deploy
```

## 5. 注意事项

- 不要把 `.env`、API key、root 密码、SSH private key 提交到 Git。
- 交互 HTML 如果来自外部或 AI 生成，发布前需要额外安全检查。
- `public/` 下的内容会原样发布到网站。
- `draft: true` 的文章不会作为正式文章展示。
- SEO 相关（构建时自动处理，无需手动）：
  - 文章页的 `<html lang>`、`og:locale` 跟随 frontmatter 的 `lang`（`zh` → `zh-CN` / `zh_CN`）；写了 `translations` 的文章会输出 hreflang 互指链接和 `x-default`（指向英文版，没有英文版则指向自己）。
  - `public/uploads/*.html` 构建后会在 `dist/uploads/` 的副本里自动加 `<meta name="robots" content="noindex">`（源文件不改，内嵌不受影响）。不要用 robots.txt 的 Disallow 来挡它们，否则搜索引擎抓不到 noindex。
  - 含 `div.qa` / `p.q` / `div.a` 结构的内嵌 HTML 会自动生成 FAQPage JSON-LD。
  - 只有一篇文章的标签页自动 noindex，并且不进 sitemap；sitemap 的 `lastmod` 来自文章的 `updatedDate` 或 `date`。
  - `/llms.txt` 在构建时生成（站点、系列、文章，每条带标题、绝对链接和 description）。
