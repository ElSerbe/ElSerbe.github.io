/* The rubber cat: grab its face and pull. It is all drawn with lines (nothing is a picture), over a net of springs,
   so any part of it can be stretched. Too much pulling and it bites the cursor.

   Positions are the ones of the cat's own drawing, about 760 wide and 740 high. */
(() => {
    "use strict";

    /* ================= Edit here: what the page says ================= */

    const SAYS = window.LANG === "es" ? {
        start: "Venga. Estírale la cara.",
        pull: ["Estira, ¿eh?", "Está bien. Casi del todo.", "Vuelve a crecer.", "Puedes parar cuando quieras."],
        far: ["Eso es mucho gato.", "No estaba hecho para esto.", "Ahora es un gato más largo."],
        ears: ["Las orejas no.", "Ahora te oye mejor."],
        phones: ["Oye. Estaba escuchando eso.", "Que son caros."],
        mic: ["¿Esto funciona?"],
        snap: ["Te has quedado sin gato."],
        nose: "Bup.",
        sneeze: "Jesús.",
        poke: ["Qué maleducado.", "Eso lo ha notado."],
        pet: "Oh. Le gusta.",
        warn: "Se está enfadando.",
        bite: "Tiene tu cursor.",
        biteTouch: "Te ha mordido.",
        spit: "Toma. Está un poco mojado.",
        spitTouch: "Me parece justo.",
        sleep: "Lo has aburrido tanto que se ha dormido.",
        howTouch: "Estira una oreja o un moflete. O frótale la cabeza con el dedo."
    } : {
        start: "Go on. Pull its face.",
        pull: ["Stretchy, isn't it?", "It's fine. It's mostly fine.", "It grows back.", "You could stop at any time."],
        far: ["That's a lot of cat.", "It wasn't made for this.", "Now it's a longer cat."],
        ears: ["Not the ears.", "It can hear you better now."],
        phones: ["Hey. It was listening to that.", "Those are expensive."],
        mic: ["Is this thing on?"],
        snap: ["You ran out of cat."],
        nose: "Boop.",
        sneeze: "Bless you.",
        poke: ["Rude.", "It felt that."],
        pet: "Oh. It likes that.",
        warn: "It's getting angry.",
        bite: "It has your cursor.",
        biteTouch: "It bit you.",
        spit: "Here. It's a bit wet.",
        spitTouch: "Fair enough.",
        sleep: "You bored it to sleep.",
        howTouch: "Pull an ear or a cheek. Or rub its head with your finger."
    };
    const PURR_VOLUME = 1.17;

    /* ================================================================= */

    const canvas = document.getElementById("rubber"), section = document.getElementById("cat"), g = canvas.getContext("2d");
    const line = document.getElementById("cat-says"), record = document.getElementById("cat-record");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const TAU = Math.PI * 2, RED = "#f5281a", INK = "#070405", PAPER = "#fff", MID = 381;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a);
    const ease = (now, to, speed, dt) => now + (to - now) * (1 - Math.exp(-speed * dt));

    /* ---------------- The drawing ---------------- */

    // "M x,y L x,y C x,y x,y x,y" into a list of points, close enough together to bend
    function points(d) {
        const out = [], n = d.match(/[MLC]|-?[\d.]+/g);
        let x = 0, y = 0, i = 0, cmd = "";
        const num = () => parseFloat(n[i++]);
        while (i < n.length) {
            if (/[MLC]/.test(n[i])) cmd = n[i++];
            if (cmd === "M") { x = num(); y = num(); out.push([x, y]); cmd = "L"; continue; }
            const c = cmd === "C" ? [num(), num(), num(), num()] : null, X = num(), Y = num();
            const far = c ? Math.hypot(c[0] - x, c[1] - y) + Math.hypot(c[2] - c[0], c[3] - c[1]) + Math.hypot(X - c[2], Y - c[3]) : Math.hypot(X - x, Y - y);
            const steps = Math.max(1, Math.ceil(far / 11));
            for (let s = 1; s <= steps; s++) {
                const t = s / steps, u = 1 - t;
                out.push(c ? [u * u * u * x + 3 * u * u * t * c[0] + 3 * u * t * t * c[2] + t * t * t * X, u * u * u * y + 3 * u * u * t * c[1] + 3 * u * t * t * c[3] + t * t * t * Y] : [x + (X - x) * t, y + (Y - y) * t]);
            }
            x = X; y = Y;
        }
        return out;
    }
    const mirror = (list) => list.map(([x, y]) => [MID * 2 - x, y]);
    const HEAD = points("M308,208 C330,200 355,197 381,197 C407,197 432,200 454,208 C510,140 560,95 632,54 C643,48 653,52 658,64 C690,150 705,270 692,396 C692,470 680,560 610,622 C560,668 470,690 381,690 C292,690 202,668 152,622 C82,560 70,470 70,396 C57,270 72,150 104,64 C109,52 119,48 130,54 C202,95 252,140 308,208");
    const EAR = points("M126,98 C160,140 200,200 226,248 C172,282 130,322 97,373 C84,290 92,180 126,98");
    const MASK = points("M276,336 C318,378 338,424 362,440 C374,447 388,447 400,440 C424,424 444,378 486,336 C550,364 600,424 598,482 C596,522 572,546 528,556 L604,563 C590,630 490,668 381,668 C272,668 172,630 158,563 L234,556 C190,546 166,522 164,482 C162,424 212,364 276,336");
    const CUP = points("M86,452 C44,450 16,486 16,532 C16,580 44,614 92,612 C80,560 78,505 86,452");
    const BAND = points("M100,436 C82,492 86,560 116,616"), BAND2 = points("M62,458 C44,500 46,560 72,606"), HOOK = points("M82,440 C78,416 82,404 90,392");
    const MIC = points("M694,606 C690,640 668,660 640,656 C625,653 612,650 598,650");
    const WHISKERS = [points("M158,582 L232,578"), points("M162,606 L234,597"), points("M176,630 L236,615")];
    const NOSE = points("M361,515 C370,512 392,512 401,515 C409,518 409,526 404,531 C396,540 390,545 381,545 C372,545 366,540 358,531 C353,526 353,518 361,515");
    const ring = (x, y, rx, ry = rx, from = 0, to = TAU, n = 30) => Array.from({ length: n + 1 }, (_, i) => { const a = from + (to - from) * i / n; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });

    /* ---------------- The net of springs ---------------- */

    const STEP = 48, X0 = -70, Y0 = -40, NX = 20, NY = 18, N = NX * NY;
    const dx = new Float32Array(N), dy = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N);
    const hands = new Map();          // one for each finger or mouse that is pulling
    function bend(x, y) {             // how far that part of the cat is from its place: smooth between the knots
        const u = clamp((x - X0) / STEP, 1, NX - 2.001), v = clamp((y - Y0) / STEP, 1, NY - 2.001), i = Math.round(u), j = Math.round(v), a = u - i, b = v - j;
        const wx = [0.5 * (0.5 - a) ** 2, 0.75 - a * a, 0.5 * (0.5 + a) ** 2], wy = [0.5 * (0.5 - b) ** 2, 0.75 - b * b, 0.5 * (0.5 + b) ** 2];
        let ox = 0, oy = 0;
        for (let q = 0; q < 3; q++) for (let p = 0; p < 3; p++) { const w = wx[p] * wy[q], k = (j + q - 1) * NX + i + p - 1; ox += dx[k] * w; oy += dy[k] * w; }
        return [x + ox, y + oy];
    }
    function net(dt) {
        const K = 150, T = 1500, C = 5.2;
        for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
            const k = j * NX + i, l = i ? k - 1 : k, r = i < NX - 1 ? k + 1 : k, u = j ? k - NX : k, d = j < NY - 1 ? k + NX : k;
            vx[k] += (T * (dx[l] + dx[r] + dx[u] + dx[d] - 4 * dx[k]) - K * dx[k] - C * vx[k]) * dt;
            vy[k] += (T * (dy[l] + dy[r] + dy[u] + dy[d] - 4 * dy[k]) - K * dy[k] - C * vy[k]) * dt;
        }
        for (let k = 0; k < N; k++) { dx[k] += vx[k] * dt; dy[k] += vy[k] * dt; }
        for (const h of hands.values()) {
            for (let k = 0; k < N; k++) {
                const far = Math.hypot(X0 + (k % NX) * STEP - h.x, Y0 + (k / NX | 0) * STEP - h.y);
                if (far > 190) continue;
                const w = Math.exp(-((far / 92) ** 2)) * 1.12, pull = Math.min(1, w * 1.6);
                dx[k] += (h.dx * Math.min(1, w) - dx[k]) * pull * 0.5; dy[k] += (h.dy * Math.min(1, w) - dy[k]) * pull * 0.5;
                vx[k] *= 1 - pull; vy[k] *= 1 - pull;
            }
        }
    }
    function push(x, y, px, py, size = 90) {
        for (let k = 0; k < N; k++) {
            const w = Math.exp(-((Math.hypot(X0 + (k % NX) * STEP - x, Y0 + (k / NX | 0) * STEP - y) / size) ** 2));
            vx[k] += px * w; vy[k] += py * w;
        }
    }

    /* ---------------- Sounds, made on the spot ---------------- */

    let ac, out, quiet = false;
    function audio() {
        if (quiet) return null;
        if (!ac) {
            const A = window.AudioContext || window.webkitAudioContext;
            if (!A) return null;
            ac = new A(); out = ac.createGain(); out.gain.value = 0.3; out.connect(ac.destination);
        }
        if (ac.state !== "running") ac.resume();
        return ac;
    }
    function fade(node, vol, at, time) {
        const v = ac.createGain();
        v.gain.setValueAtTime(0.0001, at); v.gain.exponentialRampToValueAtTime(vol, at + 0.01); v.gain.exponentialRampToValueAtTime(0.0001, at + time);
        node.connect(v); v.connect(out);
    }
    function tone(from, to, time, vol = 0.4, type = "sine", late = 0, wobble = 0) {
        if (!audio()) return;
        const o = ac.createOscillator(), at = ac.currentTime + late;
        o.type = type; o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + time);
        if (wobble) { const l = ac.createOscillator(), d = ac.createGain(); l.frequency.setValueAtTime(17, at); l.frequency.linearRampToValueAtTime(9, at + time); d.gain.setValueAtTime(wobble, at); d.gain.linearRampToValueAtTime(1, at + time); l.connect(d); d.connect(o.frequency); l.start(at); l.stop(at + time); }
        fade(o, vol, at, time); o.start(at); o.stop(at + time + 0.02);
    }
    function hiss(freq, time, vol = 0.3, late = 0) {
        if (!audio()) return;
        const n = Math.ceil(ac.sampleRate * time), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), at = ac.currentTime + late;
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        s.buffer = b; f.type = "bandpass"; f.frequency.value = freq;
        s.connect(f); fade(f, vol, at, time); s.start(at);
    }
    const boing = (f) => { const p = 330 - f * 170; tone(p, p * 0.62, 0.45 + f * 0.5, 0.3 + f * 0.25, "triangle", 0, 40 + f * 90); };
    const meow = (angry) => { tone(angry ? 520 : 640, angry ? 780 : 930, 0.13, 0.16, "sawtooth"); tone(angry ? 780 : 930, angry ? 300 : 520, 0.34, 0.18, "sawtooth", 0.12, 20); };
    // The purr is a real kitten: js/purr.js, asked for when you get to the cat
    let kitten = null, purring = null;
    function fetchPurr() {
        if (kitten) return;
        kitten = "asked";
        const s = document.createElement("script"); s.src = "js/purr.js"; document.head.append(s);
    }
    function purrOn() {
        if (purring || !window.PURR || !audio()) return;
        if (kitten === "asked") {
            kitten = "opening";
            ac.decodeAudioData(Uint8Array.from(atob(PURR.mp3), (c) => c.charCodeAt(0)).buffer, (b) => { kitten = b; }, () => { /* no purr */ });
        }
        if (typeof kitten === "string") return;
        const s = ac.createBufferSource(), v = ac.createGain();
        s.buffer = kitten; s.loop = true; s.loopStart = 0.1; s.loopEnd = 0.1 + PURR.loop;
        s.playbackRate.value = rnd(0.97, 1.05);
        v.gain.value = 0; v.gain.setTargetAtTime(PURR_VOLUME, ac.currentTime, 0.25);
        s.connect(v); v.connect(out); s.start(0, rnd(0.1, PURR.loop));   // never from the same place
        purring = { s, v };
    }
    function purrOff(time = 0.35) {
        if (!purring) return;
        const { s, v } = purring, at = ac.currentTime;
        v.gain.cancelScheduledValues(at); v.gain.setValueAtTime(v.gain.value, at); v.gain.setTargetAtTime(0, at, time);
        s.stop(at + time * 7);
        purring = null;
    }
    document.getElementById("cat-sound").addEventListener("click", (e) => {
        quiet = !quiet;
        if (quiet) purrOff(0.03);
        e.currentTarget.textContent = quiet ? T("Cat sounds off", "Sonidos del gato: no") : T("Cat sounds on", "Sonidos del gato: sí");
        e.currentTarget.setAttribute("aria-pressed", !quiet);
    });

    /* ---------------- Its mood ---------------- */

    let mode = "calm", clock = 0, time = 0;            // calm, dizzy, sneeze, lunge, chew, spit, sleep
    let anger = 0, petted = 0, idle = 0, blink = 0, nextBlink = 2, best = 0, pulls = 0, smug = 0, squeeze = 0;
    let W = 0, H = 0, dpr = 1, size = 1, cx = 0, cy = 0, tall = false;
    const head = { x: 0, y: 0, turn: 0, zoom: 1 }, look = { x: 0, y: 0 }, mouse = { x: 0, y: 0, in: false, touch: false };
    let mouth = 0, prey = null, zs = [], hearts = [], purr = 0, tug = null, met = false, seen = {};

    let hold = 0;
    function say(text, keep = 1.6, force = true) {
        if (Array.isArray(text)) { const n = seen[text[0]] = ((seen[text[0]] ?? -1) + 1) % text.length; text = text[n]; }
        if (!force && hold > 0) return;
        hold = keep;
        if (line.textContent === text) return;
        line.textContent = text;
        line.classList.remove("is-new"); void line.offsetWidth; line.classList.add("is-new");
    }
    const go = (m) => { mode = m; clock = 0; };
    const busy = () => mode === "lunge" || mode === "chew" || mode === "spit";

    /* ---------------- From the screen to the cat and back ---------------- */

    function toCat(X, Y) {
        const s = size * head.zoom, c = Math.cos(-head.turn), n = Math.sin(-head.turn), x = (X - cx - head.x) / s, y = (Y - cy - head.y) / s;
        return [x * c - y * n + MID, x * n + y * c + 440];
    }
    function toScreen(x, y) {
        const s = size * head.zoom, c = Math.cos(head.turn), n = Math.sin(head.turn); x -= MID; y -= 440;
        return [cx + head.x + (x * c - y * n) * s, cy + head.y + (x * n + y * c) * s];
    }
    function inside(list, x, y) {
        let hit = false;
        for (let i = 0, j = list.length - 1; i < list.length; j = i++) if ((list[i][1] > y) !== (list[j][1] > y) && x < (list[j][0] - list[i][0]) * (y - list[i][1]) / (list[j][1] - list[i][1]) + list[i][0]) hit = !hit;
        return hit;
    }
    // Which part of the cat is there, once un-stretched
    function touch(X, Y, slack = 0) {
        const [qx, qy] = toCat(X, Y);
        let x = qx, y = qy;
        for (let i = 0; i < 6; i++) { const [bx, by] = bend(x, y); x += (qx - bx) * 0.8; y += (qy - by) * 0.8; }
        let part = "";
        if (Math.hypot(x - MID, y - 528) < 34 + slack) part = "nose";
        else if ((x > 590 && y > 612 && x < 716 && y < 690)) part = "mic";
        else if ((x < 118 || x > 644) && y > 425 && y < 625 && x > 6 - slack && x < 756 + slack) part = "phones";
        else if (inside(HEAD, x, y)) part = y < 250 && Math.abs(x - MID) > 90 ? "ears" : "face";
        return { part, x, y, qx, qy };
    }

    /* ---------------- Pulling ---------------- */

    const LONG = 640;
    function grab(id, X, Y, ghost) {
        const t = touch(X, Y, 6);
        if (!t.part || busy()) return false;
        if (mode === "sleep") { go("calm"); meow(true); anger += 25; }
        idle = 0; met = met || !ghost;
        if (anger >= 100 && !ghost) { bite(X, Y); return true; }
        hands.set(id, { x: t.x, y: t.y, ox: t.qx - t.x, oy: t.qy - t.y, X, Y, dx: t.qx - t.x, dy: t.qy - t.y, part: t.part, raw: 0, at: time, far: 0 });
        return true;
    }
    function drag(id, X, Y) {
        const h = hands.get(id);
        if (!h) return;
        h.X = X; h.Y = Y;
        const [qx, qy] = toCat(X, Y), rx = qx - h.x, ry = qy - h.y, raw = Math.hypot(rx, ry) || 1, k = LONG * (1 - Math.exp(-raw / LONG)) / raw;
        h.dx = rx * k; h.dy = ry * k; h.raw = raw; h.far = Math.max(h.far, raw);
        if (raw > 90 && !h.told) { h.told = true; if (id !== "ghost") { pulls++; if (anger < 72) say(h.part === "face" ? SAYS.pull : SAYS[h.part] || SAYS.pull); } hiss(500, 0.12, 0.07); }
        if (raw > 330 && !h.wow) { h.wow = true; if (id !== "ghost") say(SAYS.far); tone(500, 900, 0.25, 0.1, "triangle"); }
        if (raw > 900) { let_go(id, true); say(SAYS.snap, 2.4); }
    }
    function let_go(id, snapped) {
        const h = hands.get(id);
        if (!h) return;
        hands.delete(id);
        const f = Math.min(1, h.raw / 420);
        if (h.far < 12 && time - h.at < 0.45) { poke(h); return; }
        if (h.raw > 40) {
            boing(f);
            if (h.part === "phones") { hiss(1900, 0.06, 0.5, 0.05); tone(190, 90, 0.09, 0.5, "square", 0.05); }
            for (let k = 0; k < N; k++) { vx[k] += dx[k] * -4; vy[k] += dy[k] * -4; }
            const [sx, sy] = [h.dx * size, h.dy * size]; head.vx -= sx * 3.2; head.vy -= sy * 3.2; head.vt -= sx * 0.0035;
        }
        if (id !== "ghost") {
            const cm = Math.round(Math.hypot(h.dx, h.dy) * 0.14);
            if (cm > best && cm > 6) { best = cm; record.textContent = T(`Your record: ${best} cm of cat`, `Tu récord: ${best} cm de gato`); }
            const was = anger;
            anger = Math.min(110, anger + 7 + f * 17);
            if (was < 72 && anger >= 72 && !snapped) say(SAYS.warn, 2.2);
        }
        if (snapped) { go("dizzy"); tone(1500, 200, 0.3, 0.3, "square"); }
    }
    function poke(h) {
        const a = Math.atan2(440 - h.y, MID - h.x);
        push(h.x, h.y, Math.cos(a) * 900, Math.sin(a) * 900, 80);
        if (h.part === "nose") { say(SAYS.nose, 1); tone(700, 1050, 0.09, 0.3); go("sneeze"); return; }
        if (h.part === "mic") { hiss(900, 0.07, 0.6); tone(2400, 2900, 0.5, 0.05, "sine", 0.05); say(SAYS.mic); } else { tone(260, 150, 0.12, 0.35, "triangle"); say(h.part === "phones" ? SAYS.phones : SAYS.poke, 1, pulls === 0 || Math.random() < 0.5); }
        anger = Math.min(110, anger + 6); blink = 0.18;
    }
    function bite(X, Y) {
        hands.clear(); go("lunge"); meow(true);
        // it can reach a good way, but it stays on the page
        const tx = clamp(X, W * (tall ? 0.38 : 0.24), W * (tall ? 0.62 : 0.78)), ty = clamp(Y, H * 0.6, H * 0.76);
        prey = { x: tx, y: ty, tx, ty, vx: 0, vy: 0, a: 0, spin: 0, out: false, life: 1 };
        if (!mouse.touch) section.classList.add("is-bitten");
    }

    // A finger can't hover, so rubbing from side to side is stroking: when it has turned round twice in a moment, it stops pulling
    const rubs = new Map();
    function stroke(X, Y, step, by) {
        const t = touch(X, Y, 30);
        if (!t.part || busy()) return;
        petted = Math.min(1.6, petted + Math.min(step, 40) / (size * 620));
        push(t.x, t.y, clamp(by * 7, -90, 90), 0, 120);
    }
    function rubbing(id, X, Y) {
        const r = rubs.get(id);
        if (!r) return false;
        if (!r.on) {
            const by = X - r.far;                       // far: how far it went before turning
            if (!r.way) { if (Math.abs(by) > 14) { r.way = Math.sign(by); r.far = X; } }
            else if (by * r.way > 0) r.far = X;
            else if (Math.abs(by) > 14) { r.way *= -1; r.far = X; r.turns = [...r.turns.filter((t) => time - t < 1.3), time]; }
            if (r.turns.length >= 2) { r.on = true; hands.delete(id); hold = 0; }
        }
        if (r.on) stroke(X, Y, Math.hypot(X - r.x, Y - r.y), X - r.x);
        r.x = X; r.y = Y;
        return r.on;
    }

    const at = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.addEventListener("pointerdown", (e) => {
        if (e.button) return;
        const [X, Y] = at(e);
        mouse.touch = e.pointerType !== "mouse"; mouse.x = X; mouse.y = Y; mouse.in = true;
        if (tug) { hands.delete("ghost"); tug = null; }
        if (!grab(e.pointerId, X, Y)) return;
        if (mouse.touch && hands.has(e.pointerId)) rubs.set(e.pointerId, { x: X, y: Y, far: X, way: 0, turns: [], on: false });
        canvas.setPointerCapture(e.pointerId);
        canvas.classList.add("is-held");
    });
    // A finger on the cat pulls; anywhere else it scrolls the page as always
    canvas.addEventListener("touchstart", (e) => { const [X, Y] = at(e.changedTouches[0]); if (touch(X, Y, 6).part) e.preventDefault(); }, { passive: false });
    canvas.addEventListener("pointermove", (e) => {
        const [X, Y] = at(e), step = Math.hypot(X - mouse.x, Y - mouse.y);
        mouse.x = X; mouse.y = Y; mouse.in = true; mouse.touch = e.pointerType !== "mouse";
        if (mode === "sleep" && step > 1) { go("calm"); blink = 0.3; }
        idle = 0;
        if (rubbing(e.pointerId, X, Y)) return;
        if (hands.has(e.pointerId)) { drag(e.pointerId, X, Y); return; }
        const t = touch(X, Y);
        canvas.classList.toggle("is-over", !!t.part && !busy());
        if (t.part && e.pointerType === "mouse" && !hands.size) stroke(X, Y, step, X - (mouse.px ?? X));
        mouse.px = X;
    });
    for (const t of ["pointerup", "pointercancel"]) canvas.addEventListener(t, (e) => { rubs.delete(e.pointerId); let_go(e.pointerId); if (!hands.size) canvas.classList.remove("is-held"); });
    canvas.addEventListener("pointerleave", () => { mouse.in = false; });
    // Phones let a page sound only after a finger is lifted: the first one, anywhere, gets the sound ready
    for (const t of ["pointerup", "keydown"]) document.addEventListener(t, audio);
    if (matchMedia("(hover: none), (pointer: coarse)").matches) record.textContent = SAYS.howTouch;
    // With the keyboard, or before anybody touches it, a hand that isn't there does the pulling
    function ghost() {
        if (tug || hands.size || busy()) return;
        const [x, y, ax, ay] = [[205, 610, -210, 60], [640, 110, 170, -120], [560, 610, 230, 30], [120, 110, -150, -90]][(tugs++) % 4];
        const [X, Y] = toScreen(x, y);
        if (grab("ghost", X, Y, true)) tug = { X, Y, ax: ax * size, ay: ay * size, t: 0 };
    }
    let tugs = 0;
    canvas.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); met = true; ghost(); say(SAYS.pull); } });

    /* ---------------- Drawing it ---------------- */

    Object.assign(head, { vx: 0, vy: 0, vt: 0 });
    // the features move a little more than the head: it looks like it turns
    const shift = (list, k) => list.map(([x, y]) => [x + look.x * k, y + look.y * k * 0.7]);
    function trace(list, close) {
        g.beginPath();
        list.forEach(([x, y], i) => { const [a, b] = bend(x, y); if (i) g.lineTo(a, b); else g.moveTo(a, b); });
        if (close) g.closePath();
    }
    const fill = (list, c) => { trace(list, true); g.fillStyle = c; g.fill(); };
    const pen = (list, w, c = INK, close) => { trace(list, close); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };

    function eye(s, open, angle, kind) {
        const x = MID + s * 116 + look.x * 9, y = 482 + look.y * 6;
        if (kind === "happy") { pen(ring(x, y + 16, 47, 34, Math.PI * 1.06, Math.PI * 1.94), 13); return; }
        if (kind === "squint") { pen([[x + s * 44, y - 32], [x - s * 36, y + 2], [x + s * 44, y + 34]].flatMap((p, i, l) => i ? Array.from({ length: 6 }, (_, q) => [mix(l[i - 1][0], p[0], (q + 1) / 6), mix(l[i - 1][1], p[1], (q + 1) / 6)]) : [p]), 13); return; }
        if (kind === "flat") { pen([[x - 44, y + 4], [x - 15, y + 7], [x + 15, y + 7], [x + 44, y + 4]], 13); return; }
        if (kind === "dizzy") { const r = clock * 7 * s; pen(Array.from({ length: 60 }, (_, i) => { const a = i / 59 * TAU * 2.6 + r, q = i / 59 * 48; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), 8); return; }
        const top = y - 56 * open + 30 * (1 - open), lid = (px) => top + (px - x) * -s * angle, under = (l) => l.map(([a, b]) => [a, Math.max(b, lid(a))]);
        const wide = hands.size ? 1 : 0, ix = x + look.x * 15, iy = y + 2 + look.y * 9, r = 44 - wide * 6;
        pen(under(ring(x, y, 63, 57, s > 0 ? -0.9 : Math.PI - 1.9, s > 0 ? 1.9 : Math.PI + 0.9)), 6);
        if (open > 0.12) {
            fill(under(ring(ix, iy, r)), RED);
            pen(under(ring(ix, iy, r)), 5, INK, true);
            const slit = clamp(9 + squeeze * 15 - wide * 3, 4, 28);
            fill(under(ring(ix, iy, slit, r * 0.86)), INK);
            if (squeeze > 0.3) fill(under(ring(ix - 9, iy - 15, 7 * squeeze)), PAPER);
        }
        pen(Array.from({ length: 9 }, (_, i) => { const a = x - 72 + i * 18; return [a, lid(a)]; }), 13);
    }
    function drawMouth(kind) {
        const x = MID + look.x * 12, y = 562 + look.y * 8, o = mouth;
        if (kind === "clench") {
            const w = 78, h = 30, box = [...ring(x + w - 22, y + 10, 22, h, -Math.PI / 2, Math.PI / 2, 10), ...ring(x - w + 22, y + 10, 22, h, Math.PI / 2, Math.PI * 1.5, 10)];
            fill(box, PAPER); pen(box, 9, INK, true);
            const jag = clock * 13 % 2 < 1 ? 5 : -5;
            pen(Array.from({ length: 13 }, (_, i) => [x - w + 6 + i * (w * 2 - 12) / 12, y + 10 + (i % 2 ? jag : -jag)]), 5);
            for (let i = 1; i < 6; i++) { const X = x - w + i * w / 3; pen([[X, y - 18], [X, y + 38]], 4); }
            return;
        }
        if (o < 0.07) {
            if (kind === "flat") { pen([[x, y - 18], [x, y + 14]], 8); pen([[x - 54, y + 14], [x, y + 16], [x + 54, y + 14]], 9); return; }
            const up = kind === "smile" ? 8 : -2, w = kind === "smile" ? 46 : 35;
            pen([[x, y - 18], [x, y]], 8);
            for (const s of [-1, 1]) pen(points(`M${x},${y} C${x + s * 6},${y + 17} ${x + s * w * 0.75},${y + 20} ${x + s * w},${y + 12 - up}`), 9);
            return;
        }
        const w = 40 + o * 26, h = 24 + o * 74, top = (q) => y - 4 + Math.abs(Math.sin(q * Math.PI)) * 9;
        const shape = [...Array.from({ length: 17 }, (_, i) => { const q = i / 8 - 1; return [x + q * w, top(q)]; }), ...ring(x, y, w, h, 0, Math.PI, 22)];
        fill(shape, INK); pen(shape, 9, INK, true);
        fill(ring(x, y + h * 0.98, w * 0.62, h * 0.52, Math.PI, TAU, 16).concat(ring(x, y + h * 0.98 - 1, w * 0.62, -h * 0.02, 0, Math.PI, 8)).map(([a, b]) => [a, Math.min(b, y + h * Math.sqrt(Math.max(0, 1 - ((a - x) / w) ** 2)) - 5)]), RED);
        if (kind === "fangs") for (const s of [-1, 1]) fill([[x + s * w * 0.86, y + 3], [x + s * w * 0.42, y + 6], [x + s * w * 0.6, y + 8 + h * 0.42]], PAPER);
    }
    function draw() {
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, W, H);
        const s = size * head.zoom;
        g.save();
        g.translate(cx + head.x, cy + head.y); g.rotate(head.turn); g.scale(s, s); g.translate(-MID, -440);
        g.lineJoin = g.lineCap = "round";

        const cups = [CUP, mirror(CUP)], held = Math.max(0, ...[...hands.values()].map((h) => h.raw / 420));
        // the white edge of a sticker, behind everything
        for (const l of [HEAD, ...cups]) pen(l, 38, PAPER, true);
        pen(MIC, 44, PAPER);
        for (const l of cups) fill(l, INK);
        pen(MIC, 11); pen(MIC.slice(-4), 24);
        fill(HEAD, INK);
        for (const l of [EAR, mirror(EAR)]) fill(l, RED);
        for (const x of [262, 500]) pen(ring(x, 222, 13), 5, PAPER, true);
        for (const m of [(l) => l, mirror]) { pen(m(HOOK), 24); pen(m(HOOK), 11, PAPER); pen(m(BAND), 38); pen(m(BAND), 25, RED); pen(m(BAND2), 9, RED); }
        fill(shift(MASK, 5), PAPER);
        for (const w of WHISKERS) for (const l of [w, mirror(w)]) pen(shift(l, 5), 7);
        fill(shift(NOSE, 12), INK);

        let eyes = "open", lips = "cat", open = 0.66 - clamp((anger - 30) / 70, 0, 1) * 0.24, angle = 0.07 + clamp((anger - 25) / 75, 0, 1) * 0.3;
        if (held > 0.02) { lips = "open"; eyes = held > 0.75 ? "squint" : "open"; open = 1; angle = -0.06; }
        else if (mode === "sleep") { eyes = "flat"; }
        else if (mode === "dizzy") { eyes = "dizzy"; lips = "flat"; }
        else if (mode === "sneeze") { eyes = clock > 0.35 ? "squint" : "open"; open = 1; }
        else if (mode === "lunge") { lips = "fangs"; open = 0.5; angle = 0.42; }
        else if (mode === "chew") { lips = "clench"; open = 0.45; angle = 0.42; }
        else if (mode === "spit") { eyes = clock < 0.35 ? "squint" : "happy"; lips = clock < 0.35 ? "fangs" : "smile"; }
        else if (petted > 0.7 || smug > 0) { eyes = "happy"; lips = "smile"; }
        else if (anger > 72) lips = "flat";
        if (blink > 0 && eyes === "open") open = 0.02;
        for (const q of [-1, 1]) eye(q, open, angle, eyes);
        drawMouth(lips);
        if (petted > 0.5 && !busy()) { g.globalAlpha = clamp((petted - 0.5) * 2, 0, 1); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) pen([[MID + q * 150 + i * 17 - 22, 556], [MID + q * 150 + i * 17 - 32, 574]], 6, RED); g.globalAlpha = 1; }
        const rage = clamp((anger - 55) / 20, 0, 1);
        if (rage > 0) {
            const b = rage * (1 + Math.sin(time * 9) * 0.07) * 1.05;
            for (const [c, w] of [[INK, 25], [RED, 12]]) for (let q = 0; q < 4; q++) pen([[13, 42], [13, 24], [13, 13], [24, 13], [42, 13]].map(([a, d]) => { const n = q * Math.PI / 2 + 0.25; return [560 + (a * Math.cos(n) - d * Math.sin(n)) * b, 290 + (a * Math.sin(n) + d * Math.cos(n)) * b]; }), w, c);
        }
        g.restore();

        g.textAlign = "center";
        for (const z of zs) { g.globalAlpha = clamp(z.life, 0, 1) * clamp((2.4 - z.life) * 3, 0, 1); g.fillStyle = RED; g.font = `900 ${z.s * size}px Saira, "Segoe UI", sans-serif`; g.fillText("Z", z.x, z.y); }
        for (const h of hearts) {
            g.globalAlpha = clamp(h.life, 0, 1); g.fillStyle = RED; g.save(); g.translate(h.x, h.y); g.rotate(h.a); const q = h.s * size; g.beginPath(); g.moveTo(0, q); g.bezierCurveTo(-q * 1.7, -q * 0.2, -q * 0.8, -q * 1.3, 0, -q * 0.45); g.bezierCurveTo(q * 0.8, -q * 1.3, q * 1.7, -q * 0.2, 0, q); g.fill(); g.restore();
        }
        g.globalAlpha = 1;
        if (prey && !mouse.touch && mode !== "lunge") {       // the arrow of the mouse
            g.save(); g.translate(prey.x, prey.y); g.rotate(prey.a); g.globalAlpha = clamp(prey.life, 0, 1); const q = 2.1;
            g.beginPath(); [[0, 0], [0, 17], [4, 13.4], [6.6, 19.4], [9.4, 18.2], [6.8, 12.4], [12, 12]].forEach(([a, b], i) => (i ? g.lineTo(a * q, b * q) : g.moveTo(0, 0))); g.closePath();
            g.fillStyle = PAPER; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.4; g.lineJoin = "round"; g.stroke(); g.restore();
        }
    }

    /* ---------------- Loop ---------------- */

    let awake = false, frame = 0, last = 0;
    function step(now) {
        const dt = Math.min(0.033, Math.max(0, now - last) / 1000 || 0.016);
        last = now; time += dt; clock += dt; hold -= dt; idle += dt;

        // what it's doing
        if (mode === "dizzy" && clock > 1.7) go("calm");
        if (mode === "sneeze") {
            if (clock > 0.75 && !seen.sneezed) { seen.sneezed = true; hiss(1500, 0.3, 0.7); tone(700, 180, 0.2, 0.3, "sawtooth"); push(MID, 560, 0, 2300, 150); head.vy += 420 * size; say(SAYS.sneeze, 1.8); }
            if (clock > 1.05) { seen.sneezed = false; go("calm"); }
        }
        if (mode === "lunge" && clock > 0.2) { go("chew"); hiss(700, 0.09, 0.9); tone(120, 60, 0.12, 0.7, "square"); say(mouse.touch ? SAYS.biteTouch : SAYS.bite, 3); push(MID, 560, 0, -1200, 160); }
        if (mode === "chew") {
            const c = Math.floor(clock * 6.5);
            if (c !== seen.chew) { seen.chew = c; hiss(rnd(500, 1300), 0.06, 0.45); push(MID, 640, rnd(-300, 300), c % 2 ? 900 : -700, 170); }
            if (clock > 1.9) { go("spit"); hiss(1200, 0.14, 0.8); tone(420, 130, 0.12, 0.6); anger = 0; prey.out = true; prey.vx = (prey.x > W * 0.5 ? -1 : 1) * rnd(260, 380); prey.vy = -520; prey.spin = rnd(9, 13); say(mouse.touch ? SAYS.spitTouch : SAYS.spit, 3); push(MID, 580, 0, 1700, 140); }
        }
        if (mode === "spit" && clock > 1.7) { go("calm"); section.classList.remove("is-bitten"); }
        if (mode === "calm" && idle > 15 && !hands.size && met) { go("sleep"); say(SAYS.sleep, 2); }
        if (mode === "sleep" && (!zs.length || zs[zs.length - 1].life < 1.5) && !still) { const [x, y] = toScreen(470, 180); zs.push({ x, y, s: rnd(46, 78), life: 2.4 }); }
        zs = zs.filter((z) => { z.life -= dt; z.x += 26 * dt; z.y -= 62 * dt; return z.life > 0; });

        // the hand that isn't there
        if (!met && !tug && idle > 1.6 && mode === "calm" && !still) { ghost(); idle = -2.4; }
        if (tug) { tug.t += dt / 0.75; const k = Math.min(1, tug.t), q = k * k * (3 - 2 * k); drag("ghost", tug.X + tug.ax * q, tug.Y + tug.ay * q); if (tug.t > 1.25) { let_go("ghost"); tug = null; } }

        // stroking calms it down
        if (awake && petted > 0.7 && !busy() && !hands.size) {
            anger = Math.max(0, anger - 34 * dt); say(SAYS.pet, 1.2, hold <= 0);
            purrOn();
            if (time > purr) { purr = time + 0.075; if (!still) push(MID, 480, rnd(-60, 60), 0, 260); if (Math.random() < 0.09 && !still) { const [x, y] = toScreen(rnd(230, 540), 170); hearts.push({ x, y, s: rnd(15, 27), a: rnd(-0.4, 0.4), life: 1.5 }); } }
        }
        if (petted < 0.6 || busy() || hands.size) purrOff();
        hearts = hearts.filter((h) => { h.life -= dt; h.y -= 85 * dt; h.x += Math.sin(h.life * 6) * 18 * dt; return h.life > 0; });
        petted = Math.max(0, petted - dt * 0.45); anger = Math.max(0, anger - dt * 2.2); smug -= dt; blink -= dt;
        if ((nextBlink -= dt) < 0) { nextBlink = rnd(1.8, 5); blink = 0.13; }
        squeeze = ease(squeeze, clamp(petted * 1.2, 0, 1), 6, dt);

        // where it looks, and the head following
        let lx = 0, ly = 0;
        const far = Math.max(0, ...[...hands.values()].map((h) => h.raw / 420)), h0 = [...hands.values()][0];
        const tx = h0 ? h0.X : mouse.x, ty = h0 ? h0.Y : mouse.y;
        if (h0 || (mouse.in && mode !== "sleep")) { const ax = (tx - cx) / (size * 420), ay = (ty - cy) / (size * 420), m = Math.max(1, Math.hypot(ax, ay)); lx = ax / m; ly = ay / m; }
        look.x = ease(look.x, lx, 9, dt); look.y = ease(look.y, ly, 9, dt);
        let gx = look.x * 14 * size + (h0 ? h0.dx * 0.16 * size : 0), gy = look.y * 9 * size + (h0 ? h0.dy * 0.12 * size : 0), gt = look.x * 0.035 + (h0 ? h0.dx * 0.00035 : 0), gz = 1;
        if (!still) { gy += Math.sin(time * (mode === "sleep" ? 1.3 : 1.9)) * 5 * size; if (mode === "sleep") { gt = 0.12; gy += 20 * size; } if (anger > 72 && !busy() && !hands.size) gx += Math.sin(time * 47) * 2.2 * size; if (mode === "dizzy") { gt = Math.sin(clock * 7) * 0.1; gx = Math.cos(clock * 7) * 24 * size; } }
        if ((mode === "lunge" || mode === "chew") && prey) { gz = 1.28; gx = prey.tx - cx; gy = prey.ty - cy - 126 * size * gz; if (mode === "chew") gt = Math.sin(clock * 20) * 0.05; }
        const stiff = mode === "lunge" ? 900 : 130, damp = mode === "lunge" ? 38 : 13;
        head.vx += ((gx - head.x) * stiff - head.vx * damp) * dt; head.vy += ((gy - head.y) * stiff - head.vy * damp) * dt; head.vt += ((gt - head.turn) * 150 - head.vt * 11) * dt;
        head.x += head.vx * dt; head.y += head.vy * dt; head.turn = clamp(head.turn + head.vt * dt, -0.5, 0.5); head.zoom = ease(head.zoom, gz, mode === "lunge" ? 16 : 7, dt);
        mouth = ease(mouth, mode === "lunge" ? 1 : mode === "spit" && clock < 0.35 ? 0.7 : mode === "sneeze" ? (clock > 0.4 && clock < 0.95 ? 0.6 : 0) : hands.size ? clamp(far * 1.05, 0, 1) : 0, 18, dt);

        if (prey) {
            if (!prey.out) { if (mode === "chew") { const [x, y] = toScreen(MID + 46, 566); prey.x = x; prey.y = y; prey.a = -0.5 + Math.sin(clock * 34) * 0.16; } }
            else {
                prey.vy += 1500 * dt; prey.x += prey.vx * dt; prey.y += prey.vy * dt; prey.a += prey.spin * dt;
                if (prey.y > H - 50 && prey.vy > 0) { prey.y = H - 50; if (prey.vy > 120) tone(300, 160, 0.06, 0.25); prey.vy *= -0.42; prey.vx *= 0.6; prey.spin *= 0.35; }
                if (clock > 1.3 || mode !== "spit") prey.life -= dt * 2.6;
                if (prey.life <= 0) prey = null;
            }
        }
        for (let i = 0; i < 6; i++) net(dt / 6);
        draw();
        frame = awake ? requestAnimationFrame(step) : 0;
    }
    function fit() {
        dpr = Math.min(devicePixelRatio || 1, 2);
        W = canvas.clientWidth; H = canvas.clientHeight;
        canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
        tall = W < 860 && H > W * 0.75;                // the text goes above, not beside it
        size = tall ? Math.min(W / 900, H * 0.6 / 740) : Math.min(H * 0.76 / 740, W * 0.46 / 780);
        cx = tall ? W / 2 : W * 0.67; cy = tall ? H * 0.64 : H * 0.53;
        if (!frame) draw();
    }
    new ResizeObserver(fit).observe(canvas);
    new IntersectionObserver(([e]) => {
        awake = e.isIntersecting;
        if (awake && !frame) { last = performance.now(); idle = 0; frame = requestAnimationFrame(step); }
        if (awake) fetchPurr(); else purrOff();
        if (!awake) { hands.clear(); tug = null; section.classList.remove("is-bitten"); if (busy()) { go("calm"); prey = null; anger = 0; } }
    }, { threshold: 0.25 }).observe(canvas);
    line.textContent = SAYS.start;
    fit();
})();
