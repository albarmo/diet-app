import { createSignal, Show, type Component } from 'solid-js';
import { useNavigate } from '@solidjs/router';

import Button from '@/components/atoms/Button';
import Input from '@/components/atoms/Input';
import { t } from '@/i18n';
import { api } from '@/services/api';
import { auth } from '@/store/auth';

const LoginForm: Component = () => {
  const navigate = useNavigate();
  const [busy, setBusy] = createSignal(false);
  const [failed, setFailed] = createSignal(false);

  const submit = async (e: SubmitEvent) => {
    e.preventDefault();
    if (busy()) return;
    const form = new FormData(e.currentTarget as HTMLFormElement);
    setBusy(true);
    setFailed(false);
    try {
      const { token } = await api.post<{ token: string }>('/auth/login', {
        email: form.get('email'),
        password: form.get('password'),
      });
      auth.login(token);
      navigate('/dashboard');
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} class="mx-auto flex max-w-sm flex-col gap-4 px-4 py-24">
      <h1 class="text-2xl font-bold">{t('auth.heading')}</h1>
      <Input name="email" type="email" label={t('auth.email')} autocomplete="email" required />
      <Input name="password" type="password" label={t('auth.password')} autocomplete="current-password" required />
      <Show when={failed()}>
        <p role="alert" class="text-sm text-danger">{t('auth.failed')}</p>
      </Show>
      <Button type="submit" disabled={busy()}>
        {busy() ? t('auth.submitting') : t('auth.submit')}
      </Button>
    </form>
  );
};

export default LoginForm;
