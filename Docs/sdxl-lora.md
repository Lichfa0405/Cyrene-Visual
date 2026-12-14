# SDXL / Illustrious XL：先让服装和场景进入首块

如果画出来只有粉发头像，先别急着重训。用同一底模，关闭 LoRA、修脸和放大，试一次下面的跑道图。**检查三件事：能否看到双鞋、有没有粉色运动外套和淡紫短裤、背景是不是跑道。** 认不认得昔涟，单独评。

## 先跑一张

Illustrious 版正向（默认 60 个正文 token，画幅在界面设为 9:16 或最接近的可用尺寸）：

```text
cyrene, 1girl, solo, very long hair, pink hair, purple eyes, pointy ears, white hair flower, full body, pink track jacket, lavender shorts, white sneakers, jogging, running track, smile, sunlight, diamond-shaped pupils, silver leaf hairpin, anime coloring
```

在仓库根目录运行以下命令可同时取到独立负面词和画幅。普通 SDXL 把 `illustrious` 换成 `sdxl`。

```sh
python3 Prompts/compile.py --profile illustrious --preset sports-track --format json
```

- 只把 `positive` 的内容贴进正面框。支持负面框时才用 `negative`，不要把 JSON 整段贴进去。
- `cyrene` 是角色名，不保证底模认识她。自训 LoRA 用训练时的实际触发词，可通过 `--trigger "实际触发词"` 放在最前面。加载文件和调权重仍在工作流中完成；无需触发词时不要加。改词后重新计数。
- 换场景时先保留角色特征、取景、衣服、动作、地点，再放光影和画风。全身图别同时写 `close-up` 或 `portrait`；[Illustrious XL v0.1 模型卡](https://huggingface.co/OnomaAIResearch/Illustrious-xl-early-release-v0)也提醒避免冲突的构图标签。其他微调版以各自说明为准。

## 为什么短版值得先试

把[原版冬日咖啡厅](../Prompts/presets/winter-cafe.txt)原样分词，得到 **409 个正文 token**。从 1 开始计数，第 75 个停在 `white floral hair` 的 `hair`；服装字段从第 266 个才开始，动作第 292 个，环境第 305 个，构图第 331 个。若工作流只取首块，毛衣、咖啡杯和雪景都没送进去。[原版通用负面词](../Character/negative_prompt.txt)也有 139 个正文 token。

SDXL Base 1.0 的[第一套](https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/blob/main/tokenizer/tokenizer_config.json)和[第二套](https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/blob/main/tokenizer_2/tokenizer_config.json)分词器每块各有 77 个位置。扣除首尾标记，常规文本各容纳 **75 个 token**，不是 75 个单词。两个编码器默认读同一条提示词，不能按 150 个连续位置算。

- [Diffusers 的标准 SDXL 管线](https://github.com/huggingface/diffusers/blob/main/src/diffusers/pipelines/stable_diffusion_xl/pipeline_stable_diffusion_xl.py)默认直接传入文本时按上限截断，并记录被截掉的内容。
- [AUTOMATIC1111](https://github.com/AUTOMATIC1111/stable-diffusion-webui/wiki/Features#infinite-prompt-length)会把长词分块。使用 ComfyUI 时查看实际[分词实现](https://github.com/Comfy-Org/ComfyUI/blob/master/comfy/sd1_clip.py)和节点，尤其是额外的改写、嵌入与截断。漏画本身不能证明被截断。

### 默认预设的分词实测

前四行为正向，末行为独立负向。每个数都是**单个分词器的正文长度**。本次两套结果相同；正负面分开计算，不相加。未加触发词、嵌入、额外风格或自定义模块。

| 提示词 | SDXL | Illustrious |
| --- | ---: | ---: |
| `identity-portrait` | 58 | 59 |
| `winter-cafe` | 67 | 68 |
| `sports-track` | 59 | 60 |
| `hanfu-garden` | 65 | 66 |
| 各预设的独立负向 | 22 | 23 |

这 8 组默认正向均能放入首块，余量 7–17 个 token。**这里只测了输入文本，没用这组数据证明画质或角色还原度。** 换了分词器或前端处理方式，以最终送入编码器的文本和计数为准。

<details>
<summary>复核分词长度，或检查自己的触发词</summary>

只复制提示词或运行编译器无需安装依赖。复核时可在独立 Python 环境安装 `transformers==4.52.4` 和 `ftfy==6.3.1`，从仓库根目录运行下列 Python 代码。首次会下载指定版本的分词文件，不下载生图权重。长版出现超长警告是预期结果。若要复核自己的改动，在 `args` 中追加 `"--trigger", "实际触发词"` 或 `"--overrides", "文件路径"`。

```python
import json, subprocess, sys
from pathlib import Path
from transformers import CLIPTokenizer

model = "stabilityai/stable-diffusion-xl-base-1.0"
rev = "462165984030d82259a11f4367a4eed129e94a7b"
ts = [CLIPTokenizer.from_pretrained(model, subfolder=s, revision=rev)
      for s in ("tokenizer", "tokenizer_2")]

def check(label, text):
    ns = [len(t.encode(text, add_special_tokens=False, truncation=False)) for t in ts]
    print(label, *ns, "OVER" if max(ns) > 75 else "OK")

check("v1+", Path("Prompts/presets/winter-cafe.txt").read_text(encoding="utf-8"))
check("v1-", Path("Character/negative_prompt.txt").read_text(encoding="utf-8"))
for profile in ("sdxl", "illustrious"):
    for preset in ("identity-portrait", "winter-cafe", "sports-track", "hanfu-garden"):
        args = [sys.executable, "Prompts/compile.py", "--profile", profile,
                "--preset", preset, "--format", "json"]
        result = json.loads(subprocess.check_output(args))
        for key in ("positive", "negative"):
            check(f"{profile}/{preset}/{key}", result[key])
```

</details>

## 区分提示词、LoRA 和训练素材的影响

使用[同场景对照和打分表](cross-model-benchmark.md)：同一底模、同一批种子，交叉测试长版和短版、关闭和开启 LoRA。如需触发词，四组都加在开头，负面词和其他参数也保持一致。关闭组真正卸载 LoRA。不要一边换提示词，一边开修脸或换采样器。

| 对照结果 | 下一步 |
| --- | --- |
| 关 LoRA 时，短版能画全身和服装，长版漏画 | 先查前端截断日志。若已分块，再查冲突标签；不能把所有改善都归因于长度。 |
| 短版能画场景，但不像昔涟 | 先查发色、紫眸、尖耳和白花。再用有权使用的参考图或匹配底模的角色 LoRA 单独做对照。 |
| 一开 LoRA 就裁脚、换回固定服装或糊脸 | 固定短版，依次比较关闭、原权重的一半和原权重。记录模型与文本编码器的实际强度。若低权重能保持身份又改善全身，先用低权重，不急着重训。 |
| 开关都糊 | 对照头肩像和全身图，检查原图里脸有多少像素。只在同景别、相近脸部大小、同一裁切和算法下比较锐度；数值变低不能单独证明是 LoRA 导致。 |

### 确实需要重训时

1. **先看训练时实际裁出的图。** 按头像、半身、全身盘点并去重。若全身为零，优先补有使用权、头脚完整、脸仍可辨的样本，覆盖正面和侧面、站立和动作、不同服装和背景。检查分桶和裁剪后是否还看得到鞋。近重复图或同一原图的裁片不要跨训练集与留出集。
2. **把能换的内容标清楚。** 角色触发词保持一致，逐图写可见的取景、动作、服装和场景。若希望画风也可切换，要有可区分的画风样本和一致的风格标签。只有一种画风时，给每张图补同一个标签无法验证身份和风格是否分开。缺少风格标签也不能直接解释糊脸。
3. **分开改，留下可回退的版本。** 先在原样本上只改标注，再加入全身样本，尽量固定总训练步数和其他设置。保留早、中、晚检查点，记录底模版本、分辨率与分桶、重复数、学习率、训练步数、rank/alpha 和是否训练文本编码器。若后期更像训练图却更难换装，先比较早期检查点，再单独调步数或学习率。
4. **验收用没参与调参的场景或种子。** 同时看头肩像身份、跑道全身和冬装换景。新版本若只提高头像相似度，却让鞋子更常被裁、衣服换不动或脸部细节退步，先保留旧版，按场景记录退步，不凭最好的一张决定替换。

示例标注（将 `my_trigger` 换成真实触发词，只写图里确实有的内容）：

```text
my_trigger, full body, jogging, pink track jacket, lavender shorts, white sneakers, running track, daylight, cel shading
```

具体训练器如何读标注和处理图像，参见 [sd-scripts 数据集配置](https://github.com/kohya-ss/sd-scripts/blob/main/docs/config_README-en.md)和 [Diffusers 数据集说明](https://huggingface.co/docs/diffusers/training/create_dataset)。上面是排查顺序，不是通用训练配方。
