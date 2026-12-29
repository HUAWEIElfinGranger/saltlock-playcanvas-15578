# 潮闸突围

专家 · 俯视角射击　｜　PlayCanvas 2.25.0 · WebGL 2

在货箱间切换射界，击毁三座中继器，前往北侧双箭头标记的撤离区。连续守住内圈 1.2 秒，完成撤离。

[**下载完整题包**](Salt.zip)　·　[运行与拆题说明](Salt/README.md)　·　[试玩评分](Salt/Trial.md)

![潮闸突围实机画面](Salt/Evidence/desktop-cross.png)

## 先试玩一局

下载 Salt.zip，完整解压，保持目录结构。用 Edge 打开 `Salt/Reference/index.html` 即可离线运行。Enter 出发，WASD 或方向键移动，空格自动瞄准射击，按住鼠标左键手动瞄准射击，Shift 突进。P 暂停或继续，R 复位。

## 分发与验收

- **出题**　阅读[原始需求](Salt/Brief.md)，按[分发清单](Salt/README.md)复制[起始工程](Salt/Starter)和共享文件。参考答案和验收脚本由评测方保留。
- **评测**　对照[参考源码](Salt/Reference)和[评分细则](Salt/Trial.md)逐项试玩。可查看[浏览器记录](Salt/Evidence/browser.json)、[截图](Salt/Evidence)与[开发记录](Salt/Build.md)。
- **授权**　[来源和使用范围](Salt/Origin.md)列出自制部分及客户使用范围。拆分时请保留[引擎与许可](Salt/vendor)。

## 复现检查

在解压后的 `Salt` 目录执行前两项，仅需 Node.js 内置模块。第三项用 Edge 离线回放，需本地可解析的 Playwright。实测 Windows x64、Edge 159.0.4402.78、Node.js 24.24.0 与 Playwright 1.62.1。触控采用浏览器模拟。

```sh
node Checks/files.cjs
node Checks/trial.cjs
node Checks/browser.cjs ../EdgeReplay
```

仓库中的 `Salt/` 与压缩包内容一致。原包 SHA-256 为 `28bae1c82a5f7fbec8d293ef61baa5c203f4b1279e98ccea6be8e6c651cc5472`。
