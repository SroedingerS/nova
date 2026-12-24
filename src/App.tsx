import Flight from "./PaperPlane";
import { useEntrances } from "./Flight";
import Atmosphere from "./Atmosphere";
import { useEffect, useRef, useState } from "react";
import {
  Pause,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Download,
  ExternalLink,
  Github,
  Headphones,
  Heart,
  Library,
  Menu,
  Moon,
  Palette,
  Play,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Tv,
  X,
  type LucideIcon,
} from "lucide-react";
import { faqs, features, links } from "./content";
import release from "./release.json";
import AudioDemo from "./AudioDemo";
import BankSupport from "./BankSupport";
import HeroExperience, { Brand } from "./HeroExperience";
import { Leaf, Scenes, Constellation } from "./Chapters";

const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`;
const icons: Record<string, LucideIcon> = {
  search: Search,
  download: Download,
  moon: Moon,
  sliders: SlidersHorizontal,
  library: Library,
  cloud: Cloud,
  headphones: Headphones,
  tv: Tv,
  palette: Palette,
};
const nav = [
  { href: "#demo", label: "Плеер" },
  { href: "#reader", label: "Читалка" },
  { href: "#features", label: "Интерфейс" },
  { href: "#start", label: "Как установить", mobile: true },
  { href: asset("guide/"), label: "Инструкция" },
  { href: "#support", label: "Сообщество" },
  { href: "#donate", label: "Поддержать", mobile: true },
];
const date = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "Europe/Moscow",
  day: "numeric",
  month: "long",
  year: "numeric",
}).format(new Date(release.publishedAt));

function OutLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  );
}
function DownloadLink({
  className = "",
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <a href={release.apk} className={`button primary ${className}`}>
      <Download size={19} />
      {children || "Скачать для Android"}
    </a>
  );
}
function Header() {
  const progress = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      progress.current?.parentElement?.classList.toggle(
        "scrolled",
        window.scrollY > 32,
      );
      const total = document.documentElement.scrollHeight - window.innerHeight;
      progress.current?.style.setProperty(
        "--page-progress",
        String(total > 0 ? window.scrollY / total : 0),
      );
      frame = 0;
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  useEffect(() => {
    const sections = [
      "top",
      "demo",
      "reader",
      "features",
      "download",
      "faq",
      "support",
    ].map((id) => document.getElementById(id)!);
    let frame = 0;
    function update() {
      frame = 0;
      let active = sections[0];
      for (const section of sections)
        if (section.getBoundingClientRect().top <= innerHeight * 0.48)
          active = section;
      setActiveSection("#" + active.id);
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, []);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) {
      dialog.current?.showModal();
      document.body.style.overflow = "hidden";
    } else {
      dialog.current?.close();
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);
  return (
    <header className="header">
      <div className="page-progress" ref={progress} aria-hidden="true" />
      <div className="container header-inner">
        <a className="brand" href="#top" aria-label="Nova — на главную">
          <Brand />
          <span>Nova</span>
        </a>
        <nav aria-label="Основное меню" className="desktop-nav">
          {nav
            .filter((item) => !item.mobile)
            .map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={activeSection === item.href ? "active" : ""}
                aria-current={
                  activeSection === item.href ? "location" : undefined
                }
              >
                {item.label}
              </a>
            ))}
        </nav>
        <div className="header-actions">
          <a
            className="support-heart icon-button"
            href="#donate"
            aria-label="Поддержать проект"
            title="Поддержать проект"
          >
            <Heart size={19} />
          </a>
          <a className="button small header-download" href="#download">
            <Download size={17} /> Скачать Nova
          </a>
          <button
            className="icon-button menu-button"
            aria-label="Открыть меню"
            aria-controls="mobile-menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <Menu />
          </button>
        </div>
        <dialog
          id="mobile-menu"
          ref={dialog}
          className="mobile-dialog"
          onCancel={() => setOpen(false)}
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div className="mobile-menu-head">
            <span className="wordmark">Nova</span>
            <button
              className="icon-button"
              aria-label="Закрыть меню"
              onClick={() => setOpen(false)}
            >
              <X />
            </button>
          </div>
          <nav aria-label="Мобильное меню">
            {nav.map((item, i) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
              >
                <span className="menu-number">0{i + 1}</span>
                {item.label}
                <ArrowUpRight size={24} />
              </a>
            ))}
          </nav>
          <a
            className="button primary"
            href="#download"
            onClick={() => setOpen(false)}
          >
            <Download size={20} />
            Скачать Nova
          </a>
          <p>Истории, которые всегда с вами.</p>
        </dialog>
      </div>
    </header>
  );
}

function Help() {
  const names = [
    "Поиск и чтецы",
    "Загрузки и Android Auto",
    "Таймер сна",
    "Настройки звука",
    "Полки и избранное",
    "Синхронизация",
    "Читалка и форматы",
  ];
  const [faq, toggle] = useState(false);
  useEffect(() => {
    function open() {
      const id = window.location.hash.slice(1);
      if (features.some((f) => f.id === id && id !== "reader")) {
        toggle(false);
        requestAnimationFrame(() => {
          const row = document.getElementById(id) as HTMLDetailsElement | null;
          if (row) {
            row.open = true;
            row.scrollIntoView({ block: "center" });
          }
        });
      } else if (id === "faq") toggle(true);
      else if (id === "start") {
        const row = document.getElementById(id) as HTMLDetailsElement;
        if (row) row.open = true;
      }
    }
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  return (
    <section className="chapter index-room" id="faq">
      <img
        className="landscape"
        alt=""
        loading="lazy"
        src={asset("worlds/islands.webp")}
      />
      <Atmosphere scene="islands" />
      <div className="folio">
        <div className="story-intro">
          <div className="chapter-kicker">
            <Library size={18} />
            Глава V · Справочная
          </div>
          <h2>
            С чего
            <br />
            <em>начать?</em>
          </h2>
          <p>
            Как добавить книгу, перенести библиотеку или настроить голос? В
            инструкции есть поиск по вопросам и снимки экранов.
          </p>
          <a className="button primary" href={asset("guide/")}>
            <Search size={18} />
            Найти в инструкции
          </a>
        </div>
        <div className="reference">
          <div className="choices">
            <button aria-pressed={!faq} onClick={() => toggle(false)}>
              Возможности
            </button>
            <button aria-pressed={faq} onClick={() => toggle(true)}>
              Частые вопросы
            </button>
          </div>
          <div hidden={!faq}>
            {faqs.map((f) => (
              <details name="question" key={f.q}>
                <summary>
                  {f.q}
                  <span>+</span>
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
          <div hidden={faq}>
            {features.map((f, i) => {
              const Icon = icons[f.icon] || Library;
              return (
                <details
                  name="topic"
                  id={f.id === "reader" ? "reading-help" : f.id}
                  key={f.id}
                >
                  <summary>
                    <Icon size={19} />
                    {names[i]}
                    <span>+</span>
                  </summary>
                  <p>{f.text}</p>
                  <p>{f.more}</p>
                </details>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
function DownloadSection() {
  return (
    <section className="chapter train" id="download">
      <img
        className="landscape"
        alt=""
        loading="lazy"
        src={asset("worlds/train.webp")}
      />
      <Atmosphere scene="train" />
      <div className="folio">
        <div className="story-intro">
          <div className="chapter-kicker">
            <Download size={18} />
            Глава IV · Установка
          </div>
          <h2>
            Возьмите книгу
            <br />
            <em>в дорогу</em>
          </h2>
          <p id="devices">
            В Nova можно скачать отдельные главы или всю книгу. Слушайте без
            сети на телефоне, планшете или Android TV.
          </p>
          <div className="get-app">
            <DownloadLink />
            <OutLink href={links.rustore} className="button">
              RuStore <ArrowUpRight size={16} />
            </OutLink>
          </div>
          <div className="vista-facts">
            <span>Nova {release.version}</span>
            <span>Android 6.0+</span>
            <span>≈ {Math.round(release.size / 1024 / 1024)} МБ</span>
          </div>
          <div className="releases">
            <OutLink href={release.url}>Что нового · {date}</OutLink>
            <OutLink href={links.releases}>Все файлы ↗</OutLink>
          </div>
          <details id="start">
            <summary>
              <ShieldCheck size={20} />
              Установка и обновление<span>+</span>
            </summary>
            <ol>
              <li>
                Нажмите «Скачать для Android» на этой странице или выберите APK
                в официальном разделе Releases.
              </li>
              <li>
                Откройте скачанный APK. При запросе Android разрешите установку
                для браузера или файлового менеджера, через который открыли
                файл.
              </li>
              <li>
                Вернитесь к APK и подтвердите установку в системном окне. После
                установки разрешение для этого источника можно отключить.
              </li>
              <li>
                Откройте Nova, выберите доступный источник и найдите книгу. Для
                офлайн-прослушивания скачайте главы полностью.
              </li>
              <li>
                Для текстовых книг в Nova 3.0 откройте вкладку «Читалка»:
                добавьте файл или папку либо подключите свой OPDS-каталог. Если
                вкладка скрыта, включите её в настройках библиотеки.
              </li>
              <li>
                Обновляйте через настройки Nova или официальным APK поверх
                установленной версии. Для сохранения данных цифровая подпись
                должна совпадать; удалять приложение не нужно.
              </li>
            </ol>
          </details>
        </div>
      </div>
    </section>
  );
}
function Community() {
  return (
    <section className="chapter epilogue" id="support">
      <img
        className="landscape"
        alt=""
        loading="lazy"
        src={asset("worlds/clouds.webp")}
      />
      <Atmosphere scene="clouds" />
      <div className="folio">
        <div className="chapter-kicker">
          <Sparkles size={18} />
          Сообщество Nova
        </div>
        <h2>
          Что слушаем
          <br />
          <em>дальше?</em>
        </h2>
        <p>
          Обсуждаем книги, делимся находками и вместе решаем, что появится в
          Nova.
        </p>
        <OutLink href={links.telegram} className="button primary">
          Вступить в Telegram <ArrowUpRight size={19} />
        </OutLink>
        <div className="meet">
          <OutLink href={links.telegramDiscussion}>Обсуждение</OutLink>
          <OutLink href={links.telegramChangelog}>Что нового</OutLink>
          <OutLink href={links.telegramReleases}>Релизы</OutLink>
          <OutLink href={links.forum}>4PDA</OutLink>
        </div>
        <BankSupport />
        <ShareCard />
      </div>
    </section>
  );
}
function ShareCard() {
  const [message, setMessage] = useState("");
  const share = async () => {
    const url = "https://sroedingers.github.io/nova/";
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Аудиокниги Nova",
          text: "Ваши книги. Ваш ритм. Nova для Android.",
          url,
        });
        setMessage("Спасибо, что рассказываете о Nova.");
      } else {
        await navigator.clipboard.writeText(url);
        setMessage("Ссылка скопирована. Отправьте её другу.");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setMessage(`Ссылка для отправки: ${url}`);
    }
  };
  return (
    <article>
      {" "}
      <button className="text-link" onClick={share}>
        Поделиться приложением <ArrowUpRight size={17} />
      </button>
      <p className="share-status" role="status">
        {message}
      </p>
    </article>
  );
}
function Footer() {
  return (
    <footer className="container footer">
      <div className="footer-top">
        <a className="brand" href="#top">
          <Brand />
          <span>Nova</span>
        </a>
        <p>Ваши книги. Ваш ритм.</p>
        <a className="back-top" href="#top">
          Наверх <ArrowUpRight size={17} />
        </a>
      </div>
      <div className="footer-links">
        <a href={`${import.meta.env.BASE_URL}guide/`}>Инструкция</a>
        <OutLink href={links.github}>GitHub</OutLink>
        <OutLink href={links.telegram}>Telegram</OutLink>
        <OutLink href={links.forum}>4PDA</OutLink>
        <OutLink href={links.changelog}>История изменений</OutLink>
        <OutLink href={links.privacy}>Конфиденциальность</OutLink>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Аудиокниги Nova · Разработчик: Schroedinger's Cat</span>
        <span>Сделано для тех, кто любит слушать.</span>
      </div>
    </footer>
  );
}
export default function App() {
  useEntrances();
  const audio = useRef<{ toggle: () => void }>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      setPaused(
        query.matches || document.documentElement.dataset.manualPause === "yes",
      );
    }
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("no-motion", paused);
  }, [paused]);

  return (
    <>
      <a className="skip-link" href="#demo">
        Перейти к содержимому
      </a>
      <Header />
      <Constellation />
      {!paused && <Flight />}
      {playing && (
        <button
          aria-label="Поставить отрывок на паузу"
          className="floating-pause"
          onClick={() => audio.current?.toggle()}
        >
          <Pause fill="currentColor" size={17} /> Метель
        </button>
      )}{" "}
      <main>
        <HeroExperience
          playing={playing}
          failed={failed}
          onPlay={() => audio.current?.toggle()}
          paused={paused}
          onMotion={() => {
            document.documentElement.dataset.manualPause = paused
              ? "no"
              : "yes";
            setPaused(!paused);
          }}
        />

        <AudioDemo
          ref={audio}
          paused={paused}
          onPlaying={setPlaying}
          onFailure={setFailed}
        />
        <Leaf paused={paused} />
        <Scenes paused={paused} />
        <DownloadSection />
        <Help />
        <Community />
      </main>
      <Footer />
    </>
  );
}
