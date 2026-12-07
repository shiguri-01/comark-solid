import mermaid from "@comark/plugin-beautiful-mermaid";
import { renderToString } from "@solidjs/web";
import { THEMES } from "beautiful-mermaid";
import { parseMarkdown } from "comark";
import { MarkdownDocument } from "comark-solid";
import { expect, it } from "vite-plus/test";

import { Mermaid } from "../../src/plugins/mermaid";

it("renders the Mermaid wrapper and SVG in the default light theme on the server", async () => {
  const value = await parseMarkdown("```mermaid {.custom}\ngraph TD\n  A --> B\n```", {
    plugins: [mermaid({ themeDark: "dracula" })],
  });
  const html = renderToString(() => <MarkdownDocument value={value} components={{ Mermaid }} />);

  expect(html).toContain('class="mermaid custom"');
  expect(html).toContain("width:100%");
  expect(html).toContain("height:auto");
  expect(html).toContain("><svg");
  expect(html).toContain(`--bg:${THEMES["tokyo-night-light"].bg}`);
  expect(html).not.toContain("data-error");
});
