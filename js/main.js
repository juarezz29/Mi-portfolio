const menuButton = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");

if (menuButton && siteNav) {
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
        const alpha = 0.15 + brightness * 0.65;

        if (brightness > 0.76) {
          codeContext.fillStyle = `rgba(118, 231, 255, ${alpha})`;
        } else if (brightness > 0.48) {
          codeContext.fillStyle = `rgba(37, 157, 229, ${alpha})`;
        } else {
          codeContext.fillStyle = `rgba(29, 91, 177, ${alpha})`;
        }
        codeContext.fillText(digit, x + bendX, y + bendY);
      }
    }

    for (let index = clickBursts.length - 1; index >= 0; index -= 1) {
      const burst = clickBursts[index];
      const age = time - burst.startedAt;
      const progress = age / burst.duration;
      if (progress >= 1) {
        clickBursts.splice(index, 1);
        continue;
      }

      const spread = Math.min(age / 300, 1);
      const fade = 1 - progress;
      for (let digitIndex = 0; digitIndex < burst.digits.length; digitIndex += 1) {
        const angle = (digitIndex / burst.digits.length) * Math.PI * 2 + burst.rotation + age * 0.0018;
        const radius = 12 + spread * 88 + Math.sin(age * 0.008 + digitIndex) * 7;
        const x = burst.x + Math.cos(angle) * radius;
        const y = burst.y + Math.sin(angle) * radius;
        codeContext.fillStyle = `rgba(128, 229, 255, ${fade * 0.95})`;
        codeContext.fillText(burst.digits[digitIndex], x, y);
      }
    }
  }

  function animateCodeWave(time) {
    drawCodeWave(time);
    animationFrame = window.requestAnimationFrame(animateCodeWave);
  }

  resizeCodeWave();
  if (!reduceMotion) animationFrame = window.requestAnimationFrame(animateCodeWave);
  window.addEventListener("pointerdown", (event) => {
    if (reduceMotion || !(event.target instanceof Element)) return;
    if (event.target.closest("a, button, h1, h2, h3, p, article, .profile-card, .specialty-list")) return;

    clickBursts.push({
      x: event.clientX,
      y: event.clientY,
      startedAt: performance.now(),
      duration: 1500,
      rotation: Math.random() * Math.PI * 2,
      digits: Array.from({ length: 32 }, () => Math.random() < 0.5 ? "0" : "1"),
    });
    if (clickBursts.length > 6) clickBursts.shift();
  });
  window.addEventListener("resize", () => {
    window.cancelAnimationFrame(animationFrame);
    resizeCodeWave();
    if (!reduceMotion) animationFrame = window.requestAnimationFrame(animateCodeWave);
  });
}
