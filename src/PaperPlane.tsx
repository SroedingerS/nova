import { useEffect, useRef } from "react";
import { advanceFlight } from "./flight-motion";

// Scroll supplies thrust only. The flight clock never jumps to a new chapter.
export default function PaperPlane() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current,
      ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const compact = matchMedia(
      "(max-width: 760px), (max-width: 970px) and (pointer: coarse)",
    );
    let raf = 0,
      last = 0,
      previousY = scrollY,
      lastInput = 0,
      scrollSpeed = 0,
      speed = 0.45,
      phase = -0.94,
      opacity = 0;
    const d = Math.min(1.5, devicePixelRatio);
    el.width = el.height = 456 * d;
    ctx.setTransform(d, 0, 0, d, 228 * d, 228 * d);
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 60);
    halo.addColorStop(0, "#ffdd93aa");
    halo.addColorStop(0.49, "#ffae3b33");
    halo.addColorStop(1, "#ffae3b00");
    const draw = (ms: number) => {
      const dt = Math.min(0.034, Math.max(0, (ms - last) * 0.001));
      last = ms;
      const age = Math.max(0, ms - lastInput);
      const w = innerWidth,
        h = innerHeight;
      const frame = advanceFlight(
        phase,
        speed,
        age < 100 ? scrollSpeed : 0,
        dt,
        w,
        h,
      );
      phase = frame.phase;
      speed = frame.speed;
      opacity =
        age < 300
          ? Math.min(1, opacity + dt * 5)
          : Math.max(0, opacity - dt * 1.48);
      el.style.opacity = String(opacity);
      if (age >= 300 && opacity <= 0) {
        raf = 0;
        return;
      }
      const { rx, ry } = frame;
      const x = rx * Math.sin(phase),
        y = ry * Math.cos(phase);
      const heading = Math.atan2(-ry * Math.sin(phase), rx * Math.cos(phase));
      el.style.transform =
        "translate3d(" +
        (w * 0.5 + x - 228) +
        "px," +
        (h * 0.54 + y - 228) +
        "px,0)";
      ctx.clearRect(-228, -228, 456, 456);
      ctx.fillStyle = halo;
      ctx.fillRect(-60, -60, 120, 120);
      const stretch = Math.min(0.69, 193 / Math.max(rx, ry));
      const span = Math.min(1, w / 850);
      for (let i = 0; i < 34; i++) {
        const f = i / 34,
          p = phase - stretch * f,
          q = p - stretch / 34;
        const a = rx * Math.sin(p) - x,
          b = ry * Math.cos(p) - y;
        for (let k = -1; k <= 1; k++) {
          const offset = (t: number) =>
            k * span * 10 * Math.sin(t * 8 + phase * 2) * Math.sin(t * Math.PI);
          ctx.globalAlpha = (1 - f) * (k === 0 ? 0.85 : 0.45);
          ctx.strokeStyle = k === 1 ? "#aff2ff" : "#ffd180";
          ctx.lineWidth = k === 0 ? 1.8 : 1;
          ctx.beginPath();
          ctx.moveTo(a, b + offset(f));
          ctx.lineTo(
            rx * Math.sin(q) - x,
            ry * Math.cos(q) - y + offset(f + 1 / 34),
          );
          ctx.stroke();
          if (k === 0) continue;
          ctx.fillStyle = k > 0 ? "#fff0ca" : "#99ddff";
          ctx.beginPath();
          ctx.arc(
            a + Math.cos(i * 45 + k) * f * 25 * span,
            b + Math.sin(i * 12 + k) * f * 40 * span,
            0.65 + Math.abs(Math.sin(i * 16)),
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.rotate(heading);
      const size = Math.min(1, w / 800 + 0.18);
      ctx.scale(size, size * (0.84 + 0.14 * Math.sin(phase * 2)));
      for (const [path, color] of facets) {
        ctx.fillStyle = color;
        ctx.fill(path);
      }
      ctx.restore();
      raf = requestAnimationFrame(draw);
    };
    const facets: [Path2D, string][] = [
      [new Path2D("M-29 -24L37 0L-15 -1Z"), "#fff7df"],
      [new Path2D("M-15 -1L37 0L-18 14Z"), "#d47832"],
      [new Path2D("M-11 5L37 0L-18 14Z"), "#ffb958"],
      [new Path2D("M-11 5L37 0L-3 23Z"), "#ffe6a3"],
    ];
    const scroll = () => {
      const now = performance.now(),
        delta = window.scrollY - previousY;
      previousY = scrollY;
      if (compact.matches) return;
      if (!delta) return;
      scrollSpeed = (1000 * delta) / Math.min(64, Math.max(8, now - lastInput));
      lastInput = now;
      if (!raf) {
        last = now;
        raf = requestAnimationFrame(draw);
      }
    };
    const onViewportChange = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      opacity = 0;
      lastInput = 0;
      previousY = scrollY;
      el.style.opacity = "0";
    };
    compact.addEventListener("change", onViewportChange);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", scroll);
      compact.removeEventListener("change", onViewportChange);
      cancelAnimationFrame(raf);
    };
  }, []);
  return <canvas ref={ref} className="flight" aria-hidden="true" />;
}
