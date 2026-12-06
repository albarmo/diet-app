import type { Component } from 'solid-js';
import { Navigate, Route, Router } from '@solidjs/router';
import { locale } from '@/i18n';

import AppShell from '@/components/templates/AppShell';
import ActivityPage from '@/pages/ActivityPage';
import FoodPage from '@/pages/FoodPage';
import RecordPage from '@/pages/RecordPage';
import StrengthPage from '@/pages/StrengthPage';
import StrengthPlayPage from '@/pages/StrengthPlayPage';
import SettingsPage from '@/pages/SettingsPage';
import SettingsSectionPage from '@/pages/SettingsSectionPage';
import TodayPage from '@/pages/TodayPage';
import WeightPage from '@/pages/WeightPage';
import WorkoutPage from '@/pages/WorkoutPage';

const AppRoutes: Component = () => (
  <Router base={locale === 'id' ? '/id' : '/'}>
    {/* Full screen, outside the shell: no tab bar while recording or training. */}
    <Route path="/app/workout/record" component={RecordPage} />
    <Route path="/app/workout/strength" component={StrengthPage} />
    <Route path="/app/workout/strength/play" component={StrengthPlayPage} />
    <Route path="/app" component={AppShell}>
      <Route path="/" component={TodayPage} />
      <Route path="/weight" component={WeightPage} />
      <Route path="/food" component={FoodPage} />
      <Route path="/workout" component={WorkoutPage} />
      <Route path="/workout/activity/:id" component={ActivityPage} />
      <Route path="/settings" component={SettingsPage} />
      <Route path="/settings/:section" component={SettingsSectionPage} />
    </Route>
    <Route path="*" component={() => <Navigate href="/app" />} />
  </Router>
);

export default AppRoutes;
