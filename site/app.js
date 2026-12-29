(() => {
  const $ = (id) => document.getElementById(id);
  const fields = ["composition", "outfit", "pose", "environment", "expression", "lighting"];
  const labels = {managed:"对话式生图",natural:"自然语言模型",midjourney:"Midjourney",sdxl:"通用 SDXL",illustrious:"Illustrious-XL"};
  let config;

  async function init() {
    try {
      const response = await fetch("./data/model-profiles.json", {cache:"no-store"});
      if (!response.ok) throw new Error("配置文件加载失败：" + response.status);
      config = await response.json();
      $("profile").innerHTML = Object.keys(config.profiles).map(key => `<option value="${key}">${labels[key] || key}</option>`).join("");
      $("preset").innerHTML = Object.keys(config.presets).map(key => `<option value="${key}">${presetLabel(key)}</option>`).join("");
      $("study").add(new Option("原基准 · 全身站姿", ""));
      for (const [id, pose] of Object.entries(config.uniformStudy.poses)) {
        $("study").add(new Option("膝上 " + pose.label, id));
      }
      $("study").addEventListener("change", () => {
        if (activeStudy && $("study").value) {
          const mode = config.profiles[$("profile").value].input;
          activeStudy = $("study").value;
          $("pose").value = config.uniformStudy.poses[activeStudy][mode];
          render();
        } else {
          loadPreset();
        }
      });
      $("profile").value = "managed";
      $("preset").value = Object.keys(config.presets)[0];
      $("profile").addEventListener("change", loadPreset);
      $("preset").addEventListener("change", loadPreset);
      fields.forEach(key => $(key).addEventListener("input", render));
      $("ratio").addEventListener("change", render);
      $("trigger").addEventListener("input", render);
      for (const [key, style] of Object.entries(config.styles)) {
        const label = document.createElement("label");
        const box = document.createElement("input");
        box.type = "checkbox";
        box.id = "style-" + key;
        box.addEventListener("change", render);
        label.append(box, style.label);
        $("styles").append(label);
      }
      $("reset").addEventListener("click", () => {
        for (const key of Object.keys(config.styles)) $("style-" + key).checked = false;
        loadPreset();
      });
      $("copy-positive").addEventListener("click", () => copy($("positive").value));
      $("copy-all").addEventListener("click", () => copy(fullConfig()));
      loadPreset();
      $("status").textContent = "配置已加载。所有提示词均在浏览器本地生成，不会发送到服务器。";
    } catch (error) {
      $("status").textContent = error.message + "。请确认网站已正确发布，并包含 data/model-profiles.json。";
    }
  }

  function presetLabel(key) {
    return ({ "identity-portrait":"角色标准肖像", "winter-cafe":"冬日咖啡厅", "sports-track":"樱花跑道运动装", "hanfu-garden":"汉服庭院", "uniform-pleated":"百褶裙制服测试", "uniform-tie-d2":"D2 · 樱光束发（试验）" })[key] || key;
  }

  let activeStudy = "";

  function loadPreset() {
    const uniform = $("preset").value === "uniform-pleated";
    $("study-wrap").classList.toggle("hidden", !uniform);
    if (!uniform) $("study").value = "";
    activeStudy = $("study").value;
    const preset = config.presets[$("preset").value];
    const mode = config.profiles[$("profile").value].input;
    const source = activeStudy
      ? {...config.uniformStudy.fields, pose: config.uniformStudy.poses[activeStudy]}
      : preset.fields;
    fields.forEach(key => { $(key).value = source[key][mode]; });
    $("ratio").value = preset.ratio;
    render();
  }

  function render() {
    if (!config) return;
    const profileKey = $("profile").value;
    const profile = config.profiles[profileKey];
    const values = Object.fromEntries(fields.map(key => [key, $(key).value.trim()]));
    const ratio = $("ratio").value;
    for (const [key, style] of Object.entries(config.styles)) {
      if ($("style-" + key).checked) {
        values.lighting += (profile.input === "natural" ? ". " : ", ") + style[profile.input];
      }
    }
    const templateValues = {...values, ratio};
    const positive = profile.template.replace(/\{(composition|outfit|pose|environment|expression|lighting|ratio)\}/g, (_, key) => templateValues[key] ?? "");
    const trigger = $("trigger").value.trim();
    $("positive").value = ((trigger && ["sdxl","illustrious"].includes(profileKey)) ? trigger + ", " : "") + positive.replace(/\s+/g," ").trim();
    $("negative").value = profile.negative || "";
    $("negative-wrap").classList.toggle("hidden", !profile.negative);
    $("trigger-wrap").classList.toggle("hidden", !["sdxl","illustrious"].includes(profileKey));
    $("profile-tag").textContent = profileKey.toUpperCase();
    $("status").textContent = profile.input === "natural" ? "自然语言模式：建议使用完整句子描述画面。" : "标签模式：建议保持关键词简洁，并检查模型文本编码器的长度限制。";
  }

  function fullConfig() {
    return "Positive prompt:\n" + $("positive").value + ($("negative").value ? "\n\nNegative prompt:\n" + $("negative").value : "") + "\n\nAspect ratio: " + $("ratio").value;
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      $("status").textContent = "已复制到剪贴板。";
    } catch {
      $("status").textContent = "浏览器未授予剪贴板权限，请手动选择并复制文本。";
    }
  }

  init();
})();
