import { useMemo, useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { foldGeometry } from "./fold-geometry";

type Turn = { base: number; progress: number; width: number; height: number };
function splitParagraph(text: string) {
  if (text.length < 180) return [text];
  const middle = text.length / 2;
  const cuts = Array.from(text.matchAll(/[.,] /g), (m) => m.index! + 1);
  const split =
    cuts.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0] ??
    text.indexOf(" ", middle);
  return split > 0 ? [text.slice(0, split), text.slice(split).trim()] : [text];
}
export default function Book({
  pages: paragraphs,
  font,
  paused,
}: {
  pages: string[];
  font: number;
  paused: boolean;
}) {
  const [compact, setCompact] = useState(false);
  const pages = useMemo(
    () => (compact ? paragraphs.flatMap(splitParagraph) : paragraphs),
    [compact, paragraphs],
  );
  const [page, setPage] = useState(0);
  const [turn, show] = useState<Turn | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    delta: number;
    distance: number;
    start: number;
  } | null>(null);
  const target = useRef(0);
  const current = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  useEffect(() => {
    const media = matchMedia(
      "(max-width: 470px), (min-width:761px) and (max-width: 959px)",
    );
    const sync = () => {
      if (media.matches === compact) return;
      const sizes = paragraphs.map((p) => splitParagraph(p).length);
      let next = 0;
      if (media.matches)
        next = sizes.slice(0, current.current).reduce((a, b) => a + b, 0);
      else {
        let offset = current.current;
        while (next < sizes.length - 1 && offset >= sizes[next])
          offset -= sizes[next++];
      }
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      drag.current = null;
      current.current = target.current = next;
      show(null);
      setPage(next);
      setCompact(media.matches);
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [compact, paragraphs]);
  const limit = (v: number) => Math.max(0, Math.min(pages.length - 1, v));
  function settle(direction: number, from: number, commit: boolean) {
    if (!sheet.current || !direction) return;
    const start = current.current;
    const end = limit(start + direction);
    if (start === end) return;
    const { clientWidth: width, clientHeight: height } = sheet.current;
    const base = Math.min(start, end);
    const to = commit ? 1 : 0;
    const duration = (from === 0 ? 740 : 500) * Math.abs(to - from);
    const begin = performance.now();
    function tick(now: number) {
      const t =
        paused || !duration
          ? 1
          : Math.max(0, Math.min(1, (now - begin) / duration));
      if (t === 1) {
        frame.current = 0;
        current.current = commit ? end : start;
        setPage(current.current);
        show(null);
        if (target.current !== current.current)
          settle(Math.sign(target.current - current.current), 0, true);
        return;
      }
      const ease = from === 0 ? t * t * (3 - 2 * t) : 1 - (1 - t) ** 3;
      const p = from + (to - from) * ease;
      show({ base, width, height, progress: direction === 1 ? p : 1 - p });
      frame.current = requestAnimationFrame(tick);
    }
    tick(begin);
  }
  function turnBy(delta: number) {
    if (drag.current) return;
    target.current = limit(target.current + delta);
    if (!frame.current)
      settle(Math.sign(target.current - current.current), 0, true);
  }
  function finish(e: React.PointerEvent, cancel = false) {
    const gesture = drag.current;
    if (!gesture || gesture.id !== e.pointerId) return;
    drag.current = null;
    if (!gesture.delta) return;
    const commit =
      !cancel &&
      (gesture.distance > 0.27 ||
        (gesture.distance > 0.11 && performance.now() - gesture.start < 350));
    target.current = limit(page + (commit ? gesture.delta : 0));
    settle(gesture.delta, gesture.distance, commit);
  }
  const top = turn?.base ?? page;
  const geometry = turn
    ? foldGeometry(turn.progress, turn.width, turn.height)
    : undefined;
  const text = (i: number) => (
    <>
      <small>А. С. Пушкин</small>
      <h3>Метель</h3>
      <p style={{ fontSize: font }}>{pages[i]}</p>
      <div className="print-nav" aria-hidden="true">
        <ChevronLeft opacity={i === 0 ? 0.32 : 1} />
        <span>
          {i + 1} / {pages.length}
        </span>
        <ChevronRight opacity={i === pages.length - 1 ? 0.32 : 1} />
      </div>
    </>
  );
  return (
    <div
      className="leaf"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          if (!e.repeat) turnBy(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div
        className="sheets"
        ref={sheet}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0 || frame.current) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            delta: 0,
            distance: 0,
            start: performance.now(),
          };
        }}
        onPointerMove={(e) => {
          const g = drag.current;
          if (!g || g.id !== e.pointerId) return;
          const dx = g.x - e.clientX,
            dy = g.y - e.clientY;
          if (!g.delta) {
            if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
            if (limit(page + Math.sign(dx)) === page) return;
            g.delta = Math.sign(dx);
          }
          const { clientWidth: width, clientHeight: height } = e.currentTarget;
          g.distance = Math.min(1, Math.max(0, (dx * g.delta) / width));
          if (!paused)
            show({
              base: g.delta === 1 ? page : page - 1,
              progress: g.delta === 1 ? g.distance : 1 - g.distance,
              width,
              height,
            });
        }}
        onPointerUp={(e) => finish(e)}
        onPointerCancel={(e) => finish(e, true)}
        onLostPointerCapture={(e) => finish(e, true)}
      >
        {pages.map((_, i) => (
          <div
            key={i}
            aria-hidden={i !== page}
            className="book-page"
            style={{
              visibility:
                i === top || (turn && i === top + 1) ? "visible" : "hidden",
              zIndex: i === top ? 2 : 0,
              clipPath: i === top ? geometry?.front : undefined,
            }}
          >
            {text(i)}
          </div>
        ))}
        {geometry && (
          <>
            <div
              className="cast-shadow"
              style={{
                background: geometry.shadow,
                opacity: geometry.strength,
              }}
              aria-hidden="true"
            />
            <div
              className="paper-back"
              aria-hidden="true"
              style={{
                transform: geometry.transform,
                clipPath: geometry.back,
                background: geometry.light,
              }}
            >
              <div className="book-page">{text(top)}</div>
            </div>
          </>
        )}
      </div>
      <div className="ribbon" />
      <div className="leaf-nav" aria-label="Листать книгу" role="group">
        <button
          aria-label="Предыдущая страница"
          onClick={() => turnBy(-1)}
          disabled={page === 0 && !turn}
        />
        <span className="book-status" aria-live="polite" aria-atomic="true">
          {page + 1} / {pages.length}
        </span>
        <button
          aria-label="Следующая страница"
          onClick={() => turnBy(1)}
          disabled={page === pages.length - 1 && !turn}
        />
      </div>
    </div>
  );
}
