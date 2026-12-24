import { renderToString } from "react-dom/server";
import App from "./App";
import { guideArticles } from "./guide-data";
import Guide, { Article } from "./Guide";
export const html = renderToString(<App />);
export const guideHtml = renderToString(<Guide />);

export const topics = guideArticles.map(({ id, title, intro }) => ({
  id,
  title,
  intro,
  html: renderToString(<Article id={id} />),
}));
