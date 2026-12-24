(() => {
    "use strict";

    const $ = (s) => document.querySelector(s);
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
    const canHover = window.matchMedia("(hover: hover) and (min-width: 960px)");

    /* ---------------- Servers ---------------- */

    const STATUS = { online: "Online", backup: "Backup", offline: "Offline" };
    const letters = (text) => [...text].map((c, i) => `<i style="--i:${i}">${esc(c)}</i>`).join("");
    const copyable = (text) => `
        <button class="copyable" type="button" data-copy="${esc(text)}" aria-label="Copy ${esc(text)}">
            <span class="copyable-text" aria-hidden="true">${letters(text)}</span>
            <span class="copyable-hint" aria-hidden="true">Copy</span>
        </button>`;

    const live = SERVERS.filter((s) => s.status !== "offline");
    const off = SERVERS.filter((s) => s.status === "offline");

    $("#panels").innerHTML = live.map((s, n) => `
        <article class="panel glow" style="--n:${n};--focus:${esc(s.focus || "50% 50%")};--zoom:${s.zoom || 1}">
            <img class="panel-art" src="${esc(s.art)}" alt="" decoding="async">
            <h2 class="panel-title">
                <button type="button" aria-expanded="false" aria-controls="srv-${n}">
                    <span>${esc(s.game)}</span>
                    <small class="is-${s.status}">${STATUS[s.status]}</small>
                </button>
            </h2>
            <div class="panel-fold" id="srv-${n}">
                <div class="panel-info">
                    ${s.addresses.map((a) => `
                        <div class="address">
                            <p>${esc(a.label)}</p>
                            <div class="address-row">
                                ${copyable(a.ip)}
                                ${a.connect ? `<a class="btn glow" href="${esc(a.connect)}"><span>Connect</span></a>` : ""}
                            </div>
                        </div>`).join("")}
                    ${s.note ? `<p class="panel-note">${esc(s.note)}</p>` : ""}
                    <p class="panel-links">
                        ${(s.links || []).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}
                        <a href="${esc(s.store)}" target="_blank" rel="noopener">Steam page</a>
                    </p>
                </div>
            </div>
        </article>`).join("");

    $("#unlit").innerHTML = off.map((s) =>
        `<li><a href="${esc(s.store)}" target="_blank" rel="noopener">${esc(s.game)}</a></li>`).join("");
    $("#offline").hidden = !off.length;

    const panels = [...document.querySelectorAll(".panel")];
    function openPanel(panel) {
        panels.forEach((p) => {
            const on = p === panel;
            p.classList.toggle("is-open", on);
            p.querySelector("button").setAttribute("aria-expanded", on);
            // On wide screens closed panels are folded away; keep Tab out of them
            p.querySelector(".panel-fold").inert = canHover.matches && !on;
        });
    }
    let hoverTimer;
    panels.forEach((p) => {
        p.addEventListener("pointerenter", (e) => {
            clearTimeout(hoverTimer);
            if (canHover.matches && e.pointerType === "mouse") hoverTimer = setTimeout(openPanel, 90, p);
        });
        p.addEventListener("pointerleave", () => clearTimeout(hoverTimer));
        p.querySelector("button").addEventListener("click", () => openPanel(p));
    });
    canHover.addEventListener("change", () => openPanel(panels.find((p) => p.classList.contains("is-open")) || panels[0]));
    openPanel(panels[0]);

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
        hint.textContent = ok ? "Copied" : "Select it by hand";
        $("#say").textContent = ok ? `Copied ${b.dataset.copy}` : "Could not copy";
        b.classList.remove("is-copied");
        void b.offsetWidth;                // restart the wave on repeated clicks
        if (ok) b.classList.add("is-copied");
        clearTimeout(b.timer);
        b.timer = setTimeout(() => { b.classList.remove("is-copied"); hint.textContent = "Copy"; }, 1700);
    });

    /* ---------------- Sections ---------------- */

    const TITLES = { home: "ElSerbe", servers: "Servers - ElSerbe", about: "About - ElSerbe" };
    function route() {
        const id = location.hash.slice(1);
        const page = TITLES[id] ? id : "home";
        document.body.classList.toggle("open", page !== "home");
        for (const s of document.querySelectorAll(".page")) s.hidden = s.id !== `page-${page}`;
        for (const a of document.querySelectorAll(".nav a[href^='#']")) {
            if (a.hash === `#${page}`) a.setAttribute("aria-current", "page");
            else a.removeAttribute("aria-current");
        }
        document.title = TITLES[page];
        window.scrollTo(0, 0);
        Scene.show(page);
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
        toggle.querySelector("span").textContent = audio.paused ? "Play" : "Pause";
        toggle.setAttribute("aria-label", audio.paused ? "Play music" : "Pause music");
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
