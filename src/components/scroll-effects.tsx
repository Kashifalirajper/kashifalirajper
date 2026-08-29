"use client";

import { useEffect } from "react";

export default function ScrollEffects() {
  useEffect(() => {
    const selectors = ".section-heading,.case-study,.more-heading,.app-card,.career article,.principles article,.contact-inner";
    const items = Array.from(document.querySelectorAll<HTMLElement>(selectors));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const progress = document.createElement("div");
    progress.className = "scroll-progress";
    progress.setAttribute("aria-hidden", "true");
    document.body.appendChild(progress);

    const updateProgress = () => {
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${distance > 0 ? Math.min(1, window.scrollY / distance) : 0})`;
    };

    if (reduce) {
      items.forEach(item => item.classList.add("is-visible"));
    } else {
      items.forEach((item, index) => {
        item.classList.add("reveal-item");
        item.style.setProperty("--reveal-delay", `${(index % 3) * 55}ms`);
        const rect = item.getBoundingClientRect();
        if (rect.top < window.innerHeight * .94 || rect.bottom < 0) item.classList.add("is-visible");
      });
      document.documentElement.classList.add("motion-ready");
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px 12% 0px", threshold: .04 });
    items.filter(item => !item.classList.contains("is-visible")).forEach(item => observer.observe(item));
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      progress.remove();
      document.documentElement.classList.remove("motion-ready");
    };
  }, []);

  return null;
}
