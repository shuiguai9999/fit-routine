import {
  defaultMembers,
  familyRequirementsCard,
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
const globalMemberSelect = document.querySelector("#global-member-select");
let route = "today";

const pageTitles = {
  today: "今日执行",
  plans: "方案库",
  members: "家庭成员",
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

function activeMember() {
  const members = Array.isArray(state.members) && state.members.length > 0 ? state.members : defaultMembers;
  state.members = members;
  return members.find((member) => member.id === state.activeMemberId) || members[0];
}

function doctorStatusLabel(status) {
  return {
    confirmed: "医生/营养师已确认",
    pending: "待确认",
    not_needed: "本人自用/暂不需要"
  }[status] || "待确认";
}

function fieldValue(id) {
  return document.querySelector(`#${id}`)?.value.trim() || "";
}

function textField(id, label, value, placeholder = "") {
  return `
    <label class="form-field">
      <span>${escapeHtml(label)}</span>
      <input id="${escapeHtml(id)}" type="text" value="${escapeHtml(value || "")}" placeholder="${escapeHtml(placeholder)}" />
    </label>
  `;
}

function textAreaField(id, label, value, placeholder = "") {
  return `
    <label class="form-field">
      <span>${escapeHtml(label)}</span>
      <textarea id="${escapeHtml(id)}" rows="3" placeholder="${escapeHtml(placeholder)}">${escapeHtml(value || "")}</textarea>
    </label>
  `;
}

function renderGlobalMemberSelect() {
  if (!globalMemberSelect) return;
  const members = Array.isArray(state.members) && state.members.length > 0 ? state.members : defaultMembers;
  globalMemberSelect.innerHTML = members
    .map((member) => `<option value="${escapeHtml(member.id)}" ${member.id === state.activeMemberId ? "selected" : ""}>${escapeHtml(member.name)}</option>`)
    .join("");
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
  const member = activeMember();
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
    <section class="card">
      <h2>${escapeHtml(member.name)}的执行提醒</h2>
      <p>${escapeHtml(member.dailyPlan || "还没有填写成员方案。")}</p>
      <p>${escapeHtml(member.proteinPlan || "还没有填写蛋白质/营养边界。")}</p>
      ${member.doctorStatus === "pending" ? `<p class="warning-text">这份成员方案还没有医生/营养师确认。老人、慢病、多重用药场景下，不要自动提高蛋白质摄入。</p>` : ""}
    </section>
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

function familyRequirementsMarkup() {
  return `
    <article class="card reminder-card">
      <p class="eyebrow">README 给自己</p>
      <h2>${escapeHtml(familyRequirementsCard.title)}</h2>
      <p>${escapeHtml(familyRequirementsCard.intro)}</p>
      ${familyRequirementsCard.sections
        .map(
          (section) => `
            <details class="audit-item" open>
              <summary>${escapeHtml(section.title)}</summary>
              <ul class="plain-list">
                ${section.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
              </ul>
            </details>
          `
        )
        .join("")}
    </article>
  `;
}

function renderPlans() {
  view.innerHTML = `
    <section class="stack">
      ${familyRequirementsMarkup()}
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

function renderMembers() {
  const member = activeMember();
  view.innerHTML = `
    <section class="hero-panel">
      <p class="eyebrow">成员选择</p>
      <div class="member-pills">
        ${state.members
          .map(
            (item) => `
              <button class="${item.id === member.id ? "is-selected" : ""}" type="button" data-member="${escapeHtml(item.id)}">
                ${escapeHtml(item.name)}
              </button>
            `
          )
          .join("")}
      </div>
      <div class="button-row">
        <button class="secondary" id="add-member" type="button">新增成员</button>
        <button class="secondary" id="delete-member" type="button">删除当前</button>
      </div>
    </section>

    <section class="card">
      <h2>本地编辑</h2>
      <p>这里填写的家人信息只保存在当前浏览器本地。不要把导出的 JSON 或真实健康资料提交到公开 GitHub 仓库。</p>
      <div class="field-grid">
        ${textField("member-name", "姓名/称呼", member.name, "例如：爸爸")}
        ${textField("member-relation", "关系", member.relation, "例如：老人/家人")}
      </div>
      ${textAreaField("member-goal", "目标", member.goal, "例如：温和增加蛋白，维持力气和体重")}
      ${textAreaField("member-daily-plan", "每日方案", member.dailyPlan, "写成家属能照着执行的版本")}
      ${textAreaField("member-protein-plan", "蛋白质/营养边界", member.proteinPlan, "例如：待医生确认；先不猛加蛋白")}
      ${textAreaField("member-reminders", "提醒方式", member.reminders, "例如：早餐后提醒一杯奶；周末复盘")}
    </section>

    <section class="card">
      <h2>医生确认字段</h2>
      <label class="form-field">
        <span>确认状态</span>
        <select id="member-doctor-status">
          <option value="pending" ${member.doctorStatus === "pending" ? "selected" : ""}>待医生/营养师确认</option>
          <option value="confirmed" ${member.doctorStatus === "confirmed" ? "selected" : ""}>已确认</option>
          <option value="not_needed" ${member.doctorStatus === "not_needed" ? "selected" : ""}>本人自用/暂不需要</option>
        </select>
      </label>
      ${textAreaField("member-doctor-note", "医生/营养师建议", member.doctorNote, "记录来源、日期、蛋白/钠/钾/磷/液体等限制")}
      ${textAreaField("member-red-flags", "异常提醒", member.redFlags, "例如：水肿、食欲差、低血糖、体重快速变化")}
    </section>

    <section class="card">
      <h2>信息清单</h2>
      ${textAreaField("member-info-checklist", "基础信息", member.infoChecklist, "年龄、身高体重、牙口吞咽、食欲、活动能力")}
      ${textAreaField("member-conditions", "疾病/手术史", member.conditions, "肾病、糖尿病、高血压、心衰、痛风、住院/手术")}
      ${textAreaField("member-medications", "用药/保健品", member.medications, "处方药、非处方药、保健品、中草药")}
      ${textAreaField("member-restrictions", "忌口/药食禁忌", member.restrictions, "葡萄柚、维生素K、钾盐、低盐、限水等")}
      ${textAreaField("member-labs", "体检指标", member.labs, "eGFR、肌酐、尿蛋白、钾钠磷钙、HbA1c、白蛋白")}
      <button class="primary" id="save-member" type="button">保存当前成员</button>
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
              <p class="eyebrow">${escapeHtml(log.date)} · ${escapeHtml(log.memberName || "未记录成员")} · ${escapeHtml(routines[log.mode]?.name || "未选择模式")}</p>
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
  renderGlobalMemberSelect();
  tabs.forEach((tab) => tab.classList.toggle("is-active", tab.dataset.route === route));
  resetButton.hidden = route !== "today";

  if (route === "today") renderToday();
  if (route === "plans") renderPlans();
  if (route === "members") renderMembers();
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
    inventory: { ...state.inventory, ...(incoming.inventory || {}) },
    members: incoming.members || state.members,
    activeMemberId: incoming.activeMemberId || state.activeMemberId,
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
    const member = activeMember();
    if (!note) return;
    state.logs.unshift({ date: todayKey(), mode: state.mode, memberId: member.id, memberName: member.name, completion, energy, note });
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

  const memberButton = event.target.closest("[data-member]");
  if (memberButton) {
    state.activeMemberId = memberButton.dataset.member;
    persist();
    render();
    return;
  }

  if (event.target.id === "add-member") {
    const id = `member-${Date.now()}`;
    state.members.push({
      ...defaultMembers[1],
      id,
      name: "新成员",
      relation: "家人",
      doctorStatus: "pending"
    });
    state.activeMemberId = id;
    persist();
    render();
    return;
  }

  if (event.target.id === "delete-member") {
    if (state.members.length <= 1) {
      alert("至少保留一个成员。");
      return;
    }
    const member = activeMember();
    if (!confirm(`删除 ${member.name} 的本地资料？`)) return;
    state.members = state.members.filter((item) => item.id !== member.id);
    state.activeMemberId = state.members[0].id;
    persist();
    render();
    return;
  }

  if (event.target.id === "save-member") {
    const member = activeMember();
    Object.assign(member, {
      name: fieldValue("member-name") || "未命名成员",
      relation: fieldValue("member-relation"),
      goal: fieldValue("member-goal"),
      dailyPlan: fieldValue("member-daily-plan"),
      proteinPlan: fieldValue("member-protein-plan"),
      reminders: fieldValue("member-reminders"),
      doctorStatus: document.querySelector("#member-doctor-status")?.value || "pending",
      doctorNote: fieldValue("member-doctor-note"),
      redFlags: fieldValue("member-red-flags"),
      infoChecklist: fieldValue("member-info-checklist"),
      conditions: fieldValue("member-conditions"),
      medications: fieldValue("member-medications"),
      restrictions: fieldValue("member-restrictions"),
      labs: fieldValue("member-labs")
    });
    persist();
    render();
    return;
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
  if (event.target.matches("#global-member-select")) {
    state.activeMemberId = event.target.value;
    persist();
    render();
    return;
  }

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
