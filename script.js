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

// Scroll reveal
const revealEls = document.querySelectorAll(".reveal");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealEls.forEach((el) => el.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
  );

  revealEls.forEach((el) => observer.observe(el));
}

// Lightweight hero shader (WebGL, no dependencies)
(() => {
  const canvas = document.querySelector("#hero-shader");
  if (!canvas) return;

  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
    preserveDrawingBuffer: false,
  });

  if (!gl) {
    canvas.remove();
    return;
  }

  const vertSrc = `
    attribute vec2 a_pos;
    void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
  `;

  const fragSrc = `
    precision mediump float;
    uniform vec2 u_res;
    uniform float u_time;
    uniform vec3 u_bg;
    uniform vec3 u_c1;
    uniform vec3 u_c2;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p *= 2.03;
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / u_res;
      vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
      float t = u_time * 0.055;

      float n1 = fbm(p * 1.7 + vec2(t, -t * 0.6));
      float n2 = fbm(p * 2.4 + vec2(-t * 0.45, t * 0.35) + n1);
      float glow = smoothstep(0.38, 0.92, n2);

      vec3 col = mix(u_bg, mix(u_c1, u_c2, uv.x), glow * 0.65);
      col *= 1.0 - 0.28 * length(uv - 0.5);
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const compile = (type, src) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const program = gl.createProgram();
  const vs = compile(gl.VERTEX_SHADER, vertSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fragSrc);

  if (!vs || !fs || !program) {
    canvas.remove();
    return;
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    canvas.remove();
    return;
  }

  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, "u_res");
  const uTime = gl.getUniformLocation(program, "u_time");
  const uBg = gl.getUniformLocation(program, "u_bg");
  const uC1 = gl.getUniformLocation(program, "u_c1");
  const uC2 = gl.getUniformLocation(program, "u_c2");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const toRgb = (value) => {
    const hex = value.trim().replace("#", "");
    const pairs =
      hex.length === 3
        ? [hex[0] + hex[0], hex[1] + hex[1], hex[2] + hex[2]]
        : [hex.slice(0, 2), hex.slice(2, 4), hex.slice(4, 6)];
    if (pairs.length !== 3 || pairs.some((p) => p.length !== 2)) return null;
    return pairs.map((p) => parseInt(p, 16) / 255);
  };

  const syncColors = () => {
    const styles = getComputedStyle(document.documentElement);
    const bg = toRgb(styles.getPropertyValue("--bg"));
    const c1 = toRgb(styles.getPropertyValue("--accent"));
    const c2 = toRgb(styles.getPropertyValue("--accent-2"));
    if (!bg || !c1 || !c2) return;
    gl.uniform3fv(uBg, bg);
    gl.uniform3fv(uC1, c1);
    gl.uniform3fv(uC2, c2);
  };

  syncColors();
  window.addEventListener("themechange", syncColors);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let scale = dpr * 0.55;
    if (rect.width * scale > 900) scale = 900 / rect.width;
    const width = Math.max(1, Math.round(rect.width * scale));
    const height = Math.max(1, Math.round(rect.height * scale));
    if (canvas.width === width && canvas.height === height) return;
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
    gl.uniform2f(uRes, width, height);
  };

  const draw = (time) => {
    gl.uniform1f(uTime, time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  let raf = 0;
  let elapsed = 0;
  let last = 0;
  let inView = true;

  const frame = (now) => {
    elapsed += Math.min((now - last) / 1000, 0.05);
    last = now;
    draw(elapsed);
    raf = requestAnimationFrame(frame);
  };

  const play = () => {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const pause = () => {
    if (!raf) return;
    cancelAnimationFrame(raf);
    raf = 0;
  };

  resize();

  if (reducedMotion) {
    draw(12);
  } else {
    play();
  }

  window.addEventListener("resize", () => {
    resize();
    if (reducedMotion) draw(12);
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (reducedMotion) return;
        if (inView && document.visibilityState === "visible") play();
        else pause();
      },
      { threshold: 0 }
    ).observe(canvas);
  }

  document.addEventListener("visibilitychange", () => {
    if (reducedMotion) return;
    if (document.visibilityState === "visible" && inView) play();
    else pause();
  });
})();

// Motion & interaction layer
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const fine = window.matchMedia("(pointer: fine)");
  const motionOK = () => !reduced.matches;

  // Scroll progress bar
  const progress = document.querySelector("#scroll-progress");
  if (progress) {
    let ticking = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      progress.style.transform = `scaleX(${ratio})`;
      ticking = false;
    };
    update();
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
      },
      { passive: true }
    );
    window.addEventListener("resize", update);
  }

  // Active nav link
  const navLinks = Array.from(document.querySelectorAll(".nav-menu a[href^='#']")).filter(
    (a) => !a.classList.contains("nav-cta")
  );
  if (navLinks.length && "IntersectionObserver" in window) {
    const byId = new Map(navLinks.map((a) => [a.getAttribute("href").slice(1), a]));
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((a) => a.classList.remove("is-active"));
          const link = byId.get(entry.target.id);
          if (link) link.classList.add("is-active");
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    byId.forEach((_, id) => {
      const section = document.getElementById(id);
      if (section) navObserver.observe(section);
    });
  }

  // Hero pointer parallax
  const hero = document.querySelector(".hero");
  if (hero && fine.matches && motionOK()) {
    hero.addEventListener(
      "pointermove",
      (event) => {
        const r = hero.getBoundingClientRect();
        hero.style.setProperty("--px", ((event.clientX - r.left) / r.width - 0.5).toFixed(3));
        hero.style.setProperty("--py", ((event.clientY - r.top) / r.height - 0.5).toFixed(3));
      },
      { passive: true }
    );
    hero.addEventListener("pointerleave", () => {
      hero.style.setProperty("--px", 0);
      hero.style.setProperty("--py", 0);
    });
  }

  // Magnetic buttons
  if (fine.matches && motionOK()) {
    document.querySelectorAll(".btn, .nav-cta").forEach((el) => {
      el.addEventListener(
        "pointermove",
        (event) => {
          const r = el.getBoundingClientRect();
          const x = ((event.clientX - r.left) / r.width - 0.5) * 12;
          const y = ((event.clientY - r.top) / r.height - 0.5) * 10;
          el.style.setProperty("--tx", `${x.toFixed(1)}px`);
          el.style.setProperty("--ty", `${y.toFixed(1)}px`);
        },
        { passive: true }
      );
      el.addEventListener("pointerleave", () => {
        el.style.setProperty("--tx", "0px");
        el.style.setProperty("--ty", "0px");
      });
    });
  }

  // 3D tilt + spotlight on project screenshots
  document.querySelectorAll(".browser").forEach((card) => {
    card.addEventListener(
      "pointermove",
      (event) => {
        const r = card.getBoundingClientRect();
        const px = (event.clientX - r.left) / r.width;
        const py = (event.clientY - r.top) / r.height;
        card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        if (!motionOK() || !fine.matches) return;
        card.style.setProperty("--ry", `${((px - 0.5) * 7).toFixed(2)}deg`);
        card.style.setProperty("--rx", `${((0.5 - py) * 5).toFixed(2)}deg`);
      },
      { passive: true }
    );
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });

  // Custom cursor (fine pointers only)
  const cursor = document.querySelector("#cursor");
  if (cursor && fine.matches && motionOK()) {
    document.documentElement.classList.add("has-cursor");
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let x = targetX;
    let y = targetY;
    window.addEventListener(
      "pointermove",
      (event) => {
        targetX = event.clientX;
        targetY = event.clientY;
      },
      { passive: true }
    );
    const loop = () => {
      x += (targetX - x) * 0.2;
      y += (targetY - y) * 0.2;
      cursor.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    document.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("pointerenter", () => cursor.classList.add("is-hover"));
      el.addEventListener("pointerleave", () => cursor.classList.remove("is-hover"));
    });
  }
})();

// Featured screenshot slideshows
(() => {
  const DELAY = 3000;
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

// Theme toggle
(() => {
  const root = document.documentElement;
  const toggle = document.querySelector(".theme-toggle");
  if (!toggle) return;
  const meta = document.querySelector('meta[name="theme-color"]');

  const reflect = () => {
    const light = root.dataset.theme === "light";
    toggle.setAttribute("aria-pressed", String(light));
    toggle.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
    if (meta) meta.setAttribute("content", light ? "#f5f7fa" : "#0a0e13");
  };

  reflect();

  toggle.addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    reflect();
    window.dispatchEvent(new CustomEvent("themechange", { detail: next }));
  });
})();
