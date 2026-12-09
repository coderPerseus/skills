# 在用户已登录的 Chrome 里发布（默认执行方式）

工具是 Claude in Chrome（`mcp__claude-in-chrome__*`），**每个平台单开一个标签页**，填好后留着，让用户自己核对。
原流程于 2026-12-08 实测只填不发：抖音、小红书、B站、YouTube、视频号用的是 25MB 测试视频，公众号测的是图文。「否」分支更新后未在真实后台实测。

## 通用做法

**上传视频（任何大小都适用）**：`file_upload` 工具单次上限 10MB，成片一般都超过，所以统一用下面的办法：
1. 先起本地服务：`python3 -I <skill 目录>/scripts/serve_local.py <视频所在目录>`，在后台运行，监听 127.0.0.1:8765，发布完记得关掉。
2. 在平台页面里用 `javascript_tool` 执行下面这段，把 `INPUT` 换成各平台对应的写法（见后文）：
```js
const input = INPUT;
const blob = await (await fetch('http://127.0.0.1:8765/' + encodeURIComponent('FILE.mp4'))).blob();
const dt = new DataTransfer(); dt.items.add(new File([blob], 'FILE.mp4', {type: 'video/mp4'}));
input.files = dt.files; input.dispatchEvent(new Event('change', {bubbles: true}));
({size: blob.size})
```
返回的 `size` 等于文件大小，就说明注入成功了。

**输入文字**：先让输入框获得焦点（用 `find` 拿到 ref 后点击，或者执行 JS 的 `el.focus()`），再用 `computer type` 输入。直接用 JS 改 value，React 和 Vue 页面感知不到，不要这么做。
**例外**：公众号的标题框用 JS focus 不生效，必须用**真实点击**。

**每一步都要回读核对**：用 JS 读出标题、声明这些字段的实际值，以 `PLAN.platforms.<平台>.ai_generated` 为预期，不看顶层默认值。遇到声明缺失、与预期不符或控件找不到，先停下请用户核对，不继续发布。

**停在发布前**：截图（`save_to_disk: true`），把截图和核对结果发给用户。**最终的发布 / 发表 / 投稿按钮永远不点，用户说「发」也不点，由用户自己点。** 下文每个平台的「发布」一行只是告诉用户该点哪个按钮、点之前要等什么。

---

## 抖音
- 地址：`https://creator.douyin.com/creator-micro/content/upload`
- 上传：`INPUT = document.querySelector('input[type=file]')`。上传后页面会跳到 `/content/post/video`。
- 标题：textbox「填写作品标题,为作品获得更多流量」，限 30 字。
- 简介和话题：编辑器是 `.zone-container[contenteditable=true]`。先 `focus()`，再用 type 输入；话题写成 `#话题`，输完按一下空格确认。
- AI 声明：仅在该平台值为 `true` 时点「请选择自主声明」并执行下方示例；`false` 选「无需添加自主声明」，确认未显示「作者声明：内容由AI生成」。
```js
const m = document.querySelector('.semi-modal');
[...m.querySelectorAll('label')].find(l => l.innerText.trim() === '内容由AI生成').click();
await new Promise(r => setTimeout(r, 300));
[...m.querySelectorAll('button')].find(b => b.innerText.trim() === '确定').click();
```
  核对：页面文本里应该出现「作者声明：内容由AI生成」。
- 平台自检：读页面文本中「发文助手」后面那段。有风险提示就报告给用户。如果一直卡在「检测中99%」，60 秒后不再等，记一句「检测未完成」继续。
- 封面：有两个「选择封面」，分别是竖 3:4 和横 4:3。
- 发布（用户点）：`button "发布"`。提醒用户等页面文本里「上传中」消失后再点。

