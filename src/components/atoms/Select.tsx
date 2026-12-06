import { createUniqueId, splitProps, type Component, type JSX } from 'solid-js';

type Props = JSX.SelectHTMLAttributes<HTMLSelectElement> & { label: string };

const Select: Component<Props> = (props) => {
  const [local, rest] = splitProps(props, ['label', 'class', 'children']);
  const id = createUniqueId();
  return (
    <div class={local.class}>
      <label for={id} class="text-sm font-medium">{local.label}</label>
      <select id={id} {...rest} class="mt-1.5 block min-h-11 w-full rounded-md border border-control bg-surface px-3 py-2 text-base">
        {local.children}
      </select>
    </div>
  );
};

export default Select;
