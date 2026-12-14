// A tilted model needs spare samples for the final rotation and scaling.
// Keep the target stable within a turn. Repeated canvas reallocations made
// fine edges change weight, especially at fractional browser zoom.
export function sampling() {
  let last = 0;
  let slow = 0;
  let economical = false;
  return {
    begin() {
      last = 0;
      slow = 0;
      const dpr = window.devicePixelRatio || 1;
      return economical
        ? Math.max(1.45, Math.min(dpr, 2.25))
        : Math.max(1.8, Math.min(dpr * 1.15, 3));
    },
    frame(now: number) {
      const delta = now - last;
      last = now;
      if (delta > 200) return;
      // Drop only the extra samples on the following turn if the GPU
      // consistently misses frames. Restore them after a smooth run.
      if (delta > 30) slow = Math.min(12, slow + 1);
      else if (delta < 22) slow = Math.max(-30, slow - 1);
      if (slow >= 12) economical = true;
      if (slow <= -30) economical = false;
    },
  };
}
