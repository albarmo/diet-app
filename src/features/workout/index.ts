import { lazy } from 'solid-js';

export { default as WorkoutView } from './components/WorkoutView';
// Lazy: these load Leaflet, which the rest of the app doesn't need.
export const RecordView = lazy(() => import('./components/RecordView'));
export const ActivityDetail = lazy(() => import('./components/ActivityDetail'));
export const StrengthDetail = lazy(() => import('./components/StrengthDetail'));
export const StrengthPlayer = lazy(() => import('./components/StrengthPlayer'));
