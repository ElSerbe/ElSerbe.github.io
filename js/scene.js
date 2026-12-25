/* The scene behind the page: a neon sign in the rain, above dark water.

   - The sign is made of springs. The cursor drags it, clicks shake it, and
     raindrops make it ring. Changing section morphs it into another word.
   - Rain that misses the sign lands on the water and makes ripples.
   - Far away there's a city at night, in the colour of the sign. The two
     hanging signs light its buildings, and the water mirrors it all.

   Public API: Scene.show("home" | "servers" | "news" | "about"), Scene.shake(x, y),
               Scene.setLevel(0..1) for the music, Scene.setColours(sign, bead, town),
               Scene.relight() switches the sign on again,
               Scene.pointAt(0 | 1, on) makes a hanging sign light the city more. */

window.Scene = (() => {
    "use strict";

    const canvas = document.getElementById("scene");
    const slot = document.getElementById("sign");
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const SLOTS = 18;          // number of neon tubes (ABOUT needs the most)
    const N = 72;              // points per tube
    const STEP = 1 / 120;      // physics step, independent of screen refresh rate
    const TAU = Math.PI * 2;

    /* ---------------- Tubes ---------------- */

    // Spread N points along a closed outline, always keeping its corners sharp
    function resample(flat) {
        const pts = [];
        for (let i = 0; i < flat.length; i += 2) pts.push([flat[i], flat[i + 1]]);
        const len = pts.map((p, i) => {
            const q = pts[(i + 1) % pts.length];
            return Math.hypot(q[0] - p[0], q[1] - p[1]);
        });
        const total = len.reduce((a, b) => a + b, 0);
        const spare = N - pts.length;
        const share = len.map((l) => (l / total) * spare);
        const count = share.map(Math.floor);
        let left = spare - count.reduce((a, b) => a + b, 0);
        share.map((s, i) => [s - count[i], i]).sort((a, b) => b[0] - a[0])
            .forEach(([, i]) => { if (left > 0) { count[i]++; left--; } });

        const out = new Float32Array(N * 2);
        let k = 0;
        pts.forEach((p, i) => {
            const q = pts[(i + 1) % pts.length];
            const parts = count[i] + 1;
            for (let j = 0; j < parts; j++) {
                out[k++] = p[0] + (q[0] - p[0]) * (j / parts);
                out[k++] = p[1] + (q[1] - p[1]) * (j / parts);
            }
        });
        return out;
    }

    const centerX = (s) => {
        let x = 0;
        for (let i = 0; i < s.length; i += 2) x += s[i];
        return x / (s.length / 2);
    };

    // Give each tube a shape. Words with fewer shapes than tubes share them:
    // the extra tubes land on top of a letter and fade out.
    function plan(word) {
        const shapes = word.shapes.slice().sort((a, b) => centerX(a) - centerX(b)).map(resample);
        const seen = new Set();
        return Array.from({ length: SLOTS }, (_, i) => {
            const k = Math.floor((i * shapes.length) / SLOTS);
            const real = !seen.has(k);
            seen.add(k);
            const rest = new Float32Array(shapes[k]);
            for (let j = 0; j < rest.length; j += 2) {
                rest[j] -= word.width / 2;
                rest[j + 1] -= WORDS.height / 2;
            }
            return { rest, real };
        });
    }

    const PLANS = { home: plan(WORDS.home), servers: plan(WORDS.servers), news: plan(WORDS.news), about: plan(WORDS.about) };

    // Rotate the start of an outline so points travel the shortest way when morphing
    function align(from, to) {
        let best = 0, bestD = Infinity;
        for (let r = 0; r < N; r += 2) {
            let d = 0;
            for (let i = 0; i < N; i += 4) {
                const j = ((i + r) % N) * 2;
                d += (from[i * 2] - to[j]) ** 2 + (from[i * 2 + 1] - to[j + 1]) ** 2;
            }
            if (d < bestD) { bestD = d; best = r; }
        }
        const out = new Float32Array(N * 2);
        for (let i = 0; i < N; i++) {
            const j = ((i + best) % N) * 2;
            out[i * 2] = to[j];
            out[i * 2 + 1] = to[j + 1];
        }
        return out;
    }

    let word = "home";
    const tubes = PLANS.home.map((p, i) => ({
        rest: p.rest,
        pos: new Float32Array(p.rest),
        vel: new Float32Array(N * 2),
        alpha: p.real ? 1 : 0,
        goal: p.real ? 1 : 0,
        next: null,
        wait: 0,
        morph: 0,                        // 1 right after changing shape, eases to 0
        light: still ? 1 : 0,            // switch-on progress
        delay: 0.15 + i * 0.04
    }));

    function show(name) {
        if (!PLANS[name] || name === word) return;
        word = name;
        PLANS[name].forEach((p, i) => {
            const t = tubes[i];
            t.next = p;
            t.wait = still ? 0 : i * 0.022;
        });
        if (still) {
            for (const t of tubes) { applyNext(t); t.pos.set(t.rest); t.alpha = t.goal; }
            requestAnimationFrame(() => { measure(); draw(0); });
        }
    }

    function applyNext(t) {
        t.rest = align(t.pos, t.next.rest);
        t.goal = t.next.real ? 1 : 0;
        if (t.goal) t.alpha = Math.max(t.alpha, 0.35);
        t.next = null;
        t.morph = 1;
    }

    /* ---------------- Layout ---------------- */

    let W = 0, H = 0, DPR = 1;
    let sx = 0, sy = 0, scale = 1;         // sign centre and size, in page pixels
    let waterY = 0, waterShow = 1;
    let ledges = [];                       // tops of the buttons, where rain can land
    const ledgeEls = [...document.querySelectorAll("[data-ledge]")];

    const sign = document.createElement("canvas");
    const sctx = sign.getContext("2d");
    // The glow: the sign at 1/2, 1/4, 1/8 and 1/16 of its size, each one half of the one before
    const glow = [2, 4, 8, 16].map((part) => { const c = document.createElement("canvas"); return { part, c, g: c.getContext("2d") }; });
    const blurA = glow[1].c;
    let SW = 0, SH = 0;                    // sign layer size, in page pixels
    let fine = 2;                          // the tubes are drawn with at least twice the pixels of the screen

    function resize() {
        DPR = Math.min(window.devicePixelRatio || 1, 2);
        W = canvas.clientWidth;
        H = canvas.clientHeight;
        canvas.width = Math.round(W * DPR);
        canvas.height = Math.round(H * DPR);
        sign.width = 0;                    // force the layers to be rebuilt
        const want = Math.max(55, Math.min(150, Math.round((W * H) / 9500)));
        while (drops.length < want) drops.push(makeDrop({}, true));
        drops.length = want;
        buildCity();
    }

    function measure() {
        const top = canvas.getBoundingClientRect().top;
        const r = slot.getBoundingClientRect();
        sx = r.left + r.width / 2;
        sy = r.top - top + r.height / 2;
        scale = r.width / 330;
        const open = document.body.classList.contains("open");
        waterY = H * (W < 760 ? 0.565 : 0.62);
        waterShow += ((open ? 0 : 1) - waterShow) * (still ? 1 : 0.07);
        ledges = ledgeEls.map((el) => {
            const b = el.getBoundingClientRect();
            return { x: b.left, y: b.top - top, w: b.width };
        });

        const w = Math.ceil((r.width + 160) / 16) * 16, h = Math.ceil((r.width * 0.2 + 150) / 16) * 16;
        if (!sign.width || Math.abs(w - SW) > 1) {
            SW = w; SH = h;
            fine = Math.max(2, Math.min(3, DPR * 1.5));
            sign.width = Math.round(SW * fine); sign.height = Math.round(SH * fine);
            for (const l of glow) { l.c.width = Math.ceil(SW / l.part); l.c.height = Math.ceil(SH / l.part); }
        }
    }

    /* ---------------- The city across the water ---------------- */

    // Drawn once for each window size and colour: the skyline, and what the water shows of it
    const layer = () => document.createElement("canvas");
    const city = layer(), glass = layer(), oldCity = layer(), oldGlass = layer();
    let cityH = 0, glassH = 0, melt = 0;               // melt: how much of the colour before is still there
    // sky: the glow of the streets in the middle, on the left and on the right. walls: from the far row to the near one
    const PINK = {
        sky: ["150,30,190", "120,40,220", "220,20,110"], walls: ["#2a0f45", "#190a2c", "#0b0514"],
        windows: ["#ff4fd8", "#b26bff", "#ff9ad9", "#ff2f7d"], shore: ["255,70,200", "120,30,200"], ripple: "#e35bff", spark: "#ff9cf3"
    };
    let town = PINK;
    // The light of the two hanging signs on the buildings, each on its own layer so it can follow the sign
    const lamps = [{ at: [0.23, 0.27], colour: "255,59,33" }, { at: [0.77, 0.73], colour: "31,224,166" }]
        .map((l, i) => ({ ...l, c: layer(), x: 0, r: 0, on: still ? 1 : 0, wait: 0.5 + i * 0.95, near: 0, pointed: false }));
    function buildCity() {
        const phone = W < 760, base = H * (phone ? 0.565 : 0.62);
        let seed = 7;
        const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        cityH = Math.round(H * (phone ? 0.2 : 0.3));
        glassH = Math.ceil(H - base);
        city.width = glass.width = Math.round(W * DPR);
        city.height = Math.round(cityH * DPR);
        glass.height = Math.round(glassH * DPR);
        let g = city.getContext("2d");
        g.setTransform(DPR, 0, 0, DPR, 0, 0);
        for (const l of lamps) {
            l.x = W * l.at[phone ? 1 : 0]; l.r = Math.max(cityH * 1.4, W * 0.21);
            l.c.width = Math.ceil(l.r * 2 * DPR); l.c.height = city.height;
            const k = l.g = l.c.getContext("2d"), y = -cityH * 0.12;                   // the sign is a bit higher than the roofs
            k.setTransform(DPR, 0, 0, DPR, (l.r - l.x) * DPR, 0);
            const light = (a) => { const s = k.createRadialGradient(l.x, y, 0, l.x, y, l.r); s.addColorStop(0, `rgba(${l.colour},${a})`); s.addColorStop(0.35, `rgba(${l.colour},${a * 0.66})`); s.addColorStop(0.7, `rgba(${l.colour},${a * 0.24})`); s.addColorStop(1, `rgba(${l.colour},0)`); return s; };
            l.wall = light(0.8); l.edge = light(1);
        }
        // A building in front hides the light on the ones behind. Its roof and the side that looks at the sign get the most
        const shine = (x, y, w, h, row) => {
            for (const l of lamps) {
                if (x > l.x + l.r || x + w < l.x - l.r) continue;
                const k = l.g;
                k.clearRect(x, y, w, h);
                k.fillStyle = l.wall; k.globalAlpha = [0.85, 0.8, 0.7][row]; k.fillRect(x, y, w, h);
                k.fillStyle = l.edge; k.globalAlpha = [0.6, 0.8, 1][row]; k.fillRect(x, y, w, 1.5);
                if (x > l.x) k.fillRect(x, y, 1.5, h); else if (x + w < l.x) k.fillRect(x + w - 1.5, y, 1.5, h);
                k.globalAlpha = 1;
            }
        };

        // the glow of the streets, hidden behind the buildings
        const haze = (x, r, colour) => {
            g.save();
            g.translate(x, cityH); g.scale(1, cityH / r);
            const h = g.createRadialGradient(0, 0, 0, 0, 0, r);
            h.addColorStop(0, `rgba(${colour},.5)`); h.addColorStop(0.45, `rgba(${colour},.16)`); h.addColorStop(1, `rgba(${colour},0)`);
            g.fillStyle = h; g.fillRect(-r, -r, r * 2, r);
            g.restore();
        };
        haze(W * 0.5, W * 0.62, town.sky[0]); haze(W * 0.12, W * 0.34, town.sky[1]); haze(W * 0.9, W * 0.34, town.sky[2]);

        // three rows of buildings, the nearest one darkest; low in the middle, where the text is
        const rows = [[0.92, town.walls[0], 0.16], [0.7, town.walls[1], 0.3], [0.44, town.walls[2], 0.42]];
        rows.forEach(([tall, wall, lights], row) => {
            for (let x = -20; x < W + 20;) {
                const w = (phone ? 12 : 20) + rnd() * (phone ? 24 : 46), side = Math.min(1, Math.abs((x + w / 2) / W - 0.5) * 2.3);
                const h = cityH * tall * (0.07 + 0.93 * side ** 1.5) * (0.45 + rnd() * 0.55), y = cityH - h;
                g.fillStyle = wall; g.fillRect(x, y, w, h);
                shine(x, y, w, h, row);
                if (rnd() < 0.22) g.fillRect(x + w * 0.5, y - 9 - rnd() * 16, 1.4, 26);
                else if (rnd() < 0.4) g.fillRect(x + w * 0.2, y - 5, w * 0.45, 6);
                for (let wy = y + 6; wy < cityH - 5; wy += 7) for (let wx = x + 4; wx < x + w - 4; wx += 6) {
                    if (rnd() > lights * 0.55) continue;
                    g.globalAlpha = 0.25 + rnd() * 0.6;
                    g.fillStyle = town.windows[rnd() * 4 | 0];
                    g.fillRect(wx, wy, 2, 2.6);
                }
                g.globalAlpha = 1;
                x += w + (rnd() < 0.3 ? rnd() * 14 : 0);
            }
        });

        // the water: the same city upside down, longer and dimmer the closer it gets
        g = glass.getContext("2d");
        g.setTransform(DPR, 0, 0, DPR, 0, 0);
        g.save();
        g.scale(1, -1); g.globalAlpha = 0.62;
        g.drawImage(city, 0, -cityH * 1.15, W, cityH * 1.15);
        g.globalCompositeOperation = "lighter";
        for (const l of lamps) g.drawImage(l.c, l.x - l.r, -cityH * 1.15, l.r * 2, cityH * 1.15);
        g.restore();
        const pool = (x, r, colour) => {
            g.save();
            g.translate(x, glassH * 0.3); g.scale(1, (glassH * 0.72) / r);
            const p = g.createRadialGradient(0, 0, 0, 0, 0, r);
            p.addColorStop(0, `rgba(${colour},.42)`); p.addColorStop(0.4, `rgba(${colour},.15)`); p.addColorStop(1, `rgba(${colour},0)`);
            g.fillStyle = p; g.fillRect(-r, -r, r * 2, r * 2);
            g.restore();
        };
        const reach = Math.max(80, W * 0.095);
        pool(W * (phone ? 0.27 : 0.23), reach, "255,59,33"); pool(W * (phone ? 0.73 : 0.77), reach, "31,224,166");
        g.globalCompositeOperation = "destination-in";
        const fade = g.createLinearGradient(0, 0, 0, glassH);
        fade.addColorStop(0, "#000"); fade.addColorStop(0.75, "rgba(0,0,0,.55)"); fade.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = fade; g.fillRect(0, 0, W, glassH);
        g.globalCompositeOperation = "source-over";
    }
    function drawCity(time) {
        if (waterShow < 0.02) return;
        skyline(city, glass, waterShow, time);
        if (melt > 0) skyline(oldCity, oldGlass, waterShow * melt, time);
        ctx.globalCompositeOperation = "lighter";
        for (const l of lamps) {
            ctx.globalAlpha = Math.min(1, waterShow * l.on * (0.72 + smooth * 0.4 + l.near * 0.28));
            ctx.drawImage(l.c, l.x - l.r, waterY - cityH, l.r * 2, cityH);
        }
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
    }
    function skyline(city, glass, alpha, time) {
        ctx.globalAlpha = alpha;
        ctx.drawImage(city, 0, waterY - cityH, W, cityH);
        // cut in strips that slide, wider apart the nearer they are
        for (let y = 0; y < glassH;) {
            const near = y / glassH, h = Math.min(2 + Math.round(near * 3), glassH - y);
            const off = (Math.sin(y * 0.33 - time * 2.1) * 0.7 + Math.sin(y * 0.09 + time * 1.1)) * (1.2 + near * 9);
            ctx.drawImage(glass, 0, y * DPR, glass.width, h * DPR, off, waterY + y, W, h);
            y += h;
        }
    }

    /* ---------------- Pointer ---------------- */

    const mouse = { x: -9999, y: -9999, vx: 0, vy: 0, seen: 0 };
    window.addEventListener("pointermove", (e) => {
        const y = e.clientY - canvas.getBoundingClientRect().top;
        if (mouse.x > -999) {
            mouse.vx += (e.clientX - mouse.x) * 0.5;
            mouse.vy += (y - mouse.y) * 0.5;
        }
        const travelled = Math.hypot(e.clientX - mouse.x, y - mouse.y);
        mouse.x = e.clientX; mouse.y = y;
        // a finger on the water
        mouse.seen += Math.min(travelled, 40);
        if (mouse.seen > 40 && y > waterY && waterShow > 0.5) {
            mouse.seen = 0;
            ripple(e.clientX, y, 0.7);
        }
    }, { passive: true });
    document.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });

    function shake(px, py, power = 1) {
        if (still) return;
        const x = (px - sx) / scale, y = (py - sy) / scale;
        for (const t of tubes) {
            for (let i = 0; i < N * 2; i += 2) {
                const dx = t.pos[i] - x, dy = t.pos[i + 1] - y;
                const d = Math.hypot(dx, dy) + 6;
                const f = (power * 5200) / (d + 14);
                t.vel[i] += (dx / d) * f;
                t.vel[i + 1] += (dy / d) * f;
            }
        }
        for (const d of drops) {
            const dx = d.x - px, dy = d.y - py, r = Math.hypot(dx, dy) + 1;
            if (r < 260) { d.kx += (dx / r) * (260 - r) * 2.2 * power; d.ky += (dy / r) * (260 - r) * 2.2 * power; }
        }
    }
    window.addEventListener("pointerdown", (e) => {
        const y = e.clientY - canvas.getBoundingClientRect().top;
        if (e.target.closest("[data-quiet]")) return;
        if (y > waterY && waterShow > 0.5) { ripple(e.clientX, y, 2.2); return; }
        shake(e.clientX, y);
    });

    /* ---------------- Sign physics ---------------- */

    function stepTubes(dt) {
        const mx = (mouse.x - sx) / scale, my = (mouse.y - sy) / scale;
        const mvx = mouse.vx / scale, mvy = mouse.vy / scale;
        const speed = Math.hypot(mvx, mvy);
        const R = 30, R2 = R * R;

        for (const t of tubes) {
            if (t.next) {
                t.wait -= dt;
                if (t.wait <= 0) applyNext(t);
            }
            t.morph = Math.max(0, t.morph - dt / 1.1);
            // Morphing: soft, well-damped. Settled: stiff, rings like a string.
            const m = Math.min(1, t.morph * 1.6);
            const k = 420 - 330 * m;
            const c = 5.5 + 7 * m;
            const tension = 2600 * (1 - m * 0.9);
            t.alpha += (t.goal - t.alpha) * Math.min(1, dt * (t.goal ? 5 : 3.2));

            const { pos, vel, rest } = t;
            let lx = pos[N * 2 - 2] - rest[N * 2 - 2], ly = pos[N * 2 - 1] - rest[N * 2 - 1];
            const fx = pos[0] - rest[0], fy = pos[1] - rest[1];
            for (let i = 0; i < N * 2; i += 2) {
                const ox = pos[i] - rest[i], oy = pos[i + 1] - rest[i + 1];
                const j = i + 2;
                const nx = j < N * 2 ? pos[j] - rest[j] : fx;
                const ny = j < N * 2 ? pos[j + 1] - rest[j + 1] : fy;
                let ax = -k * ox + tension * (lx + nx - 2 * ox) - c * vel[i];
                let ay = -k * oy + tension * (ly + ny - 2 * oy) - c * vel[i + 1];
                lx = ox; ly = oy;

                const dx = pos[i] - mx, dy = pos[i + 1] - my, d2 = dx * dx + dy * dy;
                if (d2 < R2) {
                    const f = (1 - Math.sqrt(d2) / R) ** 2;
                    ax += mvx * f * 520; ay += mvy * f * 520;
                    if (speed > 0.05) { ax += dx * f * 90; ay += dy * f * 90; }
                }
                vel[i] += ax * dt; vel[i + 1] += ay * dt;
            }
            for (let i = 0; i < N * 2; i++) pos[i] += vel[i] * dt;
        }
    }

    // Raindrop against the sign: returns true if it touched a tube
    function hitSign(d) {
        const x = (d.x - sx) / scale, y = (d.y - sy) / scale;
        if (y < -36 || y > 42 || x < -170 || x > 170) return false;
        for (const t of tubes) {
            if (t.alpha < 0.5 || t.light < 0.9) continue;
            for (let i = 0; i < N * 2; i += 2) {
                const dx = t.pos[i] - x, dy = t.pos[i + 1] - y;
                if (dx * dx + dy * dy < 5) {
                    for (let j = -4; j <= 4; j++) {
                        const n = ((i / 2 + j + N) % N) * 2;
                        t.vel[n + 1] += (d.size * 26) * (1 - Math.abs(j) / 5);
                        t.vel[n] += (Math.random() - 0.5) * d.size * 14;
                    }
                    return true;
                }
            }
        }
        return false;
    }

    /* ---------------- Rain, sparks, ripples ---------------- */

    const drops = [], sparks = [], ripples = [];

    // Same magenta-to-purple beads as always, drawn once and reused
    const bead = document.createElement("canvas");
    bead.width = bead.height = 64;
    let hues = ["#ab7bff", "#e03fbd", "#ff0f62"];
    function drawBead(top, bottom, light) {
        const b = bead.getContext("2d");
        b.clearRect(0, 0, 64, 64);
        const halo = b.createRadialGradient(32, 32, 0, 32, 32, 32);
        halo.addColorStop(0, `rgba(${light},.55)`);
        halo.addColorStop(0.35, `rgba(${light},.17)`);
        halo.addColorStop(1, `rgba(${light},0)`);
        b.fillStyle = halo; b.fillRect(0, 0, 64, 64);
        const body = b.createLinearGradient(0, 20, 0, 44);
        body.addColorStop(0, top); body.addColorStop(1, bottom);
        b.fillStyle = body; b.beginPath(); b.arc(32, 32, 11, 0, TAU); b.fill();
    }
    drawBead("#ff5cf4", "#9a1fc4", "255,60,240");
    function setColours(sign, drop, colours = PINK) {
        hues = sign; drawBead(...drop);
        if (colours !== town) {
            town = colours;
            if (W && last) {                            // the city changes little by little
                for (const [from, to] of [[city, oldCity], [glass, oldGlass]]) { to.width = from.width; to.height = from.height; to.getContext("2d").drawImage(from, 0, 0); }
                melt = 1;
            }
            if (W) buildCity();
        }
        if (still && W) draw(0);
    }
    function relight() {
        if (!still) tubes.forEach((t, i) => { t.light = 0; t.delay = 0.05 + i * 0.05; });
    }

    function makeDrop(d, anywhere) {
        const depth = Math.random();
        d.depth = depth;
        d.size = 1.1 + depth * depth * 3.2;
        d.x = Math.random() * (W + 80) - 40;
        d.y = anywhere ? Math.random() * H * 0.9 : -20 - Math.random() * 60;
        d.v = 55 + depth * 125;            // px per second
        d.kx = 0; d.ky = 0;                // kicks from the cursor
        d.solid = depth > 0.42;            // near enough to touch the sign
        d.land = depth;                    // how far out on the water it falls
        return d;
    }

    function splash(x, y, size) {
        if (sparks.length > 160) return;
        const n = 2 + (Math.random() * 3 | 0);
        for (let i = 0; i < n; i++) {
            sparks.push({
                x, y, life: 1, s: 0.5 + size * 0.28,
                vx: (Math.random() - 0.5) * 130, vy: -40 - Math.random() * 90
            });
        }
    }
    function ripple(x, y, power) {
        if (ripples.length > 70) ripples.shift();
        const near = Math.max(0, (y - waterY) / (H - waterY || 1));
        ripples.push({ x, y, age: 0, max: (16 + near * 70) * (0.6 + power * 0.5), power });
    }

    function stepRain(dt) {
        const open = waterShow < 0.5;
        for (const d of drops) {
            const dx = d.x - mouse.x, dy = d.y - mouse.y, r = Math.hypot(dx, dy);
            if (r < 95 && r > 0.1) {
                const f = (1 - r / 95) * 1500 * dt;
                d.kx += (dx / r) * f; d.ky += (dy / r) * f;
            }
            const fade = Math.exp(-3 * dt);
            d.kx *= fade; d.ky *= fade;
            const oldY = d.y;
            d.x += d.kx * dt;
            d.y += (d.v + d.ky) * dt;

            if (d.solid) {
                if (hitSign(d)) { splash(d.x, d.y, d.size); makeDrop(d); continue; }
                const l = ledges.find((b) => oldY <= b.y && d.y > b.y && d.x > b.x && d.x < b.x + b.w);
                if (l) { splash(d.x, l.y, d.size); makeDrop(d); continue; }
            }
            if (!open && d.y > waterY + (H - waterY) * d.land * 0.92) {
                ripple(d.x, d.y, 0.35 + d.depth * 0.6);
                makeDrop(d);
            } else if (d.y > H + 20 || d.x < -80 || d.x > W + 80) makeDrop(d);
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
            const s = sparks[i];
            s.vy += 330 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt * 1.9;
            if (s.life <= 0) sparks.splice(i, 1);
        }
        for (let i = ripples.length - 1; i >= 0; i--) {
            ripples[i].age += dt / 1.7;
            if (ripples[i].age >= 1) ripples.splice(i, 1);
        }
    }

    /* ---------------- Drawing ---------------- */

    let level = 0, smooth = 0;

    // A tube coming on: draws itself, then stutters like a real neon
    const flicker = (p) => (p >= 1 ? 1 : p < 0.55 ? 0.75 : [0.2, 1, 0.35, 1, 0.6][Math.min(4, ((p - 0.55) / 0.09) | 0)]);

    function trace(g, t, time) {
        const n = Math.min(N, Math.ceil(N * Math.min(1, t.light / 0.55)));
        const hum = smooth * 0.9;
        g.beginPath();
        for (let i = 0; i < n; i++) {
            const j = i * 2;
            const w = hum ? Math.sin(i * 0.9 + time * 38) * hum : 0;
            const x = t.pos[j] + w * 0.4, y = t.pos[j + 1] + w;
            if (i) g.lineTo(x, y); else g.moveTo(x, y);
        }
        if (n === N) g.closePath();
    }

    function drawSign(time) {
        const g = sctx;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, sign.width, sign.height);
        g.setTransform(fine * scale, 0, 0, fine * scale, sign.width / 2, sign.height / 2);
        g.lineJoin = "miter"; g.lineCap = "round"; g.miterLimit = 6;

        const half = WORDS[word].width / 2;
        const grad = g.createLinearGradient(-half, 0, half, 0);
        hues.forEach((c, i) => grad.addColorStop(i / 2, c));
        const thick = Math.max(1.05, 2.3 / scale);
        const gas = g.createLinearGradient(-half, 0, half, 0);      // the light inside, almost white
        gas.addColorStop(0, "#f1e8ff"); gas.addColorStop(0.5, "#ffe6fa"); gas.addColorStop(1, "#ffe0ea");

        for (const t of tubes) {
            if (t.alpha < 0.02 || !t.light) continue;
            const a = t.alpha * flicker(t.light);
            trace(g, t, time);
            // the glass, the coloured light and the hot centre
            g.strokeStyle = grad;
            g.globalAlpha = a * 0.22; g.lineWidth = thick * 2.1; g.stroke();
            g.globalAlpha = a; g.lineWidth = thick; g.stroke();
            g.globalAlpha = a * 0.62; g.strokeStyle = gas; g.lineWidth = thick * 0.36; g.stroke();
        }
        g.globalAlpha = 1;

        // The glow: shrink the sign step by step, then add every step to the one above.
        // Going by halves keeps it round and smooth, with no squares in it
        glow.forEach((l, i) => {
            l.g.globalCompositeOperation = "copy"; l.g.imageSmoothingQuality = "high";
            l.g.drawImage(i ? glow[i - 1].c : sign, 0, 0, l.c.width, l.c.height);
        });
        for (let i = glow.length - 2; i >= 0; i--) {
            const l = glow[i];
            l.g.globalCompositeOperation = "lighter"; l.g.globalAlpha = 0.9;
            l.g.drawImage(glow[i + 1].c, 0, 0, l.c.width, l.c.height);
            l.g.globalAlpha = 1;
        }
    }

    function draw(time) {
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        ctx.clearRect(0, 0, W, H);
        drawSign(time);
        drawCity(time);
        const x0 = Math.round((sx - SW / 2) * DPR) / DPR, y0 = Math.round((sy - SH / 2) * DPR) / DPR;

        ctx.globalCompositeOperation = "lighter";
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        // Rain behind and in front fades out below the sign when a section is open
        const horizon = sy + SH * 0.35;
        for (const d of drops) {
            let a = 0.35 + d.depth * 0.6;
            if (d.y > horizon) a *= waterShow + (1 - waterShow) * Math.max(0, 1 - (d.y - horizon) / 170);
            if (a < 0.02) continue;
            const s = d.size * 5.8;
            ctx.globalAlpha = a;
            ctx.drawImage(bead, d.x - s / 2, d.y - s * 0.62, s, s * 1.24);
        }

        // Reflection in the water, cut in strips so it wobbles
        if (waterShow > 0.02) {
            const strip = 1;
            const mirror = (y) => 2 * waterY - y;
            const from = Math.ceil(Math.max(waterY, mirror(y0 + SH))), to = Math.min(H, mirror(y0));
            for (let y = from; y < to; y += strip) {
                const src = (mirror(y) - y0 - strip) / SH;
                if (src < 0 || src > 1) continue;
                const depth = (y - waterY) / (H - waterY);
                const off = Math.sin(y * 0.16 - time * 1.7) * (0.8 + depth * 4) + Math.sin(y * 0.045 + time * 0.9) * 2.5;
                ctx.globalAlpha = 0.42 * waterShow * (1 - depth * 0.55);
                ctx.drawImage(sign, 0, src * sign.height, sign.width, strip * fine, x0 + off, y, SW, strip);
                ctx.globalAlpha = 0.6 * waterShow * (1 - depth * 0.5);
                ctx.drawImage(blurA, 0, src * blurA.height, blurA.width, Math.max(1, strip / 4), x0 + off * 1.5, y, SW, strip);
            }
            // Light spilling on the shoreline
            const shore = ctx.createRadialGradient(sx, 0, 0, sx, 0, Math.min(W * 0.5, SW * 0.75));
            shore.addColorStop(0, `rgba(${town.shore[0]},.34)`); shore.addColorStop(1, `rgba(${town.shore[1]},0)`);
            ctx.globalAlpha = waterShow; ctx.fillStyle = shore;
            ctx.fillRect(0, waterY, W, 1);

            for (const r of ripples) {
                const e = 1 - (1 - r.age) ** 3;
                ctx.globalAlpha = (1 - r.age) ** 1.5 * Math.min(1, 0.3 + r.power * 0.35) * waterShow;
                ctx.strokeStyle = town.ripple; ctx.lineWidth = 1;
                for (const q of [1, 0.55]) {
                    ctx.beginPath();
                    ctx.ellipse(r.x, r.y, Math.max(0.1, r.max * e * q), Math.max(0.1, r.max * e * q * 0.24), 0, 0, TAU);
                    ctx.stroke();
                }
            }
        }

        // The sign and its glow
        const lit = 1 + smooth * 0.5;
        ctx.globalAlpha = Math.min(1, 0.62 * lit); ctx.drawImage(glow[0].c, x0, y0, SW, SH);
        ctx.globalAlpha = 1; ctx.drawImage(sign, x0, y0, SW, SH);

        ctx.fillStyle = town.spark;
        for (const s of sparks) {
            ctx.globalAlpha = s.life;
            ctx.beginPath(); ctx.arc(s.x, s.y, s.s, 0, TAU); ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
    }

    /* ---------------- Loop ---------------- */

    let last = 0, bank = 0;
    function frame(now) {
        requestAnimationFrame(frame);
        const dt = Math.min(0.05, (now - last) / 1000 || 0);
        last = now;
        if (window.scrollY > H) return;    // scene is off screen
        if (canvas.clientWidth !== W || canvas.clientHeight !== H) resize();
        measure();
        smooth += (level - smooth) * Math.min(1, dt * 14);
        melt = Math.max(0, melt - dt / 1.2);
        for (const l of lamps) {
            l.wait -= dt;
            if (l.wait <= 0) l.on += (1 - l.on) * Math.min(1, dt * 5);
            l.near += ((l.pointed ? 1 : 0) - l.near) * Math.min(1, dt * 8);
        }
        for (const t of tubes) {
            if (t.light >= 1) continue;
            t.delay -= dt;
            if (t.delay <= 0) t.light = Math.min(1, t.light + dt / 1.1);
        }
        bank += dt;
        while (bank >= STEP) { stepTubes(STEP); bank -= STEP; }
        const calm = Math.exp(-14 * dt);
        mouse.vx *= calm; mouse.vy *= calm;
        stepRain(dt);
        draw(now / 1000);
    }

    new ResizeObserver(() => {
        resize();
        measure();
        if (still) draw(0);
    }).observe(canvas);
    resize();
    measure();
    if (still) {
        drops.length = 0;
        draw(0);
    } else requestAnimationFrame(frame);

    return { show, shake, setColours, relight, setLevel: (v) => { level = v; }, pointAt: (n, on) => { lamps[n].pointed = on; } };
})();
