# video-opening

这是一个 agent skill，用来给产品、工具、AI 应用类视频写开场钩子。同一份源码可以在 **Claude Code** 和 **OpenAI Codex CLI** 里使用。

它采用六拍公式：**痛点连问 → 反转 → 揭晓 → 借势 → 门槛 → 承诺**。产出包括逐句台词、画面分镜、配音节奏和卡点音效；需要时，还可以照着附带的 Remotion 代码把开场做出来。

公式来自一支 Tailscale 介绍视频，开场共 10 句、35 秒：

> 你是不是同时在用 Claude Code、Codex、Pi / 好几个 Agent、好几台电脑一起干活？/ 还想把它们串成自己的工作流 / 出门在外，拿起手机就能接着管？/ 如果你也需要这些，你缺的不是又一个 AI / 而是一张把所有设备连起来的网：Tailscale / Ruby on Rails 之父 DHH，把它做进了自己的 Linux 系统 / Ghostty 作者刚发布的新终端 Rex，也把它直接内置了 / 个人用免费，设备数量不限 / 这期我用一台 Mac 和一部 iPhone，从零连给你看

## 目录结构

```
skills/video-opening/
├── SKILL.md                         # 公式、节奏、硬规则、流程、自查清单
├── README.md
├── references/remotion/
│   ├── hook.tsx.txt                 # 完整开场场景（Remotion 4，1920×1080，30fps）
│   ├── net.tsx.txt                  # 设备、连线、数据包、logo、砸入和抖屏
│   ├── theme.tsx.txt                # 设计变量、Cuts、useSince、Bubble
│   ├── kit.tsx.txt                  # Pill、Callout、Shot
│   └── hook_timeline.json           # 10 句台词的时间轴、停顿和音效时间表
└── scripts/install.sh
```

代码文件以 `.txt` 结尾，这样 agent 只会把它们当参考资料读，不会当成可执行的代码。代码里引用的图片（logo、截图、头像）没有放进仓库，用的时候换成你自己的素材。

## 安装

```bash
./skills/video-opening/scripts/install.sh            # Claude Code 和 Codex 都装
./skills/video-opening/scripts/install.sh --claude   # 只装 Claude Code
```

装好后，在对话里说“帮我写个视频开场”“这个开头不够抓人”，或者直接输入 `/video-opening`，就会用上这个 skill。
