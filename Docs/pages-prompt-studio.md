# GitHub Pages 提示词工坊

## 目标

为 Cyrene-Visual 提供一个无需安装、无需 LLM、无需 API Key 的交互式提示词选择器。

## 实现约束

- 页面位于 `site/`，使用原生 HTML、CSS、JavaScript。
- 唯一提示词数据源为 `Prompts/model-profiles.json`。
- GitHub Actions 在发布前将该配置复制到 `site/data/model-profiles.json`，避免维护两份模型配置。
- 浏览器本地完成提示词拼装；不上传用户输入，不调用模型 API。
- README 只提供在线入口、离线使用方式和项目说明，不尝试在 Markdown 中嵌入交互式 JavaScript。
- Pages 通过 GitHub Actions 发布，工作流仅在 main 更新网站或模型配置时运行，也支持手动触发。

## 当前功能

- 模型表达方式切换：managed、natural、Midjourney、SDXL、Illustrious。
- 场景预设切换。
- 构图、服装、动作、环境、神情、光线六项编辑。
- 画幅比例调整。
- SDXL／Illustrious 可选 LoRA 触发词。
- 正面词和负面词预览、复制。

## 发布步骤

1. 合并网站实现到 `main`。
2. 在仓库 Settings → Pages 中，将 Build and deployment 的 Source 设为 GitHub Actions（若首次发布，按 GitHub 提示完成初始化）。
3. 运行 `Deploy Cyrene Visual site` 工作流。
4. 检查 Actions 部署成功后，访问 `https://lichfa0405.github.io/Cyrene-Visual/`。
5. 在 README 顶部保留在线体验入口。

## 验收清单

- [ ] 页面可通过 GitHub Pages 打开。
- [ ] 五种模型配置均可切换。
- [ ] 场景切换会载入对应字段。
- [ ] 修改字段后提示词即时更新。
- [ ] 复制正面词与完整配置均正常。
- [ ] 页面无模型 API 请求，不要求密钥。
- [ ] 页面与 CLI 使用同一份模型配置。
- [ ] 手机与桌面布局可用。
