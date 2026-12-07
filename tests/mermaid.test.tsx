import mermaid from "@comark/plugin-beautiful-mermaid";
import { render, waitFor } from "@solidjs/testing-library";
import { THEMES } from "beautiful-mermaid";
import { parseMarkdown } from "comark";
import { MarkdownDocument } from "comark-solid";
import { createSignal, flush } from "solid-js";
import { expect, it } from "vite-plus/test";

import { Mermaid } from "../src/plugins/mermaid";

const diagram = "graph TD\n  A --> B";
const components = { Mermaid };

it("renders a diagram with the dimensions and class from its fence", async () => {
  const value = await parseMarkdown(
    `\`\`\`mermaid {.custom width="80%" height="12rem"}\n${diagram}\n\`\`\``,
    { plugins: [mermaid()] },
  );
  const { container } = render(() => <MarkdownDocument value={value} components={components} />);

  const wrapper = container.querySelector<HTMLDivElement>("div.mermaid.custom");
  expect(wrapper?.style.display).toBe("flex");
  expect(wrapper?.style.justifyContent).toBe("center");
  expect(wrapper?.style.width).toBe("80%");
  expect(wrapper?.style.height).toBe("12rem");
  expect(wrapper?.querySelector("svg")).toBeInTheDocument();
  expect(wrapper).not.toHaveAttribute("data-error");
});

it("switches between configured named themes when the html class changes", async () => {
  const value = await parseMarkdown(`\`\`\`mermaid\n${diagram}\n\`\`\``, {
    plugins: [mermaid({ theme: "nord-light", themeDark: "dracula" })],
  });
  const html = document.documentElement;
  const wasDark = html.classList.contains("dark");
  html.classList.remove("dark");

  try {
    const { container } = render(() => <MarkdownDocument value={value} components={components} />);
    const svgStyle = () => container.querySelector(".mermaid > svg")?.getAttribute("style");

    expect(svgStyle()).toContain(`--bg:${THEMES["nord-light"].bg}`);
    html.classList.add("dark");
    await waitFor(() => expect(svgStyle()).toContain(`--bg:${THEMES.dracula.bg}`));
    html.classList.remove("dark");
    await waitFor(() => expect(svgStyle()).toContain(`--bg:${THEMES["nord-light"].bg}`));
  } finally {
    html.classList.toggle("dark", wasDark);
  }
});

it("clears the SVG and exposes the error when the diagram becomes invalid", () => {
  const [content, setContent] = createSignal(diagram);
  const { container } = render(() => <Mermaid content={content()} />);
  const wrapper = container.querySelector(".mermaid");

  expect(wrapper?.querySelector("svg")).toBeInTheDocument();

  setContent("not a diagram");
  flush();

  expect(wrapper?.getAttribute("data-error")).toBeTruthy();
  expect(wrapper).toBeEmptyDOMElement();

  setContent(diagram);
  flush();

  expect(wrapper).not.toHaveAttribute("data-error");
  expect(wrapper?.querySelector("svg")).toBeInTheDocument();
});
