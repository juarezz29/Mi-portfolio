const themeToggle = document.querySelector(".theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
  const isLight = theme === "light";
  document.documentElement.dataset.theme = theme;
  themeMeta?.setAttribute("content", isLight ? "#f5efe6" : "#090a12");

  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", String(isLight));
    themeToggle.setAttribute("aria-label", isLight ? "Cambiar a modo oscuro" : "Cambiar a modo claro");
    themeToggle.setAttribute("title", isLight ? "Cambiar a modo oscuro" : "Cambiar a modo claro");
    themeToggle.querySelector(".theme-label").textContent = isLight ? "Claro" : "Oscuro";
  }
}

let savedTheme = "dark";

try {
  savedTheme = localStorage.getItem("portfolio-theme") === "light" ? "light" : "dark";
} catch {
  savedTheme = "dark";
}

applyTheme(savedTheme);

themeToggle?.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  applyTheme(nextTheme);

  try {
    localStorage.setItem("portfolio-theme", nextTheme);
  } catch {
    // El cambio de tema sigue funcionando aunque el almacenamiento no esté disponible.
  }
});

const revealTargets = document.querySelectorAll(
  ".hero-copy, .hero-visual, .about-heading, .about-focus-card, .technologies-heading, .technology-group, .journey-heading, .journey-item, .journey-previous-card, .contact-panel"
);

document.querySelectorAll('a[target="_blank"]').forEach((link) => {
  if (!link.hasAttribute("rel")) link.setAttribute("rel", "noopener noreferrer");
});

const backToTopButton = document.querySelector(".back-to-top");

window.addEventListener("scroll", () => {
  backToTopButton?.classList.toggle("is-visible", window.scrollY > 520);
}, { passive: true });

backToTopButton?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, {
    threshold: 0.12,
    rootMargin: "0px 0px -8% 0px",
  });

  revealTargets.forEach((target) => {
    target.classList.add("reveal");
    revealObserver.observe(target);
  });
}

const menuButton = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");

if (menuButton && siteNav) {
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
      menuButton.setAttribute("aria-expanded", "false");
      siteNav.classList.remove("is-open");
      menuButton.focus();
    }
  });

  menuButton.addEventListener("click", () => {
    const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isExpanded));
    siteNav.classList.toggle("is-open", !isExpanded);
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      menuButton.setAttribute("aria-expanded", "false");
      siteNav.classList.remove("is-open");
    }

    const navLinks = document.querySelectorAll(".site-nav .nav-link");

    if ("IntersectionObserver" in window) {
      const sectionLinks = [...navLinks].map((link) => ({
        link,
        section: document.querySelector(link.getAttribute("href")),
      })).filter(({ section }) => section);

      const navObserver = new IntersectionObserver((entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!visibleEntry) return;

        sectionLinks.forEach(({ link, section }) => {
          const isActive = section === visibleEntry.target;
          link.classList.toggle("is-active", isActive);
          if (isActive) link.setAttribute("aria-current", "page");
          else link.removeAttribute("aria-current");
        });
      }, {
        threshold: [0.25, 0.45, 0.65],
        rootMargin: "-20% 0px -55% 0px",
      });

      sectionLinks.forEach(({ section }) => navObserver.observe(section));
    }
  });
}

// Permite girar la tarjeta del perfil con arrastre o con las flechas del teclado.
const profileCard = document.querySelector(".profile-card");

