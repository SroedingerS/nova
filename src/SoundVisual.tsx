import { useEffect, useRef } from "react";

export default function SoundVisual({
  analyser,
  playing,
  paused,
}: {
  analyser: AnalyserNode | null;
  playing: boolean;
  paused: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    const reduced =
      paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let visible = true;
    const data = new Uint8Array(analyser?.frequencyBinCount || 128);
    const draw = () => {
      const width = element.clientWidth,
        height = element.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (
        element.width !== Math.round(width * ratio) ||
        element.height !== Math.round(height * ratio)
      ) {
        element.width = Math.round(width * ratio);
        element.height = Math.round(height * ratio);
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      if (analyser && playing) analyser.getByteFrequencyData(data);
      else data.fill(0);
      const gradient = context.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, "#7fdcf9");
      gradient.addColorStop(0.5, "#ffd491");
      gradient.addColorStop(1, "#aadfff");
      context.strokeStyle = gradient;
      context.lineWidth = 3;
      context.lineCap = "round";
      const count = Math.max(45, Math.floor(width / 6)),
        step = width / count;
      for (let i = 0; i < count; i++) {
        const bin = Math.min(
          data.length - 1,
          Math.round(2 + (i / count) ** 1.6 * 65),
        );
        const amplitude =
          playing && !reduced
            ? Math.max(3, (data[bin] / 255) * (height - 20))
            : (0.24 + 0.76 * Math.sin(i * 1.75) ** 2) *
              (0.37 + 0.63 * Math.sin(i * 0.13) ** 2) *
              height *
              0.86;
        const x = i * step + step / 2;
        context.beginPath();
        context.moveTo(x, (height - amplitude) / 2);
        context.lineTo(x, (height + amplitude) / 2);
        context.stroke();
      }

      if (playing && !reduced && visible) {
        const tick = performance.now() / 540;
        context.globalCompositeOperation = "lighter";
        context.lineWidth = 1;
        for (let i = 0; i < 6; i++) {
          context.beginPath();
          for (let n = 0; n <= 112; n++) {
            const x = n / 112;
            const amp = data[4 + i * 2] / 255;
            const y =
              height * 0.5 +
              Math.sin(x * 13 + tick + i * 0.42) *
                Math.sin(Math.PI * x) *
                (0.13 + 0.38 * amp) *
                height;
            context.lineTo(x * width, y);
          }
          context.globalAlpha = 0.34 - i * 0.039;
          context.stroke();
        }
        context.globalAlpha = 1;
        context.globalCompositeOperation = "source-over";
        frame = requestAnimationFrame(draw);
      }
    };
    draw();
    const resize = new ResizeObserver(() => {
      if (!playing || reduced) draw();
    });
    resize.observe(element);
    const visibility = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) draw();
    });
    visibility.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
    };
  }, [analyser, playing, paused]);
  return <canvas ref={canvas} aria-hidden="true" />;
}
