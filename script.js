const links = document.querySelectorAll('a[href^="#"]');
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

links.forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");
    if (targetId === "#") {
      event.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion.matches ? "auto" : "smooth",
      });
    }
  });
});

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
  document.documentElement.classList.add("js");

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

/* v3: greeting, 3D tilt, micro-animations */
(() => {
  const reduce = prefersReducedMotion.matches;
  const art = document.querySelector(".hero-art");
  const portrait = document.querySelector(".portrait");
  const bubble = document.querySelector(".hello-bubble");

  const spawnHearts = (count) => {
    if (reduce || !art || !portrait) return;
    const a = art.getBoundingClientRect();
    const p = portrait.getBoundingClientRect();
    const x = p.left - a.left + p.width * 0.93;
    const y = p.top - a.top + p.height * 0.17;
    for (let i = 0; i < count; i += 1) {
      const heart = document.createElement("span");
      heart.className = "heart-pop";
      heart.textContent = "♥";
      heart.style.left = `${x}px`;
      heart.style.top = `${y}px`;
      heart.style.setProperty("--hx", `${Math.round(Math.random() * 40 - 20)}px`);
      heart.style.animationDelay = `${i * 0.18}s`;
      heart.addEventListener("animationend", () => heart.remove());
      art.appendChild(heart);
    }
  };

  if (bubble) {
    setTimeout(() => bubble.classList.add("is-on"), reduce ? 0 : 900);
    setTimeout(() => spawnHearts(3), 1500);
  }

  let lastReplay = 0;
  const replay = () => {
    if (!bubble || Date.now() - lastReplay < 2500) return;
    lastReplay = Date.now();
    bubble.classList.remove("replay");
    void bubble.offsetWidth;
    bubble.classList.add("replay");
    spawnHearts(3);
  };

  if (portrait) {
    portrait.addEventListener("mouseenter", replay);
    portrait.addEventListener("click", replay);
  }

  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 901px)");
  if (art && portrait && finePointer.matches && !reduce) {
    art.addEventListener("mousemove", (event) => {
      const r = art.getBoundingClientRect();
      const x = (event.clientX - r.left) / r.width - 0.5;
      const y = (event.clientY - r.top) / r.height - 0.5;
      art.classList.add("is-tilting");
      portrait.style.setProperty("--ry", `${(x * 14).toFixed(2)}deg`);
      portrait.style.setProperty("--rx", `${(-y * 10).toFixed(2)}deg`);
      portrait.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
      portrait.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
      art.style.setProperty("--sx", `${(x * 16).toFixed(1)}px`);
      art.style.setProperty("--sy", `${(y * 12).toFixed(1)}px`);
    });
    art.addEventListener("mouseleave", () => {
      art.classList.remove("is-tilting");
      portrait.style.setProperty("--rx", "0deg");
      portrait.style.setProperty("--ry", "0deg");
      art.style.setProperty("--sx", "0px");
      art.style.setProperty("--sy", "0px");
    });
  }

  const age = document.querySelector(".experience-card strong");
  if (age && !reduce) {
    const target = parseInt(age.textContent, 10) || 0;
    const start = performance.now() + 600;
    const duration = 1100;
    age.textContent = "0";
    const tick = (now) => {
      const k = Math.min(1, Math.max(0, (now - start) / duration));
      age.textContent = String(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const role = document.querySelector(".role");
  const words = role ? (role.dataset.roles || "").split("|").filter(Boolean) : [];
  if (role && words.length > 1 && !reduce) {
    let w = 0;
    let i = words[0].length;
    let deleting = true;
    const step = () => {
      if (deleting) {
        if (i > 0) {
          i -= 1;
          role.textContent = words[w].slice(0, i);
          setTimeout(step, 35);
          return;
        }
        deleting = false;
        w = (w + 1) % words.length;
        setTimeout(step, 250);
        return;
      }
      if (i < words[w].length) {
        i += 1;
        role.textContent = words[w].slice(0, i);
        setTimeout(step, 70);
        return;
      }
      deleting = true;
      setTimeout(step, 2400);
    };
    setTimeout(step, 2800);
  }
})();
