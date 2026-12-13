# 安装、升级和卸载

安装形态是 Harness profile 加载的本地 DSH bundle。CLI 命令已按本机 DSH `0.2.2-rc.1` 的帮助核对。需要支持 Web 面板和会话服务的 Harness profile，桌面版通常用 `desktop`。源码的构建与验证需要 Node.js 22.15 或以上。女娲提炼时使用的 Python 或 Bash 脚本取决于所选调研步骤，导入现成 Skill 无需这些工具。

## 安装

推荐在 Harness 的插件管理中选择「添加插件」，粘贴以下地址：

```text
https://github.com/design-10/dsh-wisdom-hall#main
```

保留完整地址。`main` 是更新分支；插件就位于仓库根目录，因此不要追加 `path:` 参数。若需要固定版本，将 `main` 替换为标签 `v0.2.0-rc.9`。

仓库是公开仓库，按上面的地址安装即可，不需要登录 GitHub 或配置 Git 凭据。不要把访问令牌写进安装地址或分享给同事。

安装后确认插件已启用，然后重新加载 Harness。桌面版请使用应用内「插件管理」安装，并在安装后重新加载应用；不要直接编辑 `desktop` profile。终端管理非桌面 profile 的同事也可以执行：

```sh
dsh plugin --profile web add 'https://github.com/design-10/dsh-wisdom-hall#main'
```

`desktop` profile 由桌面应用管理，请优先使用其插件管理界面。安装工具会把新 bundle 加入 profile 的加载清单。

### 本地安装包方式

1. 取得受信任的 `dsh-wisdom-hall-*.tgz`。有本地源码时，在项目目录运行 `npm run build:release` 构建候选包。
2. 将包加入目标 profile。以下用终端的 `web` profile 举例，替换实际文件路径；桌面版可在插件管理中选择本地安装包。

   ```sh
   dsh plugin --profile web add "/absolute/path/dsh-wisdom-hall-0.2.0-rc.9.tgz"
   ```

3. 检查所用 profile 的 `package.json` 中 `dsh.profile.bundles` 包含一条 `"dsh-wisdom-hall"`，其余 bundle 保持原顺序。profile 的 bundle 清单决定它是否加载。
4. 重新加载 Harness。确认侧栏出现「智囊团」，任选一位大师或打开「女娲炼师」。

女娲随智囊团安装。已有独立女娲时，请核对两者是否注册了相同的 `/huashu-nuwa` 调用名。智囊团内置副本的上游说明仅供参考。

## 桌面版从旧版升级

桌面版从 GitHub 安装时，需要 `0.2.0-rc.4` 或更高版本。低于此版本会在启用时提示 `Cannot find module 'dsh-wisdom-hall/package.json'`，原因是桌面热加载环境无法从 profile 根目录解析 bundle。升级到 rc.4 后重新加载即可。

## 升级

先按 [数据备份](../PRIVACY.md) 备份资料，再用同一个 profile 的 `dsh plugin … add` 指向新版包。重新加载后检查人物列表及历史记录；出现旧资料提示时，按 [配置指南](CONFIGURATION.md) 选择位置。

## 卸载

桌面版在插件管理中卸载并重新加载。终端用户可在对应 profile 执行 `dsh plugin --profile web remove dsh-wisdom-hall` 并重新加载，核对 bundle 清单已移除插件。用户资料与 Harness 会话仍在本机，具体路径见 [隐私与数据](../PRIVACY.md)。

## 找不到入口

核对 profile、依赖名和 bundle 清单。ZIP 或路径导入失败时，检查目录是否包含一个可加载的 `SKILL.md`，并查看界面的文件大小、格式和脚本提示。「从本机选择」在 macOS 使用同时选择文件夹与 ZIP 的原生窗口；其他环境提供文件选择表单。局域网访问的用户可用文件选择器上传，路径导入和扫描仅限 Harness 本机。
