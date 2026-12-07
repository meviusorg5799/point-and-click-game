// Dialogue: the line the keeper (or the cat) is saying right now.
// Lines live in config.js; this module only shows, times and clears them.
export function showDialogue(state, speaker, text, holdSeconds) {
  state.dialogue = { speaker, text };
  state.dialogueUntil = state.elapsed + (holdSeconds || 5);
  const status = document.getElementById('status');
  if (status) status.textContent = speaker + ': ' + text;
}

export function showLine(state, pair, holdSeconds) {
  showDialogue(state, pair[0], pair[1], holdSeconds);
}

/** Clear a line whose time has run out (never while a screenshot is staged). */
export function updateDialogue(state) {
  if (state.dialogue && state.elapsed > state.dialogueUntil && !state.shotMode) {
    state.dialogue = null;
  }
}
