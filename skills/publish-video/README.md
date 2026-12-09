# publish-video

这是一个 agent skill：把做好的成片发布到 **抖音、小红书、B站、YouTube、视频号**，把图文发到 **微信公众号**。

它的做法是让 Agent 通过 [Claude in Chrome](https://claude.com/chrome) 直接操作**你自己已经登录的 Chrome**，不另开浏览器，所以不用为每个平台再扫一次码。

## 三条底线

1. **本地预检不通过就不发。** 预检会检查字数上限、视频规格、封面比例、广告法极限词、站外导流（微信号、手机号、二维码话术）、外链、在小红书里提到其他平台等问题。
2. **每个平台都如实声明 AI 生成。** 依据《人工智能生成合成内容标识办法》（2025-09-01 起施行）。各平台的 AI 声明入口都已实测，见 `reference/chrome-steps.md`。
3. **只填不发。** 每个平台填到发布按钮前就停下，截图给你看。**最终的发布 / 发表 / 投稿按钮永远由你自己点**，你说「发」Agent 也不会替你点。

## 流程

```
写 publish.json → publish.py plan（预检 + 生成各平台要填的内容）
→ serve_local.py（本地服务，用来注入大于 10MB 的视频）
→ 每个平台开一个标签页：上传 → 填写 → 选 AI 声明 → 回读核对 → 截图 → 停下
→ 你自己点发布 → 告诉 Agent → 回查审核状态
```

需要人来做的环节：Chrome 登录过期时扫码、抖音偶尔的短信验证码、视频号和公众号发表时的管理员扫码验证。

## 目录结构

```
skills/publish-video/
├── SKILL.md                    # 流程、需要人的环节、会留下痕迹的地方、风险
├── reference/chrome-steps.md   # 各平台已验证的 URL、选择器和 JS 片段
├── rules/
│   ├── platforms.json          # 各平台硬上限（字数、规格、封面、AI 声明入口）
│   └── text_rules.json         # 文案雷区词表（极限词、导流、外链、强监管用语）
├── scripts/
│   ├── preflight.py            # 本地合规预检（只用标准库，外加 ffprobe）
│   ├── publish.py              # plan / check；可选的无人值守 prepare / publish
│   ├── serve_local.py          # 127.0.0.1:8765，带 CORS 和私有网络访问头
│   ├── apply_patch.sh          # 可选：装 social-auto-upload 并打补丁
│   └── install.sh
├── patches/                    # social-auto-upload 补丁：只填不发闸门、AI 声明
└── examples/publish.json
```

## 依赖

- Python 3.10+、`ffprobe`（随 FFmpeg 安装）
- 支持 Claude in Chrome 的 Agent（Claude Code / Claude 桌面版），各平台已在 Chrome 中登录
- 可选的无人值守模式需要 [social-auto-upload](https://github.com/dreammis/social-auto-upload)、`uv`，并且要在 sau 的独立浏览器里另外扫码登录。已装旧版补丁时，重新运行 `scripts/apply_patch.sh` 应用视频号 AI 声明更新，不需要重建账号配置。

## 安装

```bash
./skills/publish-video/scripts/install.sh
```

## 风险

平台协议普遍禁止用「非正常手段」发布。用真实浏览器、按正常节奏操作风险最低，但不是零。建议只用单账号、低频率发布，不做矩阵批量发。平台改版后选择器可能失效，届时需要更新 `reference/chrome-steps.md`。

预检词表只是起点，**平台自己的审核才是最终标准**。
