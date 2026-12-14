# 冬日咖啡厅：单一生图入口 A/B 冒烟记录

2026-12-14。用同一个 ChatGPT 生图入口各生成一张，无参考图、无 LoRA、未锁种子；具体模型版本和自动改写不公开。两次只在文本开头加上同样的竖版 9:16、单图、无参考图指令，返回均为 941 × 1672 像素，无二次裁切。

- A：[V1 原版](../Prompts/presets/winter-cafe.txt)，肉眼可见细密织纹、粉围巾、紫色裙子、手中咖啡和窗外雪景。
- B：`python3 Prompts/compile.py --profile managed --preset winter-cafe`。上述主要角色、服装和场景线索仍在，脸和发饰清楚；渲染较平整，衣褶与构图与 A 不同。
- 这是一组目视冒烟对照，未盲评，不能证明短词画质更高，也不代表 Illustrious、LoRA 或其他服务的效果。参考[正式验收方法](../Docs/cross-model-benchmark.md)。仓库不附生成图或第三方素材。
