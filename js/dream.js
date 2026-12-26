/* A thank you to LittleBigPlanet, where all this started.
   At the end of the ItsYuri page a woollen cat is asleep. Touch it and you see its dream:
   Sackboy sitting on the moon next to the queen, with music, under a sky that is alive,
   while a cloth label brings down, one after another, a few things I believe in.

   The pictures (img/dream) and the sounds (sound/dream) come from the game and belong to Sony and Media Molecule;
   the music is "My Advice - Part 2" by The Daniel Pemberton TV Orchestra. The woollen cat is ours. */
(() => {
    "use strict";

    /* ================= Edit here ================= */

    const MUSIC = 0.4, SOUNDS = 0.55;      // volumes go from 0 to 1

    // What the label brings down, in this order, again and again: [English, Spanish]
    const WORDS = [
        ["Everything I make started in LittleBigPlanet. Without it I would never have made anything. Thank you for that.",
            "Todo lo que hago empezó en LittleBigPlanet. Sin él nunca habría hecho nada. Gracias por eso."],
        ["LittleBigPlanet made me the person I am.", "LittleBigPlanet me ha convertido en la persona que soy."],
        ["The power of creation is the power of your dreams.", "El poder de la creación es el poder de tus sueños."],
        ["The world should exist to be enjoyed, not subdued.", "El mundo debería existir para ser disfrutado, no subyugado."],
        ["Art has no price.", "El arte no tiene precio."],
        ["Your life, your experiences and your memories are the most valuable things you can have.",
            "Tu vida, tus experiencias y tus recuerdos son lo más valioso que puedes tener."],
        ["Enjoying something with someone is the most beautiful thing you can do in your life.",
            "Disfrutar con alguien es lo más bonito que puedes hacer en tu vida."],
        ["Thank you for coming this far, and for liking my project.", "Gracias por haber llegado tan lejos y por que te guste mi proyecto."]
    ];

    // The glowing stars of the picture, in % of it: they shine a little now and then
    const SHINE = [[18.6, 45.4], [28.4, 50.2], [44.6, 40.6], [79.1, 45.6], [81, 58.3], [94.9, 46.1], [1.4, 50.6]];

    /* ============================================= */

    const T = window.T || ((en) => en);
    const $ = (id) => document.getElementById(id);
    const nap = $("bed-dream"), dream = $("dream"), stage = $("d-stage"), label = $("d-label"), mute = $("d-mute"), wakeUp = $("d-wake");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
    if (!nap || !dream) return;

    // What is added to the picture: a halo on the moon, the shine of its stars, mist, and a canvas for the sky
    const moon = stage.querySelector(".d-moon");
    const halo = document.createElement("i"); halo.className = "d-halo";
    moon.after(halo, ...SHINE.map(([x, y], n) => {
        const s = document.createElement("i"); s.className = "d-shine";
        s.style.cssText = `left:${x}%;top:${y}%;--d:${(-n * 1.7).toFixed(1)}s;--t:${(5.5 + (n % 3) * 1.3).toFixed(1)}s`;
        return s;
    }));
    const mist = document.createElement("div"); mist.className = "d-mist"; mist.setAttribute("aria-hidden", "true"); mist.innerHTML = "<i></i><i></i><i></i>";
    const fx = document.createElement("canvas"); fx.className = "d-fx"; fx.setAttribute("aria-hidden", "true");
    stage.after(mist, fx);
    const g = fx.getContext("2d");

    /* ---------------- Sound ---------------- */

    const file = (n) => `sound/dream/${n}.mp3`;
    let music, loud = true, fading = 0;
    function play(n, volume = SOUNDS) {
        if (!loud) return;
        const a = new Audio(file(n));
        a.volume = volume; a.play().catch(() => { /* no sound allowed */ });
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

    /* ---------------- The sky: stars, shooting stars, floating lights and sparks ---------------- */

    let W = 0, H = 0, dpr = 1;
    const stars = Array.from({ length: 240 }, () => ({ u: Math.random(), v: Math.random() ** 1.3 * 0.42, r: rnd(0.35, 1.25) * (Math.random() < 0.08 ? 1.9 : 1), p: rnd(0, 7), s: rnd(0.5, 1.8), hue: Math.random() < 0.3 ? "255,236,200" : "220,228,255" }));
    const lights = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), z: rnd(0.35, 1), p: rnd(0, 7) }));
    let shoots = [], sparks = [], nextShoot = 0;
    function size() {
        dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
        fx.width = Math.round(W * dpr); fx.height = Math.round(H * dpr);
    }
    // Where the picture is: always bigger than the window (see .d-stage), moved by the eye
    function frameOf(ox, oy) {
        const w = Math.max(W + 40, H * 1.782 + 70), h = (w * 901) / 1605;
        return { x: (W - w) / 2 + ox, y: (H - h) / 2 + oy, w, h };
    }
    function spark(x, y, n, power) {
        for (let i = 0; i < n; i++) {
            const a = rnd(0, Math.PI * 2), v = rnd(20, 90) * power;
            sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, life: 1, fade: rnd(0.7, 1.4), r: rnd(1, 2.4) });
        }
        if (sparks.length > 260) sparks.splice(0, sparks.length - 260);
    }
    function sky(now, dt, ox, oy) {
        const t = now / 1000;
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, W, H);
        g.globalCompositeOperation = "lighter";
        // stars far away: they move less than the moon
        const f = frameOf(ox * 0.55, oy * 0.55);
        for (const s of stars) {
            const v = s.v, edge = clamp((0.42 - v) / 0.07, 0, 1);         // they go out behind the moon and the clouds
            if (!edge) continue;
            const tw = still ? 0.8 : 0.55 + 0.45 * Math.sin(t * s.s + s.p) * Math.sin(t * s.s * 0.37 + s.p * 2);
            const a = edge * clamp(tw, 0.08, 1);
            const x = f.x + s.u * f.w, y = f.y + v * f.h, r = s.r * (f.w / 1700 + 0.3);
            g.fillStyle = `rgba(${s.hue},${(a * 0.9).toFixed(3)})`;
            g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
            if (s.r > 1.6) { g.fillStyle = `rgba(${s.hue},${(a * 0.16).toFixed(3)})`; g.beginPath(); g.arc(x, y, r * 4, 0, 7); g.fill(); }
        }
        if (still) return;
        // now and then, a shooting star
        if (t > nextShoot) {
            nextShoot = t + rnd(3.5, 8);
            const left = Math.random() < 0.5;
            shoots.push({ u: rnd(0.15, 0.85), v: rnd(0.03, 0.2), d: left ? -1 : 1, k: 0, speed: rnd(0.6, 0.95), len: rnd(0.07, 0.13) });
        }
        shoots = shoots.filter((s) => (s.k += dt * s.speed) < 1);
        for (const s of shoots) {
            const x = f.x + (s.u + s.d * s.k * 0.3) * f.w, y = f.y + (s.v + s.k * 0.12) * f.h;
            const tx = x - s.d * s.len * f.w, ty = y - s.len * 0.4 * f.h, a = Math.sin(s.k * Math.PI);
            const line = g.createLinearGradient(x, y, tx, ty);
            line.addColorStop(0, `rgba(255,255,255,${(a * 0.95).toFixed(3)})`); line.addColorStop(1, "rgba(180,200,255,0)");
            g.strokeStyle = line; g.lineWidth = 1.6; g.lineCap = "round";
            g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.stroke();
            g.fillStyle = `rgba(255,255,255,${(a * 0.25).toFixed(3)})`; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();
        }
        // little lights that float up through the dream, the near ones bigger and faster
        for (const l of lights) {
            l.y -= dt * (0.012 + l.z * 0.02);
            if (l.y < -0.05) { l.y = 1.05; l.x = Math.random(); }
            const x = (l.x + Math.sin(t * 0.3 + l.p) * 0.015) * W + ox * l.z * 1.6, y = l.y * H + oy * l.z * 1.6;
            const a = (0.35 + 0.35 * Math.sin(t * 1.3 + l.p * 3)) * clamp(l.y * 4, 0, 1) * clamp((1.05 - l.y) * 6, 0, 1), r = 1.2 + l.z * 2.6;
            const glow = g.createRadialGradient(x, y, 0, x, y, r * 4);
            glow.addColorStop(0, `rgba(255,246,214,${(a * 0.9).toFixed(3)})`); glow.addColorStop(0.25, `rgba(255,214,160,${(a * 0.35).toFixed(3)})`); glow.addColorStop(1, "rgba(255,200,150,0)");
            g.fillStyle = glow; g.beginPath(); g.arc(x, y, r * 4, 0, 7); g.fill();
        }
        // what the finger or the mouse leaves behind
        sparks = sparks.filter((s) => (s.life -= dt * s.fade) > 0);
        for (const s of sparks) {
            s.vx *= Math.exp(-2 * dt); s.vy = s.vy * Math.exp(-2 * dt) + 14 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
            g.fillStyle = `rgba(255,240,200,${(s.life * 0.85).toFixed(3)})`;
            g.beginPath(); g.arc(s.x, s.y, s.r * s.life, 0, 7); g.fill();
        }
        g.globalCompositeOperation = "source-over";
    }

    /* ---------------- The picture moves a little with the mouse or the finger ---------------- */

    let inside = false, frame = 0, last = 0, timers = [], trail = 0;
    const eye = { x: 0, y: 0, tx: 0, ty: 0 };
    dream.addEventListener("pointermove", (e) => {
        eye.tx = e.clientX / innerWidth - 0.5; eye.ty = e.clientY / innerHeight - 0.5;
        if (!still && performance.now() - trail > 45) { trail = performance.now(); spark(e.clientX, e.clientY, 1, 0.35); }
    }, { passive: true });
    dream.addEventListener("pointerdown", (e) => { if (!still && !e.target.closest("button")) spark(e.clientX, e.clientY, 16, 1); });
    function step(now) {
        frame = 0;
        const dt = Math.min(0.05, Math.max(0, now - last) / 1000), k = 1 - Math.exp(-2.5 * dt); last = now;
        eye.x += (eye.tx - eye.x) * k; eye.y += (eye.ty - eye.y) * k;
        const ox = -eye.x * 22, oy = -eye.y * 14;
        stage.style.transform = `translate(calc(-50% + ${ox.toFixed(2)}px), calc(-50% + ${oy.toFixed(2)}px))`;
        mist.style.transform = `translate(${(ox * 1.8).toFixed(2)}px, ${(oy * 1.2).toFixed(2)}px)`;
        sky(now, dt, ox, oy);
        if (inside) frame = requestAnimationFrame(step);
    }
    addEventListener("resize", () => { if (inside) { size(); if (still) sky(0, 0, 0, 0); } });

    /* ---------------- The label: one thought after another ---------------- */

    function say(n) {
        const [en, es] = WORDS[n % WORDS.length], text = T(en, es);
        label.firstElementChild.textContent = text;
        label.classList.add("is-down");
        play("notice", n ? SOUNDS * 0.4 : SOUNDS);
        const stay = 4200 + text.length * 55;                  // the longer it is, the longer it stays
        timers.push(setTimeout(() => label.classList.remove("is-down"), stay));
        timers.push(setTimeout(() => say(n + 1), stay + 1500));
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
        inside = true; eye.tx = eye.ty = eye.x = eye.y = 0; sparks = []; shoots = []; nextShoot = performance.now() / 1000 + 2;
        dream.classList.remove("is-leaving"); dream.showModal(); wakeUp.focus({ preventScroll: true });
        size(); sky(performance.now(), 0, 0, 0);
        clearInterval(fading); music.volume = 0; music.currentTime = 0; music.muted = !loud;
        music.play().then(() => fade(MUSIC, 2200)).catch(() => { /* no sound allowed */ });
        timers.push(setTimeout(() => say(0), 2600));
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
        mute.textContent = loud ? T("Sound on", "Con sonido") : T("Sound off", "Sin sonido"); mute.setAttribute("aria-pressed", loud);
    });
    dream.addEventListener("wheel", (e) => e.preventDefault(), { passive: false });
    document.addEventListener("visibilitychange", () => { if (inside) { if (document.hidden) music.pause(); else music.play().catch(() => { /* no sound allowed */ }); } });
})();
