# Shot Check

[中文指南](README.zh-CN.md) · [Open the browser demo](https://yct8964-web.github.io/control-layer-for-generative-filmmaking/)

A director needs a camera move to survive the handoff to a video model. Give Shot Check two inputs, a shot manifest and a provider's declared capabilities. The report identifies the exact control that blocks delivery. Both included providers are invented fixtures.

![The same shot checked against two different capability manifests](demo.gif)

## Quick start

Open the demo. Under **Mock provider**, change **Prompt only** to **Motion controls**. The hard camera path changes from blocked to ready. Edit its priority or add another control in the JSON editor and observe the decision.

With Node.js 22 or later, run these commands from the repository root.

```sh
cd examples/shot-check
node cli.mjs shot.json providers/prompt.json
node cli.mjs shot.json providers/motion.json
```

The first returns exit 1 with `status: "blocked"`. The second returns exit 0 with `status: "ready"`. Both print a JSON report on stdout. Exit 2 signals invalid input and writes a diagnostic on stderr.

## Reading a decision

| Intent | Declared delivery | Decision |
| --- | --- | --- |
| HARD | native | ready |
| HARD | absent or unsupported | blocked |
| HARD | derived or emulated | blocked until that mode is explicitly listed in the constraint's `accept` array |
| SOFT | absent, unsupported, or an unaccepted approximation | review |
| FREE | any | unconstrained |

An accepted or native SOFT constraint is ready. A blocked control takes precedence over review at shot level. A FREE control is still recorded. For example, `{"control":"camera.path","priority":"HARD","accept":["derived"]}` accepts a derived representation for that control only.

Use the CLI as a pre-submission step in a video agent. Read `status` before scheduling work and retain `controls` as the decision record. The inputs are capability declarations. Actual video generation, visual conformance and creative approval are outside this experiment. Run the test suite from the repository root with `node --test tests/*.test.mjs`.

The files in this example directory are licensed under [Apache-2.0](LICENSE). The original research documents carry their own repository notice.
