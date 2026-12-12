import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ColorKey } from "./palette";
import { COLORS } from "./palette";

type Values = Record<string, string | number>;

interface LessonState {
  palette: Record<string, ColorKey>;
  values: Values;
  publish: (v: Values) => void;
  highlight: string | null;
  setHighlight: (k: string | null) => void;
}

const Ctx = createContext<LessonState>({
  palette: {},
  values: {},
  publish: () => {},
  highlight: null,
  setHighlight: () => {},
});

export function LessonProvider({ palette = {}, children }: { palette?: Record<string, ColorKey>; children: ReactNode }) {
  const [values, setValues] = useState<Values>({});
  const [highlight, setHighlight] = useState<string | null>(null);
  const publish = useCallback((v: Values) => {
    setValues((prev) => {
      for (const k of Object.keys(v)) if (prev[k] !== v[k]) return { ...prev, ...v };
      return prev;
    });
  }, []);
  const value = useMemo(() => ({ palette, values, publish, highlight, setHighlight }), [palette, values, publish, highlight]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLesson() {
  return useContext(Ctx);
}

/** Colour for a meaning in this lesson (falls back to ink). */
export function useColor(key: string): string {
  const { palette } = useLesson();
  return COLORS[palette[key] ?? "ink"];
}

/** Pictures call this to make their live numbers available to the text. */
export function usePublish(values: Values) {
  const { publish } = useLesson();
  const last = useRef("");
  const json = JSON.stringify(values);
  useEffect(() => {
    if (json !== last.current) {
      last.current = json;
      publish(values);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [json, publish]);
}

/** Stroke width that grows when the reader hovers the matching word or symbol. */
export function useEmphasis() {
  const { highlight } = useLesson();
  return (key: string, base = 2) => (highlight === key ? base * 2.2 : base);
}