## 小红书
- 地址：`https://creator.xiaohongshu.com/publish/publish?source=official`
- 上传：`INPUT = document.querySelector('input.upload-input[type=file]') || document.querySelector('input[type=file]')`
- 标题：textbox「填写标题会有更多赞哦」，限 20 字。正文是标题下面那个 textbox。
- AI 声明：`true` 执行下方示例，**不要用「来源转载」替代 AI 声明**；`false` 不添加 AI 声明，并确认表单未选中该标签。旧草稿已选中时先清除，无法清除就停下。
```js
const trig = [...document.querySelectorAll('*')].find(e => e.children.length <= 2 && (e.innerText||'').trim() === '添加内容类型声明');
trig.scrollIntoView({block: 'center'}); trig.click();
await new Promise(r => setTimeout(r, 800));
[...document.querySelectorAll('*')].filter(e => e.children.length === 0 && (e.innerText||'').trim() === '笔记含AI合成内容').pop().click();
```
  核对：页面文本里出现「笔记含AI合成内容」，同时「添加内容类型声明」这几个字消失。
- 发布（用户点）：`button "发布"`（另一个按钮「暂存离开」是存草稿）。

## B站
- 地址：`https://member.bilibili.com/platform/upload/video/frame`
- 上传：`INPUT = [...document.querySelectorAll('input[type=file]')].find(i => /mp4/.test(i.accept))`
- 标题：input「请输入稿件标题」，默认填的是文件名。用 triple_click 选中后输入，覆盖原内容，限 80 字。
- 创作声明（必填）：点 input「请选择符合您视频内容的创作声明」。将示例中的 `AI_GENERATED` 替换为当前平台的布尔值：
```js
const expected = AI_GENERATED ? '含AI生成内容' : '内容无需标注';
[...document.querySelectorAll('*')].filter(e => e.children.length === 0 && (e.innerText||'').trim() === expected && e.offsetWidth > 0).pop().click();
```
  核对：`document.querySelector('input[placeholder="请选择符合您视频内容的创作声明"]').value` 应等于上面的 `expected`
- 分区会按内容自动识别（实测识别为「科技数码」），要核对是否正确。标签用 textbox「按回车键Enter创建标签」，输一个按一次回车，共 1–10 个。简介限 2000 字。
- 投稿（用户点）：「立即投稿」。提醒用户**一定要等「上传完成」再点**，否则页面会进入「上传完后自动提交」的状态。

## YouTube
- 地址：`https://www.youtube.com/upload`，打开后会跳转到 Studio。跳转后要重新执行 JS，第一次执行会被打断。
- 上传：`INPUT = document.querySelector('ytcp-uploads-file-picker input[type=file]') || document.querySelector('input[type=file]')`。**只要一上传，就会生成一条私享草稿。**
- 标题：先执行 `document.querySelector('ytcp-uploads-dialog #title-textarea #textbox').focus(); document.execCommand('selectAll')`，再用 type 输入。限 100 字，不能包含 `<` `>`。
- 受众和 AI 声明：将示例中的 `AI_GENERATED` 替换为 `PLAN.platforms.youtube.ai_generated` 的布尔值，不要加引号。
```js
const aiGenerated = AI_GENERATED;
if (typeof aiGenerated !== 'boolean') throw new Error('AI 声明必须是布尔值');
const d = document.querySelector('ytcp-uploads-dialog');
const audience = d.querySelector("tp-yt-paper-radio-button[name='VIDEO_MADE_FOR_KIDS_NOT_MFK']");
audience.click();
const choice = aiGenerated ? 'YES' : 'NO';
const findRadio = value => d.querySelector(`tp-yt-paper-radio-button[name='VIDEO_HAS_ALTERED_CONTENT_${value}']`);
if (!findRadio(choice)?.offsetWidth) {
  d.querySelector('#toggle-button').click();
  await new Promise(r => setTimeout(r, 1200));
}
const radio = findRadio(choice);
if (!radio?.offsetWidth) throw new Error('找不到预期的 AI 声明选项');
radio.click();
```
  核对：受众和预期的 AI 选项都须为 `aria-checked="true"`，相反的选项不能为 `"true"`。
- 公开范围：一路点「下一步」（`#next-button`）到公开范围那一页，选好公开范围后停下。最后的 `#done-button`（发布 / 保存）**由用户点**，提醒用户等进度显示上传完成。

