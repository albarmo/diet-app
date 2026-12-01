import type { Component } from 'solid-js';
import { Route, Router } from '@solidjs/router';
import { locale } from '@/i18n';

import MainLayout from '@/components/templates/MainLayout';
import DashboardPage from '@/pages/DashboardPage';
import HomePage from '@/pages/HomePage';
import LoginPage from '@/pages/LoginPage';
import PrivateRoute from '@/routes/PrivateRoute';

const AppRoutes: Component = () => (
  <Router root={MainLayout} base={locale === 'id' ? '/id' : '/'}>
    <Route path="/" component={HomePage} />
    <Route path="/login" component={LoginPage} />
    <Route component={PrivateRoute}>
      <Route path="/dashboard" component={DashboardPage} />
    </Route>
  </Router>
);

export default AppRoutes;
