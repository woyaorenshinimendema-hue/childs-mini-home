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

  // 小屋留言本（Giscus）配置：开启仓库 Discussions 后前往 https://giscus.app/zh-CN 获取 repoId 和 categoryId 填入即可启用
  giscus: {
    repo: "woyaorenshinimendema-hue/childs-mini-home",
    repoId: "R_kgDOWgMuVA",
    category: "General",
    categoryId: "DIC_kwDOWgMuVM4DORMA",
    mapping: "specific",
    term: "小屋留言本",
    strict: "0",
    reactionsEnabled: "1",
    emitMetadata: "0",
    inputPosition: "top",
    theme: "light",
    lang: "zh-CN",
    loading: "lazy"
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
      id: "afternoon-window",
      type: "article",
      no: "No.03",
      title: "午后窗台 · AI 视觉小记",
      date: "2026.12",
      cover: "assets/art/window-tea.svg",
      summary: "三帧关于阳光、海边电车与纸飞机的柔和插画示例，附图文手账排版与提示词模板。",
      tags: ["图文手账", "视觉风格", "示例模板"],
      aiTools: ["Nano Banana", "Gemini"],
      gallery: [
        {
          src: "assets/art/window-tea.svg",
          caption: "01 · 窗台上的抹茶与浮尘 — 暖米白与鼠尾草绿的午后光影"
        },
        {
          src: "assets/art/rainy-tram.svg",
          caption: "02 · 雨后的海岸电车 — 雾蓝天空与窗格里微弱的暖灯"
        },
        {
          src: "assets/art/sea-plane.svg",
          caption: "03 · 落日海面的纸飞机 — 杏色晚霞与安静延伸的海平线"
        }
      ],
      paragraphs: [
        "这组图文是为你预留的「图文手账」示例模板，先用三幅与整站色调一致的原创 SVG 风景插画撑起展柜，方便你直接感受翻页画廊与文字排版的呼吸感。",
        "之后你用 AI 生成新的海报、插画、摄影风图片或实验可视化时，只需要把压缩后的图片（推荐 WebP 或 JPG）放进 assets/ 目录，再把 data/works.js 里的 gallery 图片路径替换掉即可。",
        "在正文下面还可以留一小块「Prompt 灵感卡片」，记录当时是怎么描述光线、构图和材质的，既方便自己复盘，也让来访的人看到作品背后的有趣过程。"
      ],
      prompt:
        "Japanese minimalist warm illustration, sunlit wooden windowsill with a ceramic matcha teacup, sheer linen curtains swaying gently, soft cream and sage green palette, dappled leaf shadows, peaceful afternoon mood, clean flat editorial style."
    },
    {
      id: "summer-breeze-film",
      type: "video",
      no: "No.04",
      title: "微风与风铃 · AI 短片展位",
      date: "2026.12",
      cover: "assets/art/video-cover.svg",
      summary: "预留给 AI 短片的 16:9 放映室，内置实时「风铃与夏云」动态演示，支持嵌入 B 站或本地 MP4。",
      tags: ["AI 短片", "影像实验", "示例模板"],
      aiTools: ["Veo", "Gemini"],
      // 填入本地 mp4 路径（例如 "assets/videos/demo.mp4"）或 B站/YouTube 嵌入链接（embedUrl）后会自动替换演示动画
      videoSrc: "",
      embedUrl: "",
      demoScene: "windchime",
      duration: "00:24",
      notes:
        "因为 GitHub Pages 免费托管不适合直接塞几十 MB 的大视频，推荐先把做好的 AI 短片传到 B 站或 YouTube，然后把播放器的 iframe 嵌入地址填进 data/works.js 的 embedUrl 字段；如果短片只有几 MB，也可以直接填写 videoSrc 放进仓库里播放。"
    }
  ]
};
