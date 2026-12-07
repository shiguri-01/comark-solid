import math from "@comark/plugin-katex";
import { isServer, renderToStream, renderToString } from "@solidjs/web";
import { parseMarkdown } from "comark";
import { Markdown, MarkdownDocument } from "comark-solid";
import binding from "comark/plugins/binding";
import { Loading } from "solid-js";
import { expect, it } from "vite-plus/test";

import { Binding, If } from "../../src/plugins/binding";
import { Math } from "../../src/plugins/math";

function withoutHydrationKeys(html: string) {
  return html.replace(/ _hk=[a-z0-9]+/gi, "");
}

it("renders inline and block math HTML and the error placeholder on the server", async () => {
  const document = await parseMarkdown("$x^2$ and $\\frac{$\n\n$$E = mc^2$$", {
    plugins: [math()],
  });
  const html = withoutHydrationKeys(
    renderToString(() => <MarkdownDocument value={document} components={{ Math }} />),
  );

  expect(html).toContain('<span class="math inline"><span class="katex">');
  expect(html).toContain('<div class="math block"><span class="katex-display">');
  expect(html).toContain('<span class="math inline">...</span>');
});

it("renders a parsed document through the package's Solid export", async () => {
  expect(isServer).toBe(true);
  const document = await parseMarkdown("# Parsed title\n\nBody with **bold** text.");

  const html = renderToString(() => <MarkdownDocument value={document} />);

  expect(withoutHydrationKeys(html)).toMatchInlineSnapshot(
    `"<div class="comark-content"><h1 id="parsed-title">Parsed title</h1><p>Body with <strong>bold</strong> text.</p></div>"`,
  );
});

it("parses Markdown and renders the resolved HTML on the server", async () => {
  const html = await renderToStream(
    () => (
      <Loading fallback={<p>Parsing</p>}>
        <Markdown value="# Streamed title" />
      </Loading>
    ),
    { noScripts: true },
  );

  expect(withoutHydrationKeys(html)).toMatchInlineSnapshot(
    `"<div class="comark-content"><h1 id="streamed-title">Streamed title</h1></div>"`,
  );
});

it("escapes bindings and renders only the selected conditional branch on the server", async () => {
  const document = await parseMarkdown(
    [
      "Hello {{ data.name || guest }}!",
      '::if{:value="data.age" :gte="18" as="section"}\nAdult\n#else\nMinor\n::',
      '::if{:value="data.age" :lt="10" as="aside"}\nHidden\n::',
    ].join("\n\n"),
    { plugins: [binding()] },
  );
  const html = renderToString(() => (
    <MarkdownDocument
      value={document}
      components={{ Binding, If }}
      data={{ name: "<Ada>", age: 17 }}
    />
  ));

  expect(withoutHydrationKeys(html)).toBe(
    '<div class="comark-content"><p>Hello &lt;Ada>!</p><section>Minor</section></div>',
  );
});

it("rejects a wrapper outside Comark's allowed tags", async () => {
  const document = await parseMarkdown('::if{:value="true" as="button"}\nShown\n::');

  expect(() =>
    renderToString(() => <MarkdownDocument value={document} components={{ If }} />),
  ).toThrow("Unsupported If wrapper tag: button");
});

it("skips inactive conditional content and its wrapper on the server", async () => {
  const document = await parseMarkdown('::if{:value="false" as="button"}\n:probe\n::');
  const Probe = () => {
    throw new Error("Inactive component rendered");
  };

  const html = renderToString(() => (
    <MarkdownDocument value={document} components={{ If, Probe }} />
  ));

  expect(withoutHydrationKeys(html)).toBe('<div class="comark-content"></div>');
});
