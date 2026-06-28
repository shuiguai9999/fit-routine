const KEY = "fit-routine-state-v1";

const initialState = {
  mode: "standard",
  checked: {},
  inventory: {},
  shopping: {},
  logs: []
};

export function loadState() {
  try {
    return { ...initialState, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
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
