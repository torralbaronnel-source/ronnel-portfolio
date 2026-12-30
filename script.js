// Ronnel Quistadio Torralba — portfolio interactions

const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const menu = document.querySelector("#nav-menu");
const year = document.querySelector("#year");

// Current year in the footer
if (year) {
  year.textContent = String(new Date().getFullYear());
}

// Header border once the page scrolls
const onScroll = () => {
  if (!header) return;
  header.classList.toggle("is-scrolled", window.scrollY > 12);
};
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// Mobile navigation
if (toggle && menu) {
  const closeMenu = () => {
    toggle.setAttribute("aria-expanded", "false");
    menu.classList.remove("is-open");
  };

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    menu.classList.toggle("is-open", !open);
  });

  menu.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) closeMenu();
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeMenu();
  });
}

// Featured screenshot slideshows
(() => {
  const DELAY = 4500;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll(".feature-media").forEach((media) => {
    const frames = Array.from(media.querySelectorAll(".shot-frame"));
    if (frames.length < 2) return;
    const dots = Array.from(media.querySelectorAll(".shot-dot"));
    const prev = media.querySelector(".shot-prev");
    const next = media.querySelector(".shot-next");

    let index = 0;
    let timer = 0;
    let hovering = false;
    let focused = false;
    let inView = true;

    const show = (target) => {
      index = (target + frames.length) % frames.length;
      frames.forEach((frame, i) => frame.classList.toggle("is-active", i === index));
      dots.forEach((dot, i) => {
        const active = i === index;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-pressed", String(active));
      });
    };

    const start = () => {
      if (reduced || hovering || focused || !inView || timer) return;
      timer = window.setInterval(() => show(index + 1), DELAY);
    };

    const stop = () => {
      window.clearInterval(timer);
      timer = 0;
    };

    const syncPause = () => {
      if (hovering || focused) stop();
      else start();
    };

    const go = (target) => {
      show(target);
      stop();
      start();
    };

    if (prev) prev.addEventListener("click", () => go(index - 1));
    if (next) next.addEventListener("click", () => go(index + 1));
    dots.forEach((dot, i) => dot.addEventListener("click", () => go(i)));

    media.addEventListener("pointerenter", () => {
      hovering = true;
      syncPause();
    });
    media.addEventListener("pointerleave", () => {
      hovering = false;
      syncPause();
    });
    media.addEventListener("focusin", () => {
      focused = true;
      syncPause();
    });
    media.addEventListener("focusout", (event) => {
      if (event.relatedTarget && media.contains(event.relatedTarget)) return;
      focused = false;
      syncPause();
    });

    show(0);

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting;
          if (inView) syncPause();
          else stop();
        },
        { threshold: 0.2 }
      ).observe(media);
    } else {
      start();
    }
  });
})();

// FAQ category filter
(() => {
  const section = document.querySelector("#faq");
  if (!section) return;
  const buttons = Array.from(section.querySelectorAll(".filter-btn"));
  const items = Array.from(section.querySelectorAll(".faq-item"));
  if (!buttons.length || !items.length) return;

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter || "all";
      buttons.forEach((other) => {
        const active = other === button;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });
      items.forEach((item) => {
        const matches = filter === "all" || item.dataset.category === filter;
        item.hidden = !matches;
        if (!matches) item.open = false;
      });
    });
  });
})();
