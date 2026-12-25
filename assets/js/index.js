"use strict";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const root = document.documentElement; // الـ <html>

// localStorage 
const store = {
  get(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, value); } catch {}
  },
};

/* ========== 1) Active link حسب الـ scroll ========== */
const navLinks = $$('.nav-links a[href^="#"]');
const navSections = navLinks.map((link) => $(link.getAttribute("href")));

function updateActiveLink() {
  const line = $("#header").offsetHeight + 100;
  let current = 0;

  navSections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= line) current = i;
  });

  // لو وصلنا لآخر الصفحة نفعّل آخر لينك
  if (window.innerHeight + window.scrollY >= root.scrollHeight - 2) {
    current = navLinks.length - 1;
  }

  navLinks.forEach((link, i) => {
    link.classList.toggle("is-active", i === current);
    if (i === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

/* ========== 2) Dark / Light mode ========== */
const themeButton = $("#theme-toggle-button");

function setTheme(isDark) {
  root.classList.toggle("dark", isDark);
  themeButton.setAttribute("aria-pressed", String(isDark));
  store.set("theme", isDark ? "dark" : "light");
}

setTheme(store.get("theme") !== "light"); 
themeButton.addEventListener("click", () => {
  setTheme(!root.classList.contains("dark"));
});

/* ========== 3) Portfolio tabs ========== */
const filterButtons = $$(".portfolio-filter");
const portfolioItems = $$(".portfolio-item");

const activeClasses = [
  "active", "bg-linear-to-r", "from-primary", "to-secondary", "text-white",
  "hover:shadow-lg", "hover:shadow-primary/50",
];
const idleClasses = [
  "bg-white", "dark:bg-slate-800", "text-slate-600", "dark:text-slate-300",
  "hover:bg-slate-100", "dark:hover:bg-slate-700", "border",
  "border-slate-300", "dark:border-slate-700",
];

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((btn) => {
      const isActive = btn === button;
      activeClasses.forEach((c) => btn.classList.toggle(c, isActive));
      idleClasses.forEach((c) => btn.classList.toggle(c, !isActive));
      btn.setAttribute("aria-pressed", String(isActive));
    });

    portfolioItems.forEach((item) => {
      const show = filter === "all" || item.dataset.category === filter;
      item.classList.remove("is-entering");
      item.classList.toggle("is-hidden", !show);
      if (show) {
        void item.offsetWidth; // عشان الـ animation تشتغل من الأول
        item.classList.add("is-entering");
      }
    });

    updateActiveLink(); 
  });
});

/* ========== 4) Testimonials carousel ========== */
const track = $("#testimonials-carousel");
const cards = $$(".testimonial-card");
const dotsBox = $(".carousel-indicator").parentElement;
let slide = 0;

function cardsPerView() {
  if (window.matchMedia("(min-width: 1024px)").matches) return 3;
  if (window.matchMedia("(min-width: 640px)").matches) return 2;
  return 1;
}

const maxSlide = () => cards.length - cardsPerView();

function goToSlide(index) {
  const max = maxSlide();
  
  slide = index > max ? 0 : index < 0 ? max : index;

  const perView = cardsPerView();

  track.style.transform = `translateX(${slide * (100 / perView)}%)`;

  cards.forEach((card, i) => {
    card.inert = i < slide || i >= slide + perView;
  });

  [...dotsBox.children].forEach((dot, i) => {
    dot.classList.toggle("is-active", i === slide);
    dot.setAttribute("aria-selected", String(i === slide));
  });
}

function buildDots() {
  dotsBox.innerHTML = "";
  for (let i = 0; i <= maxSlide(); i++) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className =
      "carousel-indicator w-3 h-3 rounded-full bg-slate-400 dark:bg-slate-600 transition-all duration-300 hover:scale-125 cursor-pointer";
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `التوصية ${i + 1}`);
    dot.addEventListener("click", () => goToSlide(i));
    dotsBox.append(dot);
  }
  goToSlide(Math.min(slide, maxSlide()));
}

$("#next-testimonial").addEventListener("click", () => goToSlide(slide + 1));
$("#prev-testimonial").addEventListener("click", () => goToSlide(slide - 1));

// اmobile swipe
let touchStartX = 0;
track.addEventListener("touchstart", (e) => {
  touchStartX = e.changedTouches[0].clientX;
}, { passive: true });

