const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
const ease = "cubic-bezier(.16,1,.3,1)";

if (motion.matches && "IntersectionObserver" in window && Element.prototype.animate) {
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!motion.matches) continue;
      entry.target.animate(
        [{ opacity: .2, transform: "translateY(16px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 640, easing: ease },
      );
    }
  }, { threshold: .12 });
  for (const element of document.querySelectorAll("[data-reveal]")) reveal.observe(element);
}

/* Merch: front / back */
for (const button of document.querySelectorAll("[data-side]")) {
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-pressed") === "true") return;
    const back = button.dataset.side === "back";
    const shirt = document.querySelector("#shirt");
    shirt.src = back ? "assets/merch-back.webp" : "assets/merch-front.webp";
    shirt.alt = back ? "Чёрная футболка UNREAL26 сзади" : "Чёрная футболка UNREAL26 спереди";
    for (const item of document.querySelectorAll("[data-side]")) {
      item.setAttribute("aria-pressed", String(item === button));
    }
    if (motion.matches) shirt.animate?.([{ opacity: .5 }, { opacity: 1 }], { duration: 240 });
  });
}

/* Tour: past / upcoming / next, in each city's own time zone */
const localToday = (timeZone) => {
  const formatter = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
  const parts = Object.fromEntries(formatter.formatToParts().map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
};
const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
const plural = (n) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "день";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "дня";
  return "дней";
};
const whenText = (days) => days === 0 ? "Сегодня" : days === 1 ? "Завтра" : `Через ${days} ${plural(days)}`;

let next = null;
for (const event of document.querySelectorAll("[data-event-date]")) {
  const today = localToday(event.dataset.timezone);
  const date = event.dataset.eventDate;
  const past = today > date;
  for (const element of event.querySelectorAll("[data-upcoming]")) element.hidden = past;
  for (const element of event.querySelectorAll("[data-past]")) element.hidden = !past;
  event.classList.toggle("is-past", past);
  const status = event.querySelector("[data-status]");
  if (past) {
    if (status) status.textContent = "Состоялся";
    continue;
  }
  if (!next && event.classList.contains("tour-row")) {
    next = event;
    event.classList.add("is-next");
    if (status) status.textContent = `Ближайший концерт, ${whenText(daysBetween(today, date)).toLowerCase()}`;
    event.dataset.when = whenText(daysBetween(today, date));
  }
}

const card = document.querySelector("[data-next]");
if (card && next) {
  const city = next.querySelector(".tour-city").textContent;
  const venue = next.querySelector(".venue").textContent;
  const day = next.querySelector(".tour-date b").textContent;
  const wd = next.querySelector(".tour-wd").textContent;
  card.querySelector("[data-next-city]").textContent = city;
  card.querySelector("[data-next-meta]").textContent = `${venue} · ${wd}`;
  card.querySelector("[data-next-day]").textContent = day;
  card.querySelector("[data-next-when]").textContent = next.dataset.when.toLowerCase();
  card.href = next.querySelector("[data-upcoming]").href;
  card.setAttribute("aria-label", `Ближайший концерт: ${city}, ${Number(day)} декабря, ${venue}. Купить билеты`);
  card.hidden = false;
}

/* Event page: copy link */
const copy = document.querySelector("[data-copy]");
if (copy) {
  copy.addEventListener("click", async () => {
    const status = document.querySelector("#copy-status");
    try {
      await navigator.clipboard.writeText(location.href.split("#")[0]);
      status.textContent = "Ссылка скопирована.";
    } catch {
      status.textContent = "Скопируйте адрес из строки браузера.";
    }
  });
}

/* Mobile menu */
const menuBtn = document.querySelector(".menu-btn");
const siteNav = document.querySelector("#site-nav");
if (menuBtn && siteNav) {
  const setMenu = (open) => {
    menuBtn.setAttribute("aria-expanded", String(open));
    document.documentElement.classList.toggle("menu-open", open);
  };
  menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
  siteNav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  window.matchMedia("(min-width: 621px)").addEventListener("change", () => setMenu(false));
}
