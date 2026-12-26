(() => {
    "use strict";

    /* ================= Edit here. Text in two languages: T("English", "Español") ================= */

    // The rows of the main menu. says: what the cat shows on its visor, words (10 letters a line at most) or a drawing of js/figure.js
    const MENU = [
        { name: T("My work", "Mi trabajo"), url: "#work", says: T(["170,000+", "ON STEAM"], ["170.000+", "EN STEAM"]) },
        { name: T("The cat", "El gato"), url: "#cat", says: T(["HANDS", "OFF"], ["NO", "TOCAR"]) },
        { name: T("Contact", "Contacto"), url: "#contact", says: "mail" },
        { name: "Twitch", url: "https://www.twitch.tv/ittsyuri", says: T(["COME", "WATCH"], ["VEN A", "VERME"]) },
        { name: "Discord", url: "https://discord.gg/fjxubwyhYv", says: T(["COME", "CHAT"], ["VEN A", "HABLAR"]) },
        { name: "Patreon", url: "https://www.patreon.com/ltsYuri", says: "heart" },
        { name: "ElSerbe", url: "index.html", says: T(["GO TO", "ELSERBE"], ["IR A", "ELSERBE"]) },
    ];

    // The two channels, in the contact section
    const CHANNELS = [
        { name: "ItsYuri", lang: "en", text: T("In English", "En inglés"), logo: "img/itsyuri/logo-en.webp", links: [
            { name: "Twitch", url: "https://www.twitch.tv/ittsyuri" },
            { name: T("Old streams", "Directos antiguos"), url: "https://www.youtube.com/channel/UChb1VkU5j10dwXkjHq9CekA" },
        ] },
        { name: "ElOtroYuri", lang: "es", text: "En español", logo: "img/itsyuri/logo-es.webp", links: [
            { name: "Twitch", url: "https://www.twitch.tv/elotroyuri" },
            { name: "YouTube", url: "https://www.youtube.com/@ElOtroYuri" },
        ] },
    ];
    const ELSEWHERE = [
        { name: "Discord", url: "https://discord.gg/fjxubwyhYv" },
        { name: "Patreon", url: "https://www.patreon.com/ltsYuri" },
        { name: "Steam Workshop", url: "https://steamcommunity.com/id/itsyurii/myworkshopfiles/" },
        { name: "mod.io", url: "https://mod.io/u/itsyurii" },
        { name: "GitHub", url: "https://github.com/ItsYuriil" },
    ];

    // The people who support me on Patreon, in the "Thank you" section. One name each: "Name",
    const SUPPORTERS = [
    ];

    // The menu of mods. pic: a picture in img/itsyuri/work/mod-(pic).webp, or a whole address. from: which part of a tall picture is seen
    const WS = "https://steamcommunity.com/sharedfiles/filedetails/?id=";
    const MODS = [
        { name: "Counter-Strike Nexon: Revived", game: "Counter-Strike Nexon", text: T("The game back to life offline, with AI for every mode", "El juego vuelve a la vida sin conexión, con IA para cada modo"), url: "nexon-revived.html", pic: "https://cdn.akamai.steamstatic.com/steam/apps/273110/library_600x900.jpg", from: "4%" },
        { name: "Isaac Co-op Bot", game: "The Binding of Isaac", text: T("A partner that fights, picks things up and follows orders", "Un compañero que lucha, recoge cosas y sigue órdenes"), url: WS + "3819535700", pic: "isaac" },
        { name: "Gungeon Co-op Bot", game: "Enter the Gungeon", text: T("A second player that dodges, flips tables and takes orders", "Un segundo jugador que esquiva, vuelca mesas y acepta órdenes"), url: "https://github.com/ItsYuriil/Enter-The-Gungeon-Coop-Bot", pic: "https://cdn.akamai.steamstatic.com/steam/apps/311690/library_600x900.jpg" },
        { name: "Cry of Fear Lantern, fixed", game: "Garry's Mod", text: T("37,000+ subscriptions", "37.000+ suscripciones"), url: WS + "3354246770", pic: "lantern" },
        { name: "Half-Life 2 Weapons Reworked", game: "Garry's Mod", text: T("19,000+ subscriptions", "19.000+ suscripciones"), url: WS + "3369348312", pic: "hl2" },
        { name: "Cry of Fear Weapons, fixed", game: "Garry's Mod", text: T("17,000+ subscriptions", "17.000+ suscripciones"), url: WS + "3596520841", pic: "cof" },
        { name: "Huskifier+", game: "Barotrauma", text: T("Everything that swims down there is a husk now", "Todo lo que nada ahí abajo es ahora un husk"), url: WS + "3831959060", pic: "husk" },
        { name: "Food that heals", game: "Barotrauma", text: T("A reason to cook on board", "Una razón para cocinar a bordo"), url: WS + "3654199739", pic: "food" },
        { name: "U-42 submarine", game: "Barotrauma", text: T("A war machine rebuilt by janitors and clowns", "Una máquina de guerra reconstruida por conserjes y payasos"), url: WS + "3576125123", pic: "sub" },
        { name: "Every custom weapon", game: "Sven Co-op", text: T("Weapon packs from all over the internet, joined in one", "Packs de armas de todo internet, juntos en uno"), url: "https://github.com/ElSerbe/sven-every-custom-weapon", pic: "https://cdn.akamai.steamstatic.com/steam/apps/225840/library_600x900.jpg" },
    ];

    // On a phone nothing can be pointed at, so the cat goes through these on its own.
    // A number is a row of MENU, counting from 0: the red band goes there too
    const PHONE_MENU = ["face", 0, 1, "meow", 2, 3, "face", 4, 5, "asleep", 6];
    const PHONE_CONTACT = ["mail", "face", "live", "heart", ["HELLO"]];

    // How loud the song is, from 0 to 1
    const VOLUME = 0.5;

    /* ============================================= */

    const $ = (s) => document.querySelector(s);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function link(item) {
        const a = document.createElement("a");
        a.href = item.url;
        a.textContent = item.name;
        if (/^https?:/.test(item.url)) { a.target = "_blank"; a.rel = "noopener"; }
        return a;
    }
    $("#elsewhere").append(...ELSEWHERE.map(link));
    const names = $("#names");
    names.querySelector("ul").append(...SUPPORTERS.map((n) => { const li = document.createElement("li"); li.textContent = n; return li; }));
    names.hidden = !SUPPORTERS.length;
    $("#channels").append(...CHANNELS.map((c) => {
        const box = document.createElement("div");
        box.className = "channel";
        box.lang = c.lang;
        box.innerHTML = `<img src="${c.logo}" width="320" height="320" alt="" loading="lazy"><div><h3>${c.name}</h3><p>${c.text}</p><p class="row"></p></div>`;
        box.querySelector(".row").append(...c.links.map((l) => { const a = link(l); a.className = "pill"; a.setAttribute("aria-label", `${c.name}: ${l.name}`); return a; }));
        return box;
    }));
    $("#mods").append(...MODS.map((m) => {
        const li = document.createElement("li"), a = link(m);
        a.textContent = "";
        const img = document.createElement("img");
        img.src = /^https:/.test(m.pic) ? m.pic : `img/itsyuri/work/mod-${m.pic}.webp`;
        img.alt = ""; img.loading = "lazy";
        if (m.from) img.style.setProperty("--from", m.from);
        a.append(img);
        const name = document.createElement("b"), about = document.createElement("p"), game = document.createElement("span");
        name.textContent = m.name;
        game.textContent = m.game;
        about.append(game, " ", m.text);
        a.append(name, " ", about);
        li.append(a);
        return li;
    }));
    // Same idea as the main menu: the band goes to the row you point at, and its picture opens
    const shelf = $("#shelf"), modRows = [...shelf.querySelectorAll("li")];
    let shelved = -1;
    function shelve(n) {
        if (n === shelved) return;
        modRows.forEach((li, i) => { li.classList.toggle("was-on", i === shelved); li.classList.toggle("is-on", i === n); });
        shelf.style.setProperty("--at", n);
        shelved = n;
    }
    modRows.forEach((li, n) => { li.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") shelve(n); }); li.addEventListener("focusin", () => shelve(n)); });
    shelf.style.setProperty("--count", modRows.length);
    shelve(0);

    /* ---------------- Crashh: the cursor is a flashlight ---------------- */

    const seen = (el, on) => { const s = { on: false }; new IntersectionObserver(([e]) => { s.on = e.isIntersecting; if (s.on) on(); }).observe(el); return s; };
    const crashh = $("#crashh"), shots = crashh.querySelector(".shots"), SCENES = 4;
    let scene = 1, torch = { x: 0.62, y: 0.6 }, aim = { x: 0.62, y: 0.6 }, held = 0, torchFrame = 0;
    function goTo(n) {
        const old = shots.querySelector(".shot"), s = document.createElement("div");
        s.className = "shot";
        s.innerHTML = `<img src="img/itsyuri/work/crashh-${n}.webp" alt=""><img class="lit" src="img/itsyuri/work/crashh-${n}-lit.webp" alt="">`;
        shots.prepend(s);
        if (old) { old.classList.add("is-gone"); setTimeout(() => old.remove(), still ? 0 : 700); }
    }
    goTo(1);
    $("#deeper").addEventListener("click", () => { scene = scene % SCENES + 1; goTo(scene); });
    function point(e) {
        const r = crashh.getBoundingClientRect();
        aim = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
        held = performance.now();
    }
    crashh.addEventListener("pointermove", point, { passive: true });
    crashh.addEventListener("pointerdown", point, { passive: true });
    function shine(now) {
        if (now - held > 2600 && !still) aim = { x: 0.6 + Math.sin(now / 1900) * 0.3, y: 0.5 + Math.sin(now / 1270) * 0.2 };   // nobody holds it: it looks around
        torch.x += (aim.x - torch.x) * 0.13;
        torch.y += (aim.y - torch.y) * 0.13;
        shots.style.setProperty("--x", `${(torch.x * 100).toFixed(2)}%`);
        shots.style.setProperty("--y", `${(torch.y * 100).toFixed(2)}%`);
        torchFrame = dark.on ? requestAnimationFrame(shine) : 0;
    }
    const dark = seen(crashh, () => { if (!torchFrame) torchFrame = requestAnimationFrame(shine); });

    /* ---------------- High Rise: move across the picture to look around ---------------- */

    const rise = $("#rise"), views = [...rise.querySelectorAll(".rise-shots img")], ticks = [...rise.querySelectorAll(".ticks i")];
    let view = 0, over = false;
    function look(n) { view = n; [views, ticks].forEach((l) => l.forEach((e, i) => e.classList.toggle("is-on", i === n))); }
    look(0);
    const frameBox = rise.querySelector(".rise-shots");
    frameBox.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        over = true;
        const r = frameBox.getBoundingClientRect(), n = Math.max(0, Math.min(views.length - 1, Math.floor((e.clientX - r.left) / r.width * views.length)));
        if (n !== view) look(n);
    }, { passive: true });
    frameBox.addEventListener("pointerleave", () => { over = false; });
    const sunny = seen(rise, () => {});
    if (!still) setInterval(() => { if (sunny.on && !over && !document.hidden) look((view + 1) % views.length); }, 2800);

    /* ---------------- Pistol Whip: the poster you point at lights the wall ---------------- */

    const glow = $(".whip-glow"), posters = [...document.querySelectorAll(".posters a")];
    glow.append(...posters.map((a) => { const i = document.createElement("img"); i.src = a.querySelector("img").getAttribute("src"); i.alt = ""; i.loading = "lazy"; return i; }));
    const light = (n) => [[...glow.children], posters].forEach((l) => l.forEach((e, i) => e.classList.toggle("is-on", i === n)));
    light(1);
    posters.forEach((a, n) => { a.addEventListener("pointerenter", () => light(n)); a.addEventListener("focus", () => light(n)); });

    /* ---------------- Contact ---------------- */

    // The cat says hello when you arrive, and reacts to what you point at
    const contact = $("#contact");
    new IntersectionObserver(([e]) => { if (e.isIntersecting) say(["HELLO"], 2600); }, { threshold: 0.35 }).observe(contact);
    const react = (el, what) => { for (const t of ["pointerenter", "focusin"]) el.addEventListener(t, () => say(what, 2600)); };
    react(contact.querySelector(".mail"), "mail");
    contact.querySelectorAll(".channel").forEach((c) => react(c, "live"));
    $("#copy-mail").addEventListener("click", async (e) => {
        const b = e.currentTarget, text = "itsyuri@elserbe.com";
        let ok = true;
        try { await navigator.clipboard.writeText(text); }
        catch {
            const t = document.createElement("textarea");
            t.value = text; t.style.cssText = "position:fixed;opacity:0";
            document.body.append(t); t.select();
            ok = document.execCommand("copy");
            t.remove();
        }
        b.textContent = ok ? T("Copied", "Copiado") : T("Copy it by hand", "Cópialo a mano");
        $("#say").textContent = ok ? T("Email address copied", "Correo copiado") : T("Could not copy", "No se pudo copiar");
        if (ok) say(["COPIED!"], 2200);
        clearTimeout(b.timer);
        b.timer = setTimeout(() => { b.textContent = T("Copy", "Copiar"); }, 1700);
    });

    /* ---------------- The red band of each section opens when you get there ---------------- */

    if (!still) for (const bar of document.querySelectorAll(".bar")) {
        bar.classList.add("is-waiting");
        // Watches the section: a band that is still folded has no size to be seen
        new IntersectionObserver(([e], o) => { if (e.isIntersecting) { bar.classList.remove("is-waiting"); o.disconnect(); } }, { rootMargin: "0px 0px -18% 0px" }).observe(bar.parentElement);
    }

    /* ---------------- Main menu ---------------- */

    const menu = $("#menu"), band = menu.querySelector(".band"), items = MENU.map(link);
    menu.append(...items);
    menu.parentElement.style.setProperty("--rows", items.length);
    let picked = -1, idle;
    function select(n, talk = true) {
        n = (n + items.length) % items.length;
        if (n !== picked) {
            picked = n;
            items.forEach((a, i) => a.classList.toggle("is-on", i === n));
            band.style.setProperty("--at", n);
            band.classList.remove("is-new");
            void band.offsetWidth;                 // starts the animation again
            band.classList.add("is-new");
        }
        if (talk) say(MENU[n].says, 5000);
    }
    let free = 0;                                  // until when somebody else is using the visor
    function say(what, time) {
        Figure.show(what);
        clearTimeout(idle);
        free = performance.now() + time + 1600;     // and then the face for a moment
        idle = setTimeout(() => Figure.show("face"), time);
    }
    select(0, false);
    items.forEach((a, n) => {
        a.addEventListener("pointerenter", () => select(n));
        a.addEventListener("focus", () => select(n));
    });
    addEventListener("keydown", (e) => {
        const step = { ArrowDown: 1, ArrowUp: -1 }[e.key], here = document.activeElement;
        if (!step || e.ctrlKey || e.altKey || e.metaKey || scrollY > innerHeight * 0.3 || !(here === document.body || menu.contains(here))) return;
        e.preventDefault();
        select(here === document.body ? picked : picked + step);
        items[picked].focus({ preventScroll: true });
        Figure.turn(0.45);
    });
    if (matchMedia("(hover: none), (pointer: coarse)").matches) {
        const atMenu = seen(menu.parentElement, () => {}), atContact = seen(contact, () => {}), turn = { menu: 0, contact: 0 };
        setInterval(() => {
            const where = atMenu.on ? "menu" : atContact.on ? "contact" : "", now = performance.now();
            if (!where || document.hidden || now < free) return;
            const list = where === "menu" ? PHONE_MENU : PHONE_CONTACT, next = list[turn[where]++ % list.length];
            clearTimeout(idle);
            if (typeof next === "number") select(next, false);
            Figure.show(typeof next === "number" ? MENU[next].says : next);
            free = now + (next === "meow" ? 900 : 2600);
        }, 200);
    }
    $("#poke").addEventListener("click", () => { Figure.glitch(); say("meow", 700); });

    /* ---------------- Music ---------------- */

    // The file is already quiet: phones that ignore the volume of a page play it softly too
    const song = new Audio("sound/underwater-sun.mp3"), tune = $("#tune"), bars = [...tune.querySelectorAll("i")];
    song.loop = true;
    song.volume = 0;
    let wanted = true, meter = 0, before = 0;
    try { wanted = sessionStorage.getItem("itsyuri-music") !== "off"; } catch { /* private window */ }
    // The bars follow js/beat-itsyuri.js, measured from the song beforehand
    function heights() {
        const t = song.currentTime, data = window.BEAT && BEAT.data;
        if (!data) return bars.map((_, i) => 0.5 + 0.3 * Math.sin(t * (4 + i * 1.7) + i * 2));
        const n = Math.min(data.length / 5 - 1, Math.floor(t * BEAT.fps));
        return bars.map((_, i) => (data.charCodeAt(n * 5 + i) - 48) / 42);
    }
    function follow(now) {
        if (song.paused) { meter = 0; bars.forEach((b) => { b.style.transform = ""; }); return; }
        meter = requestAnimationFrame(follow);
        song.volume = Math.min(VOLUME, song.volume + VOLUME * Math.min(100, Math.max(0, now - before)) / 2500);   // comes in slowly
        before = now;
        if (!still) heights().forEach((h, i) => { bars[i].style.transform = `scaleY(${(0.14 + h * 0.86).toFixed(3)})`; });
    }
    const play = () => song.play().catch(() => { /* waits for the first click */ });
    for (const type of ["play", "pause"]) song.addEventListener(type, () => {
        tune.classList.toggle("is-on", !song.paused);
        tune.setAttribute("aria-pressed", !song.paused);
        if (!song.paused && !meter) { before = performance.now(); meter = requestAnimationFrame(follow); }
    });
    tune.addEventListener("click", () => {
        wanted = song.paused;
        try { sessionStorage.setItem("itsyuri-music", wanted ? "on" : "off"); } catch { /* private window */ }
        if (wanted) play(); else { song.pause(); song.volume = 0; }
    });
    // It starts on its own if the browser lets it (at the end of the script). Many want a touch, a click or a key first:
    // then any of them does, wherever it is. A link that leaves the page doesn't start it
    for (const type of ["pointerdown", "pointerup", "touchend", "click", "keydown"]) document.addEventListener(type, (e) => {
        if (wanted && song.paused && !dreaming && !e.target.closest?.("#tune, #bed-dream, #dream, a:not([href^='#'])")) play();
    });
    // Quiet while you are in another tab, watching a stream for example
    document.addEventListener("visibilitychange", () => { if (document.hidden) { song.pause(); song.volume = 0; } else if (wanted && !dreaming) play(); });
    // While the cat dreams, its own music plays (js/dream.js); after that, this one carries on if it was on
    let dreaming = false, kept = false;
    window.Music = { hold(on) { dreaming = on; if (on) { kept = !song.paused; song.pause(); song.volume = 0; } else if (kept) { kept = false; play(); } } };
    new IntersectionObserver(([e]) => tune.classList.toggle("is-small", !e.isIntersecting), { rootMargin: "-90px 0px 0px" }).observe($(".brand"));
    if (wanted) play();
})();
