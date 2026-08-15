const canvas = document.getElementById("rain");
const ctx = canvas.getContext("2d");
const loader = document.getElementById("loader");
const cursor = document.querySelector(".cursor");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouch = matchMedia("(pointer: coarse)").matches;

let width = 0;
let height = 0;
let drops = [];
let splashes = [];

function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}

function spawnDrops() {
    const count = Math.min(220, Math.floor(width / 7));
    drops = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      len: 14 + Math.random() * 22,
      speed: 7 + Math.random() * 12,
      opacity: 0.18 + Math.random() * 0.42,
    }));
}

function drawRain() {
  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = 1;
  drops.forEach((drop) => {
    ctx.strokeStyle = `rgba(158, 201, 214, ${drop.opacity})`;
    ctx.beginPath();
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x, drop.y + drop.len);
    ctx.stroke();
    drop.y += drop.speed;
    if (drop.y > height) {
      splashes.push({
        x: drop.x,
        y: height - 8,
        r: 1,
        a: 0.35,
      });
      drop.y = -drop.len;
      drop.x = Math.random() * width;
    }
  });

  splashes = splashes.filter((s) => s.a > 0.02);
  splashes.forEach((s) => {
    ctx.strokeStyle = `rgba(201, 165, 106, ${s.a})`;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, s.r * 2.2, s.r * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();
    s.r += 0.45;
    s.a *= 0.94;
  });

  requestAnimationFrame(drawRain);
}

window.addEventListener("resize", () => {
  resize();
  spawnDrops();
});

resize();
spawnDrops();
if (!reduceMotion) {
  drawRain();
}

window.addEventListener("load", () => {
  setTimeout(() => loader.classList.add("is-gone"), 2200);
});

if (!isTouch) {
  window.addEventListener("mousemove", (e) => {
    cursor.style.left = `${e.clientX}px`;
    cursor.style.top = `${e.clientY}px`;
  });

  document.querySelectorAll("a, button").forEach((link) => {
    link.addEventListener("mouseenter", () => cursor.classList.add("is-link"));
    link.addEventListener("mouseleave", () => cursor.classList.remove("is-link"));
  });
} else {
  document.body.classList.add("is-touch");
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("reveal");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.18 }
);

document
  .querySelectorAll(".quote, .about, .voice, .gallery, .film, .awards, .close")
  .forEach((el) => observer.observe(el));

const slideSources = [
  "img/baran-01.jpg",
  "img/baran-02.jpg",
  "img/baran-03.jpg",
  "img/baran-04.png",
  "img/baran-05.png",
  "img/baran-06.png",
];
const slideKeys = ["cap1", "cap2", "cap3", "cap4", "cap5", "cap6"];

let currentLang = "fa";

function t(key) {
  return I18N[currentLang][key];
}

function fillMarquee() {
  const track = document.getElementById("marqueeTrack");
  const words = I18N[currentLang].marquee;
  track.innerHTML = [...words, ...words].map((word) => `<span>${word}</span>`).join("");
}

function applyLang(lang) {
  currentLang = I18N[lang] ? lang : "fa";
  const pack = I18N[currentLang];
  document.documentElement.lang = currentLang;
  document.documentElement.dir = pack.dir;
  document.title = pack.title;
  const meta = document.getElementById("metaDesc");
  if (meta) meta.setAttribute("content", pack.description);

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (pack[key] != null) el.textContent = pack[key];
  });
  document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
    const key = el.getAttribute("data-i18n-alt");
    if (pack[key]) el.setAttribute("alt", pack[key]);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria");
    if (pack[key]) el.setAttribute("aria-label", pack[key]);
  });

  fillMarquee();
  localStorage.setItem("lang", currentLang);
  const url = new URL(window.location.href);
  url.searchParams.set("lang", currentLang);
  history.replaceState(null, "", url);
}

const requested =
  new URLSearchParams(window.location.search).get("lang") ||
  localStorage.getItem("lang") ||
  "fa";
applyLang(requested);

document.getElementById("langToggle").addEventListener("click", () => {
  applyLang(currentLang === "fa" ? "en" : "fa");
});

const lightbox = document.getElementById("lightbox");
const lightboxImg = lightbox.querySelector("img");
const lightboxCaption = lightbox.querySelector("figcaption");
let slideIndex = 0;

function showSlide(index) {
  slideIndex = (index + slideSources.length) % slideSources.length;
  lightboxImg.src = slideSources[slideIndex];
  lightboxImg.alt = t(slideKeys[slideIndex]);
  lightboxCaption.textContent = t(slideKeys[slideIndex]);
}

function openLightbox(index) {
  showSlide(index);
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.hidden = true;
  document.body.style.overflow = "";
}

document.querySelectorAll(".gallery__item").forEach((item) => {
  item.addEventListener("click", () => openLightbox(Number(item.dataset.index)));
});

lightbox.querySelector(".lightbox__close").addEventListener("click", closeLightbox);
lightbox.querySelector(".lightbox__prev").addEventListener("click", () => showSlide(slideIndex - 1));
lightbox.querySelector(".lightbox__next").addEventListener("click", () => showSlide(slideIndex + 1));
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

window.addEventListener("keydown", (e) => {
  if (lightbox.hidden) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowRight") showSlide(slideIndex - 1);
  if (e.key === "ArrowLeft") showSlide(slideIndex + 1);
});
