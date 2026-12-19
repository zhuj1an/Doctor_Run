# 博士快跑 · Doctor Run

多索雷斯的假期开始了，水陈也追上来了。带着博士沿浮桥冲刺，越过断口，捡起合成玉，看看你能跑多远。

<p align="center">
  <img src="menu.jpg" width="29%" alt="开始界面">
  <img src="leap.jpg" width="29%" alt="跳过水面">
  <img src="caught.jpg" width="29%" alt="被水陈追上">
</p>

## 试玩 v0.9

下载 [DoctorRun-v0.9.html](DoctorRun-v0.9.html) 到电脑，用 Chrome 或 Edge 打开，点「开始跑酷」启动音频。模型、音乐和语音已内嵌。

手机试玩时，先将仓库下载解压到安装了 Node.js 的 Windows 电脑。手机和电脑连接同一 Wi-Fi，双击 `Start-Phone.cmd`，用手机浏览器打开弹出的地址。关闭命令窗口即可停止分享，最长开放 30 分钟。手机试玩也有更方便的做法，下载html文件然后浏览器打开

| 动作 | 手机 | 键盘 |
| --- | --- | --- |
| 换道 | 左右滑 | ← → |
| 跳跃 | 上滑 | ↑ 或空格 |
| 仰卧滑行 | 下滑 | ↓ |
| 暂停 | 点暂停按钮 | P |

## 同图挑战

点左上角地图码，和朋友输入相同的六位数字。试试 **320118**，右侧约 109 米处有直壁高台，约 153 米处有横跨三条跑道的水坑。结算时可以同图重跑或换图。地图码只保证同版本路线一致。

## 本地开发

使用 Node.js 22 或 24，在仓库根目录执行以下命令。

```sh
npm install
npm test
npm run build
```

构建会更新单文件试玩版并输出 `dist/index.html`。安装 Chrome 后可运行 `node map-test.mjs` 和 `node audio-test.mjs` 检查地图切换和声音。

- `main.ts` 负责 Three.js 场景、动画和操作。
- `routes.mjs` 生成九种路段，`race.mjs` 处理速度、碰撞与拾取。
- `track.ts` 和 `pier.ts` 绘制浮桥、障碍和高台。

本项目是《明日方舟》非官方同人小游戏，仅供个人学习和朋友试玩。角色、图像、音乐和语音等素材权利归各自权利人所有。Three.js 许可见 [THREE-LICENSE.txt](THREE-LICENSE.txt)。
