# 潮闸突围　｜　SALTLOCK
PlayCanvas 2.25.0　·　俯视射击　·　专家

## 如何使用题包

- 解压整个 Salt 文件夹。给答题者分发 Brief.md、Starter、vendor、field.js、harbor.js、pilot.js、dock.css、Origin.md，保持相对路径。Starter 是可移动与试射的无限靶场。靶盘不掉血，无敌人或结算。新逻辑写在 Starter/game.js 内，允许按需重构。
- 评测方保留 Reference、Checks、Trial.md、Build.md、Evidence、files.json 和此页。以浏览器打开 Reference/index.html 进入完整战斗。无需开发平台登录、云工程、后端或联网。浏览器应允许本地同目录脚本且可用 WebGL 2，在文件预览器内直接打开压缩包会找不到相对文件。
- 当前验证环境是 Windows x64、Edge 159.0.4402.78、WebGL 2、内附 PlayCanvas 2.25.0。逻辑与文件自检使用 Node.js 24.24.0，图形回放另需 Playwright 1.62.1 和本机 Edge。安装测试依赖不属于运行游戏的前置条件。可在外层测试目录准备 Node 与 playwright@1.62.1，再把原包解入其中。图片和日志见 Evidence。内含应用源码，未使用 PlayCanvas 在线编辑器。

## 一局操作

Enter 开始，按住空格对最近无遮挡目标开火，WASD 或方向键移动。也可按住鼠标左键朝指针方向手动射击。红线出现后约半秒发射，躲进掩体可拦截弹道。Shift 突进，P 暂停或继续，R 重置。按住屏幕即可开火，相对按下处拖动控制方向。热量满 100 后需冷却到 25，击毁三座红色地面中继器后进入北侧双箭头内圈连续停留 1.2 秒。绿色对勾代表已经停机。电站地面的圆盘可驶过，六组立体货箱不可驶过。

## 验证

在 Salt 内打开终端。Node 命令均从这个目录运行。正常退出且最后一行匹配才表示通过。

    node Checks/files.cjs
    node Checks/trial.cjs
    node Checks/browser.cjs ../SaltRun

第一项检查摘要清单。第二项对逻辑实现做边界用例、四条完整路线与固定种子压力测试。第三项用独立离线浏览器上下文回放键鼠和模拟触控，证据另存到 SaltRun。未配置自动化环境时可以直接按 Trial.md 实操。内置浏览器复验网址的参数 ?step 只供确定性推进，advanceFrames(n) 等同于在当前按键下运行 n 个固定步，不设置游戏结果。普通游戏使用 PlayCanvas update 回调。
