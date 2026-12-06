import { createSignal, Show, type Component } from 'solid-js';

import type { Loop } from '@/lib/media';
import RhythmLines from './RhythmLines';

type Props = { src: string; loop?: Loop; class?: string };

const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Decorative photo (or silent looping video with the photo as poster), always aria-hidden.
 * Until the file exists it shows a navy gradient with the brand lines, never a broken image.
 * `class` replaces the default `relative`, so pass a position (e.g. `absolute inset-0`) with it.
 */
const Photo: Component<Props> = (props) => {
  const [loaded, setLoaded] = createSignal(false);
  const [failed, setFailed] = createSignal(false);
  const [playing, setPlaying] = createSignal(false);
  return (
    <div aria-hidden="true" class={`overflow-hidden bg-linear-to-br from-navy to-[#173a5c] ${props.class ?? 'relative'}`}>
      <RhythmLines class="absolute -right-10 -bottom-12 size-56 text-white opacity-10" />
      <Show when={!failed()}>
        <img
          src={props.src}
          alt=""
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          class={`absolute inset-0 size-full object-cover transition-opacity duration-300 ease-out ${loaded() ? 'opacity-100' : 'opacity-0'}`}
        />
      </Show>
      {/* Reduced motion: the still photo only. A video stays invisible until it has a frame, so a missing file never covers the photo. */}
      <Show when={props.loop && !reduce()}>
        <video
          autoplay
          muted
          loop
          playsinline
          onLoadedData={() => setPlaying(true)}
          class={`absolute inset-0 size-full object-cover transition-opacity duration-300 ease-out ${playing() ? 'opacity-100' : 'opacity-0'}`}
        >
          <source src={props.loop!.webm} type="video/webm" />
          <source src={props.loop!.mp4} type="video/mp4" />
        </video>
      </Show>
    </div>
  );
};

export default Photo;
