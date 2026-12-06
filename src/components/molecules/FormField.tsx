import { splitProps, type Component, type ComponentProps } from 'solid-js';

import Input from '@/components/atoms/Input';
import { tk } from '@/i18n';

// Structural slice of a TanStack Form field, so this molecule doesn't depend on form generics.
type FieldLike = {
  name: string;
  state: { value: unknown; meta: { errors: unknown[]; isTouched: boolean } };
  handleChange: (value: string) => void;
  handleBlur: () => void;
};

type Props = Omit<ComponentProps<typeof Input>, 'value' | 'onInput' | 'onBlur' | 'name' | 'error'> & { field: () => FieldLike };

// Schema messages are i18n keys (services/schema.ts).
const firstError = (f: FieldLike) => {
  if (!f.state.meta.isTouched) return undefined;
  const e = f.state.meta.errors.find(Boolean);
  const msg = typeof e === 'string' ? e : (e as { message?: string } | undefined)?.message;
  return msg ? tk(msg) : undefined;
};

const FormField: Component<Props> = (props) => {
  const [local, rest] = splitProps(props, ['field']);
  return (
    <Input
      {...rest}
      name={local.field().name}
      value={String(local.field().state.value ?? '')}
      onInput={(e) => local.field().handleChange(e.currentTarget.value)}
      onBlur={() => local.field().handleBlur()}
      error={firstError(local.field())}
    />
  );
};

export default FormField;
