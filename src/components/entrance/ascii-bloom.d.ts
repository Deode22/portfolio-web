export type AsciiBloomOptions = {
  canvas: HTMLCanvasElement;
  container?: HTMLElement | null;
  seed?: number;
  timeScale?: number;
  onProgress?: (progress: number) => void;
  onGrown?: () => void;
};

export type AsciiBloomController = {
  destroy: () => void;
};

export function createAsciiBloom(
  options: AsciiBloomOptions,
): AsciiBloomController;
