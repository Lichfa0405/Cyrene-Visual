# Cyrene-Visual · 昔涟视觉生成计划

一套模块化、跨平台、无需 LLM 辅助的高精度昔涟同人插画提示词框架。

## 快速开始

先按**实际生图模型和工作流**选提示词，不要把同一份长词贴到所有平台。这里适配的是提示词的表达方式，不是模型、角色知识或 LoRA 权重本身。

```bash
# 同一张「运动装全身」，输出两种适配版本（只需 Python 3，无网络调用）
python3 Prompts/compile.py --profile managed --preset sports-track
python3 Prompts/compile.py --profile illustrious --preset sports-track --format json
```

JSON 把正面词、可选负面词和画幅拆开。需要改衣服或场景时，按[适配说明](Docs/platform_compatibility.md)修改对应预设字段。输出比例仍以生图界面、API 参数或工作流节点为准。没有 Python 时，可直接复制[各模型的成品提示词](Prompts/examples.md)。

## 如何选择

| 你在用的模型 | 选这套 | 最重要的一点 |
|---|---|---|
| GPT Image、Gemini 生图等对话式服务 | `managed` | 写角色视觉锚点、画面要求和禁止项；支持时可传有权使用的参考图 |
| FLUX 等自然语言模型／工作流 | `natural` | 用具体画面描述，不照搬标签权重或负面提示 |
| Midjourney | `midjourney` | 短描述，画幅用实际支持的参数 |
| 通用 SDXL | `sdxl` | 先用紧凑词；检查前端是否截断或分块 |
| Illustrious-XL 等接受动漫标签的模型 | `illustrious`（相近模型先验证） | 把取景、身份、服装放前面；LoRA 触发词仅在该权重确实要求时用 |

## 资源

- [原版手动模板](Prompts/universal_template.txt)、[冬日咖啡厅原版](Prompts/presets/winter-cafe.txt)与[六类可变模块](Modules/README.md)保留，可作对照。
- [平台适配与入口](Docs/platform_compatibility.md) · [人物核心提示词](Character/character_prompt.txt) · [原版提示词指南](Docs/prompt-guide.md)
- [SDXL／Illustrious 与 LoRA 排查](Docs/sdxl-lora.md) · [跨模型验收与可复现记录](Docs/cross-model-benchmark.md) · [路线图](ROADMAP.md)

## V1.2 实验分支 · 角色视觉一致性

- [角色视觉标准与路线](Docs/character-fidelity-v1.2.md)：将脸部、神韵、配色和输出模式分开设计。
- [可复制的自然语言候选词](Prompts/v1.2/candidates.md)：尚未替换 V1.1 默认词库。
- [18 张盲测方案](Benchmarks/character-fidelity/README.md)：目前未运行。
- [离线交互选择器设计](Docs/offline-selector-plan.md)：设计原则与数据源约定。\n- [GitHub Pages 提示词工坊](Docs/pages-prompt-studio.md)：网页结构、部署方式与验收清单。

## 第一套人工基准\n\n- [百褶裙制服基准测试](Benchmarks/uniform-pleated/README.md)：固定同一套昔涟制服、姿态、场景和画幅，跨模型生成后由用户盲评；目前仅冻结基准，尚未生成测试图。\n\n## 实机验证任务

- [ST-01：Illustrious 运动装全身与 LoRA 四组对照](Benchmarks/sports-track/README.md)，含 12 条预填实验记录，目前待实机执行。

## 状态与限制

本版提供可复制、可生成的多套模型提示词。**有适配输出不等于已经实测画质相近。** 已有[一组单入口出图对照](Gallery/winter-cafe-smoke.md)，跨模型对照仍待补。 不同平台可能使用同一底层模型；同一家族出图、文件里残留的 C2PA 元数据、或单张精选图，都不能替代跨家族对照。提示词从成品的视觉特征提炼，不是原图的隐藏提示词，也不能填补训练集缺少全身、底模不认识角色、或 LoRA 开启后损害脸部细节的问题。

## 权利声明

非官方同人项目，与 HoYoverse 无隶属或授权关系。昔涟及《崩坏：星穹铁道》相关角色、商标和素材权利归各自权利人所有。本项目仅发布提示词与原创说明，不包含参考图片、模型权重或第三方素材。文档和提示词采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)（仅限贡献者有权许可的内容）。
