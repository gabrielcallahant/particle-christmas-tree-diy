# 粒子圣诞树 DIY

基于手势控制的 3D 粒子圣诞树，增加了 **DIY 组合**（树型 / 配色 / 装饰 / 场景背景 / 音乐）、手势粒子造型（爱心 / 星星 / 雪花 / 文字），并提供 Windows / macOS 一键启动包与 GitHub Pages 展示页。

另有独立主题 **粉色 3D 爱心**（`heart/`），与圣诞树并列，见下文「粉色 3D 爱心主题」。

## 在线演示

- 演示页：发布到 GitHub Pages 后访问仓库 Pages 地址（本地亦可打开 `demo/index.html` 所在静态服务）
- 展示册：[`docs/showcase/index.html`](docs/showcase/index.html)
- 粉色 3D 爱心（独立主题）：[`heart/index.html`](heart/index.html)

本地快速预览：

```bash
# 在仓库根目录启动，展示册、圣诞树演示和粉色爱心都能访问
python3 -m http.server 48732 --bind 127.0.0.1
# 展示册：     http://127.0.0.1:48732/docs/showcase/
# 圣诞树演示： http://127.0.0.1:48732/demo/
# 粉色 3D 爱心：http://127.0.0.1:48732/heart/
```

## 功能一览

| 能力 | 说明 |
|---|---|
| 手势状态 | ✊ 合拢成树 · 🖐 散开漂浮 · 👌 捏合放大照片 · 手掌移动旋转 |
| 手势造型 | ✌ 粒子爱心 · ☝ 粒子五角星 · 👍 粒子雪花 · 另有文字造型 |
| DIY 树型 | 经典 / 北欧瘦高 / 圆润雪球 / 分层塔 / 螺旋 / 等共 6 种 |
| 配色与装饰 | 多套配色；礼物 / 彩球 / 拐杖糖 / 缎带 / 照片等可开关 |
| 场景背景 | 5 种可区分的纯色渐变 + 6 张 Muse 生成的节日场景图（本地 `demo/backgrounds/`） |
| 背景音乐 | DIY 内可选 5 首公版合成圣诞旋律，也可上传自己的音乐 |
| 导出 | 「导出 Base64 版」可把照片与场景背景内嵌进单文件 HTML；`music.js` 首次加载后会内联全部曲目 |

## 粉色 3D 爱心主题（独立）

![粉色 3D 爱心 · 正视](docs/images/heart-front-default-spin-off.png)

粉色 3D 爱心是与圣诞树**并列的独立主题**，不会把圣诞树变成爱心：

- 页面：[`heart/index.html`](heart/index.html)（Three.js 粒子，樱粉 / 玫瑰红 / 品红霓虹 / 珍珠粉 4 套配色）
- 默认正面朝向、不自转，正视是完整心形；打开「自转」后只做左右轻摆
- 鼠标拖动旋转；「聚散」滑杆或可选摄像头手势（握拳聚合 / 张开散开）；无摄像头时照常显示
- 带心跳动画，粒子密度可调
- 依赖仓库内 `demo/vendor/` 的本地 Three.js / MediaPipe，不依赖外部 CDN
- 本主题代码以 MIT 许可发布（`heart/LICENSE`）

## 手势速查

| 手势 | 效果 |
|---|---|
| ✊ 握拳 | 合拢为圣诞树 |
| 🖐 五指张开 | 粒子散开；移动手掌可旋转 |
| 👌 指尖捏合 | 抓住并放大一张照片 |
| ✌ 比耶 | 粒子爱心 |
| ☝ 食指向上 | 粒子五角星 |
| 👍 点赞 | 粒子雪花 |

无摄像头时可用界面按钮 / 鼠标操作；Chrome / Edge 手势体验最佳。

## 截图

![经典树型](docs/images/shot-classic.png)

![DIY 面板](docs/images/shot-diy.png)

![Muse 与渐变背景对照](docs/images/contact-bg-app.png)

![手势造型](docs/images/contact-shapes.png)

## 与其它开源项目

详见 [`docs/comparison.md`](docs/comparison.md)。当时对照过的代表项目包括：

- [Timo8848/gesture-Christmas_tree-3d_with_photo](https://github.com/Timo8848/gesture-Christmas_tree-3d_with_photo)（同题材高星项目）
- [fuguther/gesture-christmas-tree-2](https://github.com/fuguther/gesture-christmas-tree-2)
- [Soft1919/gesture-christmas-tree](https://github.com/Soft1919/gesture-christmas-tree)
- [SudhirDevOps1/Particle-Morph-Pro](https://github.com/SudhirDevOps1/Particle-Morph-Pro)（手势驱动粒子变形参考）

本项目侧重 **可组合 DIY、场景背景、可选音乐、造型手势与一键分发包**。

## 一键启动包

发布产物（构建机打包，路径见 Release / `packages/`）：

| 包 | 内容 | 实机验证 |
|---|---|---|
| Windows zip | `粒子圣诞树DIY.exe`（本地静态服务器 + 唤起 Chrome/Edge）+ `启动圣诞树.bat` / `.ps1` 兜底 + `site/` | **本回合未在真实 Windows 实跑** |
| macOS zip | `启动圣诞树.command`（`python3 -m http.server` + `open`）+ `site/` | **本回合未在真实 Mac 实跑** |

## 目录结构

```
particle-christmas-tree-diy/
├── LICENSE                 # Apache-2.0
├── README.md
├── heart/                  # 粉色 3D 爱心独立主题（MIT）
├── demo/                   # 可直接静态托管的完整演示
│   ├── index.html
│   ├── music.js            # 内嵌 5 首曲目
│   ├── music/              # mp3 备份
│   ├── backgrounds/        # Muse 场景 JPG
│   └── vendor/             # three / mediapipe / fonts / models
└── docs/
    ├── showcase/           # GitHub Pages 展示册
    ├── images/
    └── comparison.md
```

## 许可

Apache License 2.0（见 `LICENSE`）。`heart/` 下的粉色 3D 爱心主题以 MIT 许可发布（见 `heart/LICENSE`）。

## 声明

- 不包含、不提交任何 Muse / GitHub / 交易平台密钥。
- 背景音乐为程序合成的公版旋律编排，便于公开分发；上传自定义音乐时请自行确认版权。
- Muse 场景图已导出为本地 JPG，演示不依赖在线画图服务。
