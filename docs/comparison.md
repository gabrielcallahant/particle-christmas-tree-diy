# 与常见开源手势/粒子圣诞树项目的对照

调研时间：2026-12-11（America/Halifax）。星标数来自当时 GitHub API，会随时间变化。

## 对照表

| 项目 | Stars（当时） | 技术栈 | 手势 | 粒子造型/DIY | 在线演示 | 备注 |
|---|---:|---|---|---|---|---|
| [Timo8848/gesture-Christmas_tree-3d_with_photo](https://github.com/Timo8848/gesture-Christmas_tree-3d_with_photo) | 502 | Three.js + MediaPipe | 握拳/张手/旋转/捏合照片 | 单树 + 照片云 | [GitHub Pages](https://timo8848.github.io/gesture-Christmas_tree-3d_with_photo/) | 目前最热门的同题材仓库，交互范式与本项目同源脉络 |
| [fuguther/gesture-christmas-tree-2](https://github.com/fuguther/gesture-christmas-tree-2) | 83 | Three.js + MediaPipe + GSAP | 手势控制 | 粒子树 | [Vercel](https://gesture-christmas-tree-2.vercel.app) | 强调动效与部署友好 |
| [TpppT/merry-christmas-tree](https://github.com/TpppT/merry-christmas-tree) | 30 | 网页粒子树 | 视实现而定 | 圣诞树主题 | 仓库内 | 轻量节日页 |
| [Soft1919/gesture-christmas-tree](https://github.com/Soft1919/gesture-christmas-tree) | 9 | Three.js 系 | 握拳/张手/数指切换配色·下雪·烟花 | 单树 + 雪夜场景 + 烟花 | 提供单文件 HTML Release | 场景氛围与烟花表演较完整 |
| [xuzijan/gemini3-gesture-interactive-Christmas-tree](https://github.com/xuzijan/gemini3-gesture-interactive-Christmas-tree) | 5 | Gemini 生成脉络 | 手势互动 | 圣诞树 | 仓库内 | 与「Gemini 3 生成」原作脉络相关 |
| [SudhirDevOps1/Particle-Morph-Pro](https://github.com/SudhirDevOps1/Particle-Morph-Pro) | 0 | Three.js + 手势 | 手部追踪驱动粒子 | **粒子变形/Morph** | [Pages](https://sudhirdevops1.github.io/Particle-Morph-Pro/) | 非圣诞树，但对「手势→粒子造型」有参考价值 |
| [inspiration-smuggler/gesture-christmas-tree](https://github.com/inspiration-smuggler/gesture-christmas-tree) | 0 | 网页即玩 | 握拳/张掌/比心等 | 爱心等造型 + 照片上树 | 宣称打开即玩 | 手势造型思路接近本项目 DIY 扩展 |

## 本项目相对上述仓库的差异（设计取舍）

1. **DIY 组合**：6 种树型 × 多套配色 × 装饰开关 × 11 种背景（5 纯色/渐变 + 6 张 Muse 场景图）× 5 首可选公版圣诞旋律 + 自定义上传。
2. **手势造型扩展**：在保留原作 握拳/张手/捏合 的基础上，增加 ✌ 爱心、☝ 五角星、👍 雪花，并支持文字造型；比心/星星等开源灵感做了可复现的假摄像头回归。
3. **可分发形态**：除浏览器演示外，准备了 Windows 一键包（exe + PowerShell 兜底）与 macOS `.command` 启动包；音乐与场景背景可随单文件导出内嵌（照片 Base64 导出已支持，背景在导出时内联）。
4. **谱系说明**：视觉与核心状态机继承自「国内某厂 AI 产品经理」用 Gemini 3 生成的原作；本仓库在其 Apache-2.0 许可下做 DIY/展示/分发增强，并在 README 中署名。

## 未做的事（有意克制）

- 不宣称 Star 数或“业界第一”。
- 不把未在 Windows/Mac 实机点击过的启动包写成“已验证”。
- 不读取、不捆绑任何 API Key / Muse Key / GitHub Token。