if (profileCard) {
  const cardInner = profileCard.querySelector(".profile-card-inner");
  const portraitStage = profileCard.querySelector(".portrait-stage");
  const portraitViews = profileCard.querySelectorAll(".profile-card-front .portrait-view");
  let rotationX = 0;
  let rotationY = 0;
  let dragStart = null;

  function viewForAngle(angle) {
    const normalizedAngle = ((angle % 360) + 360) % 360;
    if (normalizedAngle < 45 || normalizedAngle >= 315) return "front";
    if (normalizedAngle < 135) return "right";
    if (normalizedAngle < 225) return "back";
    return "left";
  }

  function showPortraitView(view) {
    portraitViews.forEach((image) => {
      image.classList.toggle("is-active", image.dataset.view === view);
    });
  }

  function setCardRotation() {
    cardInner.style.setProperty("--card-rotate-x", `${rotationX}deg`);
    cardInner.style.setProperty("--card-rotate-y", `${rotationY}deg`);
    showPortraitView(viewForAngle(rotationY));
  }

  portraitStage.addEventListener("pointermove", (event) => {
    if (dragStart || event.pointerType !== "mouse") return;

    const bounds = portraitStage.getBoundingClientRect();
    const horizontalPosition = (event.clientX - bounds.left) / bounds.width;
    const verticalPosition = (event.clientY - bounds.top) / bounds.height;
    const viewAngle = (horizontalPosition - 0.5) * 360;

    // El cursor selecciona la vista; la tarjeta acompaña con una inclinación sutil.
    showPortraitView(viewForAngle(viewAngle));
    cardInner.style.setProperty("--card-rotate-y", `${(horizontalPosition - 0.5) * 26}deg`);
    cardInner.style.setProperty("--card-rotate-x", `${(0.5 - verticalPosition) * 10}deg`);
  });

  portraitStage.addEventListener("pointerleave", () => {
    if (dragStart) return;
    rotationX = 0;
    rotationY = 0;
    setCardRotation();
  });

  profileCard.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;

    dragStart = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      rotationX,
      rotationY,
    };
    profileCard.classList.add("is-dragging");
    profileCard.setPointerCapture(event.pointerId);
  });

  profileCard.addEventListener("pointermove", (event) => {
    if (!dragStart || event.pointerId !== dragStart.pointerId) return;

    rotationY = dragStart.rotationY + (event.clientX - dragStart.x) * 0.8;
    rotationX = Math.max(-65, Math.min(65, dragStart.rotationX - (event.clientY - dragStart.y) * 0.45));
    setCardRotation();
  });

  function finishCardDrag(event) {
    if (!dragStart || event.pointerId !== dragStart.pointerId) return;
    dragStart = null;
    profileCard.classList.remove("is-dragging");
  }

  profileCard.addEventListener("pointerup", finishCardDrag);
  profileCard.addEventListener("pointercancel", finishCardDrag);
  profileCard.addEventListener("lostpointercapture", finishCardDrag);

  profileCard.addEventListener("keydown", (event) => {
    const step = event.shiftKey ? 30 : 12;

    if (event.key === "ArrowLeft") rotationY -= step;
    else if (event.key === "ArrowRight") rotationY += step;
    else if (event.key === "ArrowUp") rotationX = Math.max(-65, rotationX - step);
    else if (event.key === "ArrowDown") rotationX = Math.min(65, rotationX + step);
    else if (event.key === "Home") {
      rotationX = 0;
      rotationY = 0;
    } else return;

    event.preventDefault();
    setCardRotation();
  });
}

