import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowDownRight,
  Download,
  Pause,
  Play,
  Sparkles,
  CirclePause,
} from "lucide-react";
import release from "./release.json";
import Sky from "./Sky";

const worlds = [
  {
    id: "whale",
    name: "Китовая бухта",
    alt: "Огромный кит плывёт среди звёзд над лодкой с фонарём.",
  },
  {
    id: "islands",
    name: "Библиотека в облаках",
    alt: "Старинные книги держат в воздухе замок с часовой башней.",
  },
  {
    id: "train",
    name: "Северный экспресс",
    alt: "Над снежным ущельем летит поезд в свете полярного сияния.",
  },
];
const src = (i: number, small = false) =>
  import.meta.env.BASE_URL +
  "worlds/" +
  worlds[i].id +
  (small ? "-small" : "") +
  ".webp";

export function Brand() {
  return (
    <svg
      width="47"
      height="42"
      viewBox="0 0 48 42"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M24 0C25.2 9.6 27.5 11.7 36 13 27 14.2 25.3 16.8 24 26 22.8 17 21 14 12 13 21 11.6 22.6 9 24 0Z" />
      <path d="M3 14Q18 17 23 34Q16 26 5 25ZM45 14Q30 17 25 34Q32 26 43 25Z" />
      <path d="M0 27Q14 27 23 38Q13 32 2 33ZM48 27Q34 27 25 38Q35 32 46 33Z" />
    </svg>
  );
}

type Props = {
  playing: boolean;
  onPlay: () => void;
  failed: boolean;
  paused: boolean;
  onMotion: () => void;
};
export default function HeroExperience({
  playing,
  onPlay,
  failed,
  paused,
  onMotion,
}: Props) {
  const [current, change] = useState(0);
  const [pending, select] = useState(0);
  const [prior, setPrior] = useState<number | null>(null);
  const [error, setError] = useState("");
  const swipe = useRef<[number, number] | null>(null);

  const hero = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [manual, resetClock] = useState(0);
  const world = worlds[current];
  useEffect(() => {
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.38;
        sync();
      },
      { threshold: [0, 0.38] },
    );
    io.observe(hero.current!);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  useEffect(() => {
    if (!visible || paused || current !== pending || error) return;
    const timer = window.setTimeout(
      () => select((current + 1) % worlds.length),
      8000,
    );
    return () => clearTimeout(timer);
  }, [visible, paused, current, pending, error, manual]);
  useEffect(() => {
    if (prior === null) return;
    if (paused) {
      setPrior(null);
      return;
    }
    const timer = window.setTimeout(() => setPrior(null), 1550);
    return () => clearTimeout(timer);
  }, [prior, paused]);

  useEffect(() => {
    if (current === pending || prior !== null) return;
    let valid = true;
    const image = new Image();
    image.onload = async () => {
      await image.decode().catch(() => {});
      if (valid) {
        if (!paused) setPrior(current);
        change(pending);
      }
    };
    image.onerror = () => {
      if (valid) {
        setError("Сцена не загрузилась. Попробуйте ещё раз.");
        select(current);
      }
    };
    image.src = src(pending);
    return () => {
      valid = false;
    };
  }, [pending, current, prior, paused]);
  const choose = (i: number) => {
    resetClock((c) => c + 1);
    setError("");
    select((i + worlds.length) % worlds.length);
  };
  return (
    <section
      className={"vista world-" + world.id}
      id="top"
      ref={hero}
      aria-label="Аудиокниги Nova"
      onTouchStart={(e) => {
        swipe.current =
          e.touches.length === 1
            ? [e.touches[0].clientX, e.touches[0].clientY]
            : null;
      }}
      onTouchEnd={(e) => {
        if (!swipe.current) return;
        const [x, y] = swipe.current;
        swipe.current = null;
        const dx = x - e.changedTouches[0].clientX;
        if (
          Math.abs(dx) > 60 &&
          Math.abs(dx) > 1.8 * Math.abs(y - e.changedTouches[0].clientY)
        )
          choose(pending + Math.sign(dx));
      }}
    >
      <div className="vista-art">
        {prior !== null && <img key={prior} src={src(prior)} alt="" />}
        <img
          key={current}
          className={prior === null ? "" : "turn-page"}
          src={src(current)}
          width="1774"
          height="887"
          alt={world.alt}
          fetchPriority="high"
        />
        <Sky key={current + "-sky"} scene={current} paused={paused} />
      </div>
      <div className="vista-shade" />
      <div className="container vista-inner">
        <div className="vista-copy">
          <div className="voice-line">
            <span aria-hidden="true">
              {[6, 13, 21, 11, 17, 8, 4].map((h, i) => (
                <i
                  key={i}
                  style={{ height: h, animationDelay: i * -0.32 + "s" }}
                />
              ))}
            </span>
            Аудиокниги и читалка
          </div>
          <h1>
            Книги
            <br />
            <em>
              оживают
              <svg viewBox="0 0 106 94" aria-hidden="true" fill="currentColor">
                <path d="M45 19Q47 54 76 57Q47 60 45 93Q42 60 13 57Q42 54 45 19M79 1Q81 17 94 18Q81 20 79 36Q77 20 64 18Q77 17 79 1M14 17Q15 26 23 27Q15 28 14 37Q13 28 5 27Q13 26 14 17" />
              </svg>
            </em>
          </h1>
          <p>
            Слушайте и читайте в Nova. Скачивайте книги в дорогу и продолжайте с
            того места, где остановились.
          </p>
          <div className="vista-actions">
            <a className="button primary" href={release.apk}>
              <Download size={20} strokeWidth={2.1} />
              Скачать для Android
            </a>
            <button className="listen-now" onClick={onPlay}>
              <span>
                {playing ? (
                  <Pause size={16} fill="currentColor" />
                ) : (
                  <Play size={16} fill="currentColor" />
                )}
              </span>
              {playing ? "Пауза" : "Послушать отрывок"}
            </button>
          </div>
          <div className="vista-facts">
            <span>Бесплатно</span>
            <span>Без рекламы</span>
            <span>Android 6.0+</span>
          </div>
          {playing && (
            <a href="#demo" className="now-playing">
              А. С. Пушкин, «Метель» · К плееру <ArrowDownRight size={15} />
            </a>
          )}
          {failed && (
            <div role="alert">
              Не удалось включить отрывок.{" "}
              <a className="text-link" href="#demo">
                К плееру
              </a>
            </div>
          )}
        </div>
        <div className="world-bar">
          <a className="descend" href="#demo">
            <ArrowDown size={19} />
            Листайте вниз
          </a>
          <div
            className="world-selector"
            role="group"
            aria-label="Выбрать мир иллюстрации"
          >
            <span className="scene-name" key={world.id}>
              {error || world.name}
            </span>
            {worlds.map(({ id, name }, i) => (
              <button
                key={id}
                className="miniature"
                aria-pressed={current === i}
                aria-label={name}
                title={name}
                onClick={() => choose(i)}
                aria-busy={pending === i && current !== i}
              >
                <img src={src(i, true)} alt="" />
              </button>
            ))}
            <button
              onClick={() => {
                select(current);
                onMotion();
              }}
              className="icon-button motion-switch"
              aria-label={paused ? "Включить анимацию" : "Остановить анимацию"}
              title={paused ? "Включить анимацию" : "Остановить анимацию"}
            >
              {paused ? (
                <Sparkles size={21} />
              ) : (
                <CirclePause size={22} strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
