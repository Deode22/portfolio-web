/**
 * "00 Tree" replay control: scrolls the living-canopy plate into view and
 * asks its AsciiArt instance to restart from frame zero. No blocking overlay.
 */
export const TREE_REPLAY_EVENT = "dfv:replay-tree";
export const TREE_PLATE_ID = "living-canopy";

export function replayTree() {
  const plate = document.getElementById(TREE_PLATE_ID);
  if (plate) {
    const reduce =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    plate.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "center",
    });
  }
  window.dispatchEvent(new Event(TREE_REPLAY_EVENT));
}