## 视频号
- 地址：`https://channels.weixin.qq.com/platform/post/create`
- 页面在 `<wujie-app>` 的 shadow DOM 里，下面所有查询都从 `const s = document.querySelector('wujie-app').shadowRoot` 开始。
- 上传：`INPUT = s.querySelector('input[type=file]')`
- 描述：`s.querySelector('.input-editor')`，先 `click()` 再 `focus()`，然后用 type 输入。
- 短标题：`s.querySelector('input[placeholder*="短标题"]')`，focus 后输入，6–16 字。
- AI 声明和隐藏位置：将 `AI_GENERATED` 替换为该平台的布尔值；`false` 时不加 AI 标注，如草稿已有 AI 标注，先清除，否则停下。
```js
const leaf = t => [...s.querySelectorAll('*')].filter(e => e.children.length === 0 && (e.textContent||'').trim() === t);
if (AI_GENERATED) {
  leaf('选择视频标注')[0].click(); await new Promise(r => setTimeout(r, 700));
  leaf('含AI生成内容').filter(e => e.offsetWidth > 0).pop().click();
}
const wrap = s.querySelector('.post-position-wrap'); (wrap.querySelector('.position-display') || wrap.firstElementChild).click();
await new Promise(r => setTimeout(r, 1000));
const no = [...s.querySelectorAll('.name')].filter(e => e.textContent.trim() === '不显示位置');
(no.find(e => e.offsetWidth > 0) || no[0]).click();
```
  核对：`wrap.innerText` 是「不显示位置」，同时检查 AI 标签的选中状态：`leaf('含AI生成内容').some(e => e.classList.contains('select-value'))` 应和该平台布尔值一致。
- 封面（个人主页卡片 3:4、分享卡片 4:3）：等视频处理完（点「编辑」不再提示「文件上传中」）再操作。
  - 弹出「使用此素材作为封面？」时点「直接编辑」。
  - 打开编辑框后注入图片。**必须用 iframe 沙箱里的 File / DataTransfer / Event**，用主页面的对象，页面不会有反应：
```js
const w = document.querySelector('iframe[name=content]').contentWindow;
const input = [...s.querySelectorAll('input[type=file]')].filter(i => /image/.test(i.accept)).pop();
const buf = await (await fetch('http://127.0.0.1:8765/cover_gpt_3x4.jpg')).arrayBuffer();
const dt = new w.DataTransfer(); dt.items.add(new w.File([buf], 'cover.jpg', {type: 'image/jpeg'}));
input.files = dt.files; input.dispatchEvent(new w.Event('change', {bubbles: true}));
```
  - 然后点可见的「确认」按钮，会提示「封面已更新」。
- 发表（用户点）：「发表」。点完可能弹出「需管理员扫码验证」，要用户用微信扫码。另一个按钮「保存草稿」是存草稿。

## 公众号（图文）
- 打开编辑器（URL 里需要 token）：先打开 `https://mp.weixin.qq.com/`，再执行：
```js
const tok = (location.search.match(/token=(\d+)/) || [])[1];
location.href = '/cgi-bin/appmsg?t=media/appmsg_edit_v2&action=edit&isNew=1&type=77&lang=zh_CN&token=' + tok;
```
  JS 的返回值不要包含 token。另外，**编辑器会自动存草稿**：一开始输入，草稿箱里就会出现这一篇。
- 首次打开可能会弹出功能介绍，点「我知道了」关掉。
- 标题：`textarea#title`，**必须真实点击**才能获得焦点；点进去后按 cmd+a，再输入，限 64 字。作者限 8 字。
- 正文：先**真实点击**正文区域（`.ProseMirror`），按 cmd+a 全选，再执行 `document.execCommand('insertHTML', false, html)`。html 用 Markdown 渲染出来的带内联样式的 HTML，可以用 `sau article render --theme ...` 或 wenyan 生成。合成的 paste 事件不起作用。
  核对：页面文本「正文字数」不为 0；平台值为 `true` 时，正文末尾有 AI 辅助说明。
- 封面、摘要在「文章设置」里。
- 发表（用户点）：「发表」。点完要按实际情况选「声明创作来源」，管理员还要用微信扫码，这些都由用户完成。
