import { defaultMembers } from "./data.js?v=8";

const KEY = "fit-routine-state-v1";
const ALLOWED_MEMBER_FIELDS = [
  "id",
  "name",
  "relation",
  "goal",
  "dailyPlan",
  "proteinPlan",
  "reminders",
  "doctorStatus",
  "doctorNote",
  "redFlags"
];

const initialState = {
  activeMemberId: "me",
  mode: "standard",
  modeByMember: {},
  daily: {},
  checked: {},
  inventory: {},
  members: defaultMembers,
  shopping: {},
  shoppingTier: "starter",
  logs: []
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function cleanText(value, maxLength = 2000) {
  return typeof value === "string" ? value.slice(0, maxLength) : "";
}

function normalizeMember(member, index) {
  const fallback = defaultMembers[index] || defaultMembers[1] || defaultMembers[0];
  const source = member && typeof member === "object" ? member : fallback;
  const normalized = {};

  ALLOWED_MEMBER_FIELDS.forEach((field) => {
    normalized[field] = cleanText(source[field] ?? fallback[field] ?? "", field === "id" ? 100 : 2000);
  });

  normalized.id = normalized.id || `member-${index + 1}`;
  normalized.name = normalized.name || "未命名成员";
  normalized.doctorStatus = ["pending", "confirmed", "not_needed"].includes(normalized.doctorStatus)
    ? normalized.doctorStatus
    : "pending";
  return normalized;
}

function normalizeRecord(record) {
  if (!record || typeof record !== "object") return null;
  const tags = Array.isArray(record.tags) ? record.tags.filter((tag) => typeof tag === "string").slice(0, 8) : [];
  return {
    date: cleanText(record.date, 10),
    memberId: cleanText(record.memberId, 100),
    memberName: cleanText(record.memberName, 100),
    mode: cleanText(record.mode, 30),
    weight: cleanText(record.weight, 20),
    waist: cleanText(record.waist, 20),
    sleep: cleanText(record.sleep, 20),
    proteinMeals: Math.max(0, Math.min(2, Number(record.proteinMeals) || 0)),
    produceDone: Boolean(record.produceDone),
    waterBottles: Math.max(0, Math.min(2, Number(record.waterBottles) || 0)),
    exerciseType: cleanText(record.exerciseType, 100),
    caffeineTime: cleanText(record.caffeineTime, 20),
    tags,
    note: cleanText(record.note, 1000),
    completion: cleanText(record.completion, 50),
    energy: cleanText(record.energy, 50)
  };
}

export function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    const source = saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
    const members = Array.isArray(source.members) && source.members.length > 0
      ? source.members.slice(0, 12).map(normalizeMember)
      : clone(defaultMembers);
    const merged = {
      ...clone(initialState),
      ...source,
      members,
      modeByMember: source.modeByMember && typeof source.modeByMember === "object" ? source.modeByMember : {},
      daily: source.daily && typeof source.daily === "object" ? source.daily : {},
      checked: source.checked && typeof source.checked === "object" ? source.checked : {},
      inventory: source.inventory && typeof source.inventory === "object" ? source.inventory : {},
      shopping: source.shopping && typeof source.shopping === "object" ? source.shopping : {},
      logs: Array.isArray(source.logs) ? source.logs.map(normalizeRecord).filter(Boolean).slice(0, 120) : []
    };

    if (!members.some((member) => member.id === merged.activeMemberId)) {
      merged.activeMemberId = members[0].id;
    }
    return merged;
  } catch {
    return clone(initialState);
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function clearState() {
  localStorage.removeItem(KEY);
}

export function todayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
