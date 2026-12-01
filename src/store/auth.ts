import { createSignal } from 'solid-js';

const NAME = 'session';
const MAX_AGE = 60 * 60 * 24 * 7;

const read = () => {
  const entry = document.cookie.split('; ').find((c) => c.startsWith(`${NAME}=`));
  return entry ? decodeURIComponent(entry.slice(NAME.length + 1)) : null;
};

const write = (value: string | null) => {
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${NAME}=${value ? encodeURIComponent(value) : ''}; Path=/; SameSite=Strict; Max-Age=${value ? MAX_AGE : 0}${secure}`;
};

const [token, setToken] = createSignal<string | null>(read());

export const auth = {
  token,
  isAuthenticated: () => token() !== null,
  login: (value: string) => {
    write(value);
    setToken(value);
  },
  logout: () => {
    write(null);
    setToken(null);
  },
};
