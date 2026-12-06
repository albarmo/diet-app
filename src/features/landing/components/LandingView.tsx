import { Show, type Component } from 'solid-js';

import { useSettings } from '@/services/queries';
import CallToAction from './CallToAction';
import Hero from './Hero';
import HowItWorks from './HowItWorks';
import Marquee from './Marquee';
import PhaseCards from './PhaseCards';
import PhaseJourney from './PhaseJourney';

// The program content comes from Settings (CSV defaults), so edits in the app show here too.
const LandingView: Component = () => {
  const settings = useSettings();
  return (
    <Show when={settings.data} keyed>
      {(s) => (
        <>
          <Hero settings={s} />
          <Marquee />
          <PhaseJourney settings={s} />
          <PhaseCards settings={s} />
          <HowItWorks />
          <CallToAction />
        </>
      )}
    </Show>
  );
};

export default LandingView;
