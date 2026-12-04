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

需要 [Tizen Studio](https://developer.tizen.org/development/tizen-studio/download)（含 TV Extensions 和 Samsung Certificate Extension），电脑和电视在同一局域网。

1. 电视开启开发者模式：打开 Apps，用遥控器输入 `12345`，打开 Developer mode 并填入电脑的 IP，然后重启电视。
2. 在 Tizen Studio 的 Device Manager 里用电视 IP 连接电视。
3. 在 Certificate Manager 里创建 Samsung 证书（需要三星账号；Distributor 证书里要包含这台电视的 DUID）。
4. 打包并安装：

```bash
cd apps/tizen-tv
tizen package -t wgt -s <证书 profile 名> -- .
tizen install -n "MoonTV Plus.wgt" -t <设备名>
```

也可以在 Tizen Studio 里用 File → Import → Tizen Project 导入本目录，右键 Run As → Tizen Web Application。

## 说明

- `config.xml` 允许跳转到任意地址，并允许 HTTP 明文访问，因为服务端通常是局域网 IP。
- 通过开发者模式安装的应用使用开发证书，证书过期后需要重新签名安装。
- 图标 `icon.png` 来自 `public/logo.png`。
