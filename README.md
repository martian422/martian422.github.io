# Tianren Ma's Homepage

[线上主页](https://martian422.github.io/)

## 新增或修改论文

论文内容统一维护在 [`files/publications.json`](files/publications.json)，不需要修改 HTML，也不需要安装依赖或运行构建。

1. 将论文配图放到 `files/PaperFig/`，建议使用 WebP。
2. 在 JSON 的 `papers` 数组中复制一篇已有论文，修改各个字段，并使用一个新的 `id`。
3. 保存后刷新本地预览，确认中英文、链接和图片正确；再提交并推送到 GitHub。

同一分组按照数组中的先后顺序展示。将新论文放到数组前面，它就会出现在对应分组的最上方。

一篇新论文的示例（替换示例文字、网址和图片路径后，添加到 `papers` 数组中）：

```json
{
  "id": "my-new-paper",
  "group": "major",
  "title": "My New Paper: A Short Descriptive Title",
  "authors": [
    { "name": "Tianren Ma", "highlight": true, "equalContribution": true },
    { "name": "Another Author", "equalContribution": true },
    "Qixiang Ye"
  ],
  "publication": "CVPR 2027.",
  "links": [
    { "label": "Paper", "url": "https://arxiv.org/abs/xxxx.xxxxx" },
    { "label": "Code", "url": "https://github.com/martian422/my-new-paper" }
  ],
  "summary": {
    "en": "A short explanation of what this paper does.",
    "zh": "用一两句话介绍这篇论文做了什么。"
  },
  "image": {
    "src": "files/PaperFig/my-new-paper.webp",
    "alt": "Overview of My New Paper",
    "width": 760,
    "height": 400
  }
}
```

| 字段 | 填写方式 |
| --- | --- |
| `id` | 必填且不能重复。使用小写字母、数字、短横线或下划线；建议使用论文简称，并保持不变。 |
| `group` | `major` 对应 Major Works / 主要工作；`co-author` 对应 Co-author Works / 其他工作。 |
| `title` | 论文标题。通常直接填写英文；也可填写 `{"en": "English title", "zh": "中文标题"}`。 |
| `authors` | 按署名顺序填写。普通作者直接写姓名；需要强调或标注共同贡献时使用上面示例中的对象。可省略或填 `[]`，不会显示空的作者栏。 |
| `highlight` | `true` 时强调该作者的姓名，通常用于 Tianren Ma。 |
| `equalContribution` | `true` 时在姓名后自动加 `*`，不用再在 `name` 里填写星号。 |
| `publication` | 完整的发表信息，如 `NeurIPS 2026.`、`CVPR 2026 Findings.` 或 `Preprint.`。标点按原文显示；也可填写 `{ "en": "...", "zh": "..." }`。可省略。 |
| `links` | 只保留已经可用的链接，标签可以是 Paper、Code、Project、Slides 等。没有 Code 时删掉对应对象，不要填空网址。也可省略或填 `[]`。 |
| `summary` | 中英文简介。缺少一种语言时会使用另一种语言；整个字段省略时不显示“TL;DR”切换按钮。 |
| `image.src` | 必填。图片路径相对于主页 `index.html`，也可使用 HTTP(S) 图片地址。 |
| `image.alt` | 图片的文字说明，供图片无法显示或使用屏幕阅读器时读取。 |
| `image.width` / `image.height` | 建议填写图片文件的实际像素尺寸，用来预留比例、减少加载时的页面跳动；不是网页上的显示尺寸。 |

所有内容都填写纯文本，不需要写 HTML 标签。JSON 不支持注释，也不能在数组或对象的最后一项后加逗号。

## 图片的多尺寸版本（可选）

只提供一个 `src` 就能显示图片。现有论文保留了 190 / 380 / 570 像素的 WebP 版本，浏览器会自动选择适合屏幕的尺寸。新论文若也准备了多个版本，可这样填写 `image`：

```json
{
  "src": "files/PaperFig/my-new-paper-380.webp",
  "alt": "Overview of My New Paper",
  "width": 380,
  "height": 200,
  "srcset": [
    { "src": "files/PaperFig/my-new-paper-190.webp", "width": 190 },
    { "src": "files/PaperFig/my-new-paper-380.webp", "width": 380 },
    { "src": "files/PaperFig/my-new-paper-570.webp", "width": 570 }
  ],
  "sizes": "190px"
}
```

## 本地预览与检查

在仓库根目录运行：

```sh
python3 -m json.tool files/publications.json > /dev/null
python3 -m http.server 8765 --bind 127.0.0.1
```

打开 [本地预览](http://127.0.0.1:8765/)。如果 8765 的服务已经运行，直接刷新即可。JSON 通过浏览器读取，因此需要 HTTP 预览，不要双击 `index.html` 使用 `file://` 打开。

页面还会检查重复 ID、分组、作者标记、链接格式和图片尺寸等字段；填写错误时会显示加载提示，具体字段可在浏览器控制台查看。`python3 -m json.tool` 只检查 JSON 语法，不检查图片是否存在或外部链接是否有效。

## 文件分工

- `files/publications.json`：论文内容、分组和顺序；日常更新只需编辑它及图片。
- `files/publications.js`：读取、检查 JSON 并生成论文卡片。
- `index.html`：个人信息、经历，以及双语、卡片切换和手机中心高亮的交互逻辑。
- `files/doc.css`：页面视觉样式。

新加入 JSON 的论文会自动获得电脑悬停效果、双语卡片切换和手机中心高亮。页面仍使用系统原生滚动。

点击论文链接旁的“TL;DR”，作者、发表信息和链接区域会原位淡出，梗概随后淡入；图片和标题保持不动。点击“返回 / Back”或按 Escape 可恢复。切换前后使用相同高度；减少动态效果的系统设置会关闭淡入淡出动画。
