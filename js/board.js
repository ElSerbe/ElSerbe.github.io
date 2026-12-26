/* The news board: a wall of little discs that flip, like the signs of old stations.
   The cursor flips the ones it touches, and dragging draws on it.

   Public API: Board.play(["LINE", ...]), Board.pause() */
window.Board = (() => {
    "use strict";

    // 5 x 7 letters: one number per row, the biggest bit is the left column
    const FONT = {
        A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30],
        E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17],
        I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
        M: [17, 27, 21, 21, 17, 17, 17], N: [17, 25, 21, 19, 17, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16],
        Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
        U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 27, 17], X: [17, 17, 10, 4, 10, 17, 17],
        Y: [17, 17, 10, 4, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31], "Ñ": [14, 0, 17, 25, 21, 19, 17],
        0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 6, 8, 16, 31], 3: [31, 2, 4, 2, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2],
        5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12],
        ".": [0, 0, 0, 0, 0, 12, 12], ",": [0, 0, 0, 0, 12, 4, 8], "!": [4, 4, 4, 4, 4, 0, 4], "?": [14, 17, 1, 2, 4, 0, 4], ":": [0, 12, 12, 0, 12, 12, 0],
        "'": [4, 4, 8, 0, 0, 0, 0], "-": [0, 0, 0, 31, 0, 0, 0], "&": [12, 18, 20, 8, 21, 18, 13], "+": [0, 4, 4, 31, 4, 4, 0], "/": [1, 1, 2, 4, 8, 16, 16]
    };

    const canvas = document.getElementById("board"), g = canvas.getContext("2d");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cols = 0, rows = 0, pitch = 8, dpr = 1;
    let turn, goal, base, wait, drawn, mine, hue;      // one of each per disc
    let pages = [], page = 0, left = 0, playing = false, frame = 0, last = 0, free = 0, all = true, turns = 0;

    function build() {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w || !h) return;
        dpr = Math.min(devicePixelRatio || 1, 2);
        pitch = w < 620 ? 5 : w < 1000 ? 6.5 : 8;
        cols = Math.floor(w / pitch); rows = Math.floor(h / pitch);
        pitch = w / cols;
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        const n = cols * rows;
        turn = new Float32Array(n); goal = new Uint8Array(n); base = new Uint8Array(n); wait = new Float32Array(n); drawn = new Float32Array(n).fill(-1); mine = new Float32Array(n);
        // same colours as the big sign: violet, pink, red
        const stops = [[171, 123, 255], [255, 79, 216], [255, 45, 112]];
        hue = Array.from({ length: cols }, (_, x) => {
            const p = x / (cols - 1) * 2, a = stops[Math.min(1, p | 0)], b = stops[Math.min(1, p | 0) + 1], k = p - Math.min(1, p | 0);
            return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`;
        });
        all = true;
        if (pages.length) show(page, true);
    }

    // The biggest letters that fit, in as many lines as needed
    function layout(text) {
        for (let s = 5; s > 0; s--) {
            const fit = Math.floor((cols - 4 + s) / (6 * s)), lines = [""];
            if (text.split(" ").some((w) => w.length > fit)) continue;
            for (const w of text.split(" ")) {
                const i = lines.length - 1, joined = lines[i] ? `${lines[i]} ${w}` : w;
                if (joined.length <= fit) lines[i] = joined; else lines.push(w);
            }
            if (lines.length * 9 * s - 2 * s <= rows - 2) return { s, lines };
        }
        return { s: 1, lines: [text] };
    }
    function paint(text) {
        const out = new Uint8Array(cols * rows), { s, lines } = layout(text);
        const top = Math.floor((rows - (lines.length * 9 - 2) * s) / 2);
        lines.forEach((line, l) => {
            const x0 = Math.floor((cols - (line.length * 6 - 1) * s) / 2), y0 = top + l * 9 * s;
            [...line].forEach((ch, c) => (FONT[ch] || []).forEach((bits, r) => {
                for (let b = 0; b < 5; b++) if (bits >> (4 - b) & 1) for (let i = 0; i < s * s; i++) {
                    const x = x0 + (c * 6 + b) * s + i % s, y = y0 + r * s + (i / s | 0);
                    if (x >= 0 && x < cols && y >= 0 && y < rows) out[y * cols + x] = 1;
                }
            }));
        });
        return out;
    }
    function show(n, now) {
        page = n % pages.length;
        base = paint(pages[page]);
        const way = turns++ % 4, cx = cols / 2, cy = rows / 2;
        for (let i = 0; i < base.length; i++) {
            const x = i % cols, y = i / cols | 0;
            goal[i] = base[i]; mine[i] = 0;
            wait[i] = now || still ? 0 : [x / cols * 0.9 + y * 0.008, Math.hypot((x - cx) / cols, (y - cy) / cols) * 1.7, Math.random() * 0.75, (cols - x) / cols * 0.7 + (rows - y) * 0.014][way];
            if (still) turn[i] = goal[i];
        }
        left = 3.6 + pages[page].length * 0.045;
    }

    function step(now) {
        const dt = Math.min(0.05, Math.max(0, now - last) / 1000 || 0.016);
        last = now;
        if (free > 0) { free -= dt; if (free <= 0) show(page); }
        else if (pages.length > 1 && !still && (left -= dt) <= 0) show(page + 1);
        if (all) { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = "#0b0512"; g.fillRect(0, 0, canvas.width, canvas.height); drawn.fill(-1); all = false; }
        const r = pitch * 0.43;
        for (let i = 0; i < turn.length; i++) {
            if (mine[i] > 0 && free <= 0 && (mine[i] -= dt) <= 0) goal[i] = base[i];       // flips back after the cursor has gone
            if (wait[i] > 0) { wait[i] -= dt; if (wait[i] > 0 && drawn[i] >= 0) continue; }
            if (turn[i] !== goal[i] && wait[i] <= 0) turn[i] = goal[i] ? Math.min(1, turn[i] + dt * 6.5) : Math.max(0, turn[i] - dt * 6.5);
            if (turn[i] === drawn[i]) continue;
            drawn[i] = turn[i];
            const x = i % cols, y = i / cols | 0, side = Math.cos(turn[i] * Math.PI), px = (x + 0.5) * pitch, py = (y + 0.5) * pitch;
            g.fillStyle = "#0b0512"; g.fillRect(x * pitch, y * pitch, pitch + 0.5, pitch + 0.5);
            g.fillStyle = side < 0 ? hue[x] : "#24132f";
            g.beginPath(); g.ellipse(px, py, r, Math.max(0.5, r * Math.abs(side)), 0, 0, 7); g.fill();
        }
        frame = playing ? requestAnimationFrame(step) : 0;
    }

    /* ---------------- Touching it ---------------- */

    let before = null, drawing = false;
    const cell = (e) => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / pitch, y: (e.clientY - r.top) / pitch }; };
    function brush(p, size, set) {
        const from = before || p, n = Math.max(1, Math.ceil(Math.hypot(p.x - from.x, p.y - from.y)));
        for (let s = 1; s <= n; s++) {
            const cx = from.x + (p.x - from.x) * s / n, cy = from.y + (p.y - from.y) * s / n;
            for (let y = Math.max(0, Math.floor(cy - size)); y <= Math.min(rows - 1, cy + size); y++) for (let x = Math.max(0, Math.floor(cx - size)); x <= Math.min(cols - 1, cx + size); x++) {
                if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) > size) continue;
                const i = y * cols + x;
                wait[i] = 0;
                if (set) goal[i] = 1; else { goal[i] = 1 - base[i]; mine[i] = 0.35 + Math.random() * 0.5; }
            }
        }
        before = p;
    }
    canvas.addEventListener("pointerdown", (e) => {
        if (e.button) return;
        canvas.setPointerCapture(e.pointerId);
        drawing = true; before = null;
        if (free <= 0) for (let i = 0; i < goal.length; i++) {      // a clean board to draw on, wiped from the finger outwards
            const p = cell(e);
            goal[i] = 0; mine[i] = 0; wait[i] = still ? 0 : Math.hypot(i % cols - p.x, (i / cols | 0) - p.y) * 0.006;
        }
        free = 4;
        brush(cell(e), 1.6, true);
    });
    canvas.addEventListener("pointermove", (e) => {
        if (drawing) { free = 4; brush(cell(e), 1.6, true); } else if (e.pointerType === "mouse" && free <= 0) brush(cell(e), 2.3, false);
    });
    const lift = () => { drawing = false; before = null; };
    for (const t of ["pointerup", "pointercancel", "pointerleave"]) canvas.addEventListener(t, lift);
    new ResizeObserver(build).observe(canvas);

    return {
        play(list) {
            pages = list.map((t) => t.toUpperCase().replace(/[¡¿]/g, "").replace(/\S/g, (c) => (FONT[c] ? c : c.normalize("NFD")[0])));      // Á is drawn as A page = 0; free = 0; left = 0;
            if (!cols) build(); else show(0);
            if (!playing) { playing = true; last = performance.now(); if (!frame) frame = requestAnimationFrame(step); }
        },
        pause() { playing = false; }
    };
})();
