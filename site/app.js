(() => {
  const $ = (id) => document.getElementById(id);
  const fields = ["composition", "outfit", "pose", "environment", "expression", "lighting"];
  const labels = {managed:"对话式生图",natural:"自然语言模型",midjourney:"Midjourney",sdxl:"通用 SDXL",illustrious:"Illustrious-XL"};
  let config;
  let currentPreset;

  async function init() {
    try {
      const response = await fetch("./data/model-profiles.json", {cache:"no-store"});
      if (!response.ok) throw new Error("配置文件加载失败：" + response.status);
      config = await response.json();
      $("profile").innerHTML = Object.keys(config.profiles).map(key => `<option value="${key}">${labels[key] || key}</option>`).join("");
      $("preset").innerHTML = Object.keys(config.presets).map(key => `<option value="${key}">${presetLabel(key)}</option>`).join("");
      $("profile").value = "managed";
      $("preset").value = Object.keys(config.presets)[0];
      $("profile").addEventListener("change", render);
      $("preset").addEventListener("change", loadPreset);
      fields.forEach(key => $(key).addEventListener("input", render));
      $("ratio").addEventListener("change", render);
      $("trigger").addEventListener("input", render);
      $("reset").addEventListener("click", loadPreset);
      $("copy-positive").addEventListener("click", () => copy($("positive").value));
      $("copy-all").addEventListener("click", () => copy(fullConfig()));
      loadPreset();
      $("status").textContent = "配置已加载。所有提示词均在浏览器本地生成，不会发送到服务器。";
    } catch (error) {
      $("status").textContent = error.message + "。请确认网站已正确发布，并包含 data/model-profiles.json。";
    }
  }

  function presetLabel(key) {
    return ({ "identity-portrait":"角色标准肖像", "winter-cafe":"冬日咖啡厅", "sports-track":"樱花跑道运动装", "hanfu-garden":"汉服庭院" })[key] || key;
  }

  function loadPreset() {
    currentPreset = config.presets[$("preset").value];
    fields.forEach(key => {
      const value = currentPreset.fields[key];
      $(key).value = value[$("profile").value === "managed" || $("profile").value === "natural" ? "natural" : "tags"];
    });
    $("ratio").value = currentPreset.ratio;
    render();
  }

  function render() {
    if (!config) return;
    const profileKey = $("profile").value;
    const profile = config.profiles[profileKey];
    const isNatural = profile.input === "natural";
    const values = Object.fromEntries(fields.map(key => [key, $(key).value.trim()]));
    const ratio = $("ratio").value;
    const templateValues = {...values, ratio};
    let positive = profile.template.replace(/\{(composition|outfit|pose|environment|expression|lighting|ratio)\}/g, (_, key) => templateValues[key] ?? "");
    if (profileKey === "midjourney") positive = positive.replace(/--ar \{ratio\}/g, "--ar " + ratio);
    const trigger = $("trigger").value.trim();
    if (trigger && ["sdxl","illustrious"].includes(profileKey)) positive = trigger + ", " + positive;
    $("positive").value = positive.replace(/\s+/g," ").trim();
    $("negative").value = profile.negative || "";
    $("negative-wrap").classList.toggle("hidden", !profile.negative);
    $("trigger-wrap").classList.toggle("hidden", !["sdxl","illustrious"].includes(profileKey));
    $("profile-tag").textContent = profileKey.toUpperCase();
    $("status").textContent = isNatural ? "自然语言模式：建议使用完整句子描述画面。" : "标签模式：建议保持关键词简洁，并检查模型文本编码器的长度限制。";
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