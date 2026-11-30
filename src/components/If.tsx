import { dynamic, type JSX } from "@solidjs/web";
import { resolveIfWrapper, shouldRenderIf, type IfProps } from "comark/plugins/binding";
import { createMemo, Show, type Component } from "solid-js";

export interface IfComponentProps extends IfProps {
  children?: JSX.Element;
  slotElse?: JSX.Element;
}

export const If: Component<IfComponentProps> = (props) => {
  const matches = createMemo(() => shouldRenderIf(props));
  const branch = () => (matches() ? props.children : props.slotElse);
  const wrapper = createMemo(() => resolveIfWrapper(props.as));
  const Wrapper = dynamic(wrapper);

  return (
    <Show when={matches() || props.slotElse !== undefined}>
      <Show when={wrapper()} fallback={branch()}>
        <Wrapper>{branch()}</Wrapper>
      </Show>
    </Show>
  );
};
