# Cyrene-Visual · 昔涟视觉生成计划

一套模块化、跨平台、无需 LLM 辅助的高精度昔涟同人插画提示词框架。

## 快速开始

1. 复制 [通用提示词](Prompts/universal_template.txt)。
2. 从 [可变模块](Modules/README.md) 选择服装、表情、动作、环境、光影、构图，替换六个占位符。
3. 在生图平台选择实际输出比例（手机 9:16，电脑 16:9）。
4. 若平台支持独立负面提示词，使用 [Negative Prompt](Character/negative_prompt.txt)；若支持参考图，可添加有权使用的角色参考图。

## 资源

- [完整设计指南](Docs/prompt-guide.md)
- [人物核心提示词](Character/character_prompt.txt)
- [冬日咖啡厅示例](Prompts/presets/winter-cafe.txt)
- [平台适配说明](Docs/platform_compatibility.md)
- [发展路线](ROADMAP.md)

## 状态

V1.0 文档框架。提示词从既有成品的视觉特征反向提炼，并非生成平台内部提示词的还原；跨模型效果、角色一致性和分辨率尚未系统实测。

## 权利声明

非官方同人项目，与 HoYoverse 无隶属或授权关系。昔涟及《崩坏：星穹铁道》相关角色、商标和素材权利归各自权利人所有。本项目仅发布提示词与原创说明，不包含参考图片、模型权重或第三方素材。文档和提示词采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)（仅限贡献者有权许可的内容）。
