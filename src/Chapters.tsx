import Book from "./Book";
import Atmosphere from "./Atmosphere";
import { m, LazyMotion, domAnimation } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  BookOpen,
  Sun,
  Moon,
  Maximize2,
  X,
  Smartphone,
  Star,
} from "lucide-react";
import { readerScenes } from "./ReaderShowcase";
import { screenshots } from "./content";

const base = import.meta.env.BASE_URL;
const pages = [
  "В конце 1811 года, в эпоху нам достопамятную, жил в своём поместье Ненарадове добрый Гаврила Гаврилович Р**. Он славился во всей округе гостеприимством и радушием.",
  "Соседи поминутно ездили к нему поесть, попить, поиграть по пяти копеек в бостон с его женою, Прасковьей Петровною, а некоторые для того, чтоб поглядеть на дочку их, Марью Гавриловну, стройную, бледную и семнадцатилетнюю девицу.",
  "Она считалась богатою невестою, и многие прочили её за себя или за сыновей. Марья Гавриловна была воспитана на французских романах и, следственно, была влюблена.",
  "Предмет, избранный ею, был бедный армейский прапорщик, находившийся в отпуску в своей деревне. Само по себе разумеется, что молодой человек пылал равною страстию и что родители его любезной, заметя их взаимную склонность, запретили дочери о нём и думать, а его принимали хуже, нежели отставного заседателя.",
];
function useSwipe(next: (step: number) => void) {
  const origin = useRef<[number, number] | null>(null);
  return {
    onTouchStart: (e: React.TouchEvent) => {
      origin.current =
        e.touches.length === 1
          ? [e.touches[0].clientX, e.touches[0].clientY]
          : null;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (!origin.current) return;
      const dx = origin.current[0] - e.changedTouches[0].clientX,
        dy = origin.current[1] - e.changedTouches[0].clientY;
      origin.current = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5)
        next(Math.sign(dx));
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        next(e.key === "ArrowRight" ? 1 : -1);
      }
    },
  };
}

