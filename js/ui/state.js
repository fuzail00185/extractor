const state = {
  pending: null
};

export function getState() {
  return state;
}

export function clearPending() {
  state.pending = null;
}