import { createEffect, For, onCleanup, onMount, type Component } from 'solid-js';

import { WEIGHT_MAX, WEIGHT_MIN } from '../schema';

// One tick is 0.1 kg and 10px wide, so 1 kg is 100px (the tick background in index.css uses the same sizes).
const TICK = 10;
const toPx = (kg: number) => Math.round((kg - WEIGHT_MIN) * 10) * TICK;
const toKg = (px: number) => Math.min(WEIGHT_MAX, Math.round(px / TICK + WEIGHT_MIN * 10) / 10);
const LABELS = Array.from({ length: WEIGHT_MAX - WEIGHT_MIN + 1 }, (_, i) => WEIGHT_MIN + i);

/**
 * Swipeable weight ruler on native scrolling, so phones get their own momentum.
 * Hidden from assistive tech: the number field and the ± buttons next to it do the same job.
 */
const WeightRuler: Component<{ value?: number; onChange: (kg: number) => void }> = (props) => {
  let el!: HTMLDivElement;
  let drag: { x: number; left: number } | undefined;
  let shown: number | undefined; // what the ruler points at; a late scroll event for the same tick must not overwrite typing

  // Only moves when the ruler shows another value, so it never fights a swipe that is still running.
  const follow = () => {
    if (props.value === undefined) return;
    shown = props.value;
    if (toKg(el.scrollLeft) !== shown) el.scrollLeft = toPx(shown);
  };
  createEffect(follow);
  // Inside a closed dialog there is nothing to scroll yet: place it once it gets a size.
  onMount(() => {
    const seen = new ResizeObserver(follow);
    seen.observe(el);
    onCleanup(() => seen.disconnect());
  });

  return (
    <div class="relative" aria-hidden="true">
      <div
        ref={el}
        tabindex="-1"
        class="weight-ruler cursor-grab overflow-x-scroll overscroll-x-contain select-none active:cursor-grabbing"
        onScroll={() => {
          const kg = toKg(el.scrollLeft);
          if (!el.clientWidth || kg === shown) return;
          shown = kg;
          props.onChange(kg);
        }}
        // Rest on a tick, not between two.
        on:scrollend={() => !drag && (el.scrollLeft = toPx(toKg(el.scrollLeft)))}
        // Touch scrolls natively; a mouse has to drag.
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse' || e.button) return;
          drag = { x: e.clientX, left: el.scrollLeft };
          el.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => drag && (el.scrollLeft = drag.left - (e.clientX - drag.x))}
        onLostPointerCapture={() => {
          drag = undefined;
          el.scrollLeft = toPx(toKg(el.scrollLeft));
        }}
      >
        <div class="box-content h-16 px-[50%]" style={{ width: `${toPx(WEIGHT_MAX)}px` }}>
          <div class="weight-ticks relative h-full">
            <For each={LABELS}>
              {(kg) => (
                <span class="tabular absolute top-10 -translate-x-1/2 text-sm text-muted" style={{ left: `${toPx(kg)}px` }}>
                  {kg}
                </span>
              )}
            </For>
          </div>
        </div>
      </div>
      <span class="pointer-events-none absolute top-0 left-1/2 h-10 w-1 -translate-x-1/2 rounded-full bg-chart-actual" />
    </div>
  );
};

export default WeightRuler;
