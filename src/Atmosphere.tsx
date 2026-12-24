import { useEffect, useRef } from "react";

const TAU = Math.PI * 2;
// Effects are painted in illustration coordinates, not window coordinates.
// This keeps the embers attached to the hearth and chimney at all breakpoints.
export default function Atmosphere({
  scene,
}: {
  scene: "train" | "library" | "clouds" | "snow" | "islands";
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const g = canvas.getContext("2d");
    const section = canvas.closest("section")!;
    const art = section.querySelector<HTMLImageElement>(".landscape")!;
    if (!g || !art) return;
    const compact = matchMedia("(max-width: 760px)");
    let w = 0,
      h = 0,
      x0 = 0,
      y0 = 0,
      raf = 0,
      t = 0,
      prev = 0,
      visible = false;
    const dust = Array.from({ length: 100 }, () => [
      Math.random(),
      Math.random(),
      Math.random(),
    ]);
    const snow = dust.slice(0, 30);
    const onResize = () => {
      const { width, height } = art.getBoundingClientRect();
      if (!width || !height || !visible) return;
      const d = Math.min(1.25, devicePixelRatio, 1380 / width, 1560 / height);
      canvas.width = width * d;
      canvas.height = height * d;
      const css = getComputedStyle(art),
        fit = css.objectFit;
      const [px, py] = css.objectPosition
        .split(" ")
        .map((v) => parseFloat(v) / 100);
      w = fit === "cover" ? Math.max(width, 2 * height) : width;
      h = fit === "cover" ? w / 2 : height;
      x0 = (width - w) * px;
      y0 = (height - h) * py;
      g.setTransform(d, 0, 0, d, d * x0, d * y0);
    };
    const paint = (now: number) => {
      if (
        !visible ||
        document.hidden ||
        document.documentElement.classList.contains("no-motion")
      ) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(paint);
      if (now - prev < 32 || w === 0) return;
      t += Math.min(0.05, (now - prev) * 0.001);
      prev = now;
      g.clearRect(-x0, -y0, w, h);
      g.globalCompositeOperation = "lighter";
      const glow = (
        x: number,
        y: number,
        r: number,
        a: number,
        c = "#ffa64a",
      ) => {
        const radius = r * w;
        const grad = g.createRadialGradient(
          x * w,
          y * h,
          0,
          x * w,
          y * h,
          radius,
        );
        grad.addColorStop(0, c);
        grad.addColorStop(1, c + "00");
        g.fillStyle = grad;
        g.globalAlpha = a;
        g.fillRect(x * w - radius, y * h - radius, 2 * radius, 2 * radius);
      };
      const fleck = (
        x: number,
        y: number,
        r: number,
        a: number,
        c = "#ffb94f",
      ) => {
        g.globalAlpha = Math.max(0, Math.min(1, a));
        g.fillStyle = c;
        g.beginPath();
        g.arc(x * w, y * h, r, 0, TAU);
        g.fill();
      };
      const flicker =
        0.5 +
        0.22 * Math.sin(4 * t) +
        0.13 * Math.sin(t * 13) +
        0.08 * Math.sin(t * 21);
      switch (scene) {
        case "library":
          glow(0.49, 0.655, 0.108, 0.23 + flicker * 0.55);
          glow(0.97, 0.689, 0.07, flicker * 0.46);
          for (const [i, k, r] of dust) {
            const f = (i + t * (0.09 + 0.13 * r)) % 1;
            fleck(
              0.493 +
                (k - 0.5) * (0.04 + f * 0.08) +
                Math.sin(7 * f + TAU * i) * 0.012,
              0.683 - f * 0.31,
              0.4 + 1.5 * r,
              (1 - f) * 0.94,
            );
          }
          break;
        case "train":
          if (compact.matches) {
            glow(0.636, 0.405, 0.048, 0.22 + 0.06 * Math.sin(t * 1.2));
            for (const [x, y, depth] of snow) {
              const fall = (y + t * (0.019 + 0.027 * depth)) % 1;
              fleck(
                x - 0.045 * fall + 0.011 * Math.sin(t + TAU * x),
                fall,
                0.45 + 0.95 * depth,
                Math.sin(Math.PI * fall) * (0.32 + 0.35 * depth),
                "#c5e5ff",
              );
            }
            break;
          }
          glow(0.636, 0.405, 0.085, 0.38 + 0.15 * Math.cos(t * 3));
          glow(0.695, 0.139, 0.1, 0.34 * flicker);
          for (const [i, k, r] of dust) {
            const f = (i + t * (0.13 + 0.18 * r)) % 1;
            fleck(
              0.666 + f * (0.22 + k * 0.13),
              0.26 - f * (0.14 + k * 0.25) + Math.sin(f * 15 + i * 12) * 0.024,
              0.45 + 1.4 * k,
              1 - f,
            );
            fleck(
              0.571 + f * 0.45,
              0.63 - 0.11 * f - Math.sin(f * 3) * k * 0.055,
              0.5 + r,
              1 - f,
              "#ffdf99",
            );
          }
          break;
        case "snow":
          glow(0.21, 0.68, 0.056, 0.25 + 0.55 * flicker);
          glow(0.34, 0.39, 0.052, 0.28 + 0.28 * flicker);
          glow(0.255, 0.15, 0.085, 0.18 + 0.12 * Math.sin(t), "#9bdeff");
          for (const [i, k, r] of dust) {
            const f = (i + t * (0.1 + r * 0.095)) % 1;
            fleck(
              0.55 - f * 0.58,
              0.43 + 0.22 * Math.sin(f * 5.2 + k * 0.8) + k * 0.28,
              0.4 + r,
              Math.sin(f * Math.PI) * 0.8,
              "#b7edff",
            );
          }
          break;
        case "islands":
        case "clouds":
          for (const [i, k, r] of dust) {
            const f = (i + t * (0.02 + 0.03 * r)) % 1;
            if (scene === "clouds") {
              const x = 0.078 + 0.844 * f;
              const y = 0.075 + 0.305 * (2 * f - 1) ** 2 + 0.02 * (k - 0.5);
              fleck(
                x,
                y,
                0.4 + 1.35 * r,
                0.5 + 0.45 * Math.sin(6 * t + i * 35),
              );
              fleck(k, 1 - f, 1.3 * r, 0.68 * Math.sin(f * Math.PI), "#8edcff");
            } else {
              fleck(0.4 + k * 0.6, 1 - f, 0.5 + 1.3 * r, Math.sin(f * Math.PI));
            }
          }
          if (scene === "clouds") {
            glow(0.076, 0.384, 0.064, flicker * 0.47);
            glow(0.923, 0.384, 0.064, flicker * 0.47);
          } else glow(0.747, 0.25, 0.12, flicker * 0.62);
      }
    };
    const run = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(paint);
    };
    const resize = new ResizeObserver(onResize);
    resize.observe(art);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) onResize();
      run();
    });
    io.observe(canvas);
    const mo = new MutationObserver(run);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    document.addEventListener("visibilitychange", run);
    return () => {
      resize.disconnect();
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", run);
      cancelAnimationFrame(raf);
    };
  }, [scene]);
  return <canvas className="atmosphere" ref={ref} aria-hidden="true" />;
}
