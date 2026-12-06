import { createSignal, Show, type Component } from 'solid-js';

import RhythmLines from './RhythmLines';

type Props = { src: string; loop?: string; class?: string };

const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Decorative photo, optionally with an animated GIF loop drawn over it once loaded; always aria-hidden.
 * Until the file exists it shows a dark gradient with the brand lines, never a broken image.
 * `class` replaces the default `relative`, so pass a position (e.g. `absolute inset-0`) with it.
 */
const Photo: Component<Props> = (props) => {
  const [loaded, setLoaded] = createSignal(false);
  const [failed, setFailed] = createSignal(false);
  const [playing, setPlaying] = createSignal(false);
  return (
    <div aria-hidden="true" class={`overflow-hidden bg-linear-to-br from-ink to-[#2a2a30] ${props.class ?? 'relative'}`}>
      <RhythmLines class="absolute -right-10 -bottom-12 size-56 text-white opacity-10" />
      <Show when={!failed()}>
        <img
          src={props.src}
          alt=""
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          // Once the loop plays, the still drops out at once: the two are framed differently, so a crossfade shows a double image.
          class={`absolute inset-0 size-full object-cover ${playing() ? 'opacity-0' : `transition-opacity duration-300 ease-out ${loaded() ? 'opacity-100' : 'opacity-0'}`}`}
        />
      </Show>
      {/* Reduced motion: the still photo only. The loop stays invisible until it loads, so a missing file never covers the photo. */}
      <Show when={props.loop && !reduce()}>
        <img
          src={props.loop}
          alt=""
          loading="lazy"
          decoding="async"
          onLoad={() => setPlaying(true)}
          class={`absolute inset-0 size-full object-cover transition-opacity duration-300 ease-out ${playing() ? 'opacity-100' : 'opacity-0'}`}
        />
      </Show>
    </div>
  );
};

export default Photo;