// Dibuja olas de dígitos binarios y una pequeña órbita al hacer clic en un espacio vacío.
const codeCanvas = document.querySelector(".code-wave");
const codeContext = codeCanvas?.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (codeCanvas && codeContext) {
  const fontSize = 11;
  const columnGap = 17;
  const rowGap = 19;
  const binaryGrid = [];
  const clickBursts = [];
  let canvasWidth = 0;
  let canvasHeight = 0;
  let animationFrame;

  function codeColors() {
    const isLightTheme = document.documentElement.dataset.theme === "light";

    return isLightTheme
      ? ["rgba(69, 50, 43, 0.82)", "rgba(35, 88, 112, 0.68)", "rgba(105, 63, 82, 0.58)"]
      : ["rgba(118, 231, 255, 0.65)", "rgba(37, 157, 229, 0.65)", "rgba(29, 91, 177, 0.65)"];
  }

  function resizeCodeWave() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvasWidth = codeCanvas.clientWidth;
    canvasHeight = codeCanvas.clientHeight;
    codeCanvas.width = Math.round(canvasWidth * pixelRatio);
    codeCanvas.height = Math.round(canvasHeight * pixelRatio);
    codeContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    binaryGrid.length = 0;
    const columns = Math.ceil(canvasWidth / columnGap) + 2;
    const rows = Math.ceil(canvasHeight / rowGap) + 2;
    for (let row = 0; row < rows; row += 1) {
      binaryGrid.push(Array.from({ length: columns }, () => Math.random() < 0.5 ? "0" : "1"));
    }
    drawCodeWave(performance.now());
  }

  function drawCodeWave(time) {
    codeContext.clearRect(0, 0, canvasWidth, canvasHeight);
    codeContext.font = `${fontSize}px "DM Mono", monospace`;
    codeContext.textBaseline = "middle";
    const [brightColor, mediumColor, dimColor] = codeColors();
    const scrollPhase = reduceMotion ? 0 : window.scrollY * 0.02;
    const drift = reduceMotion ? 0 : time * 0.00035;

    for (let row = 0; row < binaryGrid.length; row += 1) {
      for (let column = 0; column < binaryGrid[row].length; column += 1) {
        const x = column * columnGap;
        const y = row * rowGap;
        const wave = Math.sin(x * 0.008 + Math.sin(y * 0.012 + scrollPhase + drift) * 2.1);
        const current = Math.cos(y * 0.01 - x * 0.004 + scrollPhase * 1.2 - drift);
        const brightness = (wave + current + 2) / 4;
        const bendX = Math.sin(y * 0.013 + scrollPhase + drift) * 22
          + Math.cos(x * 0.006 + y * 0.01 + scrollPhase) * 13;
        const bendY = Math.sin(x * 0.007 - scrollPhase + drift) * 22
          + Math.cos(y * 0.009 + x * 0.003 + scrollPhase) * 13;
        const digit = binaryGrid[row][column];

        if (brightness > 0.76) {
          codeContext.fillStyle = brightColor;
        } else if (brightness > 0.48) {
          codeContext.fillStyle = mediumColor;
        } else {
          codeContext.fillStyle = dimColor;
        }
        codeContext.fillText(digit, x + bendX, y + bendY);
      }
    }

    for (let index = clickBursts.length - 1; index >= 0; index -= 1) {
      const burst = clickBursts[index];
      const age = time - burst.startedAt;
      if (burst.particles.every((particle) => age >= particle.life)) {
        clickBursts.splice(index, 1);
        continue;
      }

      for (const particle of burst.particles) {
        const progress = age / particle.life;
        if (progress >= 1) continue;

        const x = burst.x + particle.velocityX * age + Math.sin(age * 0.005 + particle.phase) * 3;
        const y = burst.y + particle.velocityY * age + 0.5 * particle.gravity * age ** 2;
        const fade = 1 - progress;

        codeContext.save();
        codeContext.translate(x, y);
        codeContext.rotate(particle.rotation + age * particle.spin * 0.001);
        codeContext.scale(0.8, 1.25);
        codeContext.font = `${particle.size}px "DM Mono", monospace`;
        codeContext.fillStyle = `rgba(142, 235, 255, ${fade * 0.95})`;
        codeContext.shadowColor = `rgba(90, 204, 255, ${fade * 0.75})`;
        codeContext.shadowBlur = 7;
        codeContext.fillText(particle.digit, 0, 0);
        codeContext.restore();
      }
    }
  }

  function animateCodeWave(time) {
    drawCodeWave(time);
    animationFrame = window.requestAnimationFrame(animateCodeWave);
  }

  resizeCodeWave();
  if (!reduceMotion) animationFrame = window.requestAnimationFrame(animateCodeWave);
  new MutationObserver(() => drawCodeWave(performance.now())).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  window.addEventListener("pointerdown", (event) => {
    if (reduceMotion || !(event.target instanceof Element)) return;
    if (event.target.closest("a, button, h1, h2, h3, p, article, .profile-card, .specialty-list")) return;

    clickBursts.push({
      x: event.clientX,
      y: event.clientY,
      startedAt: performance.now(),
      particles: Array.from({ length: 26 }, () => ({
        digit: Math.random() < 0.5 ? "0" : "1",
        velocityX: (Math.random() - 0.5) * 0.24,
        velocityY: -0.08 - Math.random() * 0.24,
        gravity: 0.00032 + Math.random() * 0.00016,
        size: 8 + Math.random() * 5,
        rotation: (Math.random() - 0.5) * 0.5,
        spin: (Math.random() - 0.5) * 0.8,
        phase: Math.random() * Math.PI * 2,
        life: 1100 + Math.random() * 650,
      })),
    });
    if (clickBursts.length > 6) clickBursts.shift();
  });
  window.addEventListener("resize", () => {
    window.cancelAnimationFrame(animationFrame);
    resizeCodeWave();
    if (!reduceMotion) animationFrame = window.requestAnimationFrame(animateCodeWave);
  });
}
