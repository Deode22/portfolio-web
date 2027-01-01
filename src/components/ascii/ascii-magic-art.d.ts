declare module "ascii-magic-art/runtime/player.js" {
  export type AsciiFrame =
    | string
    | { text: string; color?: string; palette?: Record<string, string> };

  export type AsciiPieceMeta = {
    slug: string;
    name: string;
    cols: number;
    rows: number;
    palette?: Record<string, string>;
    [key: string]: unknown;
  };

  export type AsciiPieceModule = {
    meta: AsciiPieceMeta;
    default: () => (t: number) => AsciiFrame;
  };

  export type AsciiLook = {
    look?: string;
    chars?: string;
    mono?: boolean;
    all?: boolean;
    gamma?: number;
    size?: number;
    density?: number;
    steps?: number;
  };

  export function play(
    pre: HTMLElement,
    mod: AsciiPieceModule,
    opts?: {
      speed?: number;
      still?: boolean;
      look?: AsciiLook;
      dom?: boolean;
      onFrame?: (frame: AsciiFrame, t: number) => void;
      t0?: number;
      maxFps?: number;
    }
  ): () => void;
}

declare module "ascii-magic-art/pieces/*.js" {
  export const meta: {
    slug: string;
    name: string;
    cols: number;
    rows: number;
    palette?: Record<string, string>;
    [key: string]: unknown;
  };
  const create: () => (
    t: number
  ) => string | { text: string; color?: string; palette?: Record<string, string> };
  export default create;
}
