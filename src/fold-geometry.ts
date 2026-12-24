// Reflect the reverse side about the moving crease x + slope*y = edge.
// Both corners of the visible face and reverse meet on the very same line.
export function foldGeometry(t: number, w: number, h: number) {
  const curl = Math.sin(Math.PI * t);
  const edge = w * (1 - t + 0.142 * curl);
  const bottom = w * (1 - t - 0.142 * curl);
  const slope = (edge - bottom) / Math.max(1, h);
  const k = 2 / (1 + slope * slope);
  const angle = Math.PI / 2 + Math.atan(slope) + "rad";
  const at = (w * (1 - t)) / Math.hypot(1, slope);
  const stop = (dx: number) => at + dx + "px";
  return {
    front: "polygon(0 0," + edge + "px 0," + bottom + "px 100%,0 100%)",
    back: "polygon(" + edge + "px 0,100% 0,100% 100%," + bottom + "px 100%)",
    transform:
      "matrix(" +
      [
        1 - k,
        -k * slope,
        -k * slope,
        1 - k * slope * slope,
        k * edge,
        k * slope * edge,
      ].join(",") +
      ")",
    strength: Math.min(1, curl * 4),
    shadow:
      "linear-gradient(" +
      angle +
      ", transparent " +
      stop(-2) +
      ", rgba(30,13,3,.44) " +
      stop(0) +
      ", rgba(26,12,4,.09) " +
      stop(27) +
      ", transparent " +
      stop(66) +
      ")",
    light:
      "linear-gradient(" +
      angle +
      ",#33190144 " +
      stop(0) +
      ", #fff6cf44 " +
      stop(9) +
      ", #fff6cf12 " +
      stop(24) +
      ", #55230314 " +
      stop(62) +
      ", #441b0025 100%),var(--paper)",
  };
}
