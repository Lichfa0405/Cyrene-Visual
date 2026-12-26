# V1.2 候选提示词 · 自然语言版

状态：实验候选；非原平台隐藏提示词。先测试对话式生图与 FLUX 类自然语言入口，不直接粘贴给 SDXL/Illustrious。以下每段可组合，不必保留标题。用英语或等义中文均可尝试，效果需分别验证。

## 1. 固定人物核心

```text
Cyrene (昔涟) from Honkai: Star Rail, a graceful pink-haired elf-like character. Long layered rose-pink hair with airy side-swept bangs and curved locks framing both cheeks, distinctive pointed ears, luminous violet-pink iris gradients with delicate highlights. A compact softly rounded oval face, gentle jawline and natural chin; clearly drawn relaxed eyelids, balanced eye spacing, and a small natural smile. Preserve her recognizable facial identity across outfits, poses and lighting.
```

## 2. 神韵（任选其一）

- 温柔亲切：Warm, attentive eye contact, softly lifted mouth corners, relaxed brows, a quietly familiar and reassuring presence.
- 俏皮灵动：A subtle playful smile, lively but relaxed eyes, a slight natural head tilt, spontaneous and approachable.
- 宁静梦幻：A thoughtful gentle gaze, composed expression, relaxed posture, quiet warmth rather than a distant or solemn look.
- 宣传海报：An inviting direct gaze and a sincere understated smile, as if recognizing someone returning after a long absence.

## 3. 画质

```text
Refined anime illustration with confident fine linework around the eyes and hair, clearly resolved iris and eyelash details, softly graduated facial shading, coherent grouped hair strands, restrained specular accents, and believable fabric folds. Keep the face readable at the final composition; maintain natural anatomy, coherent perspective, clean hands, and a balanced silhouette.
```

## 4. 配色（按衣装选）

- 日常浅色：Soft rose-pink, ivory and lavender, with restrained blue or gold accents; preserve distinct fabric colors.
- 深色制服：Keep navy and ivory as the dominant garment colors; use muted lavender and cool rose accents only at small trims or transitions. Retain the pink hair as a distinct focal point.
- 夜景海报：Deep indigo environment, softly lit pink hair, subtle cool-lavender reflected light; keep the face luminous and readable without a global pink cast.
- 其他服装：保留衣装设定原色，仅在小面积配饰、反射光与阴影中做协调。

## 5. 场景候选

| 场景 | Scene / framing |
|---|---|
| 汉服花庭 | A layered ivory and lavender hanfu with delicate floral embroidery, in a spring pavilion surrounded by flowering branches; eye-level waist-up portrait, gentle daylight. |
| 日常制服 | A tailored navy and ivory uniform with a lavender bow and a pleated skirt, standing beside a bright garden window; three-quarter portrait at eye level, soft natural daylight. |
| 记忆海报 | A flowing ivory and lavender fantasy dress in a quiet indigo memory garden; holding a small glowing star near chest height, looking toward the viewer; leave clean negative space above and below for later typography. |
| 运动装 | A practical ivory and lavender sports jacket, track pants and sneakers on a sunlit running track; eye-level head-to-toe shot with both shoes and a clear margin underneath. |

## 6. 输出模式

- 竖版壁纸：9:16，保持脸部清晰，构图不切断重要细节。
- 横版壁纸：16:9，保留环境层次与主体焦点。
- 全身立绘：明确 head-to-toe、both shoes visible、余量及平视相机；不要叠加半身构图。
- 角色设定：正、侧、背三视图需同一服装、比例和配色；跨视图一致性单独检查。
- 海报底图：预留标题和落款空间；不自动生成文字；文字后期排版。
- 海报带字：只有用户选择此模式时才要求指定文案；不与禁止文字规则并用。
- 参考编辑：只在实际提供参考图且入口支持时使用。明确保留面部，而允许衣装、构图和动作按新需求改变。

## 7. 避免项（自然语言入口）

Avoid an overly elongated or angular chin, artificially narrow eyes, stiff expression, blurry iris details, waxy skin, excessive bloom, exaggerated perspective, malformed hands and inconsistent clothing. Follow the selected framing and text mode.

## 组合顺序

场景/构图 → 人物核心 → 神韵 → 配色 → 画质 → 输出模式 → 避免项。不要同时选择互斥构图。平台宽高比若有独立参数，以参数为准。

这些词尚未针对 SDXL token 限制压缩；不应从本页直接推断其短词表现。原 V1.1 编译器不受影响。
