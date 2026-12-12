import { describe, expect, it } from "vitest";
import { findModule } from "@shared/dojo/catalog";
import { CONCEPTS, PATH, TRAILS, conceptById, isWritten } from "./content";
import type { Block } from "./types";
import { VISUALS } from "./visuals";

/** Every piece of text in a block, for checking its markup. */
function texts(b: Block): string[] {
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
  }
}

describe("concept map", () => {
  it("has unique ids, and every concept sits on exactly one trail", () => {
    const ids = CONCEPTS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of CONCEPTS) {
      const on = TRAILS.filter((t) => t.concepts.includes(c.id));
      expect(on.map((t) => t.id), c.id).toEqual([c.trail]);
    }
  });

  it("only builds on concepts that exist, and the recommended path respects prerequisites", () => {
    const pos = new Map(PATH.map((c, i) => [c.id, i]));
    expect(PATH).toHaveLength(CONCEPTS.length);
    for (const c of CONCEPTS) {
      for (const b of c.buildsOn) {
        expect(conceptById(b), `${c.id} builds on ${b}`).toBeDefined();
        expect(pos.get(b)!, `${b} before ${c.id}`).toBeLessThan(pos.get(c.id)!);
      }
    }
  });

  it("links practice to real Dojo modules, and planned concepts to reading", () => {
    for (const c of CONCEPTS) {
      for (const p of c.practice ?? []) expect(findModule(p.dojo, p.module), `${c.id} → ${p.dojo}/${p.module}`).toBeDefined();
      if (!isWritten(c)) expect(c.study?.length, `${c.id} needs study links`).toBeGreaterThan(0);
    }
  });
});

describe("lessons", () => {
  const written = CONCEPTS.filter(isWritten);

  it("has a good number of written lessons, each with a picture and a prediction", () => {
    expect(written.length).toBeGreaterThanOrEqual(20);
    for (const c of written) {
      const kinds = c.blocks!.map((b) => b.t);
      expect(kinds[0], `${c.id} opens with a question`).toBe("wonder");
      expect(kinds, c.id).toContain("visual");
      expect(kinds, c.id).toContain("predict");
      expect(kinds, c.id).toContain("define");
    }
  });

  it("uses only registered pictures", () => {
    for (const c of written)
      for (const b of c.blocks!) if (b.t === "visual") expect(VISUALS[b.v], `${c.id}: ${b.v}`).toBeDefined();
  });

  it("has unique predictions whose answer is one of the options", () => {
    const ids = new Set<string>();
    for (const c of written)
      for (const b of c.blocks!)
        if (b.t === "predict") {
          expect(ids.has(b.id), b.id).toBe(false);
          ids.add(b.id);
          expect(b.answer).toBeGreaterThanOrEqual(0);
          expect(b.answer).toBeLessThan(b.options.length);
        }
  });

  it("only colour-links meanings that the lesson's palette defines", () => {
    for (const c of written) {
      const palette = c.palette ?? {};
      for (const b of c.blocks!) {
        if (b.t === "formula") for (const p of b.parts) if (Array.isArray(p)) expect(palette[p[1]], `${c.id} formula: ${p[1]}`).toBeDefined();
        for (const text of texts(b)) {
          for (const m of Array.from(text.matchAll(/\{\{([^}=|][^}|]*)\|[^}]*\}\}/g))) expect(palette[m[1]], `${c.id}: ${m[1]}`).toBeDefined();
          for (const m of Array.from(text.matchAll(/\[\[([^\]|]+)(\|[^\]]*)?\]\]/g))) expect(conceptById(m[1]), `${c.id} links ${m[1]}`).toBeDefined();
        }
      }
    }
  });

  it("only shows live values in lessons that have a picture to publish them", () => {
    for (const c of written) {
      const usesLive = c.blocks!.some((b) => texts(b).some((t) => t.includes("{{=")));
      const hasOwnPicture = c.blocks!.some((b) => b.t === "visual" && !VISUALS[b.v]?.bench);
      if (usesLive) expect(hasOwnPicture, c.id).toBe(true);
    }
  });
});
