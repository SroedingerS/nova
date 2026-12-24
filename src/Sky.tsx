import { useEffect, useRef } from "react";

// Coordinates are fractions of the illustration, including its cropped margins.
export default function Sky({
  scene,
  paused,
}: {
  scene: number;
  paused: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current,
      ctx = c?.getContext("2d");
    if (!c || !ctx || paused) return;
    const stage = c.closest("section")!;
    let w = 0,
      h = 0,
      frame = 0,
      last = 0,
      time = 0,
      visible = false;
    const stars = Array.from({ length: 165 }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: Math.random(),
      phase: Math.random() * 6.28,
    }));
    const motes: {
      x: number;
      y: number;
      born: number;
      vx: number;
      vy: number;
    }[] = [];
    function move(e: PointerEvent) {
      if (e.pointerType !== "mouse" || !visible) return;
      const bounds = c!.getBoundingClientRect(),
        x = e.clientX - bounds.left,
        y = e.clientY - bounds.top;
      const prev = motes.at(-1);
      if (prev && Math.hypot(prev.x - x, prev.y - y) < 9) return;
      if (x < w * 0.38 || y < 0 || y > h) return;
      if (motes.length >= 32) motes.shift();
      motes.push({
        x,
        y,
        born: time,
        vx: Math.random() * 32 - 16,
        vy: Math.random() * 44 + 12,
      });
    }
    const size = new ResizeObserver(() => {
      w = c.clientWidth;
      h = c.clientHeight;
      const scale = Math.min(1.5, devicePixelRatio, 2100 / Math.max(w, 1));
      c.width = w * scale;
      c.height = h * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    });
    function draw(ms: number) {
      frame = requestAnimationFrame(draw);
      if (ms - last < 30 || !w) return;
      time += Math.min(0.05, (ms - last) / 1000);
      last = ms;
      const t = time;
      ctx!.clearRect(0, 0, w, h);
      const g = ctx!;
      g.globalCompositeOperation = "lighter";
      function fleck(
        x: number,
        y: number,
        r: number,
        a: number,
        tint = "#ffd994",
      ) {
        g.globalAlpha = Math.max(0, Math.min(a, 1));
        g.fillStyle = tint;
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
        if (r > 1.45) {
          g.globalAlpha *= 0.45;
          g.fillRect(x - 0.45, y - r * 3, 0.9, r * 6);
          g.fillRect(x - r * 2.3, y - 0.45, r * 4.6, 0.9);
        }
      }
      for (const { x, y, z, phase } of stars) {
        const pulse = (1 + Math.sin(phase + t * (0.9 + z))) / 2;
        if (scene === 2) {
          // Dry snow swept past the train, embers carried up from its chimney.
          fleck(
            ((x + t * 0.021 * z) % 1) * w,
            ((y + t * (0.025 + 0.056 * z)) % 1) * h,
            z * 1.7 + 0.2,
            0.22 + 0.45 * pulse,
            "#c5ecff",
          );
          if (x < 0.3) {
            const f = (y + t * 0.18) % 1;
            fleck(
              (0.665 + f * (0.32 + x)) * w,
              (0.246 - f * (0.09 + 0.24 * z) + 0.017 * Math.cos(t + phase)) * h,
              z * 1.7,
              0.95 * (1 - f),
            );
          }
        } else {
          if (y < 0.46)
            fleck(
              x * w,
              y * h,
              0.4 + z * pulse * 1.45,
              pulse * 0.71,
              z > 0.45 ? "#fff3d9" : "#87dfff",
            );
          if (scene === 0) {
            const f = (x + t * 0.025) % 1;
            const xx = 0.645 + 0.31 * Math.sin(f * 2.2);
            const yy =
              0.54 -
              0.48 * f * f +
              0.065 * Math.sin(f * 4.4) +
              (y - 0.5) * (0.055 + 0.038 * Math.cos(7 * f));
            fleck(
              xx * w,
              yy * h,
              0.4 + z * 1.35,
              Math.sin(f * Math.PI) * pulse * 0.82,
            );
            if (y > 0.76) {
              g.globalAlpha = 0.4 * pulse;
              g.fillStyle = z > 0.45 ? "#56c6ef" : "#ffb451";
              g.fillRect(
                (0.42 + x * 0.45) * w,
                (y * 0.68 + 0.24) * h,
                2 + z * 13 * pulse,
                0.9,
              );
            }
          } else {
            const f = (y + t * (0.012 + z * 0.029)) % 1;
            fleck(
              (0.43 + 0.56 * x + 0.02 * Math.sin(phase + t)) * w,
              (1 - f) * h,
              0.45 + z * 1.4,
              pulse * 0.75,
            );
            if (y < 0.2) {
              const p = (x + t * 0.31) % 1;
              fleck(
                (x > 0.5 ? 0.819 : 0.51) * w + w * (y - 0.1) * 0.075,
                (0.57 + p * 0.27) * h,
                1,
                0.42 * Math.sin(Math.PI * p),
                "#ffe8ea",
              );
            }
          }
        }
      }
      // A pulse of light at the boat lantern, clock or engine lamp.
      const [lx, ly] = [
        [0.733, 0.739],
        [0.744, 0.245],
        [0.637, 0.401],
      ][scene];
      const r = w * (0.028 + 0.004 * Math.sin(t * 3));
      const light = g.createRadialGradient(
        lx * w,
        ly * h,
        0,
        lx * w,
        ly * h,
        r,
      );
      light.addColorStop(0, "#ffbd50");
      light.addColorStop(1, "#ff8f1700");
      g.globalAlpha = 0.32 + 0.13 * Math.sin(t * 3.7);
      g.fillStyle = light;
      g.fillRect(lx * w - r, ly * h - r, 2 * r, 2 * r);
      while (motes.length && time - motes[0].born > 0.82) motes.shift();
      for (const m of motes) {
        const age = (time - m.born) / 0.82;
        fleck(
          m.x + m.vx * age,
          m.y - age * m.vy,
          2 * (1 - age),
          0.96 * (1 - age),
        );
      }
    }
    const sync = () => {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden) frame = requestAnimationFrame(draw);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(c);
    size.observe(c);
    stage.addEventListener("pointermove", move);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      size.disconnect();
      cancelAnimationFrame(frame);
      stage.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [paused, scene]);
  return paused ? null : <canvas ref={ref} aria-hidden="true" />;
}
