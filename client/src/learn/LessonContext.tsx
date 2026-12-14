import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ColorKey, ColorSet } from "./palette";
import { COLORS } from "./palette";

export type Values = Record<string, string | number>;

interface LessonState {
  palette: Record<string, ColorKey>;
  /** The colour set meanings resolve to (light pages or the dark terminal). */
  colors: ColorSet;
  values: Values;
  publish: (v: Values) => void;
  highlight: string | null;
  setHighlight: (k: string | null) => void;
}

const Ctx = createContext<LessonState>({
  palette: {},
  colors: COLORS,
  values: {},
  publish: () => {},
  highlight: null,
  setHighlight: () => {},
});

export function LessonProvider({
  palette = {},
  colors = COLORS,
  onValues,
  children,
}: {
  palette?: Record<string, ColorKey>;
  colors?: ColorSet;
  /** Called whenever a picture publishes new live values (the terminal's watch list). */
  onValues?: (v: Values) => void;
  children: ReactNode;
}) {
  const [values, setValues] = useState<Values>({});
  const [highlight, setHighlight] = useState<string | null>(null);
  const publish = useCallback((v: Values) => {
    setValues((prev) => {
      for (const k of Object.keys(v)) if (prev[k] !== v[k]) return { ...prev, ...v };
      return prev;
    });
  }, []);
  const onValuesRef = useRef(onValues);
  onValuesRef.current = onValues;
  useEffect(() => {
    onValuesRef.current?.(values);
  }, [values]);
  const value = useMemo(() => ({ palette, colors, values, publish, highlight, setHighlight }), [palette, colors, values, publish, highlight]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLesson() {
  return useContext(Ctx);
}

/** Colour for a meaning in this lesson (falls back to ink). */
export function useColor(key: string): string {
  const { palette, colors } = useLesson();
  return colors[palette[key] ?? "ink"];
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
