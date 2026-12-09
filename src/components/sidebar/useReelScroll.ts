import { useEffect, type RefObject } from 'react';

/** Reel speed, in pixels per second: slow enough to read while it moves. */
const SPEED = 24;

/** The reel waits this long after the last touch before it starts moving again. */
const IDLE_MS = 5000;

/**
 * Turns a list into a slowly rolling reel while nobody touches the screen, to show
 * that it holds more than what fits. Any touch stops it at once, so a visitor never
 * has to tap a moving target. The list is rendered twice: when the first copy has
 * scrolled out, the position jumps back by one copy, which looks the same.
 *
 * @param listRef - The scrolling container (it must be the offset parent of both copies).
 * @param secondCopyRef - The start of the second copy.
 */
export function useReelScroll(
  listRef: RefObject<HTMLElement | null>,
  secondCopyRef: RefObject<HTMLElement | null>,
  enabled: boolean,
) {
  useEffect(() => {
    const list = listRef.current;
    const secondCopy = secondCopyRef.current;
    if (!enabled || !list || !secondCopy) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    let last = performance.now();
    let lastTouch = last;
    // Kept as a float: the browser rounds scrollTop, and the steps are under a pixel
    let position = list.scrollTop;

    const onTouch = () => {
      lastTouch = performance.now();
    };
    // A visitor's own scrolling moves the reel to where they left it
    const onScroll = () => {
      if (Math.abs(list.scrollTop - position) > 1) position = list.scrollTop;
    };

    const tick = (now: number) => {
      const elapsed = now - last;
      last = now;
      if (now - lastTouch > IDLE_MS) {
        const firstCopy = list.firstElementChild as HTMLElement | null;
        const period = secondCopy.offsetTop - (firstCopy?.offsetTop ?? 0);
        position += (SPEED * elapsed) / 1000;
        if (period > 0 && position >= period) position -= period;
        list.scrollTop = position;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    window.addEventListener('touchstart', onTouch, { capture: true, passive: true });
    window.addEventListener('pointerdown', onTouch, { capture: true, passive: true });
    window.addEventListener('wheel', onTouch, { capture: true, passive: true });
    list.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('touchstart', onTouch, { capture: true });
      window.removeEventListener('pointerdown', onTouch, { capture: true });
      window.removeEventListener('wheel', onTouch, { capture: true });
      list.removeEventListener('scroll', onScroll);
    };
  }, [listRef, secondCopyRef, enabled]);
}
