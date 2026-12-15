// All the pieces share a 720 x 480 drawing. Positions are a function of
// scroll alone, including the pencil tip and the enlarged view in the lens.
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const phase = (t: number, a: number, b: number) => {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const travel = (x: number, y: number, scale = 1) =>
  `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(4)})`;
const turn = (angle: number, x = 0, y = 0) => ` rotate(${angle.toFixed(2)} ${x} ${y})`;

export const penProgress = (t: number) => phase(t, .42, .98);
export const erase = (t: number) => phase(t, 1.02, 1.31);

export function drawingAt(t: number, tip = { x: 548, y: 358 }, gutter = 0) {
  const design = phase(t, .02, .81);
  const revise = phase(t, 1.04, 1.94);
  const confirm = phase(t, 2.08, 2.84);
  const layers = design * (1 - revise);
  const swap = phase(t, 1.18, 1.86);
  const lift = Math.sin(Math.PI * swap);

  // Circle the appointment times, then follow them up the page.
  const penIn = phase(t, .21, .42);
  const penOut = phase(t, 1.08, 1.68);

  // Open the booking calendar from the selected slot on the phone.
  const open = phase(t, 2.08, 2.74);
  const phoneIn = phase(t, 1.31, 1.98);
  const phoneOut = phase(t, 2.28, 2.85);
  const select = phase(t, 1.79, 2);
  const check = phase(t, 2.1, 2.79);

  const scan = phase(t, -.99, -.16);
  const leave = phase(t, .02, .48);
  const returnLens = phase(t, 2.45, 2.99);
  const lensX = 210 + 257 * scan + 404 * leave - 430 * returnLens + gutter * (leave - returnLens);
  const lensY = 246 - 37 * scan + 94 * leave - 26 * returnLens + 48 * Math.sin(Math.PI * leave + Math.PI * returnLens);
  const magnification = mix(1.52, 1.64, returnLens);

  return {
    desktop: travel(90 - design * 50 - revise * 12 - (550 + gutter) * confirm, 52 - design * 20 + revise * 58 + 65 * confirm,
      1 - .04 * design - .15 * revise - .12 * confirm),
    print: travel(54 * layers, 54 + 8 * layers + 70 * phase(t, 1.24, 1.89)) + turn(-3 * layers, 270, 99),
    lines: travel(32 * layers, 252 + 19 * layers + 70 * phase(t, 1.11, 1.75)) + turn(-1.4 * layers, 270, 26),
    times: travel(74 * layers + 66 * lift, 306 + 35 * layers - 252 * swap, 1 + .05 * lift) + turn(-4 * lift, 270, 35),
    pencil: travel(tip.x + (370 + gutter) * (1 - penIn) - 30 * penOut, tip.y - 515 * penOut)
      + turn(-75 + 12 * Math.sin(Math.PI * penProgress(t)) + 22 * (1 - penIn) - 12 * penOut),
    phone: travel(792 - 329 * phoneIn + 350 * phoneOut + gutter * (1 - phoneIn + phoneOut),
      240 - 202 * phoneIn - 48 * Math.sin(Math.PI * phoneIn) + 134 * phoneOut)
      + turn(12 * (1 - phoneIn) + 10 * phoneOut, 106, 202),
    calendar: travel(569 - 232 * open, 186 + 54 * open + 92 * Math.sin(open * Math.PI), open)
      + turn(-17 * (1 - open)),
    backing: turn(-7 * phase(t, 2.32, 2.83)),
    tick: travel(569 - 128 * check, 186 + 91 * check - 55 * Math.sin(Math.PI * check),
      .68 * select + .32 * check + .15 * Math.sin(Math.PI * check)),
    lens: travel(lensX, lensY),
    handle: turn(-38 - 17 * scan + 12 * Math.sin(Math.PI * leave) + 5 * returnLens),
    zoom: travel(-lensX * magnification, -lensY * magnification, magnification),
  };
}

export type Part = keyof ReturnType<typeof drawingAt>;
// The server has no viewport measurement. Park the tools outside even a wide tablet.
export const initialDrawing = drawingAt(0, undefined, 1600);
