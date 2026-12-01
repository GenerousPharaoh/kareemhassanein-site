// Three cubic sections give each step a route that can be interpolated with its neighbours.
const routes = [
  [22, 103, 20, 150, 82, 166, 132, 165, 176, 162, 157, 203, 201, 207, 245, 221, 347, 269, 420, 208],
  [44, 48, 20, 91, 58, 106, 100, 106, 155, 106, 348, 99, 376, 126, 419, 171, 353, 237, 395, 252],
  [26, 76, 4, 139, 56, 250, 132, 261, 198, 271, 289, 264, 335, 272, 390, 282, 424, 243, 411, 179],
  [29, 170, 43, 236, 101, 233, 153, 203, 175, 194, 190, 207, 215, 189, 235, 174, 255, 196, 276, 169],
];

type Point = readonly [number, number];
const lerp = (start: number, end: number, amount: number) => start + (end - start) * amount;
const between = (a: Point, b: Point, t: number): Point => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const pair = ([x, y]: Point) => `${x.toFixed(2)} ${y.toFixed(2)}`;
const cubic = (a: Point, b: Point, c: Point) => `C${pair(a)} ${pair(b)} ${pair(c)}`;

/** Split the current cubic at the marker, so the stroke and its leading point share a coordinate. */
export function processTrace(from: number, to: number, blend: number, progress: number) {
  const route = routes[from].map((value, i) => lerp(value, routes[to][i], blend));
  const point = (i: number): Point => [route[i], route[i + 1]];
  const position = Math.min(3, Math.max(0, progress * 3));
  const start = `M${pair(point(0))}`;
  let guide = start;
  let trace = start;
  let marker = point(0);

  for (let i = 0; i < 3; i++) {
    const offset = i * 6;
    const a = point(offset + 2);
    const b = point(offset + 4);
    const end = point(offset + 6);
    const curve = cubic(a, b, end);
    guide += curve;
    const t = position - i;
    if (t >= 1) {
      trace += curve;
      marker = end;
    } else if (t > 0) {
      const ab = between(point(offset), a, t);
      const bc = between(a, b, t);
      const cd = between(b, end, t);
      const abc = between(ab, bc, t);
      marker = between(abc, between(bc, cd, t), t);
      trace += cubic(ab, abc, marker);
    }
  }

  return {guide, trace, marker};
}
