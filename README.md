# 看呀岛 · HeyLook Island

**一起发现，慢慢成长。**

看呀岛是一个面向孤独症儿童和照护者的亲子探索游戏项目。孩子可以自己选路、邀请家人看一件新鲜事，也可以改主意、求助或停下来。

![河湾小画展的故事地图。沿河可以找到小船、树叶后的小兔、木桥和画展。](design/river.svg)

## 从《河湾小画展》开始

下载或克隆仓库后，用浏览器打开 [互动设计手册](output/playbook.html)。可以离线浏览，无需安装开发工具。GitHub 文件页只显示 HTML 源码。

试试第 3 站「叶子后面有双耳朵」。分别选「只点了耳朵」「问过才指」和「拉家人来看」，看看同一个发现怎样引出不同的亲子互动。想离开屏幕玩，可以打印 [家庭共玩纸卡](output/pdf/river-family.pdf)，里面有故事、九张图卡和一页观察表。

目前完成的是研究与交互设计，儿童端游戏尚未开发。材料以 3～6 岁家庭情境为例，活动和难度设计未经临床验证，不用于诊断、评定严重程度或替代专业服务。每天约 30 分钟只是可拆分的家庭活动预算，随时可以结束。

## 项目资料

| 内容 | 阅读与下载 |
| --- | --- |
| 初期调研与家庭活动示例 | [一起去野餐 · 10 页](output/pdf/picnic-learning-map.pdf) |
| 6 项核心能力、4 大领域、12 个方向和 72 项专项能力 | [全景图](output/ability-overview.png) · [交互图谱](output/ability-atlas.html) · [17 页图谱](output/pdf/ability-atlas.pdf) |
| 78 张玩法卡、390 个分阶段目标、6 站故事和 22 个互动分支 | [互动设计手册](output/playbook.html) · [家庭共玩纸卡](output/pdf/river-family.pdf) |
| 用于后续课程与游戏设计的数据 | [能力目标](output/ability-atlas.json) · [玩法与故事](output/playbook.json) |

《一起去野餐》保留了早期分类。后续设计以能力图谱的编号为准。各项可以独立选择起点，记录时分清孩子做了什么、伙伴给了哪些提示，以及换个场景或过一段时间后是否再次出现。

## 维护设计手册

从仓库根目录运行以下命令。只需 Python 3 标准库即可生成手册。

```sh
python3 design/build.py
```

生成脚本读取 `output/ability-atlas.json` 和 `design/` 下的素材，校验能力编号和五档目标，更新 `output/playbook.html`、`output/playbook.json`，并生成本地打印预览 `design/paper-preview.html`。早期调研 PDF、图谱及其全景图作为独立资料保留。

- [玩法卡](design/activities.txt) 按图谱顺序排列，每行对应一项能力。
- [故事脚本](design/scenes.txt) 用空行分隔各站，每站首行描述场景，后续每行对应一种反应。
- [设计原则](design/rules.txt) 通过编号关联 [参考资料](design/refs.txt)。
- [手册模板](design/guide.html) 和 [纸卡模板](design/paper.html) 共用 [河湾地图](design/river.svg)。

### 浏览器检查

先运行生成脚本。检查需要 Node.js、npm、本机 Google Chrome 和中文字体。

```sh
npm install --no-save --package-lock=false playwright@1.61.1
node design/test.cjs
```

检查覆盖故事分支、玩法卡与图谱的一致性、筛选、观察示例和手机及桌面布局。截图和新生成的纸卡保存在 `tmp/`。修改纸卡后，请确认三页打印布局，再用 `tmp/river-family.pdf` 更新 `output/pdf/river-family.pdf`。
