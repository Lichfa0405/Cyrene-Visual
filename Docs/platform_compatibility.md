# 平台适配

先选择**底层模型与工作流**，再选择适配配置。以下是使用入口和测试目标，不是所有列出的平台都已实测。

| 配置 | 对应入口 | 怎么用 |
|---|---|---|
| `managed` | GPT Image（如 ChatGPT）；Gemini 图像生成；其他明确支持自然语言的对话式生图 | 复制完整正向描述。可用时在界面设尺寸，并添加一张经授权的角色参考图；没有显式负面栏就不要另贴标签。Copilot/Designer 底模与选项会变，先确认当前入口再记结果。 |
| `natural` | FLUX 系列等以描述为主的工作流 | 描述最重要的取景、动作和场景，用正向描述约束细节。不要假定所有变体都支持独立负面词或同一参数。 |
| `midjourney` | Midjourney | 用短描述与一个 `--ar W:H`；记录实际模型版本、画幅与参考图选项。 |
| `sdxl` | 通用 SDXL 底模/衍生模型 | 分别复制正词和可选负词。颜色、服装、取景等必要约束优先，检查工作流对超长词是截断还是分块。 |
| `illustrious` | Illustrious-XL；其他动漫标签型模型可试作起点 | 使用短标签。人物 LoRA 触发词以权重作者或训练定义为准。NoobAI 等不能拿 Illustrious 的验收代替自身验收。 |

Diffusers、ComfyUI、A1111 是执行环境，不是模型。即使显示同一个 checkpoint，输入处理、LoRA 加载和尺寸设置也可能不同。[SDXL pipeline](https://huggingface.co/docs/diffusers/en/api/pipelines/stable_diffusion/stable_diffusion_xl) · [Midjourney 画幅](https://docs.midjourney.com/hc/en-us/articles/31894244298125-Aspect-Ratio) · [Gemini 图像提示词建议](https://developers.googleblog.com/en/how-to-prompt-gemini-2-5-flash-image-generation-for-the-best-results/) · [FLUX.2 提示词指南](https://docs.bfl.ai/guides/prompting_guide_flux2) · [Illustrious-XL 模型卡](https://huggingface.co/OnomaAIResearch/Illustrious-xl-early-release-v0)

## 改一个预设，不改生成器

例如建立 `custom.json`，只替换要改的字段。自然语言和标签分别写，不把长句自动当标签：

```json
{
  "outfit": {"natural": "Navy track jacket and white sneakers", "tags": "navy track jacket, white sneakers"},
  "environment": {"natural": "An open seaside running track", "tags": "seaside track"}
}
```

```bash
python3 Prompts/compile.py --profile illustrious --preset sports-track --overrides custom.json --ratio 9:16 --format json
```

可选字段：`outfit`（服装）、`expression`（表情）、`pose`（动作）、`environment`（场景）、`lighting`（光线）、`composition`（构图）。换画幅用 `--ratio`，不要把第二个画幅参数塞进字段。标签越多越可能挤掉后面的要求；长自定义词、触发词和前端扩展都需要实测分词，编译器不估算 CLIP token。

从旧 `Modules/` 迁移自定义选项时，可取「选项名 | 内容」的内容栏作 `natural`，再手写简短 `tags`。旧壁纸构图里的 `9:16` 或 `16:9` 移到 `--ratio`，正文只保留取景描述。

使用 LoRA 时，先在生图前端加载权重；若该权重要求触发词，再用 `--trigger` 前置。它只添加词，不加载文件或决定强度。

看[可复制样例](../Prompts/examples.md)、[SDXL／LoRA 排查](sdxl-lora.md)和[跨模型验收](cross-model-benchmark.md)。无论哪套提示词，实际比例以界面或工作流的设置为准；角色相似度取决于底模、授权参考和训练，不由提示词单独保证。
