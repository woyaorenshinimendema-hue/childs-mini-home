这里存放你想放在「拍立得相册 · 光影集」里的照片！

使用步骤：
1. 把你的照片（推荐压缩后的 .jpg / .webp / .png，单张尽量控制在 1MB 以内以便 GitHub Pages 快速加载）放进这个文件夹，例如：
   assets/photos/trip-01.jpg
   assets/photos/sunset-02.jpg

2. 打开项目里的 data/works.js，找到 id 为 "polaroid-album" 的作品，把 gallery 数组里的 src 改成对应的文件路径，并写上说明（caption）和日期（date）：

   gallery: [
     {
       src: "assets/photos/trip-01.jpg",
       caption: "海边的晴天",
       date: "2026.12"
     }
   ]

3. 刷新 index.html 本地预览；满意后把 assets/photos/ 和 data/works.js 上传到 GitHub 仓库即可上线！
