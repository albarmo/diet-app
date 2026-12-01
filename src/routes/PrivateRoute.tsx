import { Show, type Component } from 'solid-js';
import { Navigate, type RouteSectionProps } from '@solidjs/router';

import { auth } from '@/store/auth';

const PrivateRoute: Component<RouteSectionProps> = (props) => (
  <Show when={auth.isAuthenticated()} fallback={<Navigate href="/login" />}>
    {props.children}
  </Show>
);

export default PrivateRoute;
