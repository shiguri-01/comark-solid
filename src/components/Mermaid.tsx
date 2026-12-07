import type { ThemeNames } from "@comark/plugin-beautiful-mermaid";
import { renderMermaidSVG, THEMES, type DiagramColors } from "beautiful-mermaid";
import { createMemo, createSignal, onCleanup, onSettled, type Component } from "solid-js";

export interface MermaidProps {
  content: string;
  className?: string;
  height?: string;
  width?: string;
  theme?: ThemeNames | DiagramColors;
  themeDark?: ThemeNames | DiagramColors;
}

export const Mermaid: Component<MermaidProps> = (
  props: MermaidProps & { class?: string; "theme-dark"?: ThemeNames },
) => {
  const [isDark, setIsDark] = createSignal(false);
  let observer: MutationObserver | undefined;

  onSettled(() => {
    const html = document.documentElement;
    const updateTheme = () => setIsDark(html.classList.contains("dark"));

    updateTheme();
    observer = new MutationObserver(updateTheme);
    observer.observe(html, { attributes: true, attributeFilter: ["class"] });
  });
  onCleanup(() => observer?.disconnect());

  const diagram = createMemo(() => {
    // Comark passes the theme-dark attribute through to the component.
    const theme = isDark() ? (props.themeDark ?? props["theme-dark"]) : props.theme;
    const colors = typeof theme === "string" ? THEMES[theme] : theme;

    try {
      const fallback = THEMES[isDark() ? "tokyo-night" : "tokyo-night-light"];
      return { svg: renderMermaidSVG(props.content, colors ?? fallback) };
    } catch (error) {
      return {
        svg: "",
        error: error instanceof Error ? error.message : "Failed to render diagram",
      };
    }
  });

  /* oxlint-disable solid/no-innerhtml -- beautiful-mermaid renders the diagram as SVG markup. */
  return (
    <div
      class={["mermaid", props.className ?? props.class]}
      style={{
        display: "flex",
        "justify-content": "center",
        width: props.width ?? "100%",
        height: props.height ?? "auto",
      }}
      data-error={diagram().error}
      innerHTML={diagram().svg}
    />
  );
  /* oxlint-enable solid/no-innerhtml */
};
