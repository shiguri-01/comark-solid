import math from "@comark/plugin-katex";
import { render } from "@solidjs/testing-library";
import { parseMarkdown } from "comark";
import { MarkdownDocument } from "comark-solid";
import { createSignal, flush } from "solid-js";
import { expect, it } from "vite-plus/test";

import { Math } from "../src/plugins/math";

const options = { plugins: [math()] };
const components = { Math };

it.each([
  ["inline", "$x^2$", "span.math.inline > .katex"],
  ["block", "$$E = mc^2$$", "div.math.block > .katex-display"],
])("renders %s math from the Comark plugin", async (_mode, markdown, selector) => {
  const document = await parseMarkdown(markdown, options);
  const { container } = render(() => <MarkdownDocument value={document} components={components} />);

  expect(container.querySelector(selector)).toBeInTheDocument();
});

it("shows the placeholder for invalid LaTeX from the Comark plugin", async () => {
  const document = await parseMarkdown("$\\frac{$", options);
  const { container } = render(() => <MarkdownDocument value={document} components={components} />);

  expect(container.querySelector("span.math.inline")?.textContent).toBe("...");
});

it("updates the rendered content and mode as props change", () => {
  const [content, setContent] = createSignal("x");
  const [className, setClassName] = createSignal("inline");
  // oxlint-disable-next-line solid/no-react-specific-props -- Math supports the upstream className prop.
  const { container } = render(() => <Math content={content()} className={className()} />);

  expect(container.querySelector("span.math.inline")).toHaveTextContent("x");

  setContent("y");
  flush();
  expect(container.querySelector("span.math.inline")).toHaveTextContent("y");

  setClassName("");
  flush();
  expect(container.querySelector("div.math.block > .katex-display")).toHaveTextContent("y");

  setContent("\\frac{");
  flush();
  expect(container.querySelector("div.math.block")?.textContent).toBe("...");
});
