# 智囊团

智囊团是 DeepSeek Harness 的人物视角插件。[内置名册](roster.json)有 42 位人物，分属心理、认知、管理、财富、创新、育儿、玄思 7 个领域。另有女娲，可导入或提炼新的 Skill。选择一位大师对话，或邀请 2–4 位大师讨论同一个问题。回复由模型模拟人物视角。

[正式版 v0.5.0](https://github.com/Yvonnewll/dsh-wisdom-hall/releases/tag/v0.5.0) 需要 DSH ≥ 0.2.2-rc.1。新用户可以先看 [一页式介绍](https://yvonnewll.github.io/dsh-wisdom-hall/DSH-WisdomHall.html)（在线版；源码在 [docs/DSH-WisdomHall.html](docs/DSH-WisdomHall.html)，也可离线打开）。

## 界面预览

以下截图展示在 DSH Web 中运行的智囊团 `main` 分支。首页放大门牌、靠左排列的调整尚未包含在 npm 0.5.0 中。

![七个领域与女娲炼师入口](https://raw.githubusercontent.com/Yvonnewll/dsh-wisdom-hall/main/docs/screenshots/hall.png)

| 多师议事 · 选择牛顿和费曼 | 女娲炼师 · 导入已有 Skill |
| --- | --- |
| ![选择议事成员](https://raw.githubusercontent.com/Yvonnewll/dsh-wisdom-hall/main/docs/screenshots/council.png) | ![导入本地 Skill](https://raw.githubusercontent.com/Yvonnewll/dsh-wisdom-hall/main/docs/screenshots/nuwa.png) |

## 快速开始

1. 打开 Harness 的「插件管理 → 添加插件」，输入 npm 包名，启用并重新加载 Harness。请核对实际安装版本。

   ```text
   dsh-wisdom-hall
   ```

   包名可能解析到旧版。要安装 0.5.0，Web 用户可运行 `dsh plugin --profile web add dsh-wisdom-hall@0.5.0`。

   如需直接从 GitHub 仓库安装（备用方式，不支持原生一键更新），也可粘贴 `https://github.com/Yvonnewll/dsh-wisdom-hall#main`。详细步骤、老用户从 GitHub 切换到 npm 以及本地安装包方式见 [安装指南](docs/INSTALL.md)。

2. 打开侧栏「智囊团」，选择领域和大师，在介绍下方填写议题，点击「开启新对话」。
3. 多人讨论可点「多师议事」，按姓名和领域选择成员。
4. 离开插件后再次打开会恢复原页面与会话。回复期间可查看模型公开提供的思考过程与等待时间。
5. 「整理成笔记」「写入记忆卡」在右侧打开整场问答和前情的草稿，编辑确认后保存；历史记录可在「历史对话」查看。删除图标需要二次确认，已删除的对话可恢复。
6. 首页工具栏最右侧的「系统设置」可选择简明扼要、均衡问答或深入分析，默认均衡问答，应用于新对话与已有对话后续回复。也可在此选择对话保存文件夹（默认数据目录为 `~/.dsh/dsh-wisdom-hall/`）或手动点击「检查更新」查看新版本。
7. 页面右下角的「使用反馈」悬浮按钮会显示微信群二维码；遇到问题或想补新人物、新功能，可以直接扫码反馈。

二维码已内嵌到客户端，不依赖宿主路由，因此安装后即使未重启 Host 也能正常显示。换群时替换 `assets/feedback-qr.jpg`，执行 `npm run embed:feedback`，再更新插件版本即可。

每位内置大师只有一个主领域，初始名册已按最相关的领域分配。大师详情页在「移除大师」左侧显示这个领域；导入的大师也需要选择一个主领域。领域列表和多师议事同步更新。详情页默认收起长介绍，导航与大师姓名在滚动时置顶。

## 分享安装包与源码

运行 `npm run build:release`，先自动执行 `npm run verify`，再在 `dist/v<版本号>/` 生成安装包 `.tgz`、精简源码 ZIP、文件清单和 SHA-256 校验文件。GitHub 直接安装使用已完成的 JavaScript 和资源，不需要安装时执行构建脚本。安装包适合放在 GitHub Releases 供同事安装；源码 ZIP 可解压后作为 GitHub 仓库内容维护。

两种包都排除个人历史对话、笔记、记忆卡、本地设置、领域调整、用户导入的私人 Skill、开发截图和研究底稿。包中包含 42 位内置大师和女娲；你在本机新导入的大师不会自动分发。安装包需要 Harness，不是独立桌面应用。正式版本通过 GitHub Actions 推送 `v*` 标签自动校验、发布至 npm（`dsh-wisdom-hall`）并生成 GitHub Release。核心代码与原创内容的许可全文见 [LICENSE](LICENSE)，第三方来源与例外见 [NOTICE](NOTICE)。

## 许可证

除文件或目录中另有说明外，本仓库的核心代码、文档、名册与原创素材采用 MIT 许可证，作者与版权署名为 CyberLL，全文见 [LICENSE](LICENSE)。内置女娲继续适用其原始 MIT 许可证；第三方引用、商标与人物形象权利说明见 [NOTICE](NOTICE)。

## 导入已有 Skill

在「女娲炼师」选择「导入已有 Skill」：

1. 方法一：粘贴路径。粘贴 Skill 文件夹、`SKILL.md` 或 ZIP 的绝对路径（支持 `~/`），点击「检查路径」。也可以扫描本机已有 Skill。
2. 方法二：从本机选择。点击按钮，选择包含 `SKILL.md` 的文件夹或 Skill ZIP 包。若合并选择窗口不可用，会打开文件夹与 ZIP 的选择表单。

两种方法都会进入检查与审阅，再由你确认导入。女娲对话同样接受本地 Skill 路径。有效的 Skill 会直接复用，跳过蒸馏。使用女娲提炼时，直接填写大师姓名与使用需求，再开始提炼。

预览后确认来源与正文。导入默认停用，可在大师详情页启用。详情页也支持移除大师，移除后隐藏选人卡片并保留文件与历史。导入使用人物简卡，缺头像时显示线稿。内置人物的资料要求见 [内容规范](docs/CONTENT-POLICY.md)。

## 使用与维护

- [安装、升级和卸载](docs/INSTALL.md)
- [配置、旧资料迁移和排错](docs/CONFIGURATION.md)
- [隐私、备份与数据删除](PRIVACY.md)
- [第三方 Skill 与问题反馈](SECURITY.md)
- [人物来源、验证和下架](docs/CONTENT-POLICY.md)
- [变更记录](CHANGELOG.md) · [内容来源说明](NOTICE)
- 作者与维护者：CyberLL

打开面板时会自动检查版本，可访问 npm、npmmirror 和 GitHub。安装更新需要主动操作。对话由 Harness 发往所选模型或代理，女娲经确认可联网调研。详见[联网说明](PRIVACY.md#联网与更新)。

分发时请保留 [LICENSE](LICENSE)、[NOTICE](NOTICE) 和各 Skill 的许可文件。[头像来源记录](docs/AVATAR-SOURCES.md)尚未逐项核实参照图的授权范围。
