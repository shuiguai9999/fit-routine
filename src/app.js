import {
  cravingOptions,
  defaultMembers,
  exercisePlan,
  exercises,
  familyRequirementsCard,
  ingredientGroups,
  inventoryItems,
  logTags,
  planCards,
  prepGuides,
  routines,
  shoppingChannels,
  shoppingTiers,
  substitutionRules
} from "./data.js?v=8";
import { clearState, loadState, saveState, todayKey } from "./store.js?v=8";

const state = loadState();
const view = document.querySelector("#view");
const title = document.querySelector("#page-title");
const tabs = [...document.querySelectorAll(".tab")];
const resetButton = document.querySelector("#reset-today");
const globalMemberSelect = document.querySelector("#global-member-select");
let route = "today";
let pendingDeleteLogIndex = null;

const pageTitles = {
  today: "今日执行",
  plans: "方案库",
  members: "家庭成员",
  shopping: "采购清单",
  prep: "备餐手册",
  exercise: "锻炼指南",
  log: "记录与趋势"
};

function persist() {
  saveState(state);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}

function fieldValue(id) {
  return document.querySelector(`#${id}`)?.value.trim() || "";
}

function textField(id, label, value, placeholder = "", type = "text") {
  return `
    <label class="form-field">
      <span>${escapeHtml(label)}</span>
      <input id="${escapeHtml(id)}" type="${escapeHtml(type)}" value="${escapeHtml(value || "")}" placeholder="${escapeHtml(placeholder)}" autocomplete="off" spellcheck="false" />
    </label>
  `;
}

function textAreaField(id, label, value, placeholder = "") {
  return `
    <label class="form-field">
      <span>${escapeHtml(label)}</span>
      <textarea id="${escapeHtml(id)}" rows="3" placeholder="${escapeHtml(placeholder)}" autocomplete="off" spellcheck="false">${escapeHtml(value || "")}</textarea>
    </label>
  `;
}

function checkbox(id, label, checked = false, attributes = "") {
  return `
    <label class="check-row">
      <input type="checkbox" id="${escapeHtml(id)}" ${checked ? "checked" : ""} ${attributes} />
      <span>${escapeHtml(label)}</span>
    </label>
  `;
}

function activeMember() {
  const members = Array.isArray(state.members) && state.members.length > 0 ? state.members : defaultMembers;
  state.members = members;
  return members.find((member) => member.id === state.activeMemberId) || members[0];
}

function doctorStatusLabel(status) {
  return {
    confirmed: "医生/营养师已确认",
    pending: "待专业确认",
    not_needed: "本人自用/暂不需要"
  }[status] || "待专业确认";
}

function currentModeKey() {
  const member = activeMember();
  const mode = state.modeByMember?.[member.id] || state.mode || "standard";
  return routines[mode] ? mode : "standard";
}

function setCurrentMode(mode) {
  const member = activeMember();
  state.mode = mode;
  state.modeByMember = state.modeByMember || {};
  state.modeByMember[member.id] = mode;
  todayState().mode = mode;
}

function dailyStateKey(memberId = activeMember().id, date = todayKey()) {
  return `${memberId}:${date}`;
}

function todayState() {
  state.daily = state.daily || {};
  const key = dailyStateKey();
  const saved = state.daily[key] && typeof state.daily[key] === "object" ? state.daily[key] : {};
  state.daily[key] = {
    mode: saved.mode || currentModeKey(),
    proteinMeals: clamp(saved.proteinMeals, 0, 2),
    vegetables: Boolean(saved.vegetables),
    fruit: Boolean(saved.fruit),
    waterBottles: clamp(saved.waterBottles, 0, 2),
    exercise: Boolean(saved.exercise),
    caffeineCutoff: typeof saved.caffeineCutoff === "string" ? saved.caffeineCutoff.slice(0, 5) : "",
    craving: typeof saved.craving === "string" ? saved.craving : "willing"
  };
  return state.daily[key];
}

function renderGlobalMemberSelect() {
  if (!globalMemberSelect) return;
  globalMemberSelect.innerHTML = state.members
    .map((member) => `<option value="${escapeHtml(member.id)}" ${member.id === state.activeMemberId ? "selected" : ""}>${escapeHtml(member.name)}</option>`)
    .join("");
}

function getInventoryValue(id) {
  return Number.isFinite(Number(state.inventory?.[id])) ? Math.max(0, Number(state.inventory[id])) : 0;
}

