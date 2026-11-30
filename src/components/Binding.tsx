import type { Component } from "solid-js";

export interface BindingProps {
  value?: unknown;
  defaultValue?: string;
}

export const Binding: Component<BindingProps> = (props) => {
  const text = () => {
    const { value, defaultValue } = props;
    // oxlint-disable-next-line typescript/no-base-to-string -- Match Comark's React adapter.
    return value == null ? (defaultValue ?? "") : String(value);
  };

  return <>{text()}</>;
};
