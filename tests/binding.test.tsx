import { render, screen } from "@solidjs/testing-library";
import { parseMarkdown } from "comark";
import { Markdown, MarkdownDocument } from "comark-solid";
import binding from "comark/plugins/binding";
import { createSignal, flush, Loading } from "solid-js";
import { expect, it } from "vite-plus/test";

import { Binding, If } from "../src/plugins/binding";

const options = { plugins: [binding()] };
const components = { Binding, If };

it("renders interpolations as plain text using the existing render scope", async () => {
  const parsed = await parseMarkdown(
    [
      "---\ntitle: Welcome\n---",
      '::div{title="Parent"}\n{{ frontmatter.title }} {{ meta.label }} {{ props.title }}: {{ data.name }}\n::',
      "{{ data.zero || guest }} / {{ data.active || guest }} / {{ data.missing || guest }}",
      "before-{{ missing.path }}-after",
    ].join("\n\n"),
    options,
  );
  const document = { ...parsed, meta: { ...parsed.meta, label: "from" } };
  const { container } = render(() => (
    <MarkdownDocument
      value={document}
      components={components}
      data={{ name: "<em>Ada</em>", zero: 0, active: false }}
    />
  ));

  expect(container).toHaveTextContent("Welcome from Parent: <em>Ada</em>");
  expect(container.querySelector("em")).toBeNull();
  expect(container).toHaveTextContent("0 / false / guest");
  expect(container).toHaveTextContent("before--after");
});

it("leaves interpolation syntax intact without the binding plugin", async () => {
  render(() => (
    <Loading fallback={null}>
      <Markdown value="Hello {{ data.name }}" components={components} data={{ name: "Ada" }} />
    </Loading>
  ));

  expect(await screen.findByText("Hello {{ data.name }}")).toBeInTheDocument();
});

it("renders an empty wrapper when the condition matches without default content", () => {
  const { container } = render(() => <If value={21} gte={18} as="section" slotElse="Minor" />);

  expect(container.innerHTML).toBe("<section></section>");
});

it.each([false, true])(
  "updates text and conditional slots with streaming=%s",
  async (streaming) => {
    const document = await parseMarkdown(
      '::if{:value="data.age" :gte="18" as="section"}\nAdult: {{ data.name }}\n#else\nMinor: {{ data.name }}\n::',
      options,
    );
    const [data, setData] = createSignal({ age: 17, name: "Ada" });
    const { container } = render(() => (
      <MarkdownDocument
        value={document}
        components={components}
        data={data()}
        streaming={streaming}
      />
    ));

    expect(container.querySelector("section")?.textContent).toBe("Minor: Ada");

    setData({ age: 18, name: "Grace" });
    flush();
    expect(container.querySelector("section")?.textContent).toBe("Adult: Grace");
    expect(screen.queryByText(/Minor:/)).toBeNull();

    setData({ age: 19, name: "Lin" });
    flush();
    expect(container.querySelector("section")?.textContent).toBe("Adult: Lin");
  },
);
