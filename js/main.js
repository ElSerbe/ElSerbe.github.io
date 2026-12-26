(() => {
    "use strict";

    const $ = (s) => document.querySelector(s);
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

    /* ---------------- Servers ---------------- */

    const STATUS = { online: T("Online", "En línea"), backup: T("Backup", "Reserva"), offline: T("Offline", "Apagado") };
    const letters = (text) => [...text].map((c, i) => `<i style="--i:${i}">${esc(c)}</i>`).join("");
    const copyable = (text) => `
        <button class="copyable" type="button" data-copy="${esc(text)}" aria-label="${T("Copy", "Copiar")} ${esc(text)}">
            <span class="copyable-text" aria-hidden="true">${letters(text)}</span>
            <span class="copyable-hint" aria-hidden="true">${T("Copy", "Copiar")}</span>
        </button>`;

    const newsOf = (s) => NEWS.find((n) => n.game === s.game);
    const live = SERVERS.filter((s) => s.status !== "offline");
    const all = [...live, ...SERVERS.filter((s) => s.status === "offline")];
    const DISCORD = "https://discord.gg/MtFMXUaAww";

    const picker = $("#picker");
    picker.style.setProperty("--count", all.length);
    picker.innerHTML = all.map((s, n) => `
        <h2 class="pick is-${s.status}">
            <button type="button" aria-expanded="false" aria-controls="srv-${n}"><span>${esc(s.game)}</span><small>${STATUS[s.status]}</small></button>
        </h2>
        <article class="server is-${s.status}" id="srv-${n}" aria-label="${esc(s.game)}">
            <div class="server-art"><img src="${esc(s.art)}" alt="" decoding="async" style="object-position:${esc(s.focus || "50% 40%")}"></div>
            <div class="server-info">
                ${newsOf(s) ? `<p class="server-news"><b>${T("News", "Noticias")}</b> <a href="#news-${esc(newsOf(s).id)}">${esc(newsOf(s).title)}</a></p>` : ""}
                ${(s.addresses || []).map((a) => `
                    <div class="address">
                        <p>${esc(a.label)}</p>
                        <div class="address-row">
                            ${copyable(a.ip)}
                            ${a.connect ? `<a class="btn glow" href="${esc(a.connect)}"><span>${T("Connect", "Conectar")}</span></a>` : ""}
                        </div>
                    </div>`).join("")}
                ${s.status === "offline" ? `<p>${T("This server is switched off.", "Este servidor está apagado.")}</p>` : ""}
                ${s.note ? `<p class="server-note">${esc(s.note)}</p>` : ""}
                <p class="server-links">
                    ${(s.links || []).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}
                    <a href="${esc(s.store)}" target="_blank" rel="noopener">${T("Steam page", "Página de Steam")}</a>
                    ${s.status === "offline" ? `<a href="${DISCORD}" target="_blank" rel="noopener">${T("Ask for it on Discord", "Pídelo en Discord")}</a>` : ""}
                </p>
            </div>
        </article>`).join("") + `<p class="lucky"><button class="btn glow" id="lucky" type="button"><span>${T("Pick one for me", "Elige uno por mí")}</span></button></p>`;

    const picks = [...picker.querySelectorAll(".pick")], boxes = [...picker.querySelectorAll(".server")];
    let chosen = -1;
    function choose(n) {
        if (n === chosen) return;
        // the last picture stays behind while the new one covers it
        boxes.forEach((b, i) => { b.classList.toggle("was-open", i === chosen); b.classList.toggle("is-open", i === n); });
        picks.forEach((p, i) => { p.classList.toggle("is-chosen", i === n); p.firstElementChild.setAttribute("aria-expanded", i === n); });
        chosen = n;
    }
    // The signs of the offline ones still work, for a moment
    const lit = new Map();
    function spark(n) {
        const both = [picks[n], boxes[n]];
        clearTimeout(lit.get(n));
        both.forEach((x) => { x.classList.remove("is-lit"); void x.offsetWidth; x.classList.add("is-lit"); });
        lit.set(n, setTimeout(() => { lit.delete(n); both.forEach((x) => x.classList.remove("is-lit")); }, 5000));
        if (lit.size === all.length - live.length) document.dispatchEvent(new CustomEvent("signs-lit", { detail: picks[n] }));
    }
    let spinning = 0;
    picks.forEach((p, n) => p.firstElementChild.addEventListener("click", () => {
        clearTimeout(spinning); picks.forEach((q) => q.classList.remove("is-passing"));
        choose(n);
        if (n >= live.length) spark(n);
    }));
    picker.addEventListener("keydown", (e) => {
        const n = picks.findIndex((p) => p.contains(e.target)), step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (n < 0 || !step) return;
        e.preventDefault();
        picks[(n + step + picks.length) % picks.length].firstElementChild.focus();
    });
    // Goes round the names like a roulette, slower and slower
    $("#lucky").addEventListener("click", () => {
        clearTimeout(spinning);
        const end = Math.floor(Math.random() * live.length), turns = live.length * 4 + end;
        let i = 0;
        (function next() {
            picks.forEach((p, n) => p.classList.toggle("is-passing", n === i % live.length));
            if (i++ < turns) { spinning = setTimeout(next, 45 + (i / turns) ** 3 * 330); return; }
            spinning = setTimeout(() => { picks.forEach((p) => p.classList.remove("is-passing")); choose(end); $("#say").textContent = T(`${live[end].game}, then`, `Pues ${live[end].game}`); }, 420);
        })();
    });
    choose(0);

    /* ---------------- News ---------------- */

    const latest = $("#latest");
    if (NEWS[0]) { latest.querySelector("span").textContent = NEWS[0].title; latest.href = `#news-${NEWS[0].id}`; }
    latest.hidden = !NEWS[0];

    $("#email").innerHTML = copyable("ElSerbe@proton.me");

    /* ---------------- Copy ---------------- */

    async function copyText(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            const t = document.createElement("textarea");
            t.value = text;
            t.style.cssText = "position:fixed;opacity:0";
            document.body.append(t);
            t.select();
            const ok = document.execCommand("copy");
            t.remove();
            return ok;
        }
    }
    document.addEventListener("click", async (e) => {
        const b = e.target.closest("[data-copy]");
        if (!b) return;
        const ok = await copyText(b.dataset.copy);
        const hint = b.querySelector(".copyable-hint");
        hint.textContent = ok ? T("Copied", "Copiado") : T("Select it by hand", "Selecciónalo a mano");
        $("#say").textContent = ok ? T(`Copied ${b.dataset.copy}`, `Copiado: ${b.dataset.copy}`) : T("Could not copy", "No se pudo copiar");
        b.classList.remove("is-copied");
        void b.offsetWidth;                // restart the wave on repeated clicks
        if (ok) b.classList.add("is-copied");
        clearTimeout(b.timer);
        b.timer = setTimeout(() => { b.classList.remove("is-copied"); hint.textContent = T("Copy", "Copiar"); }, 1700);
    });

    /* ---------------- Sections ---------------- */

    const TITLES = { home: "ElSerbe", servers: T("Servers", "Servidores") + " - ElSerbe", news: T("News", "Noticias") + " - ElSerbe", about: T("About", "Info") + " - ElSerbe" };
    function route() {
        const id = location.hash.slice(1);
        const topic = /^news-(.+)/.exec(id), page = topic ? "news" : TITLES[id] ? id : "home";
        document.body.classList.toggle("open", page !== "home");
        for (const s of document.querySelectorAll(".page")) s.hidden = s.id !== `page-${page}`;
        for (const a of document.querySelectorAll(".nav a[href^='#']")) {
            if (a.hash === `#${page}`) a.setAttribute("aria-current", "page");
            else a.removeAttribute("aria-current");
        }
        window.scrollTo(0, 0);
        Scene.show(page);
        let title = "";
        if (page === "news") title = Forum.show(topic && topic[1]); else Board.pause();
        document.title = title ? `${title} - ElSerbe` : TITLES[page];
    }
    window.addEventListener("hashchange", route);
    route();

    /* ---------------- The cursor lights up nearby borders ---------------- */

    const glows = [...document.querySelectorAll(".glow")];
    let queued = false, px = 0, py = 0;
    function light() {
        queued = false;
        const boxes = glows.map((g) => g.getBoundingClientRect());
        glows.forEach((g, i) => {
            g.style.setProperty("--mx", `${px - boxes[i].left}px`);
            g.style.setProperty("--my", `${py - boxes[i].top}px`);
        });
    }
    window.addEventListener("pointermove", (e) => {
        px = e.clientX; py = e.clientY;
        if (!queued) { queued = true; requestAnimationFrame(light); }
    }, { passive: true });

    /* ---------------- Music ---------------- */

    const audio = new Audio("sound/bgmusic.mp3");
    audio.loop = true;
    audio.volume = 0.3;
    const player = $("#player");
    const bars = [...player.querySelectorAll(".bars i")];

    // The heights of the bars come from js/beat.js, measured from the song beforehand. Reading the sound live
    // needs a click first, and browsers don't allow it at all when the page is opened as a file
    let ticking = 0;
    function heights() {
        const t = audio.currentTime;
        if (!BEAT.data) return bars.map((_, i) => 0.5 + 0.28 * Math.sin(t * (5 + i * 1.7) + i * 2) + 0.2 * Math.sin(t * (9 - i) + i));
        const frames = BEAT.data.length / BEAT.bars, f = t * BEAT.fps, a = Math.floor(f) % frames, b = (a + 1) % frames, k = f - Math.floor(f);
        const at = (n, i) => (BEAT.data.charCodeAt(n * BEAT.bars + i) - 48) / 42;
        return bars.map((_, i) => at(a, i) * (1 - k) + at(b, i) * k);
    }
    function meter() {
        ticking = 0;
        if (audio.paused) {
            Scene.setLevel(0);
            Signs.setLevel(0);
            bars.forEach((b) => { b.style.transform = ""; });
            return;
        }
        ticking = requestAnimationFrame(meter);
        const now = heights(), beat = Math.max(0, now[0] * 0.6 + now[1] * 0.4 - 0.4) * 1.3;
        bars.forEach((b, i) => { b.style.transform = `scaleY(${(0.12 + now[i] * 0.88).toFixed(3)})`; });
        Scene.setLevel(beat);
        Signs.setLevel(beat);
    }
    const play = () => audio.play().catch(() => { /* waits for the first click */ });
    const toggle = $("#music");
    function sync() {
        player.classList.toggle("is-playing", !audio.paused);
        toggle.querySelector("span").textContent = audio.paused ? T("Play", "Reproducir") : T("Pause", "Pausar");
        toggle.setAttribute("aria-label", audio.paused ? T("Play music", "Poner la música") : T("Pause music", "Parar la música"));
        if (!audio.paused && !ticking) meter();
    }
    audio.addEventListener("play", sync);
    audio.addEventListener("pause", sync);

    toggle.addEventListener("click", () => { if (audio.paused) play(); else audio.pause(); });
    document.addEventListener("click", (e) => {
        if (e.target.closest("#player")) return;
        if (audio.paused && !toggle.dataset.touched) play();
        toggle.dataset.touched = "1";
    });
    toggle.addEventListener("click", () => { toggle.dataset.touched = "1"; });
    play();
})();
