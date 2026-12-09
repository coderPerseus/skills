# 在用户的 Chrome 里用 ChatGPT 出图

用 Claude in Chrome（`mcp__claude-in-chrome__*`）操作**用户已登录的 Chrome**。不要另开浏览器，那里没有登录态。

## 打开与上传参考图

1. 先调用 `tabs_context_mcp`，再用 `tabs_create_mcp` 新开一个标签页，导航到 `https://chatgpt.com/`。
2. 标签页标题是「请稍候…」时，说明正在做 Cloudflare 验证。先等 10–15 秒；还没通过就请用户在 Chrome 里手动完成。**不要替用户点验证**。
3. 没登录时，请用户自己登录。
4. 上传 logo：用 `find` 找到 `file-input "添加照片"`（隐藏的 input），再用 `file_upload` 把本地 PNG 传进去。传完截图确认输入框上方出现了缩略图。
5. 选择图像工具：点输入框左侧的「+」或工具按钮，选「创建图像」。界面不会显示具体模型名；用户指定了 GPT Image 的版本时，如实说明"用的是 ChatGPT 的创建图像工具"。

## 发送与等待

- 先点输入框，再用 `type` 输入一整行提示词，然后按 `Return`。这三步放在同一个 `browser_batch` 里。
- 发出后用 `wait` 分段等待，每次最多 10 秒，等 40–90 秒。
- 判断生成完：
```js
({stop: !!document.querySelector('[data-testid=stop-button]'),
  imgs: [...document.querySelectorAll('main img')].filter(i => i.naturalWidth > 500).map(i => i.naturalWidth + 'x' + i.naturalHeight)})
```
  `stop` 为 false，并且 `imgs` 里多了一张新图，就是生成完了。
- 发出去没有反应（刷新后也看不到回复）时，把提示词缩短一点重新发送。

## 下载（一个标签页只能下载一次）

Chrome 对同一个标签页只放行**一次**自动下载，之后的下载会被静默拦截。所以三张图要打成一个 JSON，一次下载完。脚本在 `scripts/bundle_download.js`，用 `javascript_tool` 执行。执行前把文件名改成本次的名字，比如 `cover_bundle.json`。

- 脚本只取最后 N 张大图（默认 3）。如果中间修过错字，要确认取到的是修正后的版本：返回值里会列出每张图的尺寸。
- 这个标签页已经下载过一次时：
  1. 把图片 URL 存进 `localStorage`。
  2. 新开一个标签页，打开同一个对话。
  3. 在新标签页里读 URL、打包、下载。
  4. 完成后清掉 `localStorage`，关闭新标签页。
- 不要用 JS 把图片 URL 打印出来：带查询串的输出会被工具拦截。
- 第一次下载前，先告诉用户要往 Downloads 写一个什么文件。

## 收尾

- 解包后删除 Downloads 里的 bundle 文件。
- 关闭自己开的 ChatGPT 标签页。用户可能还要继续改图时，先问用户要不要关。
