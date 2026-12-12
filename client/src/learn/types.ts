import type { ColorKey } from "./palette";

/**
 * A lesson is a sequence of blocks. Text blocks use a small markup:
 *   **bold**   `maths`   {{key|text}} colour-linked to the picture
 *   {{=name}}  a live value published by the picture
 *   [[concept-id]] or [[concept-id|label]]  a link to another concept
 */
export type Block =
  | { t: "wonder"; text: string }
  | { t: "h"; text: string }
  | { t: "p"; text: string }
  | { t: "visual"; v: string; caption?: string }
  | { t: "notice"; items: string[] }
  | { t: "predict"; id: string; q: string; options: string[]; answer: number; explain: string }
  | { t: "define"; term: string; text: string }
  | { t: "formula"; parts: (string | [string, string])[]; caption?: string }
  | { t: "example"; title: string; steps: string[] }
  | { t: "life"; items: { title: string; text: string }[] };

export interface StudyLink {
  title: string;
  source: string;
  url: string;
}

export interface Concept {
  id: string;
  trail: string;
  title: string;
  /** One sentence: what you'll be able to see or do afterwards. */
  short: string;
  minutes: number;
  /** Concepts this one leans on (any trail). */
  buildsOn: string[];
  /** Meaning → colour, shared by text, formula and picture. */
  palette?: Record<string, ColorKey>;
  /** No blocks yet = on the map, written later. Study links fill the gap. */
  blocks?: Block[];
  /** Where to practise: dojo module(s). */
  practice?: { dojo: string; module: string }[];
  study?: StudyLink[];
}

export interface Trail {
  id: string;
  name: string;
  /** Short phrase for the map. */
  theme: string;
  color: ColorKey;
  /** Concept ids in learning order. */
  concepts: string[];
}
