import type { Block } from "./types";

/** Every piece of text in a block, for checking its markup. */
export function texts(b: Block): string[] {
  switch (b.t) {
    case "wonder":
    case "h":
    case "p":
      return [b.text];
    case "visual":
      return b.caption ? [b.caption] : [];
    case "notice":
      return b.items;
    case "predict":
      return [b.q, b.explain, ...b.options];
    case "define":
      return [b.text];
    case "formula":
      return b.caption ? [b.caption] : [];
    case "example":
      return b.steps;
    case "life":
      return b.items.map((i) => i.text);
    case "exercise":
      return [b.q, b.solution, ...(b.hint ? [b.hint] : [])];
  }
}
