/* A thank you to LittleBigPlanet, where all this started.
   At the very end of the page a woollen cat is asleep. Touch what it is dreaming and you go in.
   In there: touch the doll and bubbles come out; collect them all and a prize comes down. The queen has things to say.

   The pictures (img/dream) and the sounds (sound/dream) come from the game and belong to Sony and Media Molecule;
   the music is "My Advice - Part 2" by The Daniel Pemberton TV Orchestra. The cat, the bubbles and the labels are ours. */
(() => {
    "use strict";

    /* ================= Edit here ================= */

    const MUSIC = 0.4, SOUNDS = 0.55, BUBBLES = 10;      // volumes go from 0 to 1

    const THANKS = "Everything I make started in LittleBigPlanet. Without it I would never have made anything. Thank you for that.";

    // What the queen says: the words, and who says so. Facts carry where they were published; the rest is Yuri's opinion.
    const QUEEN = [
        ["In October 2023 Media Molecule confirmed layoffs. The press put it at around 20 people, in a studio of about 135.", "Push Square, October 2023"],
        ["In 2021 the LittleBigPlanet servers on PS3 and Vita were closed for good.", "Engadget, September 2021"],
        ["In January 2024 the last servers went down \u201ctemporarily\u201d. In April we were told they were not coming back, and nobody could reach the levels people had shared.", "VGC, April 2024"],
        ["On October 31, 2024, LittleBigPlanet 3 and all the DLC of the series left the PlayStation Store.", "VGC, October 2024"],
        ["If you ask me, Sony let Sackboy die and put Astro Bot in his place. No character, no soul.", "Yuri\u2019s opinion"],
        ["A company can switch off a server. What people learned by making things on it stays with them.", "Yuri\u2019s opinion"],
        ["Sackboy changed how I see the world. It is a place to make things, to help each other and to give others a good time.", "Yuri"],
        ["Ideas come out of dreams. The good part is waking up and making them.", "Yuri"]
    ];

    // Labels that come down now and then
    const NOTES = ["Touch Sackboy and see what comes out.", "The queen has something to tell you.", "You can wake up whenever you want."];

    /* ============================================= */

    const $ = (id) => document.getElementById(id);
    const bed = $("bed"), dream = $("dream"), stage = $("d-stage"), doll = $("d-doll"), queen = $("d-queen"), talk = $("d-talk"), label = $("d-label"), layer = $("d-bubbles"), mute = $("d-mute");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, KEY = "itsyuri-dream";
    const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    try { if (localStorage.getItem(KEY)) bed.classList.add("is-dressed"); } catch { /* private window */ }

    /* ---------------- Sounds ---------------- */

    const file = (n) => `sound/dream/${n}.mp3`, sounds = {};
    let music, loud = true, fading = 0;
    const get = (n) => sounds[n] || (sounds[n] = Object.assign(new Audio(file(n)), { preload: "auto" }));
    function play(n, vol = 1) {
        if (!loud) return;
        const a = get(n).cloneNode();
        a.volume = Math.min(1, SOUNDS * vol); a.play().catch(() => { /* no sound allowed */ });
    }
    function fade(to, time, then) {
        clearInterval(fading);
        const from = music.volume, t0 = performance.now();
        fading = setInterval(() => {
            const k = Math.min(1, (performance.now() - t0) / time);
            music.volume = clamp(from + (to - from) * k, 0, 1);
            if (k === 1) { clearInterval(fading); then?.(); }
        }, 40);
    }
    // The queen's voice is one recording with three phrases in it
    const PHRASES = [[0, 4.25], [4.48, 9.56], [9.74, 11.6]];
    let phrase = 0, hush = 0;
    function voice() {
        const a = get("queen"), [from, to] = PHRASES[phrase++ % PHRASES.length];
        clearTimeout(hush); a.pause();
        if (!loud) return;
        a.volume = SOUNDS; a.currentTime = from;
        a.play().then(() => { hush = setTimeout(() => a.pause(), (to - from) * 1000); }).catch(() => { /* no sound allowed */ });
    }

    /* ---------------- Labels and words ---------------- */

    let timers = [], calm = 0, labelOff = 0, talkOff = 0, turn = 0, order = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    function tell(text, sound = "notice", time = 6500) {
        if (talk.classList.contains("is-open")) shut();
        clearTimeout(labelOff);
        label.firstElementChild.textContent = text; label.classList.add("is-down"); play(sound);
        labelOff = setTimeout(() => label.classList.remove("is-down"), time);
    }
    function reminders() {
        later(() => {
            if (!list.length && !talk.classList.contains("is-open") && !document.hidden && performance.now() > calm) tell(NOTES[turn++ % NOTES.length]);
            reminders();
        }, turn ? 26000 : 2600);
    }
    function shut(quiet) {
        if (!talk.classList.contains("is-open")) return;
        clearTimeout(talkOff); clearTimeout(hush); get("queen").pause();
        talk.classList.remove("is-open"); queen.setAttribute("aria-expanded", "false");
        if (!quiet) play("close");
    }
    // Above the queen; on an upright phone, below her, so it doesn't cover Sackboy; on a phone on its side, next to her
    function place() {
        const q = queen.getBoundingClientRect(), w = talk.offsetWidth, h = talk.offsetHeight, up = q.top - h - 20;
        const below = innerWidth < 700 && innerHeight > innerWidth, beside = !below && up < 12, x = beside ? Math.min(q.right + 16, innerWidth - w - 12) : clamp(q.left + q.width / 2 - w / 2, 16, innerWidth - w - 16);
        talk.classList.toggle("is-beside", beside); talk.classList.toggle("is-below", below);
        talk.style.left = `${x}px`; talk.style.top = `${beside ? clamp(q.top + q.height / 2 - h / 2, 12, innerHeight - h - 12) : below ? q.bottom + 18 : up}px`;
        talk.style.setProperty("--tip", `${clamp(q.left + q.width / 2 - x, 30, w - 30)}px`);
    }
    queen.addEventListener("click", () => {
        if (!order.length) order = QUEEN.map((q) => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
        const [words, who] = order.pop();
        clearTimeout(talkOff); clearTimeout(labelOff); label.classList.remove("is-down");
        talk.querySelector("p").textContent = words; talk.querySelector("small").textContent = who;
        place(); talk.classList.add("is-open"); queen.setAttribute("aria-expanded", "true");
        play("open"); voice();
        talkOff = setTimeout(shut, 5000 + words.length * 75);
    });
    talk.addEventListener("click", () => shut());

    /* ---------------- The bubbles ---------------- */

    let list = [], got = 0, left = 0, time = 0, last = 0, frame = 0, inside = false;
    function bubble(x, y, tx, ty, prize) {
        const el = document.createElement("i");
        if (prize) el.className = "is-prize";
        if (still) { x = tx; y = ty; }
        el.style.transform = `translate(${x}px, ${y}px)`;
        layer.append(el);
        list.push({ el, x, y, tx, ty, at: rnd(0, 6), prize, r: prize ? 34 : 15 });
    }
    function pop(b) { b.el.classList.add("is-popped"); setTimeout(() => b.el.remove(), still ? 0 : 400); }
    function release() {
        const d = doll.getBoundingClientRect(), x = d.left + d.width / 2, y = d.top + d.height * 0.35, wide = Math.min(innerWidth / 2 - 30, 520), q = queen.getBoundingClientRect();
        got = 0; left = 22; shut(true); label.classList.remove("is-down"); play("badge");
        for (let i = 0; i < BUBBLES; i++) {
            let tx, ty, tries = 0;
            do { tx = innerWidth / 2 + rnd(-wide, wide); ty = rnd(76, innerHeight - 96); }
            while (tries++ < 60 && (Math.hypot(tx - x, ty - y) < d.height * 0.7 || (tx > q.left - 14 && tx < q.right + 14 && ty > q.top - 14 && ty < q.bottom + 14) || list.some((b) => Math.hypot(b.tx - tx, b.ty - ty) < 58)));
            bubble(x, y, tx, ty);
        }
    }
    function collect(b) {
        list = list.filter((o) => o !== b); pop(b);
        if (b.prize) {
            calm = performance.now() + 24000;
            play("collect-2"); later(() => play("done", 1.3), 350);
            bed.classList.add("is-dressed");
            try { localStorage.setItem(KEY, "1"); } catch { /* private window */ }
            later(() => tell(THANKS, "open", 14000), 1300);
            return;
        }
        play(got++ % 2 ? "collect-2" : "collect-1", 0.8);
        left = Math.max(left, 9);
        const n = document.createElement("b");
        n.textContent = got > 1 ? `x${got}` : "+10"; n.style.left = `${b.x}px`; n.style.top = `${b.y}px`;
        layer.append(n); setTimeout(() => n.remove(), 900);
        if (got === BUBBLES) calm = performance.now() + 5000;
        if (got === BUBBLES) later(() => { left = 40; const x = innerWidth / 2; bubble(x, -50, x, Math.max(90, doll.getBoundingClientRect().top - 60), true); }, 500);
    }
    // The mouse only has to pass over them; a finger can tap them or be dragged through them
    let took = 0;
    const eye = { x: 0, y: 0, tx: 0, ty: 0 };
    function reach(e) {
        const room = e.pointerType === "mouse" ? 12 : 24;
        eye.tx = e.clientX / innerWidth - 0.5; eye.ty = e.clientY / innerHeight - 0.5;
        for (const b of [...list]) if (Math.hypot(b.x - e.clientX, b.y - e.clientY) < b.r + room) { collect(b); took = performance.now(); }
    }
    for (const t of ["pointermove", "pointerdown"]) dream.addEventListener(t, reach, { passive: true });
    // A tap that took a bubble doesn't press what is behind it
    dream.addEventListener("click", (e) => { if (e.detail && performance.now() - took < 400) { e.preventDefault(); e.stopPropagation(); } }, true);
    doll.addEventListener("click", (e) => { if (!list.length) release(); else if (!e.detail) collect(list[0]); });      // with the keyboard, one at a time

    function step(now) {
        frame = 0;
        const dt = Math.min(0.05, Math.max(0, now - last) / 1000); last = now; time += dt;
        if (list.length && (left -= dt) < 0) { list.forEach(pop); list = []; tell("The bubbles are gone. Touch Sackboy to try again."); }
        for (const b of list) {
            const k = still ? 1 : 1 - Math.exp(-(b.prize ? 1.6 : 3.6) * dt), sway = still ? 0 : 1, low = !still && left < 3 ? Math.sin(time * 26) * 0.12 : 0;
            b.x += (b.tx - b.x) * k; b.y += (b.ty - b.y) * k;
            b.el.style.transform = `translate(${(b.x + Math.sin(time * 1.3 + b.at) * 5 * sway).toFixed(1)}px, ${(b.y + Math.sin(time * 1.9 + b.at * 2) * 6 * sway).toFixed(1)}px) scale(${(1 + low).toFixed(2)})`;
        }
        if (!still) {
            const k = 1 - Math.exp(-2.5 * dt);
            eye.x += (eye.tx - eye.x) * k; eye.y += (eye.ty - eye.y) * k;
            stage.style.transform = `translate(calc(-50% + ${(-eye.x * 22).toFixed(2)}px), calc(-50% + ${(-eye.y * 14).toFixed(2)}px))`;
        }
        if (inside) frame = requestAnimationFrame(step);
    }

    /* ---------------- Going in and waking up ---------------- */

    $("bed-dream").addEventListener("click", () => {
        if (inside) return;
        const r = bed.querySelector(".bed-moon").getBoundingClientRect();
        dream.style.setProperty("--x", `${r.left + r.width / 2}px`); dream.style.setProperty("--y", `${r.top + r.height / 2}px`);
        for (const i of dream.querySelectorAll("img[data-src]")) {
            const from = i.dataset.src; let tries = 0;
            i.onerror = () => { if (tries++ < 3) setTimeout(() => { i.src = `${from}?${tries}`; }, 600 * tries); };
            i.src = from; i.removeAttribute("data-src");
        }
        ["badge", "collect-1", "collect-2", "done", "open", "close", "notice", "leave", "queen"].forEach(get);
        if (!music) { music = new Audio(file("my-advice")); music.loop = true; }
        window.Tune?.hold(true);
        inside = true; turn = 0; calm = 0; eye.tx = eye.ty = 0;
        dream.classList.remove("is-leaving"); dream.showModal(); doll.focus({ preventScroll: true });
        clearInterval(fading); music.volume = 0; music.currentTime = 0; music.muted = !loud;
        music.play().then(() => fade(MUSIC, 2200)).catch(() => { /* no sound allowed */ });
        last = performance.now(); frame = frame || requestAnimationFrame(step);
        reminders();
    });
    function leave() {
        if (!inside || dream.classList.contains("is-leaving")) return;
        shut(true); play("leave"); dream.classList.add("is-leaving");
        fade(0, 600);
        setTimeout(() => dream.open && dream.close(), still ? 0 : 650);
    }
    dream.addEventListener("cancel", (e) => { e.preventDefault(); leave(); });
    dream.addEventListener("close", () => {
        inside = false; timers.forEach(clearTimeout); timers = [];
        clearTimeout(labelOff); clearInterval(fading); shut(true); label.classList.remove("is-down");
        list = []; layer.textContent = ""; music.pause();
        window.Tune?.hold(false);
        bed.classList.add("is-awake"); setTimeout(() => bed.classList.remove("is-awake"), 3200);      // it looks at you, and back to sleep
    });
    $("d-wake").addEventListener("click", leave);
    mute.addEventListener("click", () => {
        loud = !loud; music.muted = !loud; if (!loud) get("queen").pause();
        mute.textContent = loud ? "Sound on" : "Sound off"; mute.setAttribute("aria-pressed", loud);
    });
    dream.addEventListener("wheel", (e) => e.preventDefault(), { passive: false });
    addEventListener("resize", () => { if (talk.classList.contains("is-open")) place(); });
    document.addEventListener("visibilitychange", () => { if (inside) { if (document.hidden) { music.pause(); get("queen").pause(); } else music.play().catch(() => { /* no sound allowed */ }); } });
})();
