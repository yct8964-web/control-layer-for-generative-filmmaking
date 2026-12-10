# Shot Check 镜头约束预检

[English](README.md) · [在线体验](https://yct8964-web.github.io/control-layer-for-generative-filmmaking/)

导演要求摄像机按指定轨迹移动。提交生成任务前，把镜头约束和供应方声明的能力交给 Shot Check，报告会指出哪项要求影响提交。示例中的两个供应方均为本地模拟数据。

![同一个镜头切换两种能力配置时的预检结果](demo.gif)

## 快速开始

打开网页，把 **Mock provider** 从 **Prompt only** 切为 **Motion controls**。同一条硬约束 `camera.path` 会从阻断变为可提交。直接修改左侧 JSON 可以测试自己的要求。

命令行需要 Node.js 22 或更高版本。在仓库根目录运行以下命令。

```sh
cd examples/shot-check
node cli.mjs shot.json providers/prompt.json
node cli.mjs shot.json providers/motion.json
```

第一条返回退出码 1，状态为 `blocked`。第二条返回 0，状态为 `ready`。两者都向标准输出写 JSON。输入或读取失败时返回 2，诊断写入标准错误。

## 如何判断

硬约束 HARD 要求原生支持。如果明确接受近似表示，可以在该条约束里写 `"accept":["derived"]` 或 `"accept":["emulated"]`。缺失或完全不支持的硬约束仍然阻断。软约束 SOFT 遇到未经接受的近似能力时进入复核。自由项 FREE 记录声明，并允许继续。

视频 Agent 可在排队前读取 `status`，同时保存 `controls` 数组供人工复核。本示例检查能力声明。真实视频生成、画面符合度和导演审批属于后续阶段。从仓库根目录运行 `node --test tests/*.test.mjs` 可以复验规则。此示例目录采用 [Apache-2.0](LICENSE)。
