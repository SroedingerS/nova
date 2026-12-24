export function advanceFlight(
  phase: number,
  speed: number,
  scrollSpeed: number,
  dt: number,
  width: number,
  height: number,
) {
  const seconds = Math.min(0.034, Math.max(0, dt));
  const rx = Math.min(730, width * 0.356),
    ry = Math.min(355, height * 0.288);
  const limit = Math.min(1.12, 530 / Math.max(rx, ry));
  const target =
    limit * (0.48 + 0.52 * Math.min(1, Math.abs(scrollSpeed) / 1350));
  const velocity = Math.min(
    limit,
    speed + (target - speed) * (1 - Math.exp(-seconds * 4)),
  );
  return { phase: phase + seconds * velocity, speed: velocity, rx, ry };
}
