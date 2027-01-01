export const INTRO_REPLAY_EVENT = "dfv:intro-replay";

export function replayIntro() {
  window.dispatchEvent(new Event(INTRO_REPLAY_EVENT));
}
