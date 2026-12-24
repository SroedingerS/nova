import { useEffect } from "react";

// Reveal the actual objects once. A tall chapter may span several phone screens.
export function useEntrances() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const targets = document.querySelectorAll<HTMLElement>(
      ".chapter :is(.chapter-kicker,h2,.story-intro>p,.typeset,.score,.nova-controls,.codex,.fan,.get-app,.meet)",
    );
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const h = entry.boundingClientRect.height;
          if (
            entry.intersectionRect.height <
              Math.min(
                h * 0.28,
                (entry.rootBounds?.height ?? innerHeight) * 0.4,
              ) &&
            entry.intersectionRatio < 0.28
          )
            continue;
          entry.target.classList.remove("awaiting");
          entry.target.classList.add("arrived");
          reveal.unobserve(entry.target);
        }
      },
      {
        rootMargin: "-60px 0px -34px",
        threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.28, 0.5, 1],
      },
    );
    const pending = Array.from(targets).filter(
      (el) => el.getBoundingClientRect().top >= innerHeight,
    );
    for (const el of pending) {
      el.classList.add("awaiting");
      reveal.observe(el);
    }
    return () => {
      reveal.disconnect();
      pending.forEach((el) => el.classList.remove("awaiting", "arrived"));
    };
  }, []);
}
