import { hydrateRoot, createRoot } from "react-dom/client";
import App from "./App";

import "./site.css";
import "./Experience.css";
import "./Worlds.css";
import "./Chapters.css";
import "./Flight.css";
const root = document.getElementById("root")!;
const path = window.location.pathname
  .slice(import.meta.env.BASE_URL.length)
  .replace(/index\.html$/, "")
  .split("/");
const isGuide = root.firstElementChild
  ? !!root.querySelector(".guide-page")
  : path[0] === "guide";
const topicId =
  root.querySelector<HTMLElement>(".guide-page")?.dataset.topic ??
  (root.firstElementChild ? undefined : path[1]);
function mount(page: React.ReactNode) {
  if (root.firstElementChild) hydrateRoot(root, page);
  else createRoot(root).render(page);
}
if (isGuide)
  import("./Guide").then(({ default: Guide, Article }) =>
    mount(topicId ? <Article id={topicId} /> : <Guide />),
  );
else mount(<App />);
