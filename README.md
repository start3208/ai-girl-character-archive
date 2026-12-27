# AI娘角色档案

在线站点：https://start3208.github.io/ai-girl-character-archive/

## 图片说明

- 网页角色卡多为压缩 WebP 预览；角色档案与画廊提供“下载高清图”，会保存原始 PNG / JPG 或来源可得的最高分辨率。
- 原图包 ZIP 因 GitHub 单文件限制未提交。

## 内容

- 32 位 AI 拟人角色与人物设定。
- 跨来源 AI娘长廊：ZipZipPipe、甶丶、GenderSwapAI、aigengtu 与共创作者。
- 首页有 66 张档案配图，图鉴大全共 156 张。
- MiniMax 娘默认展示 ZipZipPipe 的[海螺记者初设](index.html#char-minimax/minimax202610170001)。另有[导演](index.html#char-minimax/minimax202612060001)、[社畜](index.html#char-minimax/minimax-office)和[魔法少女](index.html#char-minimax/minimax-self)三套设定。
- 图鉴大全合并 6 张 OPUS 补遗、15 张共创作品、40 张「梗鲸」图库与 23 张三视图，支持按 IP / 创作者 / 来源检索。
- 梗Wiki 相关梗与 DeepSeek 人设演变。

## 页面

- `index.html`：角色主档案、AI娘长廊与底部完整图鉴入口。
- `gallery.html`：完整图鉴，按 IP 与创作者筛选，支持搜索、大图浏览和原图下载。
- `scripts_build_gallery.py`：从角色、OPUS、共创、梗鲸和三视图数据重新生成 `gallery-data.js`。

所有角色共用一套介绍卡。角色的默认设定保存在角色条目中，其他设定放在 `forms`，每套设定都有自己的 `profile`。作品通过 `form` 选择设定，逐图署名、来源和授权跟随作品切换。

## MiniMax 娘的初设与补充设定

- 社畜篇收录工牌照和白班、夜班三视图。三张梗图与三张平安夜漫画仅收在图鉴大全的「漫画与表情」中，数据来自 `data/comics.json`。
- 初设保留 ZipZipPipe 的海螺记者立绘和原档案。导演设定使用 ZipZipPipe 的 M4 立绘，并摘录原帖中关于章鱼造型的说明。
- 魔法少女「章鱼娘」由 start3208 以 MiniMax Code 的 MiniApp 桌宠为原型二创。定稿可切换正、侧、背、特写与全图。《世界之书》最终版 01:27.000 和 01:28.000 使用持书原画 `film-v5/work/author.png`。书封与四腕纹章来自同一项目。
- [查看 start3208 的作品](gallery.html?creator=start3208)。

## 授权

角色属于社区二创。图片版权归原作者；CC BY-NC-SA 4.0 图片须署名、非商业、相同方式共享。未标协议图片以原帖为准。
