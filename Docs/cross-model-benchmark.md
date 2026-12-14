# 同一场景，换提示词真的有用吗？

**状态：评测方案，尚无本方案下的跨模型实测结论。** 文本能生成、标签能放进首块，只能说明输入符合要求。历史样图不算对照组，多个应用入口也不等于多个底层模型。

先选自己正在用的模型，比较 V1 和适配版各自画对了什么。想排查 LoRA，再加一轮开关对照。每次尝试复制一份[空白记录](../Gallery/cross-model-result-template.json)，不要只留最好的一张。

## 1. 固定画面

| 预设 | 画幅 | 服装 | 取景和动作 | 场景 |
| --- | --- | --- | --- | --- |
| `identity-portrait` | 1:1 | 珍珠白上衣 | 正面头肩像，浅笑 | 纯净淡紫背景，柔光 |
| `sports-track` | 9:16 | 粉色外套、淡紫短裤、白色运动鞋 | 慢跑，全身入镜，头顶和双鞋都不裁 | 日间室外跑道 |
| `winter-cafe` | 9:16 | 奶白毛衣、粉围巾、淡紫裙 | 靠窗坐、手持咖啡杯，画到膝部附近 | 咖啡厅，窗外飘雪 |

可加测 `hanfu-garden`（16:9）：粉白汉服，正面全身提灯，月夜中式庭院。单列结果。只把上表列出的共同要求作为场景硬指标；花树、裙褶、木饰等长版才有的细节另记，便于看出压缩损失。

**A 组：V1 长模板。** 将[预设](../Prompts/model-profiles.json)六个字段的 `natural` 原文填入[通用模板](../Prompts/universal_template.txt)。例如冬日组可直接用[原版冬日咖啡厅](../Prompts/presets/winter-cafe.txt)。在仓库根目录运行以下 Python 代码，可一次打印三组基线：

```python
import json
from pathlib import Path

root = Path("Prompts")
presets = json.loads((root / "model-profiles.json").read_text(encoding="utf-8"))["presets"]
template = (root / "universal_template.txt").read_text(encoding="utf-8")
orientation = {"1:1": "square", "9:16": "vertical", "16:9": "horizontal"}
for name in ("identity-portrait", "sports-track", "winter-cafe"):
    p = presets[name]
    ratio, text = p["ratio"], template
    for key, field in p["fields"].items():
        value = field["natural"]
        if key == "composition" and ratio not in value:
            value += f", {orientation[ratio]} {ratio} composition"
        text = text.replace(f"[{key.upper()}]", value)
    print(name, text, sep="\n")
```

**B 组：适配版。** 选择同名预设和实际模型对应的写法。例如：

```sh
python3 Prompts/compile.py --preset sports-track --profile illustrious --format json
```

只粘贴 `positive` 到正面输入框。A、B 比的是整段正面提示词的适配效果，不只改了长度。若只测正面提示词，A、B 都留空负面框，或都使用同一份负面词；若连负面词也换了，只能称为“整套配置对比”。在平台参数里设画幅，不支持时选同一近似尺寸并注明，不要靠裁图补救。

## 2. 先比提示词，再查 LoRA

- **普通对照**：同一模型、版本、工作流和场景下，A、B 各跑 3 次，共 3 场景 × 2 组 × 3 次 = 18 张。先各跑一次也可以，6 张只能用于排错。每次请求一张；如平台固定返回多张，事先规定只评第一张，保留整批。
- **能锁种子**：例如用 `17、43、89`，每个种子各跑一次 A、B。保持尺寸、采样器、调度器、步数、引导强度、后处理和参考图设置相同。不能用相同数字把不同模型的噪声视为相同。
- **不能锁种子**：每次用新会话，按 AB、BA、AB 顺序交替，记录时间和可见的自动改写。这里的配对只表示同轮次，不是同噪声复现。
- **查 LoRA**：每个种子跑 A 关、B 关、A 开、B 开，共 36 张，可复用设置相同的第一轮。固定 LoRA 文件、权重和触发词，关组仅卸载权重，保留同一触发词。横向比较提示词，纵向比较 LoRA。参考图或修脸另做一轮，不要同时改。先检查工作流实际截断、分块或改写了什么，不能仅凭漏画推断被截断。

## 3. 遮住来源，逐项打分

把原图打乱编号，评分时只看场景要求和同一套角色标准，隐藏模型、提示词及 LoRA 状态。六项各记 **2 = 符合、1 = 部分符合、0 = 缺失或明显错误**。

| 字段 | 2 分时应看到什么 |
| --- | --- |
| `identity` | 符合[人物设定](../Character/character_prompt.txt)，粉发、紫眸、尖耳和白花发饰等可见特征一致；不是只靠发色辨认 |
| `outfit` | 对应场景的服装款式与主色正确 |
| `framing_action` | 取景、动作和持物符合要求，跑道图不裁鞋 |
| `scene` | 环境和主要光照线索俱全，如窗外确有雪 |
| `style` | 柔和粉紫色调、清晰线条与细腻明暗统一 |
| `integrity` | 眼、手、肢体和衣物衔接自然，没有明显糊脸、重影或多肢 |

按原取景判断：头像不评下装，远景不强求看清菱形瞳孔；不合要求的遮挡或裁切记在对应项。前四项都为 2 记作**画对**；六项都为 2 才记作**画对且精细**。这只是本项目的验收规则，不是通用画质分。

**锐度只作诊断。** 仅对同场景、相近姿态与脸部占比的原图作比较。先记录原图人脸框和双眼间距，按眼位对齐，用同一范围裁脸、同一方法缩至同一尺度，不放大、不额外锐化。固定灰度转换、算子及参数，逐对看原图和裁片。脸太小、被挡或条件不一致时记为不可比，报告排除数。噪点、对比度和过锐边缘都可能抬高数值；不能从两次数值推断 LoRA 必然损伤画质。

## 4. 留下可核对的结果

[JSON 模板](../Gallery/cross-model-result-template.json)按一次尝试填一份。`status` 区分 `not_run`（未跑）、`unsupported`（不支持）、`unknown`（无法确认）、`failed`（实际请求失败）和 `generated`（已出图）。`source` 注明自行实测或外部报告，两者分开统计。未评分留 `null`，明确关闭的功能写 `false`，不支持的参数写 `"unsupported"`，未知参数留 `null`。`run_id` 唯一，`pair_id` 标识同场景同种子或同轮次；`arm` 填 `A` 或 `B`，`profile` 填 `v1` 或实际适配名。

- 记录仓库提交号、日期、平台与模型版本、实发正负面文本、实际宽高和输出编号。`variant_options` 记录编译参数、覆盖字段和手改内容。`prompt_processing` 记录已知的改写文本、分词器及各编码器长度、截断或分块方式；平台不公开就留空。
- `settings` 写工作流版本和采样参数。`lora`、`reference` 写可核对的标识、权重及触发词或参考图强度；`face_check` 可记裁框、间距、缩放与算法参数、结果。只公开获准分享的内容，去掉密钥、私有链接和本机路径。
- 按**模型版本 × 场景 × LoRA 状态**分别报 A、B 的“画对数 / 总尝试数”和“画对且精细数 / 总尝试数”，单列未出图次数、失败例及每项退步。只有 `generated` 和 `failed` 计入尝试；后者不参与画面评分。若有图尚未评分，标为待评，先不报通过率。三次只够初筛，不能由此声称多数模型同等画质。底层模型不明就标未知，不按产品名称重复计数。