track.addEventListener("touchend", (e) => {
  const distance = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(distance) > 50) goToSlide(slide + (distance > 0 ? 1 : -1));
}, { passive: true });

window.addEventListener("resize", buildDots);
buildDots();

/* ========== 5) Settings sidebar ========== */
const sidebar = $("#settings-sidebar");
const gearButton = $("#settings-toggle");

function setSidebar(open) {
  sidebar.classList.toggle("translate-x-full", !open);
  sidebar.setAttribute("aria-hidden", String(!open));
  sidebar.inert = !open;
  gearButton.setAttribute("aria-expanded", String(open));
  gearButton.classList.toggle("is-open", open);
}

const isSidebarOpen = () => gearButton.getAttribute("aria-expanded") === "true";

setSidebar(false);
gearButton.addEventListener("click", () => setSidebar(!isSidebarOpen()));
$("#close-settings").addEventListener("click", () => {
  setSidebar(false);
  gearButton.focus();
});

document.addEventListener("click", (e) => {
  if (!sidebar.contains(e.target) && !gearButton.contains(e.target)) {
    setSidebar(false);
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && isSidebarOpen()) {
    setSidebar(false);
    gearButton.focus();
  }
});

/* ----- الخطوط ----- */
const fontButtons = $$(".font-option");

function setFont(font) {
  document.body.classList.remove("font-tajawal", "font-cairo", "font-alexandria");
  document.body.classList.add(`font-${font}`);

  fontButtons.forEach((btn) => {
    const isActive = btn.dataset.font === font;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-checked", String(isActive));
  });
  store.set("font", font);
}

fontButtons.forEach((btn) => {
  btn.addEventListener("click", () => setFont(btn.dataset.font));
});

/* ----- الألوان ----- */
const rootStyles = getComputedStyle(root);
const defaultColors = ["primary", "secondary", "accent"].map(
  (name) => rootStyles.getPropertyValue(`--color-${name}`).trim()
);

// [primary, secondary, accent]
const colorThemes = [
  { name: "الافتراضي", colors: defaultColors },
  { name: "أزرق", colors: ["#3b82f6", "#06b6d4", "#14b8a6"] },
  { name: "أخضر", colors: ["#10b981", "#14b8a6", "#84cc16"] },
  { name: "برتقالي", colors: ["#f97316", "#f59e0b", "#ef4444"] },
  { name: "أحمر", colors: ["#ef4444", "#f43f5e", "#f97316"] },
  { name: "وردي", colors: ["#ec4899", "#d946ef", "#8b5cf6"] },
  { name: "بنفسجي", colors: ["#8b5cf6", "#a855f7", "#6366f1"] },
  { name: "ذهبي", colors: ["#d97706", "#eab308", "#ea580c"] },
];

const colorsGrid = $("#theme-colors-grid");

function setColor(index) {
  if (!colorThemes[index]) index = 0;

  ["primary", "secondary", "accent"].forEach((name, i) => {
    if (index === 0) root.style.removeProperty(`--color-${name}`);
    else root.style.setProperty(`--color-${name}`, colorThemes[index].colors[i]);
  });

  [...colorsGrid.children].forEach((btn, i) => {
    btn.setAttribute("aria-pressed", String(i === index));
  });
  store.set("color", index);
}

colorThemes.forEach(({ name, colors }, i) => {
  const swatch = document.createElement("button");
  swatch.type = "button";
  swatch.className = "color-swatch";
  swatch.title = name;
  swatch.setAttribute("aria-label", name);
  swatch.style.background = `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`;
  swatch.addEventListener("click", () => setColor(i));
  colorsGrid.append(swatch);
});

$("#reset-settings").addEventListener("click", () => {
  setFont("tajawal");
  setColor(0);
});

setFont(store.get("font") || "tajawal");
setColor(Number(store.get("color")) || 0);

/* ========== 6) Scroll to top ========== */
const topButton = $("#scroll-to-top");

function updateTopButton() {
  const show = window.scrollY > 400;
  topButton.classList.toggle("opacity-0", !show);
  topButton.classList.toggle("invisible", !show);
}

topButton.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

window.addEventListener("scroll", () => {
  updateActiveLink();
  updateTopButton();
}, { passive: true });

updateActiveLink();
updateTopButton();
