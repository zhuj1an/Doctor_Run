# 博士快跑 · Doctor Run

多索雷斯涨潮了，水陈还在追。带博士跳上浮台，躲开定点水炮，看看能带着多少合成玉跑出海港。

<p align="center">
  <img src="docs/menu.jpg" alt="博士快跑主菜单" width="29%">
  <img src="docs/lock.jpg" alt="水陈定点炮击" width="29%">
  <img src="docs/tide-fork.jpg" alt="涨潮时的双路线" width="29%">
</p>

[查看 v0.15 更新说明与历史版本](CHANGELOG.md)

## 试玩 v0.15

在仓库首页选择 **Code → Download ZIP**，解压后用 Chrome 或 Edge 打开根目录下的 `index.html`。点击「开始跑酷」启动游戏和音乐。模型、场景和声音已嵌入这个文件，电脑试玩无需安装开发工具。

想用手机玩，可以直接下载html文件然后浏览器打开，也可在安装了 Node.js 的 Windows 电脑上双击 `Start-Phone.cmd`。手机和电脑连接同一 Wi-Fi，扫码或在手机浏览器输入显示的地址。关闭命令窗口即可停止分享，服务也会在 30 分钟后自动关闭。

| 动作 | 手机 | 键盘 |
| --- | --- | --- |
| 换道 | 左右滑 | ← → |
| 跳跃 | 上滑 | ↑ 或空格 |
| 仰卧滑行 | 下滑 | ↓ |
| 暂停或继续 | 点暂停或继续按钮 | P |

## 同图挑战

点左上角地图码，和朋友输入相同的六位数字。也可以在试玩网址末尾加 `#seed=320118`。同一版本使用同一码会生成相同路线，最高距离保存在本机浏览器。

试试 **320118**。约 189 米时留在中道躲开红格，约 332 米从中道登上木坡。到 359 米附近，直跳可以走蓝白浮台，上滑后立即右滑则能跳上更短的金色浮台。金色浮台上的合成玉按双倍计分，追逐期间的连拾次数仍按实际拾取数量计算。

## 本地开发

建议使用 Node.js 22 或 24。在仓库根目录运行以下命令。

```sh
npm ci
npm test
npm run build
```

构建会更新根目录的 `index.html`。修改游戏时请编辑 `src/` 下的源文件。发布静态试玩页时只需取出 `index.html` 和 `THREE-LICENSE.txt`。

| 目录 | 内容 |
| --- | --- |
| [src](src/) | Three.js 场景、角色动作、随机地图、碰撞与输入 |
| [assets](assets/) | 博士模型、图片、背景音乐和语音 |
| [tests](tests/) | 玩法、长距离、音频和手机触控模拟测试 |
| [docs](docs/) | 游戏截图 |

`npm run endurance` 模拟十张地图各 100 公里。安装 Chrome 后可运行 `node tests/phone-test.mjs` 和 `node tests/gold-test.mjs` 复测触控与分岔路线。

## 素材说明

本项目为《明日方舟》非官方同人小游戏，用于个人学习和朋友试玩。角色、图像、音乐和语音等素材权利归各自权利人所有。试玩页包含内嵌素材，公开分享前请确认相应授权。Three.js 许可见 [THREE-LICENSE.txt](THREE-LICENSE.txt)。
