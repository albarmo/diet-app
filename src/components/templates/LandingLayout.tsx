import type { Component } from 'solid-js';
import type { RouteSectionProps } from '@solidjs/router';

import Footer from '@/components/organisms/Footer';
import Navbar from '@/components/organisms/Navbar';

const LandingLayout: Component<RouteSectionProps> = (props) => (
  <div class="flex min-h-dvh flex-col overflow-x-clip">
    <Navbar />
    <main class="flex-1">{props.children}</main>
    <Footer />
  </div>
);

export default LandingLayout;