function lowInventoryItems() {
  return inventoryItems.filter((item) => getInventoryValue(item.id) <= item.lowAt);
}

function modeButtons() {
  const current = currentModeKey();
  return `
    <div class="segmented" role="group" aria-label="选择今日模式">
      ${Object.entries(routines)
        .map(([key, routine]) => `<button class="${current === key ? "is-selected" : ""}" data-mode="${escapeHtml(key)}" type="button">${escapeHtml(routine.name)}</button>`)
        .join("")}
    </div>
  `;
}

function metricStepper(key, label, value, max, suffix) {
  return `
    <div class="daily-control">
      <div><strong>${escapeHtml(label)}</strong><span>${escapeHtml(suffix)}</span></div>
      <div class="stepper" aria-label="${escapeHtml(label)}">
        <button type="button" data-daily-key="${escapeHtml(key)}" data-delta="-1" data-max="${max}" title="减少">−</button>
        <output>${value}/${max}</output>
        <button type="button" data-daily-key="${escapeHtml(key)}" data-delta="1" data-max="${max}" title="增加">+</button>
      </div>
    </div>
  `;
}

function dailyToggle(key, label, checked) {
  return `
    <button class="daily-toggle ${checked ? "is-done" : ""}" type="button" data-daily-toggle="${escapeHtml(key)}" aria-pressed="${checked}">
      <span class="status-mark" aria-hidden="true">${checked ? "✓" : "○"}</span>
      <span>${escapeHtml(label)}</span>
    </button>
  `;
}

function renderToday() {
  const member = activeMember();
  const modeKey = currentModeKey();
  const routine = routines[modeKey];
  const daily = todayState();
  const completed = daily.proteinMeals + Number(daily.vegetables) + Number(daily.fruit) + daily.waterBottles + Number(daily.exercise);
  const completionPercent = Math.round((completed / 7) * 100);
  const craving = cravingOptions.find((item) => item.id === daily.craving) || cravingOptions[0];
  const lows = lowInventoryItems();

  view.innerHTML = `
    <section class="hero-panel today-mode">
      <div class="section-heading">
        <div><p class="eyebrow">1 · 今日模式</p><h2>${escapeHtml(member.name)}今天走哪一版</h2></div>
        <span class="status-chip">${escapeHtml(doctorStatusLabel(member.doctorStatus))}</span>
      </div>
      ${modeButtons()}
      <p class="muted">${escapeHtml(routine.intent)}</p>
      <p class="member-note">${escapeHtml(member.dailyPlan || "按今天的状态选择最容易执行的一版。")}</p>
    </section>

    <section class="card next-meal-card">
      <div class="section-heading"><div><p class="eyebrow">2 · 下一顿</p><h2>${daily.proteinMeals >= 2 ? "两顿已完成，按饥饿决定是否补给" : `第 ${daily.proteinMeals + 1} 顿直接这样组合`}</h2></div></div>
      <div class="meal-grid">
        <div><span>主蛋白</span><strong>${escapeHtml(routine.nextMeal.protein)}</strong></div>
        <div><span>蔬菜</span><strong>${escapeHtml(routine.nextMeal.vegetables)}</strong></div>
        <div><span>完整碳水</span><strong>${escapeHtml(routine.nextMeal.carbs)}</strong></div>
        <div><span>冰甜收尾</span><strong>${escapeHtml(routine.nextMeal.finish)}</strong></div>
      </div>
      <p class="micro-copy">每天默认 2 顿主餐 + 1 个可选补给；不强制早餐或固定进食窗口。</p>
    </section>

    <section class="card completion-card">
      <div class="section-heading">
        <div><p class="eyebrow">3 · 今日完成</p><h2>${completed}/7 个执行点</h2></div>
        <strong class="completion-number">${completionPercent}%</strong>
      </div>
      <div class="progress-track" aria-label="今日完成 ${completionPercent}%"><span style="width:${completionPercent}%"></span></div>
      <div class="daily-control-list">
        ${metricStepper("proteinMeals", "主蛋白餐", daily.proteinMeals, 2, "先主蛋白，再搭配")}
        ${dailyToggle("vegetables", "蔬菜 0/1", daily.vegetables)}
        ${dailyToggle("fruit", "水果 0/1", daily.fruit)}
        ${metricStepper("waterBottles", "1L 水瓶", daily.waterBottles, 2, "第一瓶 / 第二瓶")}
        ${dailyToggle("exercise", "运动 0/1", daily.exercise)}
      </div>
      <label class="inline-time">
        <span>咖啡因截止时间</span>
        <input id="daily-caffeine" type="time" value="${escapeHtml(daily.caffeineCutoff)}" />
      </label>
    </section>

    <section class="card craving-card">
      <div><p class="eyebrow">4 · 欲望处理</p><h2>现在正常饭也愿意吃吗？</h2></div>
      <div class="choice-row">
        ${cravingOptions.map((item) => `<button class="choice-button ${item.id === craving.id ? "is-selected" : ""}" type="button" data-craving="${escapeHtml(item.id)}">${escapeHtml(item.label)}</button>`).join("")}
      </div>
      <div class="response-panel"><strong>${escapeHtml(craving.title)}</strong><p>${escapeHtml(craving.body)}</p></div>
    </section>

    <section class="card inventory-alert ${lows.length ? "has-alert" : ""}">
      <div class="section-heading"><div><p class="eyebrow">5 · 库存提醒</p><h2>${lows.length ? `${lows.length} 项需要补货` : "核心库存够用"}</h2></div><button class="secondary small-action" type="button" data-route="shopping">去采购</button></div>
      ${lows.length
        ? `<div class="alert-list">${lows.map((item) => `<div><strong>${escapeHtml(item.label)}</strong><span>当前 ${getInventoryValue(item.id)}${escapeHtml(item.unit)} · ${escapeHtml(item.threshold)}就补货</span></div>`).join("")}</div>`
        : `<p>先执行当前模式，不需要为了“备得更完美”临时加单。</p>`}
    </section>
  `;
}

