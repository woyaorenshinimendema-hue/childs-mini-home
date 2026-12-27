/**
 * child’s MINI home — 作品数据清单
 *
 * 【如何上架一个新作品？】
 * 只需要在下面 works 数组的最前面（或末尾）粘贴一段新对象，保存并刷新页面即可！
 * 支持三种 type：
 *   - "tool"    互动小工具 / 小游戏（填写 toolUrl 指向 works/xxx/index.html）
 *   - "article" 图文手账 / 视觉作品集（填写 gallery 图片数组 + paragraphs 正文 + 可选 prompt）
 *   - "video"   AI 短片 / 视频（填 embedUrl 放 B站/YouTube 嵌入链接，或填 videoSrc 放本地 .mp4）
 *
 * 示例模板：
 * {
 *   id: "my-new-work",
 *   type: "video",
 *   no: "No.05",
 *   title: "新短片标题",
 *   date: "2026.12",
 *   cover: "assets/art/video-cover.svg",
 *   summary: "一句话介绍这个作品。",
 *   tags: ["AI 短片", "实验"],
 *   aiTools: ["Veo", "Gemini"],
 *   embedUrl: "https://player.bilibili.com/player.html?bvid=BVxxxxxxx&autoplay=0",
 *   videoSrc: "",
 *   duration: "00:30",
 *   notes: "这里写创作灵感或制作过程。"
 * }
 */

window.MINI_HOME_DATA = {
  site: {
    title: "child’s MINI home",
    subtitle: "一间收集微风、灵感与 AI 实验成品的小屋",
    greeting:
      "欢迎来到我的迷你数字展厅。这里存放着我和 AI 一起制作的图文手账、影像短片与互动小工具。",
    aboutTitle: "关于这间小屋",
    aboutText:
      "这里记录child的一些奇思妙想",
    owner: "child",
    year: "2026",
    // 上线后如果想在页脚显示 GitHub 仓库入口，把链接填在引号里即可
    githubUrl: "https://github.com/woyaorenshinimendema-hue/childs-mini-home"
  },

  // 小屋免登录留言本配置（Supabase）
  // 在 https://supabase.com 创建免费项目并执行 supabase-setup.sql 后，填入 url 和 anonKey 即可全网同步；
  // 未填写时自动启用「本地预览模式」（留言保存在当前浏览器），方便先体验样式与交互。
  guestbook: {
    supabaseUrl: "https://ladnqbpzeehzaltiwacu.supabase.co",
    supabaseAnonKey: "sb_publishable_vJrwciRcAJxpCEeFxX5oSg_Nq5mUNwr",
    table: "guestbook_notes",
    pageSize: 40,
    cooldownSeconds: 15
  },

  // 拍立得相册云端存储配置（Supabase Storage + Auth）
  // 访客免登录查看所有照片；仅开通 app_metadata.role = "admin" 的站长账号可通过页面内「站长上传」新增或删除照片
  albumCloud: {
    supabaseUrl: "https://ladnqbpzeehzaltiwacu.supabase.co",
    supabaseAnonKey: "sb_publishable_vJrwciRcAJxpCEeFxX5oSg_Nq5mUNwr",
    table: "album_photos",
    bucket: "album-photos",
    maxEdge: 1600,
    jpegQuality: 0.85
  },

  works: [
    {
      id: "gravity-chimes",
      type: "tool",
      no: "No.01",
      title: "星尘引力琴",
      date: "2026.12",
      cover: "assets/art/chimes-cover.svg",
      summary: "拖拽拉弓发射星体，放置引力源打造多星轨道，碰撞时奏响柔和的五声音阶。",
      tags: ["互动玩具", "Web Audio", "Canvas"],
      aiTools: ["Gemini", "HTML5"],
      toolUrl: "works/gravity-chimes/index.html",
      notes:
        "专门为这间小屋重做了暖昼纸感配色，右上角也可以一键切回「星夜模式」。试着在空白处放 2 到 3 个引力源，再点「烟花爆发」，听听多体共振的声音。"
    },
    {
      id: "palette-note",
      type: "tool",
      no: "No.02",
      title: "和风色卡便签机",
      date: "2026.12",
      cover: "assets/art/palette-cover.svg",
      summary: "挑一组日本四季色板，写下今日摘句与落款，一键导出高清 PNG 便签卡片。",
      tags: ["实用工具", "日系配色", "卡片导出"],
      aiTools: ["Gemini", "Canvas"],
      toolUrl: "works/palette-note/index.html",
      notes:
        "内置春樱、抹茶、晴空、暖柿、霜雪五组柔和色盘，也支持随机生成和谐配色。点击任意色块即可复制 HEX 色值，方便做 PPT、海报或写网页时取色。"
    },
    {
      id: "polaroid-album",
      type: "article",
      layout: "polaroid",
      no: "No.03",
      title: "拍立得相册 · 光影集",
      date: "2026.12",
      cover: "assets/art/polaroid-sx70-winter.jpg",
      summary: "用宝丽来 SX-70 封存的日常瞬间与光影碎片，点开即可翻看整面拍立得照片墙。",
      tags: ["拍立得相册", "摄影集", "照片墙"],
      aiTools: ["Polaroid SX-70", "照片展柜"],
      // 把你的照片放进 assets/photos/ 文件夹，然后按下面格式增减条目即可
      gallery: [
        {
          src: "assets/photos/museum-hall-01.jpg",
          caption: "兵器大厅全景 · 轰-6 与东风导弹阵列",
          date: "2026.12",
          tag: "摄影"
        },
        {
          src: "assets/photos/museum-front-02.jpg",
          caption: "银翼正视 · 轰-6、DF-2 与东风一号",
          date: "2026.12",
          tag: "摄影"
        },
        {
          src: "assets/photos/museum-jet-top-03.jpg",
          caption: "仰望穹顶 · 悬吊战机与格栅天光",
          date: "2026.12",
          tag: "摄影"
        },
        {
          src: "assets/photos/museum-q5-04.jpg",
          caption: "强-5（33027）· 展厅冷调光影",
          date: "2026.12",
          tag: "摄影"
        }
      ],
      notes:
        "支持点击右上角「📷 站长上传」登录后直接从电脑或手机秒传新照片（自动无感压缩并同步全网）；也兼容把本地照片放入 assets/photos/ 并在 data/works.js 中维护。"
    }
  ]
};
