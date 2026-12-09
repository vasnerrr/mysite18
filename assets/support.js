/* REALLOWLY PLUTO: support assistant.
   Answers from the site's own data. To plug in a real language model later, set
   data-endpoint="https://…" on this script tag: the widget will POST
   {message, history, context} there and show the "reply" field of the JSON answer,
   falling back to the local answers if the request fails. */
(() => {
  const DATA = {"cities": [{"slug": "kazan", "name": "Казань", "date": "2026-12-08", "d": 8, "wd": "вт", "tz": "Europe/Moscow", "venue": "Werk", "tickets": "https://kazan.qtickets.events/268568-reallowly-pluto", "page": "tour/kazan-2026-12-08/index.html"}, {"slug": "ufa", "name": "Уфа", "date": "2026-12-10", "d": 10, "wd": "чт", "tz": "Asia/Yekaterinburg", "venue": "Проспект", "tickets": "https://ufa.qtickets.events/268573-reallowly-pluto", "page": "tour/ufa-2026-12-10/index.html"}, {"slug": "ekaterinburg", "name": "Екатеринбург", "date": "2026-12-11", "d": 11, "wd": "пт", "tz": "Asia/Yekaterinburg", "venue": "Пространство Ц", "tickets": "https://ekb.qtickets.events/268574-reallowly-pluto", "page": "tour/ekaterinburg-2026-12-11/index.html"}, {"slug": "tyumen", "name": "Тюмень", "date": "2026-12-13", "d": 13, "wd": "вс", "tz": "Asia/Yekaterinburg", "venue": "Точка", "tickets": "https://tumen.qtickets.events/268576-reallowly-pluto", "page": "tour/tyumen-2026-12-13/index.html"}], "platforms": [["https://vk.ru/artist/1111677529848317867", "VK Музыка"], ["https://music.yandex.ru/artist/19715670", "Яндекс Музыка"], ["https://open.spotify.com/artist/18h2oQ6V0wep5HjHRgHLaX", "Spotify"], ["https://music.apple.com/ru/artist/reallowly-pluto/1698850187", "Apple Music"], ["https://soundcloud.com/sven-288928499", "SoundCloud"]], "telegram": "https://t.me/RealLowlyPlutolive", "ep": "https://band.link/rlpoutsider", "mgmt": "reallowlyplutomgmt@gmail.com", "booking": "reallowlyplutobooking@gmail.com", "merch": {"price": "3 000 ₽ / 120 BYN", "sizes": ["M", "L", "XL", "XL+"], "countries": "Россия, Беларусь, Казахстан"}};
  const script = document.currentScript;
  const ROOT = new URL("..", script.src).href;
  const ENDPOINT = (script.dataset.endpoint || "").trim();
  const MONTH = "декабря";

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const link = (href, text, ext = true) =>
    `<a href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ""}>${esc(text)}</a>`;
  const page = (c) => ROOT + c.page;

  /* Concert status in the city's own time zone, same rule as the tour list */
  function todayIn(tz) {
    const p = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    return p;
  }
  function status(c) {
    const t = todayIn(c.tz);
    if (t > c.date) return "past";
    if (t === c.date) return "today";
    return "soon";
  }
  const upcoming = () => DATA.cities.filter((c) => status(c) !== "past");
  const when = (c) => {
    const s = status(c);
    if (s === "past") return "уже прошёл";
    if (s === "today") return "сегодня";
    const t = todayIn(c.tz), d = (Date.parse(c.date) - Date.parse(t)) / 864e5;
    return d === 1 ? "завтра" : `через ${d} ${d < 5 ? "дня" : "дней"}`;
  };
  const cityLine = (c) => `<b>${esc(c.name)}</b>, ${c.d} ${MONTH} (${esc(c.wd)}), ${esc(c.venue)}: ${when(c)}`;

  const contacts = () =>
    `Telegram-канал: ${link(DATA.telegram, "@RealLowlyPlutolive")}<br>` +
    `Менеджмент: ${link("mailto:" + DATA.mgmt, DATA.mgmt, false)}<br>` +
    `Букинг концертов: ${link("mailto:" + DATA.booking, DATA.booking, false)}`;

  /* Intents: keyword stems, answer builder */
  const CITY_STEMS = { kazan: ["казан", "kazan"], ufa: ["уф", "ufa"], ekaterinburg: ["екатеринб", "екб", "ебург", "ekb"], tyumen: ["тюмен", "tyumen"] };

  const INTENTS = [
    { id: "refund", stems: ["возврат", "вернут", "верну", "сдать билет", "отмен", "деньги назад"],
      answer: () => `Билеты продаёт Qtickets, поэтому возврат оформляется там же, где была покупка: на странице заказа или через поддержку Qtickets. Условия возврата зависят от площадки и времени до концерта, их подтвердит Qtickets.<br><br>Если вопрос не решается, напиши менеджменту: ${link("mailto:" + DATA.mgmt, DATA.mgmt, false)}` },
    { id: "ticket-problem", stems: ["не приш", "не получ", "потерял", "потеряла", "электронн", "qr", "куар", "почт", "письм", "не могу купить", "ошибк", "оплат"],
      answer: () => `Электронный билет Qtickets присылает на почту, которую ты указал при покупке. Проверь папку «Спам» и «Промоакции». Если письма нет или оплата прошла с ошибкой, напиши в поддержку Qtickets с номером заказа: только они видят покупки.<br><br>Если там не помогли: ${link("mailto:" + DATA.mgmt, DATA.mgmt, false)}` },
    { id: "time", stems: ["во сколько", "время", "начало", "начинает", "старт", "вход", "возраст", "18+", "16+", "дресс", "фейсконтрол"],
      answer: () => `Время начала, открытие входа и возрастное ограничение указаны на странице концерта в Qtickets. У каждого города своя площадка, поэтому лучше смотреть там:<br>${DATA.cities.map((c) => `${link(c.tickets, c.name)}, ${esc(c.venue)}`).join("<br>")}` },
    { id: "tickets", stems: ["билет", "купить", "цен", "стоит", "стоимост", "сколько", "танцпол", "vip", "вип", "категори"],
      answer: () => {
        const list = upcoming();
        if (!list.length) return `Осенний тур 2026 завершился. Анонсы новых концертов появятся в ${link(DATA.telegram, "Telegram-канале")}.`;
        return `Билеты продаются на Qtickets, там же видны цены и свободные категории:<br>${list.map((c) => `${cityLine(c)}. ${link(c.tickets, "Купить")}`).join("<br>")}`;
      } },
    { id: "tour", stems: ["тур", "концерт", "дат", "когда", "где", "город", "расписан", "выступ", "приед", "будет в", "москв", "питер", "минск", "спб"],
      answer: (text) => {
        let extra = "";
        if (/москв|питер|спб|минск|петербург|новосиб|самар|краснодар/.test(text))
          extra = `В этом туре только четыре города. Новые даты анонсируются в ${link(DATA.telegram, "Telegram-канале")}.<br><br>`;
        return extra + `Осенний тур 2026:<br>${DATA.cities.map((c) => `${cityLine(c)}${status(c) === "past" ? "" : `. ${link(c.tickets, "Билеты")}`}`).join("<br>")}`;
      } },
    { id: "merch", stems: ["мерч", "футболк", "размер", "одежд", "unreal", "доставк", "шмот", "худи"],
      answer: () => `Мерч UNREAL26: чёрная футболка из плотной ткани, ${esc(DATA.merch.price)}. Размеры: ${DATA.merch.sizes.join(", ")}. Страны: ${esc(DATA.merch.countries)}.<br><br>Как и где купить, сообщают в ${link(DATA.telegram, "Telegram-канале")}. ${link(ROOT + "index.html#merch", "Посмотреть футболку", false)}` },
    { id: "poster", stems: ["афиш", "сторис", "stories", "скачат", "картинк", "я был"],
      answer: () => `Афишу «Я был на концерте» для сторис можно скачать на странице своего города, формат PNG 1080×1920:<br>${DATA.cities.map((c) => link(page(c), c.name, false)).join(" · ")}` },
    { id: "photo", stems: ["фото", "фотоотчет", "снимк", "видео"],
      answer: () => `Фотоотчёт появится на странице города, когда будут готовы снимки:<br>${DATA.cities.map((c) => link(page(c) + "#report", c.name, false)).join(" · ")}<br><br>О публикации обычно пишут в ${link(DATA.telegram, "Telegram-канале")}.` },
    { id: "music", stems: ["слуша", "послуша", "прослуша", "музык", "трек", "песн", "альбом", "релиз", "outsider", "аутсайдер", "spotify", "яндекс", "вк ", "vk", "apple", "soundcloud"],
      answer: () => `Новый EP «Outsider»: ${link(DATA.ep, "слушать")}<br>Все площадки: ${DATA.platforms.map(([u, n]) => link(u, n)).join(" · ")}` },
    { id: "contacts", stems: ["контакт", "связ", "менеджер", "менедж", "mgmt", "букинг", "booking", "сотрудн", "реклам", "организ", "пригласит", "заказать", "оператор", "человек", "жалоб"],
      answer: () => `Связаться с командой:<br>${contacts()}` },
    { id: "artist", stems: ["кто так", "кто он", "об артист", "откуда", "биограф", "плуто", "pluto"],
      answer: () => `REALLOWLY PLUTO — белорусский артист, который соединяет рэп, лоуфай-хаус и клубную электронику. Последний релиз — EP «Outsider» (2026). ${link(ROOT + "index.html#artist", "Подробнее", false)}` },
    { id: "hello", stems: ["привет", "здравств", "хай", "добрый", "салют", "hello", "hi"],
      answer: () => `Привет! Спроси про даты тура, билеты, возврат, мерч или музыку. Если нужен человек, дам контакты.` },
    { id: "thanks", stems: ["спасиб", "благодар", "спс", "thanks"],
      answer: () => `Пожалуйста. Увидимся на концерте.` },
  ];

  function norm(s) {
    return " " + s.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\p{N}+ ]+/gu, " ").replace(/\s+/g, " ") + " ";
  }

  function localAnswer(raw) {
    const text = norm(raw);
    const city = DATA.cities.find((c) => CITY_STEMS[c.slug].some((s) => text.includes(" " + s)));
    let best = null, score = 0;
    for (const it of INTENTS) {
      const n = it.stems.filter((s) => text.includes(" " + s)).length;
      if (n > score) { best = it; score = n; }
    }
    if (city && (!best || ["tour", "tickets", "time", "hello"].includes(best.id))) {
      const s = status(city);
      const base = `${cityLine(city)}.`;
      if (s === "past")
        return `${base}<br>Афиша для сторис и фотоотчёт: ${link(page(city), "страница концерта", false)}.`;
      return `${base}<br>${link(city.tickets, "Билеты на Qtickets")}: там же время начала, вход и возрастное ограничение.<br>${link(page(city), "Страница концерта", false)}`;
    }
    if (best) return best.answer(text);
    return `Не уверен, что понял вопрос. Я знаю про даты тура, билеты, возврат, мерч, афиши и музыку. Если вопрос другой, напиши команде:<br>${contacts()}`;
  }

  async function remoteAnswer(message, history) {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history, context: DATA }),
    });
    if (!res.ok) throw new Error(res.status);
    const json = await res.json();
    if (!json.reply) throw new Error("empty");
    return esc(json.reply).replace(/\n/g, "<br>");
  }

  /* UI */
  const CHIPS = [
    ["Даты тура", "Когда и где концерты?"],
    ["Купить билет", "Как купить билет?"],
    ["Возврат", "Как вернуть билет?"],
    ["Мерч", "Какие размеры у мерча?"],
    ["Связаться", "Как связаться с командой?"],
  ];
  const ICON_CHAT = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12Z"/></svg>';
  const ICON_X = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  const ICON_SEND = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';

  const root = document.createElement("div");
  root.className = "sup";
  root.innerHTML = `
    <button class="sup-launch" type="button" aria-expanded="false" aria-controls="sup-panel">${ICON_CHAT}<span>Помощь</span></button>
    <section class="sup-panel" id="sup-panel" role="dialog" aria-modal="false" aria-labelledby="sup-title" hidden>
      <header class="sup-head">
        <div><h2 id="sup-title">Поддержка</h2><p>Отвечает сразу</p></div>
        <button class="sup-close" type="button" aria-label="Закрыть">${ICON_X}</button>
      </header>
      <div class="sup-log" role="log" aria-live="polite"></div>
      <div class="sup-chips"></div>
      <form class="sup-form">
        <label class="sr-only" for="sup-input">Вопрос</label>
        <input id="sup-input" type="text" autocomplete="off" maxlength="300" placeholder="Задай вопрос">
        <button type="submit" aria-label="Отправить">${ICON_SEND}</button>
      </form>
    </section>`;
  document.body.append(root);

  const launch = root.querySelector(".sup-launch");
  const panel = root.querySelector(".sup-panel");
  const log = root.querySelector(".sup-log");
  const chips = root.querySelector(".sup-chips");
  const form = root.querySelector(".sup-form");
  const input = root.querySelector("#sup-input");
  const history = [];

  for (const [label, q] of CHIPS) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = label;
    b.addEventListener("click", () => ask(q));
    chips.append(b);
  }

  function add(who, html, isText) {
    const m = document.createElement("div");
    m.className = `sup-msg sup-${who}`;
    if (isText) m.textContent = html; else m.innerHTML = html;
    log.append(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }

  let greeted = false;
  function open(state) {
    panel.hidden = !state;
    launch.setAttribute("aria-expanded", String(state));
    root.classList.toggle("is-open", state);
    if (state) {
      if (!greeted) {
        greeted = true;
        const next = upcoming()[0];
        add("bot", `Привет! Я помощник REALLOWLY PLUTO. Подскажу про концерты, билеты, мерч и музыку.` +
          (next ? `<br>Ближайший концерт: ${cityLine(next)}.` : ""));
      }
      setTimeout(() => input.focus({ preventScroll: true }), 50);
    } else launch.focus();
  }

  async function ask(q) {
    q = q.trim();
    if (!q) return;
    add("user", q, true);
    history.push({ role: "user", text: q });
    const typing = add("bot", '<span class="sup-dots"><i></i><i></i><i></i></span>');
    typing.classList.add("is-typing");
    let reply;
    const wait = new Promise((r) => setTimeout(r, 450));
    try { reply = ENDPOINT ? await remoteAnswer(q, history) : localAnswer(q); }
    catch { reply = localAnswer(q); }
    await wait;
    typing.classList.remove("is-typing");
    typing.innerHTML = reply;
    history.push({ role: "assistant", text: typing.textContent });
    log.scrollTop = log.scrollHeight;
  }

  launch.addEventListener("click", () => open(panel.hidden));
  root.querySelector(".sup-close").addEventListener("click", () => open(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) open(false); });
  form.addEventListener("submit", (e) => { e.preventDefault(); const q = input.value; input.value = ""; ask(q); });
})();