function familyRequirementsMarkup() {
  return `
    <article class="card reminder-card">
      <p class="eyebrow">README 给自己</p>
      <h2>${escapeHtml(familyRequirementsCard.title)}</h2>
      <p>${escapeHtml(familyRequirementsCard.intro)}</p>
      ${familyRequirementsCard.sections.map((section) => `
        <details class="audit-item">
          <summary>${escapeHtml(section.title)}</summary>
          <ul class="plain-list">${section.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        </details>
      `).join("")}
    </article>
  `;
}

function renderPlans() {
  view.innerHTML = `
    <section class="stack">
      <section class="hero-panel">
        <p class="eyebrow">低阻力减脂系统</p>
        <h2>食物优先，打开就知道下一步</h2>
        <p class="muted">每天两顿主餐加一个可选补给。记录只用于看趋势，不用于惩罚或羞辱。</p>
      </section>
      ${Object.values(routines).map((routine) => `
        <article class="card">
          <p class="eyebrow">${escapeHtml(routine.name)}模式</p>
          <h2>${escapeHtml(routine.intent)}</h2>
          <ul class="plain-list">${routine.meals.map((meal) => `<li>${escapeHtml(meal)}</li>`).join("")}</ul>
        </article>
      `).join("")}
      ${planCards.map((card) => `<article class="card"><h2>${escapeHtml(card.title)}</h2><p>${escapeHtml(card.body)}</p></article>`).join("")}
      <article class="card">
        <h2>食材结构</h2>
        <div class="mini-list">${ingredientGroups.map((group) => `
          <section><h3>${escapeHtml(group.title)}</h3>${group.items.map((item) => `
            <div class="mini-item"><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.role)}</span><p>${escapeHtml(item.note)}</p></div>
          `).join("")}</section>
        `).join("")}</div>
      </article>
      <article class="card">
        <h2>替换规则</h2>
        ${substitutionRules.map((rule) => `<div class="rule-row"><strong>${escapeHtml(rule.title)}</strong><p>可用：${escapeHtml(rule.use)}</p><p>避免：${escapeHtml(rule.avoid)}</p></div>`).join("")}
      </article>
      ${familyRequirementsMarkup()}
    </section>
  `;
}

function renderMembers() {
  const member = activeMember();
  view.innerHTML = `
    <section class="hero-panel">
      <p class="eyebrow">当前对象</p>
      <div class="member-pills">${state.members.map((item) => `<button class="${item.id === member.id ? "is-selected" : ""}" type="button" data-member="${escapeHtml(item.id)}">${escapeHtml(item.name)}</button>`).join("")}</div>
      <div class="button-row"><button class="secondary" id="add-member" type="button">新增成员</button><button class="secondary danger-action" id="delete-member" type="button">删除当前</button></div>
    </section>

    <section class="card privacy-card">
      <p class="eyebrow">本地、低敏感</p>
      <h2>这里保存执行结论，不保存病历原件</h2>
      <p>建议使用“爸爸”“家人 A”等称呼。完整疾病史、药物剂量和化验单请放在更安全的位置；导出的 JSON 是明文私人文件。</p>
    </section>

    <section class="card">
      <h2>成员方案</h2>
      <div class="field-grid">
        ${textField("member-name", "称呼", member.name, "例如：家人 A")}
        ${textField("member-relation", "关系", member.relation, "例如：本人 / 家人")}
      </div>
      ${textAreaField("member-goal", "目标", member.goal, "只写生活目标，不写完整诊断")}
      ${textAreaField("member-daily-plan", "每日简化方案", member.dailyPlan, "写成打开后能直接执行的一两句话")}
      ${textAreaField("member-protein-plan", "营养边界", member.proteinPlan, "记录已确认的结论，不自行设定医疗目标")}
      ${textAreaField("member-reminders", "提醒方式", member.reminders, "什么时间、什么表达最容易接受")}
    </section>

    <section class="card">
      <h2>专业确认</h2>
      <label class="form-field"><span>确认状态</span><select id="member-doctor-status">
        <option value="pending" ${member.doctorStatus === "pending" ? "selected" : ""}>待专业确认</option>
        <option value="confirmed" ${member.doctorStatus === "confirmed" ? "selected" : ""}>医生/营养师已确认</option>
        <option value="not_needed" ${member.doctorStatus === "not_needed" ? "selected" : ""}>本人自用/暂不需要</option>
      </select></label>
      ${textAreaField("member-doctor-note", "确认结论与来源", member.doctorNote, "例如：2026-08 医生确认维持原方案；详细资料另存")}
      ${textAreaField("member-red-flags", "停止并求助的信号", member.redFlags, "只记录需要采取行动的边界")}
      <button class="primary" id="save-member" type="button">保存当前成员</button>
    </section>
  `;
}

function renderShopping() {
  const tier = shoppingTiers.find((item) => item.id === state.shoppingTier) || shoppingTiers[0];
  view.innerHTML = `
    <section class="hero-panel">
      <div class="section-heading"><div><p class="eyebrow">家庭共享</p><h2>先按层级决定买多少</h2></div><button class="secondary small-action" id="reset-shopping" type="button">清空勾选</button></div>
      <div class="segmented tier-tabs">${shoppingTiers.map((item) => `<button class="${item.id === tier.id ? "is-selected" : ""}" type="button" data-shopping-tier="${escapeHtml(item.id)}">${escapeHtml(item.name)}</button>`).join("")}</div>
      <p class="muted">${escapeHtml(tier.note)}</p>
    </section>

    <section class="card">
      <h2>${escapeHtml(tier.name)}</h2>
      ${tier.items.map((item, index) => {
        const id = `tier:${tier.id}:${index}`;
        return checkbox(id, item, Boolean(state.shopping[id]), `data-shopping-check="${escapeHtml(id)}"`);
      }).join("")}
    </section>

    <section class="card">
      <div class="section-heading"><div><p class="eyebrow">库存</p><h2>只追踪 5 项核心库存</h2></div></div>
      <div class="inventory-list">${inventoryItems.map((item) => {
        const value = getInventoryValue(item.id);
        const isLow = value <= item.lowAt;
        return `<div class="inventory-row ${isLow ? "is-low" : ""}">
          <div><strong>${escapeHtml(item.label)}</strong><span>${escapeHtml(item.hint)}</span></div>
          <div class="stepper" aria-label="${escapeHtml(item.label)}数量"><button type="button" data-inventory="${escapeHtml(item.id)}" data-delta="-1" title="减少">−</button><output>${value}</output><button type="button" data-inventory="${escapeHtml(item.id)}" data-delta="1" title="增加">+</button></div>
          <small>${isLow ? `补货 · ${item.threshold}` : `目标 ${item.target}${item.unit}`}</small>
        </div>`;
      }).join("")}</div>
    </section>

    <section class="stack channel-stack">${shoppingChannels.map((channel) => `
      <article class="card channel-card">
        <div class="section-heading"><div><p class="eyebrow">${escapeHtml(channel.role)}</p><h2>${escapeHtml(channel.store)}</h2></div></div>
        <div class="tag-row">${channel.items.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}</div>
        <p>${escapeHtml(channel.note)}</p>
      </article>
    `).join("")}</section>
  `;
}

function renderPrep() {
  view.innerHTML = `
    <section class="hero-panel"><p class="eyebrow">备餐最小流程</p><h2>只备 3-4 天，冷冻蔬果每餐现取</h2><p class="muted">熟食及时冷藏；如果气味、质地或保存时间可疑，直接丢弃。</p></section>
    ${prepGuides.map((guide, index) => `<article class="card prep-card"><div class="step-number">${index + 1}</div><div class="card-title-row"><h2>${escapeHtml(guide.title)}</h2><span class="time-pill">${escapeHtml(guide.time)}</span></div><ol class="steps">${guide.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol></article>`).join("")}
  `;
}

function renderExercise() {
  const daily = todayState();
  view.innerHTML = `
    <section class="hero-panel exercise-hero">
      <p class="eyebrow">今天做什么</p>
      <h2>15 分钟力量，或 30-40 分钟踏步机</h2>
      <p class="muted">${escapeHtml(exercisePlan.purpose)}</p>
      <button class="primary" type="button" id="mark-exercise">${daily.exercise ? "今日运动已完成 ✓" : "标记今日运动完成"}</button>
    </section>
    <section class="card">
      <h2>有氧强度</h2>
      <ul class="plain-list">${exercisePlan.cardio.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </section>
    <section class="card">
      <h2>一周结构</h2>
      <div class="week-list">${exercisePlan.week.map((item) => `<div><strong>${escapeHtml(item.label)}</strong><span>${escapeHtml(item.content)}</span></div>`).join("")}</div>
    </section>
    <section class="exercise-grid">${exercises.map((exercise) => `
      <article class="exercise-card">
        <img src="${escapeHtml(exercise.image)}" alt="${escapeHtml(exercise.name)}动作示意图" loading="lazy" />
        <div><h2>${escapeHtml(exercise.name)}</h2><p>${escapeHtml(exercise.dose)}</p></div>
      </article>
    `).join("")}</section>
    <section class="card safety-card"><h2>停止信号</h2><p>出现胸痛、明显头晕、异常心悸或与强度不相称的呼吸困难，应立即停止并就医。动作图片是 OpenAI 绘制的通用示意图，不替代专业运动指导。</p></section>
  `;
}

function numberOrNull(value) {
  const parsed = Number(value);
  return value !== "" && Number.isFinite(parsed) ? parsed : null;
}

function memberLogs() {
  const member = activeMember();
  return (Array.isArray(state.logs) ? state.logs : []).filter((log) => !log.memberId || log.memberId === member.id);
}

function average(values, digits = 1) {
  const valid = values.filter((value) => Number.isFinite(value));
  if (!valid.length) return "—";
  return (valid.reduce((sum, value) => sum + value, 0) / valid.length).toFixed(digits);
}

function trendSummary(logs) {
  const recent = logs.slice(0, 7);
  const weights = recent.map((log) => numberOrNull(log.weight)).filter((value) => value !== null);
  const sleeps = recent.map((log) => numberOrNull(log.sleep)).filter((value) => value !== null);
  const latestWaist = recent.find((log) => numberOrNull(log.waist) !== null)?.waist || "—";
  const eatingOutCount = recent.filter((log) => log.mode === "eatingOut" || log.tags?.includes("外食")).length;
  const emergencyCount = recent.filter((log) => log.mode === "emergency").length;
  const exerciseCount = recent.filter((log) => log.exerciseType && log.exerciseType !== "无").length;
  const impulseCount = recent.filter((log) => log.tags?.includes("强烈外卖冲动")).length;
  return { recent, weight: average(weights), waist: latestWaist, eatingOutCount, emergencyCount, sleep: average(sleeps), exerciseCount, impulseCount };
}

function supportMessage(summary) {
  if (!summary.recent.length) return "先记录一天，不需要一次填满所有字段。";
  if (summary.impulseCount >= 3) return "外卖冲动出现得较多，先检查睡眠、正餐碳水和应急库存。";
  if (summary.emergencyCount >= 4) return "应急模式帮你守住了底线；下一次采购优先补应急蛋白和冷冻蔬菜。";
  if (summary.sleep !== "—" && Number(summary.sleep) < 6) return "近期睡眠偏少，先恢复睡眠，不急着进一步缩减饮食。";
  return "趋势可继续观察，暂时保持原方案。";
}

function renderLog() {
  const daily = todayState();
  const logs = memberLogs();
  const summary = trendSummary(logs);
  view.innerHTML = `
    <section class="hero-panel trend-panel">
      <p class="eyebrow">最近 7 条记录</p>
      <h2>只看趋势，不放大单日波动</h2>
      <div class="trend-grid">
        <div><strong>${summary.weight === "—" ? "—" : `${summary.weight} kg`}</strong><span>7 天平均体重</span></div>
        <div><strong>${summary.waist === "—" ? "—" : `${escapeHtml(summary.waist)} cm`}</strong><span>最近腰围</span></div>
        <div><strong>${summary.eatingOutCount}</strong><span>外食次数</span></div>
        <div><strong>${summary.emergencyCount}</strong><span>应急次数</span></div>
        <div><strong>${summary.sleep === "—" ? "—" : `${summary.sleep} h`}</strong><span>平均睡眠</span></div>
        <div><strong>${summary.exerciseCount}</strong><span>运动次数</span></div>
        <div><strong>${summary.impulseCount}</strong><span>强烈冲动</span></div>
      </div>
      <p class="support-message">${escapeHtml(supportMessage(summary))}</p>
    </section>

    <section class="card">
      <p class="eyebrow">30 秒记录</p>
      <h2>${escapeHtml(activeMember().name)} · ${escapeHtml(routines[currentModeKey()].name)}模式</h2>
      <div class="field-grid three-columns">
        ${textField("log-weight", "体重 kg（可选）", "", "例如 72.4", "number")}
        ${textField("log-waist", "腰围 cm（可选）", "", "例如 84", "number")}
        ${textField("log-sleep", "睡眠小时", "", "例如 7.5", "number")}
      </div>
      <div class="record-snapshot">
        <span>主蛋白餐 ${daily.proteinMeals}/2</span><span>蔬果 ${daily.vegetables && daily.fruit ? "完成" : "未全"}</span><span>水 ${daily.waterBottles}/2</span>
      </div>
      <div class="field-grid">
        <label><span>运动类型</span><select id="log-exercise"><option value="无">无</option><option value="踏步机">踏步机</option><option value="力量 + 踏步机">力量 + 踏步机</option><option value="散步 / 恢复">散步 / 恢复</option><option value="其他">其他</option></select></label>
        <label><span>咖啡因最后时间</span><input id="log-caffeine" type="time" value="${escapeHtml(daily.caffeineCutoff)}" /></label>
      </div>
      <div><span class="field-label">可选标签</span><div class="tag-checks">${logTags.map((tag, index) => checkbox(`log-tag-${index}`, tag, false, `data-log-tag="${escapeHtml(tag)}"`)).join("")}</div></div>
      <textarea id="log-note" rows="3" maxlength="1000" placeholder="一句话即可，例如：下午最想点外卖，先检查午餐是否吃够。" autocomplete="off" spellcheck="false"></textarea>
      <button class="primary" id="save-log" type="button">保存今天记录</button>
    </section>

    <section class="card">
      <h2>本机数据</h2>
      <p>导出文件包含所有成员的低敏感执行信息，是明文 JSON，请自行保管。</p>
      <div class="button-row"><button class="secondary" id="export-state" type="button">导出备份</button><label class="secondary file-button">导入备份<input id="import-state" type="file" accept="application/json" /></label></div>
      <button class="text-danger" id="clear-local-data" type="button">清除这台设备上的全部 Fit Routine 数据</button>
    </section>

    <section class="stack log-list">
      ${logs.length === 0 ? `<p class="empty">还没有记录。今天只填一两个字段也可以。</p>` : logs.map((log) => {
        const logIndex = state.logs.indexOf(log);
        return `
          <article class="card compact">
            <div class="section-heading"><div><p class="eyebrow">${escapeHtml(log.date || "未记录日期")} · ${escapeHtml(routines[log.mode]?.name || "旧版")}</p><h2>${log.proteinMeals ?? 0}/2 主蛋白餐 · ${log.waterBottles ?? 0}/2 水</h2></div>${log.weight ? `<span class="status-chip">${escapeHtml(log.weight)} kg</span>` : ""}</div>
            <p>${escapeHtml(log.note || "已完成轻量记录")}</p>
            ${log.tags?.length ? `<div class="tag-row">${log.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}</div>` : ""}
            <div class="log-actions"><button class="secondary small-action danger-action" type="button" data-delete-log="${logIndex}">${pendingDeleteLogIndex === logIndex ? "确认删除" : "删除"}</button></div>
          </article>
        `;
      }).join("")}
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
  if (route === "exercise") renderExercise();
  if (route === "log") renderLog();
}

function downloadState() {
  const payload = { exportedAt: new Date().toISOString(), app: "fit-routine", version: 2, state };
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

function cleanImportedMember(member, index) {
  const fallback = defaultMembers[index] || defaultMembers[1];
  const text = (value, max = 2000) => typeof value === "string" ? value.slice(0, max) : "";
  return {
    id: text(member?.id, 100) || `member-${Date.now()}-${index}`,
    name: text(member?.name, 100) || "未命名成员",
    relation: text(member?.relation, 100),
    goal: text(member?.goal ?? fallback.goal),
    dailyPlan: text(member?.dailyPlan ?? fallback.dailyPlan),
    proteinPlan: text(member?.proteinPlan ?? fallback.proteinPlan),
    reminders: text(member?.reminders ?? fallback.reminders),
    doctorStatus: ["pending", "confirmed", "not_needed"].includes(member?.doctorStatus) ? member.doctorStatus : "pending",
    doctorNote: text(member?.doctorNote ?? fallback.doctorNote),
    redFlags: text(member?.redFlags ?? fallback.redFlags)
  };
}

async function importState(file) {
  if (file.size > 1024 * 1024) throw new Error("file-too-large");
  const payload = JSON.parse(await file.text());
  const incoming = payload?.state || payload;
  if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) throw new Error("invalid-state");
  const importedMembers = Array.isArray(incoming.members) ? incoming.members.slice(0, 12).map(cleanImportedMember) : state.members;
  const merged = {
    ...state,
    modeByMember: incoming.modeByMember && typeof incoming.modeByMember === "object" ? incoming.modeByMember : state.modeByMember,
    daily: incoming.daily && typeof incoming.daily === "object" ? { ...state.daily, ...incoming.daily } : state.daily,
    inventory: incoming.inventory && typeof incoming.inventory === "object" ? { ...state.inventory, ...incoming.inventory } : state.inventory,
    shopping: incoming.shopping && typeof incoming.shopping === "object" ? { ...state.shopping, ...incoming.shopping } : state.shopping,
    members: importedMembers,
    activeMemberId: importedMembers.some((member) => member.id === incoming.activeMemberId) ? incoming.activeMemberId : importedMembers[0].id,
    logs: [...(Array.isArray(incoming.logs) ? incoming.logs : []), ...(state.logs || [])].slice(0, 120)
  };
  saveState(merged);
  window.location.reload();
}

document.body.addEventListener("click", (event) => {
  const routeButton = event.target.closest("[data-route]");
  if (routeButton) {
    route = routeButton.dataset.route;
    render();
    window.scrollTo({ top: 0, behavior: "auto" });
    return;
  }

  const modeButton = event.target.closest("[data-mode]");
  if (modeButton) {
    setCurrentMode(modeButton.dataset.mode);
    persist();
    render();
    return;
  }

  const dailyStep = event.target.closest("[data-daily-key]");
  if (dailyStep) {
    const daily = todayState();
    const key = dailyStep.dataset.dailyKey;
    daily[key] = clamp((Number(daily[key]) || 0) + Number(dailyStep.dataset.delta || 0), 0, Number(dailyStep.dataset.max || 2));
    persist();
    render();
    return;
  }

  const dailyToggleButton = event.target.closest("[data-daily-toggle]");
  if (dailyToggleButton) {
    const daily = todayState();
    const key = dailyToggleButton.dataset.dailyToggle;
    daily[key] = !daily[key];
    persist();
    render();
    return;
  }

  const cravingButton = event.target.closest("[data-craving]");
  if (cravingButton) {
    todayState().craving = cravingButton.dataset.craving;
    persist();
    render();
    return;
  }

  const tierButton = event.target.closest("[data-shopping-tier]");
  if (tierButton) {
    state.shoppingTier = tierButton.dataset.shoppingTier;
    persist();
    render();
    return;
  }

  const inventoryButton = event.target.closest("[data-inventory]");
  if (inventoryButton) {
    const id = inventoryButton.dataset.inventory;
    state.inventory = state.inventory || {};
    state.inventory[id] = Math.max(0, getInventoryValue(id) + Number(inventoryButton.dataset.delta || 0));
    persist();
    render();
    return;
  }

  const memberButton = event.target.closest("[data-member]");
  if (memberButton) {
    state.activeMemberId = memberButton.dataset.member;
    persist();
    render();
    return;
  }

  if (event.target.id === "mark-exercise") {
    todayState().exercise = !todayState().exercise;
    persist();
    render();
    return;
  }

  if (event.target.id === "reset-shopping") {
    state.shopping = {};
    persist();
    render();
    return;
  }

  if (event.target.id === "add-member") {
    const id = `member-${Date.now()}`;
    state.members.push({ ...defaultMembers[1], id, name: "新成员", relation: "家人" });
    state.activeMemberId = id;
    persist();
    render();
    return;
  }

  if (event.target.id === "delete-member") {
    if (state.members.length <= 1) return alert("至少保留一个成员。");
    const member = activeMember();
    if (!confirm(`删除 ${member.name} 的本地方案和每日状态？`)) return;
    state.members = state.members.filter((item) => item.id !== member.id);
    state.logs = state.logs.filter((log) => log.memberId !== member.id);
    Object.keys(state.daily || {}).filter((key) => key.startsWith(`${member.id}:`)).forEach((key) => delete state.daily[key]);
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
      redFlags: fieldValue("member-red-flags")
    });
    persist();
    render();
    return;
  }

  if (event.target.id === "save-log") {
    const daily = todayState();
    const member = activeMember();
    const tags = [...document.querySelectorAll("[data-log-tag]:checked")].map((input) => input.dataset.logTag);
    state.logs.unshift({
      date: todayKey(),
      memberId: member.id,
      memberName: member.name,
      mode: currentModeKey(),
      weight: fieldValue("log-weight"),
      waist: fieldValue("log-waist"),
      sleep: fieldValue("log-sleep"),
      proteinMeals: daily.proteinMeals,
      produceDone: daily.vegetables && daily.fruit,
      waterBottles: daily.waterBottles,
      exerciseType: document.querySelector("#log-exercise")?.value || (daily.exercise ? "已运动" : "无"),
      caffeineTime: document.querySelector("#log-caffeine")?.value || daily.caffeineCutoff,
      tags,
      note: fieldValue("log-note").slice(0, 1000)
    });
    state.logs = state.logs.slice(0, 120);
    persist();
    render();
    return;
  }

  const deleteLogButton = event.target.closest("[data-delete-log]");
  if (deleteLogButton) {
    const index = Number(deleteLogButton.dataset.deleteLog);
    if (!Number.isInteger(index) || !state.logs[index]) return;
    if (pendingDeleteLogIndex !== index) {
      pendingDeleteLogIndex = index;
      render();
      return;
    }
    state.logs.splice(index, 1);
    pendingDeleteLogIndex = null;
    persist();
    render();
    return;
  }

  if (event.target.id === "export-state") {
    downloadState();
    return;
  }

  if (event.target.id === "clear-local-data") {
    if (!confirm("清除这台设备上的所有 Fit Routine 成员、记录、库存和勾选？此操作无法撤销。")) return;
    clearState();
    window.location.reload();
  }
});

document.body.addEventListener("change", (event) => {
  if (event.target.matches("#global-member-select")) {
    state.activeMemberId = event.target.value;
    persist();
    render();
    return;
  }

  if (event.target.matches("#daily-caffeine")) {
    todayState().caffeineCutoff = event.target.value;
    persist();
    return;
  }

  if (event.target.matches("[data-shopping-check]")) {
    state.shopping[event.target.dataset.shoppingCheck] = event.target.checked;
    persist();
    return;
  }

  if (event.target.matches("#import-state")) {
    const file = event.target.files?.[0];
    if (file) importState(file).catch(() => alert("导入失败：请选择 1MB 以内的有效 Fit Routine JSON 文件。"));
  }
});

resetButton.addEventListener("click", () => {
  delete state.daily[dailyStateKey()];
  persist();
  render();
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./service-worker.js?v=8", { scope: "./" });
}

render();
