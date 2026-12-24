import Atmosphere from "./Atmosphere";
import { useImperativeHandle, useEffect, useRef, useState } from "react";
import {
  Bookmark,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Gauge,
  Headphones,
  Heart,
  List,
  Moon,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Volume2,
} from "lucide-react";

import SoundVisual from "./SoundVisual";

const timeText = (seconds: number) =>
  `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0")}:${Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0")}`;

export default function AudioDemo({
  ref,
  paused,
  onPlaying,
  onFailure,
}: {
  ref: React.Ref<{ toggle: () => void }>;
  paused: boolean;
  onPlaying: (v: boolean) => void;
  onFailure: (v: boolean) => void;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const graph = useRef<{
    context: AudioContext;
    bass: BiquadFilterNode;
    treble: BiquadFilterNode;
    analyser: AnalyserNode;
  } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(90);
  const [speed, setSpeed] = useState(1);
  const [volume, setVolume] = useState(0.8);
  const [favorite, setFavorite] = useState(false);
  const [bookmark, setBookmark] = useState<number | null>(null);
  const [timer, setTimer] = useState(0);
  const [timerSetting, setTimerSetting] = useState(0);
  const [equalizer, setEqualizer] = useState("normal");
  const [settings, setSettings] = useState(false);
  const [message, setMessage] = useState(
    "Попробуйте изменить скорость или поставить таймер сна.",
  );
  useEffect(() => {
    if (audio.current) audio.current.playbackRate = speed;
  }, [speed]);
  useEffect(() => {
    if (audio.current) audio.current.volume = volume;
  }, [volume]);
  useEffect(() => {
    if (!playing || timer <= 0) return;
    const interval = window.setInterval(
      () =>
        setTimer((left) => {
          if (left <= 1) {
            audio.current?.pause();
            setMessage("Таймер сработал. Можно продолжить историю.");
            return 0;
          }
          return left - 1;
        }),
      1000,
    );
    return () => window.clearInterval(interval);
  }, [playing, timer > 0]);
  useEffect(
    () => () => {
      void graph.current?.context.close();
    },
    [],
  );
  const seek = (value: number) => {
    if (!audio.current) return;
    audio.current.currentTime = Math.max(0, Math.min(value, duration));
    setTime(audio.current.currentTime);
  };
  const ensureGraph = () => {
    if (!audio.current) return;
    if (!graph.current) {
      const context = new AudioContext();
      const source = context.createMediaElementSource(audio.current);
      const bass = context.createBiquadFilter();
      bass.type = "lowshelf";
      bass.frequency.value = 220;
      const treble = context.createBiquadFilter();
      treble.type = "highshelf";
      treble.frequency.value = 2800;
      const analyser = context.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.82;
      source
        .connect(bass)
        .connect(treble)
        .connect(analyser)
        .connect(context.destination);
      graph.current = { context, bass, treble, analyser };
    }
  };
  const configureEq = async (preset: string) => {
    ensureGraph();
    if (!graph.current) return;
    await graph.current.context.resume();
    graph.current.bass.gain.value =
      preset === "warm" ? 4 : preset === "clear" ? -3 : 0;
    graph.current.treble.gain.value =
      preset === "clear" ? 3 : preset === "warm" ? -2 : 0;
    setEqualizer(preset);
  };
  const toggle = async () => {
    if (!audio.current) return;
    onFailure(false);
    if (!audio.current.paused) {
      audio.current.pause();
      return;
    }
    try {
      try {
        ensureGraph();
      } catch {
        /* Audio remains playable without Web Audio support. */
      }
      if (graph.current) await graph.current.context.resume();
      if (audio.current.ended) seek(0);
      await audio.current.play();
      setMessage("Александр Пушкин · «Метель» · читает Xenium5.");
    } catch {
      onFailure(true);
      setMessage("Не удалось включить звук. Попробуйте снова.");
    }
  };
  useImperativeHandle(ref, () => ({ toggle }));
  useEffect(() => {
    onPlaying(playing);
  }, [playing, onPlaying]);
  return (
    <section
      className={"chapter blizzard" + (playing ? " sounding" : "")}
      id="demo"
    >
      <img
        loading="lazy"
        className="landscape"
        src={import.meta.env.BASE_URL + "worlds/snow.webp"}
        alt=""
      />
      <Atmosphere scene="snow" />
      <div className="snowdrift" aria-hidden="true">
        {Array.from({ length: 52 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 100) + "%",
              top: ((i * 17) % 100) + "%",
              animationDelay: -i * 0.43 + "s",
              animationDuration: 4 + (i % 7) + "s",
            }}
          />
        ))}
      </div>
      <div className="folio">
        <div className="player-sheet">
          <div className="chapter-kicker">
            <Headphones size={19} />
            Глава I · Плеер
          </div>
          <h2>Метель</h2>
          <p className="byline">
            Александр Пушкин <span>·</span> Читает Xenium5
          </p>
          <audio
            ref={audio}
            src={`${import.meta.env.BASE_URL}audio/metel-xenium5.mp3`}
            preload="metadata"
            onLoadedMetadata={() => {
              if (audio.current && Number.isFinite(audio.current.duration))
                setDuration(audio.current.duration);
            }}
            onTimeUpdate={() => setTime(audio.current?.currentTime || 0)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onError={() =>
              setMessage(
                "Не удалось загрузить аудиофрагмент. Попробуйте обновить страницу.",
              )
            }
          />
          <div className="score">
            <SoundVisual
              analyser={graph.current?.analyser || null}
              playing={playing}
              paused={paused}
            />
            <label className="sr-only" htmlFor="demo-progress">
              Позиция воспроизведения
            </label>
            <input
              id="demo-progress"
              className="nova-progress"
              type="range"
              min="0"
              max={duration}
              step=".1"
              value={time}
              onChange={(event) => seek(Number(event.target.value))}
            />
            <div className="nova-times">
              <span>{timeText(time)}</span>
              <span>{timeText(duration)}</span>
            </div>
          </div>
          <div className="nova-controls">
            <button aria-label="В начало фрагмента" onClick={() => seek(0)}>
              <SkipBack size={23} />
            </button>
            <button
              className="nova-skip"
              aria-label="Назад на 15 секунд"
              onClick={() => seek(time - 15)}
            >
              <RotateCcw size={29} />
              <small>15</small>
            </button>
            <button
              className="nova-play"
              aria-label={
                playing
                  ? "Приостановить демофрагмент"
                  : "Воспроизвести демофрагмент"
              }
              onClick={toggle}
            >
              {playing ? (
                <Pause fill="currentColor" size={28} />
              ) : (
                <Play fill="currentColor" size={28} />
              )}
            </button>
            <button
              className="nova-skip"
              aria-label="Вперёд на 15 секунд"
              onClick={() => seek(time + 15)}
            >
              <RotateCw size={29} />
              <small>15</small>
            </button>
            <button
              aria-label="В конец фрагмента"
              onClick={() => {
                audio.current?.pause();
                seek(duration);
              }}
            >
              <SkipForward size={23} />
            </button>
          </div>
          <div className="tools">
            <button
              aria-label="Избранное в демо"
              aria-pressed={favorite}
              onClick={() => {
                setFavorite(!favorite);
                setMessage(
                  favorite
                    ? "Убрано из избранного."
                    : "Добавлено в избранное на время демонстрации.",
                );
              }}
            >
              <Heart size={18} fill={favorite ? "currentColor" : "none"} />
            </button>
            <div className="nova-bookmarks">
              <button
                onClick={() => {
                  setBookmark(time);
                  setMessage(
                    `Место сохранено: ${timeText(time)}. Кнопка «Мои закладки» вернёт вас сюда.`,
                  );
                }}
              >
                <Bookmark size={19} />
                Закладка
              </button>
              <button
                onClick={() => {
                  if (bookmark === null)
                    setMessage("Закладок пока нет. Нажмите «Закладка».");
                  else {
                    seek(bookmark);
                    setMessage(`Возвращение к закладке ${timeText(bookmark)}.`);
                  }
                }}
              >
                <List size={19} />
                Мои закладки {bookmark !== null && <Check size={14} />}
              </button>
            </div>

            <button
              className="mix"
              aria-controls="mix-panel"
              aria-expanded={settings}
              onClick={() => setSettings(!settings)}
            >
              <SlidersHorizontal size={17} />
              Звук и таймер
            </button>
          </div>

          <div
            id="mix-panel"
            className="mix-reveal"
            inert={!settings}
            aria-hidden={!settings}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setSettings(false);
                document
                  .querySelector<HTMLButtonElement>(".mix")
                  ?.focus({ preventScroll: true });
              }
            }}
          >
            <div>
              <div className="nova-settings">
                <div
                  role="group"
                  aria-label="Скорость воспроизведения"
                  className="tune-row"
                >
                  <span>
                    <Gauge size={17} />
                    Скорость
                  </span>
                  <div>
                    {[0.75, 1, 1.25, 1.5, 2].map((n) => (
                      <button
                        type="button"
                        key={n}
                        aria-pressed={speed === n}
                        onClick={() => setSpeed(n)}
                      >
                        {n}×
                      </button>
                    ))}
                  </div>
                </div>
                <div
                  role="group"
                  aria-label="Демонстрационный таймер сна"
                  className="tune-row"
                >
                  <span>
                    <Moon size={17} />
                    Таймер {timer > 0 && <small>{timer} с</small>}
                  </span>
                  <div>
                    {[0, 15, 30].map((n) => (
                      <button
                        key={n}
                        type="button"
                        aria-pressed={(timer > 0 ? timerSetting : 0) === n}
                        onClick={() => {
                          setTimerSetting(n);
                          setTimer(n);
                          setMessage(
                            n
                              ? "Звук выключится через " +
                                  n +
                                  " секунд воспроизведения."
                              : "Таймер отключён.",
                          );
                        }}
                      >
                        {n ? n + " сек." : "Выкл."}
                      </button>
                    ))}
                  </div>
                </div>
                <div
                  role="group"
                  aria-label="Эквалайзер демоплеера"
                  className="tune-row"
                >
                  <span>
                    <SlidersHorizontal size={17} />
                    Эквалайзер
                  </span>
                  <div>
                    {[
                      ["normal", "Обычный"],
                      ["warm", "Тёплый"],
                      ["clear", "Чёткий"],
                    ].map(([value, label]) => (
                      <button
                        type="button"
                        key={value}
                        aria-pressed={equalizer === value}
                        onClick={() => {
                          void configureEq(value).catch(() =>
                            setMessage(
                              "Эквалайзер недоступен в этом браузере.",
                            ),
                          );
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="tune-row loudness">
                  <span>
                    <Volume2 size={17} />
                    Громкость
                  </span>
                  <div>
                    <input
                      aria-label="Громкость"
                      type="range"
                      min="0"
                      max="1"
                      step=".05"
                      value={volume}
                      onChange={(e) => setVolume(Number(e.target.value))}
                    />
                    <output>{Math.round(volume * 100)}%</output>
                  </div>
                </label>
              </div>
            </div>
          </div>
          <p className="nova-player-status" role="status">
            {message}
          </p>
        </div>
        <a
          className="credit"
          target="_blank"
          rel="noopener noreferrer"
          href="https://librivox.org/belkin-tales-by-alexander-pushkin/"
        >
          Фрагмент · LibriVox ↗
        </a>
      </div>
    </section>
  );
}
