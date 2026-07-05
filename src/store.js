import { defaultMembers } from "./data.js";

const KEY = "fit-routine-state-v1";

const initialState = {
  activeMemberId: "me",
  mode: "standard",
  checked: {},
  inventory: {},
  members: defaultMembers,
  shopping: {},
  logs: []
};

export function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    const merged = { ...initialState, ...saved };
    if (!Array.isArray(merged.members) || merged.members.length === 0) {
      merged.members = defaultMembers;
    }
    if (!merged.activeMemberId || !merged.members.some((member) => member.id === merged.activeMemberId)) {
      merged.activeMemberId = merged.members[0].id;
    }
    return merged;
  } catch {
    return { ...initialState };
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function todayKey() {
  return new Date().toISOString().slice(0, 10);
}
