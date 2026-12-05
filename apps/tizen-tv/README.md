# MoonTVPlus Tizen TV

极简的三星 Tizen TV 壳应用，作用和 `apps/android-tv` 一样：打开 MoonTVPlus 服务端的 `/tv` 页面。

## 工作方式

- 首次启动显示地址输入页，用遥控器填入服务端地址（不带 `/tv`），例如 `http://192.168.1.10:3000`。
- 地址保存在电视本地，之后启动会先确认服务端可达，再直接进入 `<地址>/tv`。
- 服务端连不上时（例如 NAS 的 IP 变了）会回到地址输入页，可以重新填写。
- 也可以在打包前把地址写进 `config.js` 的 `MOONTV_DEFAULT_BASE_URL`，省去在电视上输入。

三星遥控器专有按键由网页端的 `src/components/tv/TVTizenKeyBridge.tsx` 处理，所以服务端需要包含这个组件的版本：

| 遥控器按键 | 行为 |
|---|---|
| 返回 | 关闭面板 / 返回上一页；在 TV 首页时退出应用 |
| 播放 / 暂停 | 同确认键 |
| 快退 / 快进 | 同左 / 右方向键 |
| 频道 + / - | 上一集 / 下一集 |

## 打包和安装

已在 2024 款 DU7000（Tizen 9.0）上实际安装通过。需要 [Tizen Studio](https://developer.tizen.org/development/tizen-studio/download)，电脑和电视在同一局域网。

### 1. 准备 Tizen Studio

在 **Tools → Package Manager** 里确认：

- **Extension SDK** 标签页装有 **Samsung Certificate Extension** 和任意一个版本的 **TV Extensions**。TV Extensions 的版本不必和电视一致，应用的最低系统要求由 `config.xml` 决定。
- 有可用更新时先全部更新。旧版证书管理器申请三星证书时会报 `Please check your proxy setting`，这个报错和代理无关，更新后即可解决。

### 2. 电视开启开发者模式

1. 打开电视的 **Apps**（应用程序）页面，滚动到最底部进入 **应用程序设置**。
2. 在这个页面输入 `12345`。遥控器没有数字键时，按 **123** 键调出屏幕数字条。2024 款及之后的机型在 Apps 首页输入不会生效。
3. 弹窗里打开 **Developer mode**，**Host PC IP** 填电脑的内网 IP，然后长按电源键重启电视。

### 3. 连接电视

**Tools → Device Manager → Remote Device Manager → +**，填电视 IP，端口 `26101`，打开连接开关。

### 4. 创建证书

**Tools → Certificate Manager → +**：

1. 证书类型选 **Samsung**（不是 Tizen），设备类型选 **TV**。
2. 新建 Author 证书，过程中需要登录三星账号。
3. 新建 Distributor 证书，Privilege 选 **Public**。电视已连接时 DUID 会自动填入。
4. 完成后确认新 Profile 前面有对勾。

证书有效期约一年，过期后需要重新创建并重新安装应用。记下两个证书密码，并备份 `SamsungCertificate` 目录。

### 5. 安装

本目录只包含应用文件，没有 Tizen Studio 的工程描述文件，不能用 Import 直接导入。

1. **File → New → Tizen Project → Template → TV → Web Application → Basic Project**，新建一个空工程。
2. 在工程目录里删除模板自带的 `index.html`、`config.xml` 和 `css`、`js`、`images` 文件夹，保留以点开头的文件。
3. 把本目录的 `config.xml`、`index.html`、`main.js`、`config.js`、`style.css`、`icon.png` 复制进去，在 Tizen Studio 里对工程执行 **Refresh**。
4. 右键工程 → **Run As → Tizen Web Application**。

Tizen Studio 的代码检查器可能对 `AbortController`、CSS 的 `gap` 和 `inset` 给出提示，这些是检查器规则较旧导致的，不影响打包和运行。

## 说明

- `config.xml` 允许跳转到任意地址，并允许 HTTP 明文访问，因为服务端通常是局域网 IP。
- 电视自带浏览器会把方向键用于移动鼠标指针，页面收不到按键，所以需要以应用方式安装才能用遥控器导航。
- 图标 `icon.png` 来自 `public/logo.png`。
