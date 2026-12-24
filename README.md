# child’s MINI home

一间日系温暖清新风的个人 AI 作品展示小屋，采用**纯静态零构建**架构，可直接双击本地预览，也可 **0 成本托管到 GitHub Pages**。

## 目录结构

```text
childs-mini-home/
├── index.html              # 主展厅页面
├── styles.css              # 日系温暖清新风样式
├── app.js                  # 筛选、搜索、弹窗展示与动态演示逻辑
├── data/
│   └── works.js            # 站点信息与所有作品清单（平时只需改这里）
├── assets/
│   └── art/                # 封面图与图文作品素材
└── works/
    ├── gravity-chimes/     # 互动工具 No.01：星尘引力琴
    └── palette-note/       # 互动工具 No.02：和风色卡便签机
```

## 一、本地预览

不需要安装任何环境，直接**双击打开 `index.html`** 即可在 Microsoft Edge / Chrome 等浏览器中完整体验（包括两个互动小工具、图文画廊翻页和视频展位）。

## 二、如何上架新作品

打开 `data/works.js`，在 `works` 数组里新增一项即可。支持三种类型：

### 1. 图文作品（`type: "article"`）

把图片放进 `assets/art/`（推荐压缩后的 `.webp` 或 `.jpg`），然后添加：

```js
{
  id: "my-article",
  type: "article",
  no: "No.05",
  title: "我的 AI 插画小集",
  date: "2026.12",
  cover: "assets/art/my-cover.webp",
  summary: "一句话介绍。",
  tags: ["图文手账", "AI 绘画"],
  aiTools: ["Nano Banana"],
  gallery: [
    { src: "assets/art/my-cover.webp", caption: "01 · 图片说明" }
  ],
  paragraphs: ["第一段感想", "第二段制作过程"],
  prompt: "可选：在这里贴上你的提示词"
}
```

### 2. 视频作品（`type: "video"`）

因为 GitHub 免费仓库不适合放很大的视频文件，推荐把短片传到 **B 站 / YouTube**，再填入嵌入地址 `embedUrl`：

```js
{
  id: "my-video",
  type: "video",
  no: "No.06",
  title: "我的 AI 短片",
  date: "2026.12",
  cover: "assets/art/video-cover.svg",
  summary: "一句话介绍。",
  tags: ["AI 短片"],
  aiTools: ["Veo"],
  embedUrl: "https://player.bilibili.com/player.html?bvid=BVxxxxxxx&autoplay=0",
  videoSrc: "",
  duration: "00:30",
  notes: "创作笔记"
}
```

> 如果是几 MB 的短视频，也可以把 `.mp4` 放进 `assets/videos/`，留空 `embedUrl`，填入 `videoSrc: "assets/videos/demo.mp4"`。

### 3. 互动工具 / 小游戏（`type: "tool"`）

把单页 HTML 工具放到 `works/你的工具名/index.html`，然后添加：

```js
{
  id: "my-tool",
  type: "tool",
  no: "No.07",
  title: "我的小工具",
  date: "2026.12",
  cover: "assets/art/chimes-cover.svg",
  summary: "一句话介绍。",
  tags: ["互动玩具"],
  aiTools: ["Gemini"],
  toolUrl: "works/my-tool/index.html",
  notes: "使用说明或灵感"
}
```

## 三、零成本上线到 GitHub Pages

1. 打开 GitHub，点击右上角 **`+` → `New repository`**。
2. 仓库名填 `childs-mini-home`（或者想让网址最简洁，直接填 `你的用户名.github.io`），选择 **Public（公开）**，创建空仓库。
3. 上传本文件夹里的**所有文件与子文件夹**，二选一即可：
   - **方法 A（网页上传，最简单）**：在新仓库页面点 **`uploading an existing file`**，把 `childs-mini-home/` 里的文件拖进去，点 **`Commit changes`**。
   - **方法 B（Git 命令行，推荐后续长期更新）**：
     ```powershell
     cd "C:\Users\Administrator\.gemini\antigravity\scratch\childs-mini-home"
     git init
     git branch -M main
     git add .
     git commit -m "init: launch child's MINI home"
     git remote add origin https://github.com/你的用户名/childs-mini-home.git
     git push -u origin main
     ```
4. 打开仓库的 **`Settings` → 左侧 `Pages`**：
   - `Source` 选 **`Deploy from a branch`**
   - `Branch` 选 **`main`**、目录选 **`/(root)`**，点 **`Save`**。
5. 等待约 1～2 分钟，刷新 Pages 页面即可看到你的免费公开网址：
   - 若仓库名叫 `childs-mini-home`：`https://你的用户名.github.io/childs-mini-home/`
   - 若仓库名叫 `你的用户名.github.io`：`https://你的用户名.github.io/`
