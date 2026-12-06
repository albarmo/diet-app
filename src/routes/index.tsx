import type { Component } from 'solid-js';
import { Navigate, Route, Router } from '@solidjs/router';
import { locale } from '@/i18n';

import AppShell from '@/components/templates/AppShell';
import LandingLayout from '@/components/templates/LandingLayout';
import FoodPage from '@/pages/FoodPage';
import LandingPage from '@/pages/LandingPage';
import SettingsPage from '@/pages/SettingsPage';
import TodayPage from '@/pages/TodayPage';
import WeightPage from '@/pages/WeightPage';
import WorkoutPage from '@/pages/WorkoutPage';

const AppRoutes: Component = () => (
  <Router base={locale === 'id' ? '/id' : '/'}>
    <Route component={LandingLayout}>
      <Route path="/" component={LandingPage} />
    </Route>
    <Route path="/app" component={AppShell}>
      <Route path="/" component={TodayPage} />
      <Route path="/weight" component={WeightPage} />
      <Route path="/food" component={FoodPage} />
      <Route path="/workout" component={WorkoutPage} />
      <Route path="/settings" component={SettingsPage} />
    </Route>
    <Route path="*" component={() => <Navigate href="/" />} />
  </Router>
);

export default AppRoutes;