export function Leaf({ paused }: { paused: boolean }) {
  const [night, darken] = useState(false),
    [font, scale] = useState(18);
  return (
    <section className="chapter hearth" id="reader">
      <img
        className="landscape"
        loading="lazy"
        src={base + "worlds/library.webp"}
        alt=""
      />
      <Atmosphere scene="library" />
      <div className="folio">
        <div className="story-intro">
          <div className="chapter-kicker">
            <BookOpen size={19} />
            Глава II · Читалка
          </div>
          <h2>
            А теперь
            <br />
            <em>в тишине</em>
          </h2>
          <p>
            Вечером откройте ту же повесть и почитайте сами. Попробуйте сменить
            фон, увеличить буквы и перелистнуть страницу.
          </p>
          <div className="typeset">
            <button
              aria-label="Уменьшить шрифт"
              disabled={font <= 16}
              onClick={() => scale(font - 2)}
            >
              А−
            </button>
            <button
              aria-label="Увеличить шрифт"
              disabled={font >= 22}
              onClick={() => scale(font + 2)}
            >
              А+
            </button>
            <button
              aria-label="Ночной режим чтения"
              aria-pressed={night}
              onClick={() => darken(!night)}
            >
              {night ? <Sun size={19} /> : <Moon size={19} />}
              {night ? "Светлый фон" : "Ночной режим"}
            </button>
          </div>
          <a className="text-link" href={base + "guide/#reader-import"}>
            Как добавить свою книгу <ArrowUpRight size={17} />
          </a>
        </div>
        <div className={"codex" + (night ? " dark-paper" : "")}>
          <Book pages={pages} paused={paused} font={font} />
        </div>
      </div>
    </section>
  );
}
const slides = [
  ...screenshots.map((s) => ({ ...s, file: "screenshots/" + s.file })),
  ...readerScenes.map((s) => ({
    title: s.title,
    note: s.text,
    file: "reader/" + s.id + ".png",
    theme: "Читалка · Nova 3.0.1h",
  })),
];
export function Scenes({ paused }: { paused: boolean }) {
  const [index, set] = useState(0);
  const viewer = useRef<HTMLDialogElement>(null);
  const move = (n: number) =>
    set((i) => (i + n + slides.length) % slides.length);
  const swipe = useSwipe(move);
  const current = slides[index];
  const navigation = (
    <div className="slide-arrows">
      <button
        className="icon-button"
        aria-label="Предыдущий экран"
        onClick={() => move(-1)}
      >
        <ChevronLeft />
      </button>
      <span>
        {String(index + 1).padStart(2, "0")} / {slides.length}
      </span>
      <button
        className="icon-button"
        aria-label="Следующий экран"
        onClick={() => move(1)}
      >
        <ChevronRight />
      </button>
    </div>
  );
  return (
    <section className="chapter observatory" id="features">
      <img
        className="landscape"
        src={base + "worlds/clouds.webp"}
        loading="lazy"
        alt=""
      />
      <Atmosphere scene="clouds" />
      <div className="folio" id="interface">
        <div className="chapter-kicker">
          <Smartphone size={18} /> Глава III · Интерфейс
        </div>
        <h2>
          Внутри <em>Nova</em>
        </h2>
        <LazyMotion features={domAnimation}>
          <div className="fan" {...swipe}>
            {slides.map((s, i) => {
              const d =
                ((i - index + slides.length * 1.5) % slides.length) -
                slides.length / 2;
              const far = Math.abs(d) > 2;
              return (
                <m.button
                  initial={false}
                  animate={{
                    x: d * 85 + "%",
                    y: Math.abs(d) * 5 + "%",
                    rotate: d * 6,
                    scale: 1 - Math.abs(d) * 0.105,
                    opacity: far ? 0 : 1 - Math.abs(d) * 0.21,
                  }}
                  transition={
                    paused || far
                      ? { duration: 0 }
                      : {
                          type: "spring",
                          stiffness: 158,
                          damping: 21,
                          mass: 0.83,
                        }
                  }
                  key={s.file}
                  className="screen"
                  tabIndex={d === 0 ? 0 : -1}
                  aria-hidden={Math.abs(d) > 2}
                  aria-label={
                    (d === 0 ? "Увеличить экран " : "Показать экран ") + s.title
                  }
                  style={
                    {
                      "--place": d,
                      "--distance": Math.abs(d),
                      zIndex: 10 - Math.abs(d),
                    } as React.CSSProperties
                  }
                  onClick={() => {
                    if (d === 0) viewer.current?.showModal();
                    else set(i);
                  }}
                >
                  <img
                    loading="lazy"
                    alt={s.title + " в приложении Nova"}
                    src={base + s.file}
                    draggable={false}
                  />
                  {d === 0 && (
                    <span>
                      <Maximize2 size={17} />
                    </span>
                  )}
                </m.button>
              );
            })}
          </div>
        </LazyMotion>
        <div className="legend" aria-live="polite">
          <h3>{current.title}</h3>
          <p>{current.note}</p>
        </div>
        {navigation}
        <div className="slide-choices">
          {[
            ["Каталог", 0],
            ["Библиотека", 2],
            ["Плеер", 5],
            ["Загрузки", 4],
            ["Читалка", 8],
          ].map(([label, i]) => (
            <button
              key={i}
              onClick={() => set(Number(i))}
              aria-pressed={i === index || (i === 8 && index > 8)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <dialog
        className="magnified"
        ref={viewer}
        aria-label="Экраны Nova"
        {...swipe}
        onClick={(e) => {
          if (e.target === viewer.current) viewer.current.close();
        }}
      >
        <button
          className="icon-button exit"
          aria-label="Закрыть просмотр"
          onClick={() => viewer.current?.close()}
        >
          <X />
        </button>
        <img src={base + current.file} alt={current.title} />
        <p>
          {current.title} · {current.theme}
        </p>
        {navigation}
      </dialog>
    </section>
  );
}
const stops = [
  ["top", "Обложка"],
  ["demo", "Плеер"],
  ["reader", "Читалка"],
  ["features", "Интерфейс"],
  ["download", "Скачать"],
  ["faq", "Помощь"],
  ["support", "Сообщество"],
];
export function Constellation() {
  const [chapter, show] = useState("top");
  useEffect(() => {
    const blocks = stops.map(([id]) => document.getElementById(id)!);
    let frame = 0;
    const step = () => {
      frame = 0;
      let current = blocks[0];
      const rects = blocks.map((b) => b.getBoundingClientRect());
      for (const [i, el] of blocks.entries()) {
        const { top, bottom } = rects[i];
        if (top < innerHeight * 0.48) current = el;
        el.classList.toggle("in-view", top < innerHeight && bottom > 0);
      }
      show(current.id);
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };
    const resize = new ResizeObserver(scroll);
    blocks.forEach((b) => resize.observe(b));
    step();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", scroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <nav className="constellation" aria-label="Главы сайта">
      {stops.map(([id, title]) => (
        <a
          key={id}
          href={"#" + id}
          aria-current={chapter === id ? "location" : undefined}
          aria-label={title}
        >
          <span>{title}</span>
          <Star size={14} fill="currentColor" />
        </a>
      ))}
    </nav>
  );
}
