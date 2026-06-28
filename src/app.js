import {
  inventoryItems,
  ingredientGroups,
  planCards,
  prepGuides,
  routines,
  shoppingGroups,
  selfAuditPrompts,
  substitutionRules
} from "./data.js";
import { loadState, saveState, todayKey } from "./store.js";

const state = loadState();
const view = document.querySelector("#view");
const title = document.querySelector("#page-title");
const tabs = [...document.querySelectorAll(".tab")];
const resetButton = document.querySelector("#reset-today");
let route = "today";

const pageTitles = {
  today: "今日执行",
  plans: "方案库",
  shopping: "采购清单",
  prep: "备餐手册",
  log: "执行记录"
};

function persist() {
  saveState(state);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function checkbox(id, label, checked = false) {
  return `
    <label class="check-row">
      <input type="checkbox" data-check="${escapeHtml(id)}" ${checked ? "checked" : ""} />
      <span>${escapeHtml(label)}</span>
    </label>
  `;
}

function nutrientGrid(nutrition) {
  return `
    <div class="metric-grid">
      ${Object.entries(nutrition)
        .map(([key, value]) => `<div><strong>${labelForMetric(key)}</strong><span>${escapeHtml(value)}</span></div>`)
        .join("")}
    </div>
  `;
}

function labelForMetric(key) {
  return {
    protein: "蛋白质",
    calories: "热量",
    sodium: "钠",
    fiber: "纤维"
  }[key] || key;
}

function getInventoryValue(id) {
  return Number.isFinite(Number(state.inventory?.[id])) ? Number(state.inventory[id]) : 0;
}

function lowInventoryItems() {
  return inventoryItems.filter((item) => getInventoryValue(item.id) <= item.lowAt);
}

function nextActionCard() {
  const lows = lowInventoryItems();
  const day = new Date().getDay();
  const isWeekend = day === 0 || day === 6;
  let title = "今天先执行当前模式";
  let body = "先完成一餐和纯水底线；不要为了完美方案卡住。";

  if (lows.length > 0) {
    title = "先补关键库存";
    body = `快没了：${lows.map((item) => item.label).join("、")}。今天优先走应急版，并把它们加入采购。`;
  } else if (isWeekend) {
    title = "适合采购和备餐";
    body = "库存看起来还行。今天可以复习备餐手册，把鸡蛋、鸡柳和冷冻蔬菜准备好。";
  }

  return `
    <section class="card action-card">
      <p class="eyebrow">下一步</p>
      <h2>${escapeHtml(title)}</h2>
      <p>${escapeHtml(body)}</p>
    </section>
  `;
}

function renderToday() {
  const routine = routines[state.mode] || routines.standard;
  const day = todayKey();
  const checked = state.checked[day] || {};
  const meals = routine.meals
    .map((meal, mealIndex) => {
      const items = meal.items
        .map((item, itemIndex) =>
          checkbox(`today:${state.mode}:${mealIndex}:${itemIndex}`, item, checked[`today:${state.mode}:${mealIndex}:${itemIndex}`])
        )
        .join("");
      return `<section class="card"><h2>${escapeHtml(meal.name)}</h2>${items}</section>`;
    })
    .join("");

  view.innerHTML = `
    <section class="hero-panel">
      <p class="eyebrow">今天模式</p>
      <div class="segmented" role="tablist">
        ${Object.entries(routines)
          .map(([key, item]) => `<button class="${state.mode === key ? "is-selected" : ""}" data-mode="${key}" type="button">${escapeHtml(item.name)}</button>`)
          .join("")}
      </div>
      <p class="muted">${escapeHtml(routine.intent)}</p>
      ${nutrientGrid(routine.nutrition)}
    </section>
    ${nextActionCard()}
    ${meals}
    <section class="card">
      <h2>今日底线</h2>
      ${routine.checks.map((item, index) => checkbox(`today:${state.mode}:check:${index}`, item, checked[`today:${state.mode}:check:${index}`])).join("")}
      ${checkbox("today:water", "纯水至少 1.5-2L，无糖饮料只做调剂", checked["today:water"])}
    </section>
    <section class="card">
      <h2>自我追问</h2>
      ${selfAuditPrompts
        .map(
          (prompt) => `
            <details class="audit-item">
              <summary>${escapeHtml(prompt.question)}</summary>
              <p><strong>是：</strong>${escapeHtml(prompt.yes)}</p>
              <p><strong>否：</strong>${escapeHtml(prompt.no)}</p>
            </details>
          `
        )
        .join("")}
    </section>
  `;
}

function renderPlans() {
  view.innerHTML = `
    <section class="stack">
      ${Object.values(routines)
        .map(
          (routine) => `
            <article class="card">
              <h2>${escapeHtml(routine.name)}</h2>
              <p>${escapeHtml(routine.intent)}</p>
              ${nutrientGrid(routine.nutrition)}
              <div class="tag-row">${routine.checks.map((check) => `<span>${escapeHtml(check)}</span>`).join("")}</div>
            </article>
          `
        )
        .join("")}
      <article class="card">
        <h2>食材库</h2>
        <div class="mini-list">
          ${ingredientGroups
            .map(
              (group) => `
                <section>
                  <h3>${escapeHtml(group.title)}</h3>
                  ${group.items
                    .map(
                      (item) => `
                        <div class="mini-item">
                          <strong>${escapeHtml(item.name)}</strong>
                          <span>${escapeHtml(item.role)}</span>
                          <p>${escapeHtml(item.note)}</p>
                        </div>
                      `
                    )
                    .join("")}
                </section>
              `
            )
            .join("")}
        </div>
      </article>
      <article class="card">
        <h2>替换规则</h2>
        ${substitutionRules
          .map(
            (rule) => `
              <div class="rule-row">
                <strong>${escapeHtml(rule.title)}</strong>
                <p>可用：${escapeHtml(rule.use)}</p>
                <p>避免：${escapeHtml(rule.avoid)}</p>
              </div>
            `
          )
          .join("")}
      </article>
      ${planCards
        .map(
          (card) => `
            <article class="card">
              <h2>${escapeHtml(card.title)}</h2>
              <p>${escapeHtml(card.body)}</p>
            </article>
          `
        )
        .join("")}
    </section>
  `;
}

function renderShopping() {
  view.innerHTML = `
    <section class="hero-panel">
      <p class="eyebrow">每周采购</p>
      <h2>按平台勾选，买完可以一键清空。</h2>
      <button class="secondary" id="reset-shopping" type="button">清空采购勾选</button>
    </section>
    <section class="card">
      <h2>核心库存</h2>
      <p>只追踪会影响执行的食材，不做复杂库存系统。</p>
      <div class="inventory-list">
        ${inventoryItems
          .map((item) => {
            const value = getInventoryValue(item.id);
            const isLow = value <= item.lowAt;
            return `
              <div class="inventory-row ${isLow ? "is-low" : ""}">
                <div>
                  <strong>${escapeHtml(item.label)}</strong>
                  <span>${escapeHtml(item.hint)}</span>
                </div>
                <div class="stepper" aria-label="${escapeHtml(item.label)}数量">
                  <button type="button" data-inventory="${escapeHtml(item.id)}" data-delta="-1">−</button>
                  <output>${value}</output>
                  <button type="button" data-inventory="${escapeHtml(item.id)}" data-delta="1">+</button>
                </div>
                <small>${isLow ? "偏低" : `目标 ${item.target}${item.unit}`}</small>
              </div>
            `;
          })
          .join("")}
      </div>
    </section>
    ${shoppingGroups
      .map((group, groupIndex) => {
        const items = group.items
          .map((item, itemIndex) => {
            const id = `shopping:${groupIndex}:${itemIndex}`;
            return checkbox(id, item, state.shopping[id]);
          })
          .join("");
        return `
          <section class="card">
            <p class="eyebrow">${escapeHtml(group.store)}</p>
            <h2>${escapeHtml(group.note)}</h2>
            ${items}
          </section>
        `;
      })
      .join("")}
  `;
}

function renderPrep() {
  view.innerHTML = prepGuides
    .map(
      (guide) => `
        <article class="card">
          <div class="card-title-row">
            <h2>${escapeHtml(guide.title)}</h2>
            <span class="time-pill">${escapeHtml(guide.time)}</span>
          </div>
          <ol class="steps">
            ${guide.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}
          </ol>
        </article>
      `
    )
    .join("");
}

function renderLog() {
  view.innerHTML = `
    <section class="card">
      <h2>今天复盘</h2>
      <div class="field-grid">
        <label>
          <span>完成度</span>
          <select id="log-completion">
            <option value="完整执行">完整执行</option>
            <option value="完成底线">完成底线</option>
            <option value="应急兜底">应急兜底</option>
            <option value="中断">中断</option>
          </select>
        </label>
        <label>
          <span>精力</span>
          <select id="log-energy">
            <option value="正常">正常</option>
            <option value="偏累">偏累</option>
            <option value="很累">很累</option>
            <option value="饥饿明显">饥饿明显</option>
          </select>
        </label>
      </div>
      <textarea id="log-note" rows="4" placeholder="例如：今天执行标准版，训练有点累，明天加一片面包。"></textarea>
      <button class="primary" id="save-log" type="button">保存记录</button>
    </section>
    <section class="card">
      <h2>维护</h2>
      <p>导出可以备份当前勾选和记录；导入会合并到本机状态。</p>
      <div class="button-row">
        <button class="secondary" id="export-state" type="button">导出数据</button>
        <label class="secondary file-button">
          导入数据
          <input id="import-state" type="file" accept="application/json" />
        </label>
      </div>
    </section>
    <section class="stack">
      ${state.logs.length === 0 ? `<p class="empty">还没有记录。先从今天开始。</p>` : ""}
      ${state.logs
        .map(
          (log) => `
            <article class="card compact">
              <p class="eyebrow">${escapeHtml(log.date)} · ${escapeHtml(routines[log.mode]?.name || "未选择模式")}</p>
              <h2>${escapeHtml(log.completion || "未记录")} · ${escapeHtml(log.energy || "未记录")}</h2>
              <p>${escapeHtml(log.note)}</p>
            </article>
          `
        )
        .join("")}
    </section>
  `;
}

function render() {
  title.textContent = pageTitles[route];
  tabs.forEach((tab) => tab.classList.toggle("is-active", tab.dataset.route === route));
  resetButton.hidden = route !== "today";

  if (route === "today") renderToday();
  if (route === "plans") renderPlans();
  if (route === "shopping") renderShopping();
  if (route === "prep") renderPrep();
  if (route === "log") renderLog();
}

function downloadState() {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: "fit-routine",
    state
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `fit-routine-${todayKey()}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function importState(file) {
  const text = await file.text();
  const payload = JSON.parse(text);
  const incoming = payload.state || payload;
  Object.assign(state, {
    ...state,
    ...incoming,
    checked: { ...state.checked, ...(incoming.checked || {}) },
    shopping: { ...state.shopping, ...(incoming.shopping || {}) },
    logs: [...(incoming.logs || []), ...(state.logs || [])].slice(0, 60)
  });
  persist();
  render();
}

document.body.addEventListener("click", (event) => {
  const tab = event.target.closest("[data-route]");
  if (tab) {
    route = tab.dataset.route;
    render();
    return;
  }

  const mode = event.target.closest("[data-mode]");
  if (mode) {
    state.mode = mode.dataset.mode;
    persist();
    render();
    return;
  }

  if (event.target.id === "save-log") {
    const input = document.querySelector("#log-note");
    const completion = document.querySelector("#log-completion")?.value || "未记录";
    const energy = document.querySelector("#log-energy")?.value || "未记录";
    const note = input.value.trim();
    if (!note) return;
    state.logs.unshift({ date: todayKey(), mode: state.mode, completion, energy, note });
    state.logs = state.logs.slice(0, 60);
    persist();
    render();
  }

  if (event.target.id === "reset-shopping") {
    state.shopping = {};
    persist();
    render();
  }

  if (event.target.id === "export-state") {
    downloadState();
  }

  const inventoryButton = event.target.closest("[data-inventory]");
  if (inventoryButton) {
    const id = inventoryButton.dataset.inventory;
    const delta = Number(inventoryButton.dataset.delta || 0);
    state.inventory = state.inventory || {};
    state.inventory[id] = Math.max(0, getInventoryValue(id) + delta);
    persist();
    render();
  }
});

document.body.addEventListener("change", (event) => {
  if (event.target.matches("#import-state")) {
    const file = event.target.files?.[0];
    if (file) importState(file).catch(() => alert("导入失败：文件格式不正确。"));
    return;
  }

  if (!event.target.matches("[data-check]")) return;
  const id = event.target.dataset.check;
  if (id.startsWith("shopping:")) {
    state.shopping[id] = event.target.checked;
  } else {
    const day = todayKey();
    state.checked[day] = state.checked[day] || {};
    state.checked[day][id] = event.target.checked;
  }
  persist();
});

resetButton.addEventListener("click", () => {
  delete state.checked[todayKey()];
  persist();
  render();
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./service-worker.js");
}

render();
