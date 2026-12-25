/* A thank you to LittleBigPlanet, where all this started.
   Under the list of servers a neon cat is asleep. Touch it and you see its dream:
   Sackboy sitting on the moon next to the queen, with music.

   The pictures (img/dream) and the sounds (sound/dream) come from the game and belong to Sony and Media Molecule;
   the music is "My Advice - Part 2" by The Daniel Pemberton TV Orchestra. The neon cat is ours. */
(() => {
    "use strict";

    /* ================= Edit here ================= */

    const MUSIC = 0.4, SOUNDS = 0.55;      // volumes go from 0 to 1

    const THANKS = "Everything I make started in LittleBigPlanet. Without it I would never have made anything. Thank you for that.";

    /* ============================================= */

    const $ = (id) => document.getElementById(id);
    const nap = $("nap"), dream = $("dream"), stage = $("d-stage"), label = $("d-label"), mute = $("d-mute"), wakeUp = $("d-wake");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    (document.querySelector("#picker .lucky") || $("picker")).append(nap);      // it sleeps under the list of servers

    /* ---------------- Sound ---------------- */

    const file = (n) => `sound/dream/${n}.mp3`;
    let music, loud = true, fading = 0;
    function play(n) {
        if (!loud) return;
        const a = new Audio(file(n));
        a.volume = SOUNDS; a.play().catch(() => { /* no sound allowed */ });
    }
    function fade(to, time) {
        clearInterval(fading);
        const from = music.volume, t0 = performance.now();
        fading = setInterval(() => {
            const k = Math.min(1, (performance.now() - t0) / time);
            music.volume = clamp(from + (to - from) * k, 0, 1);
            if (k === 1) clearInterval(fading);
        }, 40);
    }

    /* ---------------- The picture moves a little with the mouse or the finger ---------------- */

    let inside = false, frame = 0, last = 0, timers = [];
    const eye = { x: 0, y: 0, tx: 0, ty: 0 };
    dream.addEventListener("pointermove", (e) => { eye.tx = e.clientX / innerWidth - 0.5; eye.ty = e.clientY / innerHeight - 0.5; }, { passive: true });
    function step(now) {
        frame = 0;
        const dt = Math.min(0.05, Math.max(0, now - last) / 1000), k = 1 - Math.exp(-2.5 * dt); last = now;
        eye.x += (eye.tx - eye.x) * k; eye.y += (eye.ty - eye.y) * k;
        stage.style.transform = `translate(calc(-50% + ${(-eye.x * 22).toFixed(2)}px), calc(-50% + ${(-eye.y * 14).toFixed(2)}px))`;
        if (inside) frame = requestAnimationFrame(step);
    }

    /* ---------------- Going in and waking up ---------------- */

    nap.addEventListener("click", () => {
        if (inside) return;
        const r = nap.getBoundingClientRect();
        dream.style.setProperty("--x", `${clamp(r.left + r.width / 2, 0, innerWidth)}px`); dream.style.setProperty("--y", `${clamp(r.top + r.height / 2, 0, innerHeight)}px`);
        for (const i of dream.querySelectorAll("img[data-src]")) {
            const from = i.dataset.src; let tries = 0;
            i.onerror = () => { if (tries++ < 3) setTimeout(() => { i.src = `${from}?${tries}`; }, 600 * tries); };
            i.src = from; i.removeAttribute("data-src");
        }
        if (!music) { music = new Audio(file("my-advice")); music.loop = true; }
        window.Music?.hold(true);
        inside = true; eye.tx = eye.ty = eye.x = eye.y = 0;
        dream.classList.remove("is-leaving"); dream.showModal(); wakeUp.focus({ preventScroll: true });
        clearInterval(fading); music.volume = 0; music.currentTime = 0; music.muted = !loud;
        music.play().then(() => fade(MUSIC, 2200)).catch(() => { /* no sound allowed */ });
        // The thank you comes down after a moment, and goes back up
        timers.push(setTimeout(() => { label.firstElementChild.textContent = THANKS; label.classList.add("is-down"); play("notice"); }, 2600));
        timers.push(setTimeout(() => label.classList.remove("is-down"), 15000));
        if (!still) { last = performance.now(); frame = frame || requestAnimationFrame(step); }
    });
    function leave() {
        if (!inside || dream.classList.contains("is-leaving")) return;
        play("leave"); dream.classList.add("is-leaving");
        fade(0, 600);
        setTimeout(() => dream.open && dream.close(), still ? 0 : 650);
    }
    dream.addEventListener("cancel", (e) => { e.preventDefault(); leave(); });
    dream.addEventListener("close", () => {
        inside = false; timers.forEach(clearTimeout); timers = [];
        clearInterval(fading); label.classList.remove("is-down"); music.pause();
        window.Music?.hold(false);
        nap.focus({ preventScroll: true });
    });
    wakeUp.addEventListener("click", leave);
    mute.addEventListener("click", () => {
        loud = !loud; music.muted = !loud;
        mute.textContent = loud ? "Sound on" : "Sound off"; mute.setAttribute("aria-pressed", loud);
    });
    dream.addEventListener("wheel", (e) => e.preventDefault(), { passive: false });
    document.addEventListener("visibilitychange", () => { if (inside) { if (document.hidden) music.pause(); else music.play().catch(() => { /* no sound allowed */ }); } });
})();
