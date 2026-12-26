(() => {
    "use strict";
    const $ = (s) => document.querySelector(s);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    Cat.mount($("#cat"));

    /* ---------------- Crosshair codes: the same as Crosshair.cs in the launcher ---------------- */

    const LETTERS = "ABCDEFGHJKLMNOPQRSTUVWXYZabcdefhijkmnopqrstuvwxyz23456789";
    const COLOURS = [[250, 50, 50], [50, 250, 50], [250, 250, 50], [50, 50, 250], [50, 250, 250]];
    const plain = { length: 5, thickness: 1, gap: 0, outline: 1, r: 50, g: 250, b: 50, a: 255, style: 4, outlined: false, dot: false, tee: false, bars: true };
    const signed = (v) => v << 24 >> 24;

    function read(text) {
        const m = /CSGO(-?[A-Za-z2-9]{5}){5}(?![A-Za-z0-9])/.exec(text);
        if (!m) return null;
        const d = new Uint8Array(18);
        for (const c of [...m[0].slice(4).replaceAll("-", "")].reverse()) {
            let carry = LETTERS.indexOf(c);
            if (carry < 0) return null;
            for (let k = 17; k >= 0; k--) { carry += d[k] * 57; d[k] = carry & 255; carry >>= 8; }
            if (carry) return null;
        }
        if (d[0] !== (d.slice(1).reduce((s, x) => s + x, 0) & 255)) return null;
        if (d[1] === 1) {
            const n = d[10] & 7, [r, g, b] = n < 5 ? COLOURS[n] : [d[4], d[5], d[6]];
            return { ...plain, r, g, b, gap: signed(d[2]) / 10, outline: d[3] / 2, a: d[13] & 0x40 ? d[7] : 200, outlined: !!(d[10] & 8), thickness: d[12] / 10,
                style: d[13] >> 1 & 7, dot: !!(d[13] & 0x10), tee: !!(d[13] & 0x80), length: d[14] / 10 };
        }
        if (d[1] === 3 || d[1] === 4) {      // newer codes, in pixels of the screen they were made on
            const bits = new DataView(d.buffer).getUint32(10, true), h = d[14] | d[15] << 8, k = 480 / (h >= 240 && h <= 8640 ? h : 1080), style = d[2] & 15;
            return { ...plain, r: d[3], g: d[4], b: d[5], a: d[6], tee: !!(d[2] & 0x80), dot: !!(d[2] & 0x40) || style === 6, bars: style !== 6,
                outlined: d[1] === 3 ? !!(d[2] & 0x20) : (bits >>> 28 & 3) !== 0, length: d[8] * k, thickness: (bits >>> 23 & 31) * k, gap: d[7] * k - 4,
                style: [3, 4, 8, 9].includes(style) ? 4 : style === 5 ? 5 : 2 };
        }
        return null;
    }
    function write(c) {
        // Math.Round in C# rounds halves to the even number
        const even = (v) => { const f = Math.floor(v), r = v - f; return Math.abs(r - 0.5) < 1e-9 ? f + (f & 1) : Math.round(v); };
        const part = (v) => Math.max(0, Math.min(255, even(v)));
        const d = new Uint8Array(18);
        d[1] = 1;
        d[2] = Math.max(-128, Math.min(127, even(c.gap * 10)));
        d[3] = part(c.outline * 2);
        d[4] = part(c.r); d[5] = part(c.g); d[6] = part(c.b); d[7] = part(c.a);
        d[8] = 3;
        d[10] = 5 | (c.outlined ? 8 : 0) | 10 << 4;
        d[11] = 5 | 3 << 4;
        d[12] = part(c.thickness * 10);
        d[13] = c.style << 1 | (c.dot ? 0x10 : 0) | 0x40 | (c.tee ? 0x80 : 0);
        d[14] = part(c.bars ? c.length * 10 : 0);
        d[0] = d.slice(1).reduce((s, x) => s + x, 0);
        let s = "CSGO";
        for (let i = 0; i < 25; i++) {
            let rest = 0;
            for (let k = 0; k < 18; k++) { rest = rest << 8 | d[k]; d[k] = Math.floor(rest / 57); rest %= 57; }
            s += (i % 5 ? "" : "-") + LETTERS[rest];
        }
        return s;
    }
    window.CrosshairCode = { read, write };

    // The rectangles it's made of, as the game draws it on a screen of that height
    function shape(c, height, open = 0) {
        const k = height / 480, round = (v) => Math.floor(v + 0.5);
        const length = c.length > 0 ? round(c.length * k) : 0, thick = Math.max(1, round(c.thickness * k)), d = round((c.gap + 4) * k + open);
        const half = thick >> 1, odd = thick & 1, parts = [];
        if (c.bars && length > 0) {
            parts.push([-d - length, -half, length, thick], [d + odd, -half, length, thick], [-half, d + odd, thick, length]);
            if (!c.tee) parts.push([-half, -d - length, thick, length]);
        }
        if (c.dot) parts.push([-half, -half, thick, thick]);
        return parts;
    }

    let cross = { ...plain, r: 32, g: 230, b: 170 };
    let open = 0;                       // how far the last shots pushed it open
    const views = [$("#aim"), $("#cross")];
    function drawCross() {
        const q = Math.max(1, Math.round(window.devicePixelRatio || 1));
        for (const v of views) {
            if (v.width !== 260 * q) v.width = v.height = 260 * q;
            const g = v.getContext("2d");
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.clearRect(0, 0, v.width, v.height);
            g.setTransform(q, 0, 0, q, 130 * q, 130 * q);
            const parts = shape(cross, 1080, open), e = cross.outlined ? Math.max(1, Math.round(cross.outline)) : 0;
            g.fillStyle = "#000";
            if (e) parts.forEach(([x, y, w, h]) => g.fillRect(x - e, y - e, w + 2 * e, h + 2 * e));
            g.fillStyle = `rgb(${cross.r} ${cross.g} ${cross.b} / ${cross.a / 255})`;
            parts.forEach((p) => g.fillRect(...p));
        }
    }

    const maker = $("#maker"), code = $("#code"), say = $("#code-say");
    const hex = (c) => "#" + [c.r, c.g, c.b].map((v) => v.toString(16).padStart(2, "0")).join("");
    function show(skipCode) {
        const f = maker.elements;
        f.namedItem("length").value = cross.bars ? cross.length : 0;
        f.thickness.value = cross.thickness; f.gap.value = cross.gap; f.colour.value = hex(cross);
        f.dot.checked = cross.dot; f.tee.checked = cross.tee; f.outlined.checked = cross.outlined;
        if (!skipCode) code.value = write(cross);
        drawCross();
    }
    maker.addEventListener("submit", (e) => e.preventDefault());
    maker.addEventListener("input", (e) => {
        if (e.target === code) {
            const c = read(code.value);
            say.textContent = c ? T("Got it.", "Hecho.") : T("That code can't be read. They look like CSGO-xxxxx-xxxxx-xxxxx-xxxxx-xxxxx.", "Ese código no se puede leer. Son así: CSGO-xxxxx-xxxxx-xxxxx-xxxxx-xxxxx.");
            if (c) { cross = c; show(true); }
            return;
        }
        const f = maker.elements, rgb = parseInt(f.colour.value.slice(1), 16);
        cross = { ...cross, bars: true, length: +f.namedItem("length").value, thickness: +f.thickness.value, gap: +f.gap.value, dot: f.dot.checked, tee: f.tee.checked, outlined: f.outlined.checked,
            r: rgb >> 16, g: rgb >> 8 & 255, b: rgb & 255 };
        code.value = write(cross);
        drawCross();
    });
    $("#copy").addEventListener("click", async (e) => {
        const b = e.currentTarget;
        let ok = true;
        try { await navigator.clipboard.writeText(code.value); }
        catch { code.select(); ok = document.execCommand("copy"); }
        b.textContent = ok ? T("Copied", "Copiado") : T("Copy it by hand", "Cópialo a mano");
        clearTimeout(b.timer);
        b.timer = setTimeout(() => { b.textContent = T("Copy", "Copiar"); }, 1500);
    });
    show();

    /* ---------------- Shooting: holes, dust, sparks and casings ---------------- */

    const targets = [];
    let running = 0, before = 0;
    function target(box, onHit) {
        const canvas = box.querySelector(".marks"), g = canvas.getContext("2d");
        const t = { canvas, g, w: 0, h: 0, holes: [], bits: [], flash: 0, busy: false };
        new ResizeObserver(() => {
            const q = Math.min(2, window.devicePixelRatio || 1), r = box.getBoundingClientRect();
            if (t.w && Math.abs(t.w - r.width) > 4) t.holes.length = 0;
            t.w = r.width; t.h = r.height;
            canvas.width = t.w * q; canvas.height = t.h * q;
            g.setTransform(q, 0, 0, q, 0, 0);
            paint(t);
        }).observe(box);
        targets.push(t);
        let timer;
        const fire = () => {
            const r = box.getBoundingClientRect(), spread = Math.min(14, open * 0.7);
            const x = px - r.left + (Math.random() - 0.5) * spread, y = py - r.top + (Math.random() - 0.5) * spread;
            hit(t, x, y);
            if (onHit) onHit();
            open = Math.min(22, open + 7);
            wake();
        };
        box.addEventListener("pointerdown", (e) => {
            if (e.button || e.target.closest("a, button, input")) return;
            aimAt(e);
            fire();
            clearInterval(timer);
            if (e.pointerType === "mouse") { e.preventDefault(); timer = setInterval(fire, 100); }   // hold to keep shooting
        });
        const stop = () => clearInterval(timer);
        window.addEventListener("pointerup", stop);
        window.addEventListener("pointercancel", stop);
        window.addEventListener("blur", stop);
        box.addEventListener("pointerleave", stop);
    }
    function hit(t, x, y) {
        const cracks = Array.from({ length: 5 + Math.random() * 4 | 0 }, () => [Math.random() * 6.283, 7 + Math.random() * 13]);
        t.holes.push({ x, y, r: 3.6 + Math.random() * 1.6, cracks });
        if (t.holes.length > 90) t.holes.shift();
        t.flash = 1;
        if (still) return;
        for (let i = 0; i < 9; i++) {
            const a = Math.random() * 6.283, v = 80 + Math.random() * 320;
            t.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, life: 0.25 + Math.random() * 0.3, age: 0, kind: 0 });
        }
        for (let i = 0; i < 4; i++) t.bits.push({ x, y, vx: (Math.random() - 0.5) * 60, vy: -15 - Math.random() * 35, life: 0.5 + Math.random() * 0.4, age: 0, kind: 1 });
        t.bits.push({ x: x + 70, y: y + 90, vx: 240 + Math.random() * 170, vy: -430 - Math.random() * 150, a: Math.random() * 6, va: 12 + Math.random() * 16, life: 1.6, age: 0, kind: 2 });
    }
    function paint(t) {
        const { g } = t;
        g.clearRect(0, 0, t.w, t.h);
        for (const h of t.holes) {
            g.strokeStyle = "rgb(0 0 0 / .5)"; g.lineWidth = 1;
            g.beginPath();
            for (const [a, l] of h.cracks) { g.moveTo(h.x, h.y); g.lineTo(h.x + Math.cos(a) * l, h.y + Math.sin(a) * l); }
            g.stroke();
            g.fillStyle = "rgb(205 215 210 / .5)"; g.beginPath(); g.arc(h.x, h.y, h.r + 2.4, 0, 7); g.fill();
            g.fillStyle = "#050707"; g.beginPath(); g.arc(h.x, h.y, h.r, 0, 7); g.fill();
        }
        for (const b of t.bits) {
            const k = 1 - b.age / b.life;
            if (b.kind === 0) {
                g.strokeStyle = `rgb(255 ${170 + 70 * k | 0} ${90 + 110 * k | 0} / ${k})`; g.lineWidth = 1.7;
                g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * 0.022, b.y - b.vy * 0.022); g.stroke();
            } else if (b.kind === 1) {
                g.fillStyle = `rgb(200 210 206 / ${k * 0.16})`; g.beginPath(); g.arc(b.x, b.y, 8 + b.age * 46, 0, 7); g.fill();
            } else {
                g.save(); g.translate(b.x, b.y); g.rotate(b.a);
                g.fillStyle = "#8a6420"; g.fillRect(-9, -3, 18, 6); g.fillStyle = "#e6bd5a"; g.fillRect(-9, -3, 18, 2.6); g.restore();
            }
        }
        if (t.flash > 0.05) { g.fillStyle = `rgb(255 236 190 / ${t.flash * 0.07})`; g.fillRect(0, 0, t.w, t.h); }
    }
    let kick = 0;
    const art = $("#art");
    function frame(now) {
        const dt = Math.min(0.04, (now - before) / 1000 || 0.016);
        before = now;
        open = open < 0.2 ? 0 : open * Math.exp(-dt * 9);
        kick = kick < 0.05 ? 0 : kick * Math.exp(-dt * 13);
        art.style.transform = kick ? `translate(${(Math.random() - 0.5) * kick * 7}px, ${kick * 7}px)` : "";
        drawCross();
        let busy = open || kick;
        for (const t of targets) {
            if (!t.bits.length && t.flash <= 0) continue;
            t.flash = t.flash > 0.05 ? t.flash * Math.exp(-dt * 26) : 0;
            for (const b of t.bits) {
                b.age += dt;
                if (b.kind !== 1) b.vy += (b.kind ? 1500 : 700) * dt;
                b.x += b.vx * dt; b.y += b.vy * dt;
                if (b.kind === 2) b.a += b.va * dt;
            }
            t.bits = t.bits.filter((b) => b.age < b.life);
            paint(t);
            busy = busy || t.bits.length || t.flash;
        }
        running = busy ? requestAnimationFrame(frame) : 0;
    }
    function wake() { if (!running) { before = performance.now(); running = requestAnimationFrame(frame); } }

    let px = 0, py = 0;
    const aim = $("#aim"), range = $("#range"), wall = $("#wall");
    function aimAt(e) {
        px = e.clientX; py = e.clientY;
        aim.style.transform = `translate(${px}px, ${py}px)`;
        const el = document.elementFromPoint(px, py), on = e.pointerType === "mouse" && !!el && !!el.closest("#range, #wall") && !el.closest("a, button");
        aim.classList.toggle("is-on", on);
        $("#cross").style.visibility = on && el.closest("#wall") ? "hidden" : "";
    }
    window.addEventListener("pointermove", aimAt, { passive: true });
    document.addEventListener("pointerleave", () => aim.classList.remove("is-on"));
    window.addEventListener("scroll", () => (px || py) && aimAt({ clientX: px, clientY: py, pointerType: "mouse" }), { passive: true });
    target(range, () => { if (!still) kick = 1; });
    target(wall);

    /* ---------------- Places to try the crosshair on ---------------- */

    const places = [...wall.querySelectorAll("img[data-place]")];
    const buttons = places.map((img, n) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = T(img.dataset.place, { Dust: "Dust", Night: "Noche", Snow: "Nieve" }[img.dataset.place]);
        b.addEventListener("click", () => go(n));
        return b;
    });
    function go(n) {
        places.forEach((v, i) => v.classList.toggle("is-on", i === n));
        buttons.forEach((b, i) => b.setAttribute("aria-pressed", i === n));
        targets[1].holes.length = 0;
        paint(targets[1]);
    }
    $("#places").append(...buttons);
    go(0);

    /* ---------------- Mode names get infected as the cursor passes ---------------- */

    for (const li of document.querySelectorAll("#modes li")) {
        const text = li.textContent;
        li.setAttribute("aria-label", text);
        li.innerHTML = [...text].map((c) => `<i aria-hidden="true" style="--r:${(Math.random() * 16 - 8).toFixed(1)}deg">${c}</i>`).join("");
    }
    const bite = (i, delay) => setTimeout(() => { i.classList.add("is-bitten"); setTimeout(() => i.classList.remove("is-bitten"), 420); }, delay);
    $("#modes").addEventListener("pointerover", (e) => {
        if (e.target.localName !== "i") return;
        const all = [...e.target.parentNode.children], n = all.indexOf(e.target);
        all.forEach((i, k) => { const d = Math.abs(k - n); if (d < 4) bite(i, d * 55); });
    });

    /* ---------------- Pictures: drag them, they keep sliding ---------------- */

    const reel = $("#reel");
    let speed = 0, held = false, lx = 0, slide = 0;
    reel.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "mouse") return;
        held = true; lx = e.clientX; speed = 0;
        cancelAnimationFrame(slide);
        reel.setPointerCapture(e.pointerId);
        reel.classList.add("is-dragged");
    });
    reel.addEventListener("pointermove", (e) => {
        if (!held) return;
        const d = lx - e.clientX;
        lx = e.clientX; reel.scrollLeft += d; speed = speed * 0.6 + d * 0.4;
    });
    const letGo = () => {
        if (!held) return;
        held = false;
        reel.classList.remove("is-dragged");
        (function glide() { speed *= 0.95; reel.scrollLeft += speed; if (Math.abs(speed) > 0.4) slide = requestAnimationFrame(glide); })();
    };
    reel.addEventListener("pointerup", letGo);
    reel.addEventListener("pointercancel", letGo);

    /* ---------------- Video: plays here. YouTube refuses to when the page is opened as a file, so then it's a normal link ---------------- */

    $("#film").addEventListener("click", (e) => {
        const a = e.target.closest("a[data-at]");
        if (!a || !location.protocol.startsWith("http") || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        const f = document.createElement("iframe");
        f.src = `https://www.youtube-nocookie.com/embed/vfm0mgI40m0?autoplay=1&rel=0&start=${a.dataset.at}`;
        f.title = "Counter-Strike Nexon Is Back";
        f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        f.referrerPolicy = "strict-origin-when-cross-origin";
        f.allowFullscreen = true;
        f.addEventListener("load", () => setTimeout(() => f.classList.add("is-ready"), 900));   // the picture stays while YouTube loads
        $("#screen").replaceChildren(f);
        f.focus();
        $("#screen").scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
    });

    /* ---------------- Music: the lobby of Counter-Strike Online. It plays on its own if the browser lets it,
       if not with the first touch, click or key. The button in the corner stops it, and that is remembered ---------------- */

    const VOLUME = 0.35;
    const song = new Audio("sound/revived/lobby.mp3"), tune = $("#tune");
    song.loop = true; song.volume = 0;
    let wanted = true, video = false, rise = 0;
    try { wanted = sessionStorage.getItem("revived-music") !== "off"; } catch { /* private window */ }
    const play = () => song.play().catch(() => { /* waits for the first touch */ });
    for (const type of ["play", "pause"]) song.addEventListener(type, () => {
        tune.classList.toggle("is-on", !song.paused);
        tune.setAttribute("aria-pressed", !song.paused);
        clearInterval(rise);
        if (!song.paused) rise = setInterval(() => { song.volume = Math.min(VOLUME, song.volume + VOLUME / 50); if (song.volume >= VOLUME) clearInterval(rise); }, 50);   // comes in slowly
    });
    tune.addEventListener("click", () => {
        wanted = song.paused;
        try { sessionStorage.setItem("revived-music", wanted ? "on" : "off"); } catch { /* private window */ }
        if (wanted) { video = false; play(); } else { song.pause(); song.volume = 0; }
    });
    for (const type of ["pointerdown", "click", "touchend", "keydown"]) document.addEventListener(type, (e) => {
        if (wanted && !video && song.paused && !e.target.closest?.("#tune, #film a[data-at], a:not([href^='#'])")) play();
    });
    document.addEventListener("visibilitychange", () => { if (document.hidden) { song.pause(); song.volume = 0; } else if (wanted && !video) play(); });
    // The video has its own sound: the music leaves it alone
    $("#film").addEventListener("click", (e) => { if (e.target.closest("a[data-at]")) { video = true; song.pause(); song.volume = 0; } }, true);
    if (wanted) play();

    /* ---------------- Latest version ---------------- */

    fetch("https://api.github.com/repos/ElSerbe/Counter-Strike-Nexon-Revived/releases/latest").then((r) => r.ok ? r.json() : Promise.reject()).then((r) => {
        const day = new Date(r.published_at).toLocaleDateString(T("en", "es"), { day: "numeric", month: "long", year: "numeric" });
        $("#version").textContent = T(`Version ${r.tag_name.replace(/^v/, "")}, ${day}. Free, for Windows. Works on Steam Deck too.`, `Versión ${r.tag_name.replace(/^v/, "")}, ${day}. Gratis, para Windows. También funciona en Steam Deck.`);
    }).catch(() => { /* the text in the page is enough */ });
})();
