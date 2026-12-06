import type { Component } from 'solid-js';
import { Navigate, Route, Router } from '@solidjs/router';
import { locale } from '@/i18n';

import AppShell from '@/components/templates/AppShell';
import FoodPage from '@/pages/FoodPage';
import SettingsPage from '@/pages/SettingsPage';
import TodayPage from '@/pages/TodayPage';
import WeightPage from '@/pages/WeightPage';
import WorkoutPage from '@/pages/WorkoutPage';

const AppRoutes: Component = () => (
  <Router base={locale === 'id' ? '/id' : '/'}>
    <Route path="/app" component={AppShell}>
      <Route path="/" component={TodayPage} />
      <Route path="/weight" component={WeightPage} />
      <Route path="/food" component={FoodPage} />
      <Route path="/workout" component={WorkoutPage} />
      <Route path="/settings" component={SettingsPage} />
    </Route>
    <Route path="*" component={() => <Navigate href="/app" />} />
  </Router>
);

export default AppRoutes;
