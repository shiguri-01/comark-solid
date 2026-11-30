import katex from "katex";
import { createMemo, type Component } from "solid-js";

export interface MathProps {
  content: string;
  className?: string;
}

export const Math: Component<MathProps> = (props: MathProps & { class?: string }) => {
  // Comark supplies the AST's class attribute directly to custom components.
  const isInline = createMemo(() => (props.className ?? props.class)?.includes("inline") ?? false);
  const html = createMemo(() => {
    try {
      return katex.renderToString(props.content, { throwOnError: true, displayMode: !isInline() });
    } catch {
      return "...";
    }
  });

  /* oxlint-disable solid/no-innerhtml -- The markup comes from KaTeX with its default trust disabled. */
  return (
    <>
      {isInline() ? (
        <span class="math inline" innerHTML={html()} />
      ) : (
        <div class="math block" innerHTML={html()} />
      )}
    </>
  );
  /* oxlint-enable solid/no-innerhtml */
};
