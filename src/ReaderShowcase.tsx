import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Bookmark,
  Maximize2,
  Palette,
  X,
} from "lucide-react";
import "./Guide.css";
const base = import.meta.env.BASE_URL;
export const readerScenes = [
  {
    id: "reading",
    title: "Своя страница",
    text: "Текст, спокойный фон и ничего лишнего. Откройте свою книгу и устройтесь поудобнее.",
    icon: BookOpen,
    alt: "Настоящий экран Nova: открытая текстовая книга",
    article: "reader-import",
  },
  {
    id: "appearance",
    title: "Ваше оформление",
    text: "Чуть крупнее буквы, свободнее строки, теплее фон. Найдите страницу, на которой глазам хорошо.",
    icon: Palette,
    alt: "Настоящий экран Nova: настройки оформления читалки",
    article: "reader-look",
  },
  {
    id: "contents",
    title: "Нужное место",
    text: "Вернитесь к началу главы или загляните вперёд. Оглавление помогает не потеряться в длинной истории.",
    icon: BookOpen,
    alt: "Настоящий экран Nova: оглавление книги",
    article: "reader-navigation",
  },
  {
    id: "bookmarks",
    title: "Запомнить важное",
    text: "Место, к которому хочется вернуться, легко сохранить. Любимые строки будут ждать вас в закладках.",
    icon: Bookmark,
    alt: "Настоящий экран Nova: закладки текстовой книги",
    article: "reader-notes",
  },
];
export function Screenshot({
  src,
  alt,
  caption,
}: {
  src: string;
  alt: string;
  caption?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);
  return (
    <figure className="guide-screenshot">
      <button
        type="button"
        className="shot-zoom"
        onClick={() => setOpen(true)}
        aria-label={`Увеличить: ${alt}`}
      >
        <img
          src={base + src}
          alt={alt}
          width="1080"
          height="2160"
          loading="lazy"
        />
        <span className="shot-zoom-label">
          <Maximize2 size={14} /> Рассмотреть
        </span>
      </button>
      {caption && <figcaption>{caption}</figcaption>}
      <dialog
        className="guide-lightbox"
        ref={dialog}
        onCancel={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
      >
        <button
          type="button"
          className="icon-button"
          aria-label="Закрыть изображение"
          onClick={() => setOpen(false)}
        >
          <X />
        </button>
        {open && <img src={base + src} alt={alt} />}
        <p>{caption || alt}</p>
      </dialog>
    </figure>
  );
}
