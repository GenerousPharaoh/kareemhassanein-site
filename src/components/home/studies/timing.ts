// Model time for the project studies. The same mapping runs in the page
// and in the rendering worker, so both draw exactly the same pose.

/** Where a still was showing when the live model took over, and when. */
export type Arrival = { start: number; pose: number };

/** Clock progress with the pace of the scene. The opening has no clock yet,
 * so it measures from the moment the object starts to fly in. */
export type Timing =
  | { origin: number; duration: number; frozen?: undefined }
  | { origin?: undefined; duration: number; frozen: number };

export function progressAt(timing: Timing, now: number) {
  return timing.frozen ?? (now - timing.origin) / timing.duration;
}

// Every arrival starts at the beginning of its turn, including the first
// scene, which used to wait on its composed still and then leave it at rest.
const entry = 0;

/** A visible still continues from its own pose. Otherwise the turn starts
 * from rest only before the object is on screen. */
export function modelTime(p: number, arrival: Arrival | undefined) {
  const at = Math.max(0, p);
  if (!arrival) return entry + (1 - entry) * at;
  const { start, pose } = arrival;
  const from = entry + (1 - entry) * start;
  if (pose > from) return start < .999 ? pose + (1 - pose) * Math.max(0, at - start) / (1 - start) : pose;
  const blend = Math.max(0, 1 - (at - start) / .33);
  return entry + (1 - entry) * at + (pose - from) * blend * blend;
}

/** The pose to continue from when the clock changes. A handover within a
 * frame or two keeps the model's pace; after a pause it resumes where it stopped. */
export function continued(last: number, lastAt: number | undefined, now: number, timing: Timing) {
  const gap = lastAt === undefined ? Infinity : now - lastAt;
  if (timing.frozen !== undefined || !(gap >= 0 && gap < 60)) return last;
  return Math.min(1, last + gap / timing.duration);
}

/** True when the composed still has been on screen before the first frame. */
export function stillSeen(p: number, initial: boolean, flight: boolean) {
  return flight ? p > 0 : initial || p > .081;
}

/** Fewer samples on the next turn when frames keep arriving late. */
export function density(dpr: number, economical: boolean) {
  return economical ? Math.max(1.45, Math.min(dpr, 2.25)) : Math.max(1.8, Math.min(dpr * 1.15, 3));
}
export function pacing() {
  let last = 0, slow = 0, economical = false;
  return {
    begin(dpr: number) { last = 0; slow = 0; return density(dpr, economical); },
    frame(now: number) {
      const delta = now - last;
      last = now;
      if (delta > 200) return;
      if (delta > 30) slow = Math.min(12, slow + 1);
      else if (delta < 22) slow = Math.max(-30, slow - 1);
      if (slow >= 12) economical = true;
      if (slow <= -30) economical = false;
    },
  };
}

export function pixelWidth(width: number, scale: number) {
  return Math.max(5, Math.min(1550, Math.round(width * scale / 5) * 5));
}
