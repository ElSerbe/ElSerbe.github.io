/* The cat on the main menu of itsyuri.html, and again in Contact. Three pictures, one over another: the body, the head (35 angles)
   and the front of the collar. The dots on the visor are drawn here, each one placed on the curved glass. */

window.Figure = (() => {
    "use strict";

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const view = document.querySelector("#figure"), stage = document.querySelector("#stage");
    const host = document.querySelector("#host"), h = host.getContext("2d");     // the copy in Contact
    const g = view.getContext("2d");
    const HEAD = { x: 320, y: 0, w: 760, h: 640, count: 35, turn: 25.5 }, LAST = HEAD.count - 1, FIRST = 11;
    const NECK = { x: 690, y: 650 };        // the head tilts around this point

    // Each picture is decoded before it counts as loaded, so nothing is ever drawn half ready
    let running = 0, seen = true, hosting = false, body, collar;
    const heads = new Array(HEAD.count), small = innerWidth < 800;
    async function picture(name, w) {
        const i = new Image();
        i.src = `img/itsyuri/menu/${name}.webp`;
        await i.decode();
        try { return await createImageBitmap(i, small ? { resizeWidth: w / 2, resizeQuality: "high" } : {}); } catch { return i; }
    }
    const angle = async (n) => { heads[n] = await picture(`head-${String(n).padStart(2, "0")}`, HEAD.w); };
    const nearest = (n) => { for (let d = 0; d < HEAD.count; d++) { if (heads[n - d]) return n - d; if (heads[n + d]) return n + d; } return -1; };
    const ready = () => body && collar && heads[FIRST];

    /* ---------------- How the head moves. Angles in degrees ---------------- */

    // Follows a target with a soft start and a soft stop, however far it is
    const joint = (time) => ({
        at: 0, speed: 0,
        go(to, dt) {
            const k = 2 / time, x = k * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), d = this.at - to, m = (this.speed + k * d) * dt;
            this.speed = (this.speed - k * m) * e;
            this.at = to + (d + m) * e;
            return this.at;
        }
    });
    const look = [0, 0];
    const REST = { yaw: -9, pitch: 0 };
    const aim = { yaw: REST.yaw, pitch: 0, since: -99 };                    // where the cursor is
    const soft = { yaw: joint(0.22), pitch: joint(0.22) };                  // the wish to look there
    const neck = { yaw: joint(0.42), pitch: joint(0.5), roll: joint(0.6) }; // the heavy helmet arrives later
    const eyes = { x: joint(0.09), y: joint(0.09) };                        // the eyes go first
    soft.yaw.at = neck.yaw.at = REST.yaw;
    const pose = { yaw: REST.yaw, pitch: 0, roll: 0, breath: 0 };
    let glance = REST.yaw, nextGlance = 6;
    function move(now, dt) {
        const idle = now - aim.since > 4;
        if (idle && now > nextGlance) { glance = REST.yaw + (Math.random() - 0.5) * 26; nextGlance = now + 2.5 + Math.random() * 4; }
        const wantYaw = idle ? glance : aim.yaw, wantPitch = idle ? 0 : aim.pitch;
        const y = neck.yaw.go(soft.yaw.go(wantYaw, dt), dt), p = neck.pitch.go(soft.pitch.go(wantPitch, dt), dt);
        pose.yaw = Math.max(-HEAD.turn, Math.min(HEAD.turn, y + Math.sin(now * 0.63) * 0.9 + Math.sin(now * 0.37 + 2) * 0.7));
        pose.pitch = p + Math.sin(now * 0.51 + 1) * 0.5;
        pose.roll = neck.roll.go(-y * 0.07 + neck.yaw.speed * 0.045, dt) + Math.sin(now * 0.43) * 0.35;     // leans into the turn
        pose.breath = Math.sin(now * 1.5) * 0.5 + 0.5;
        look[0] = Math.max(-1, Math.min(1, eyes.x.go((wantYaw - y) / 13 + wantYaw / 40, dt)));
        look[1] = Math.max(-1, Math.min(1, eyes.y.go((wantPitch - p) / 6 + wantPitch / 9, dt)));
    }

    /* ---------------- Drawing ---------------- */

    function drawFigure() {
        const f = (pose.yaw / HEAD.turn + 1) / 2 * LAST, n = Math.min(LAST - 1, Math.floor(f)), swell = 1 + pose.breath * 0.0045;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, view.width, view.height);
        const chest = () => g.setTransform(1 + pose.breath * 0.003, 0, 0, swell, -2.1 * pose.breath, 1500 * (1 - swell));
        chest();
        g.drawImage(body, 0, 0, 1400, 1500);
        const nod = pose.pitch * Math.PI / 180, a = pose.roll * Math.PI / 180;
        g.setTransform(1, 0, 0, 1, NECK.x, NECK.y - pose.breath * 3.4 + pose.pitch * 1.5);
        g.rotate(a);
        g.scale(1, Math.cos(nod * 2.2));
        g.translate(-NECK.x, -NECK.y);
        const face = (k) => g.drawImage(heads[k], HEAD.x, HEAD.y, HEAD.w, HEAD.h);
        if (heads[n] && heads[n + 1]) {
            face(n);
            g.globalAlpha = f - n;                        // melts one angle into the next
            face(n + 1);
            g.globalAlpha = 1;
        } else face(nearest(n));
        g.drawImage(glow, HEAD.x - 4, HEAD.y - 4, HEAD.w + 8, HEAD.h + 8);
        g.drawImage(led, HEAD.x, HEAD.y);
        chest();
        g.drawImage(collar, HEAD.x, HEAD.y, HEAD.w, HEAD.h);
        g.setTransform(1, 0, 0, 1, 0, 0);
    }
    // Bad reception: a few strips of the picture jump sideways
    function rip() {
        for (let i = 0; i < 5; i++) {
            const y = Math.random() * 1100, h = 14 + Math.random() * 80, by = (Math.random() - 0.5) * 130;
            g.drawImage(view, 0, y, 1400, h, by, y, 1400, h);
        }
    }

    /* ---------------- The visor: the same shape, camera and angles as the 3D model ---------------- */

    const W = 64, H = 36, PITCH = 0.00525;
    const glass = new Float32Array(W * H * 3);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const x = (i - (W - 1) / 2) * PITCH, z = 0.004 - (j - (H - 1) / 2) * PITCH, E = 2.35;
        glass.set([x * 1.1, (-0.205 * (1 - Math.abs(x / 0.232) ** E - Math.abs(z / 0.186) ** E) ** (1 / E) + 0.006) * 1.1, z * 1.1], (j * W + i) * 3);
    }
    const TILT = Math.atan2(0.025, 3.35), CT = Math.cos(TILT), ST = Math.sin(TILT), LENS = 85 / 36 * 1500, spot = [0, 0, 0];
    // Where a dot lands on the picture of the head, and how big it is
    function place(i, cy, sy, cp, sp) {
        const x = glass[i * 3], y = glass[i * 3 + 1], z = glass[i * 3 + 2], Y = y * cp - z * sp, Z = y * sp + z * cp;
        const wx = x * cy - Y * sy, wy = x * sy + Y * cy + 3.34, wz = Z + 0.315, deep = wy * CT - wz * ST;
        spot[0] = 700 + LENS * wx / deep - HEAD.x;
        spot[1] = 750 - LENS * (wz * CT + wy * ST) / deep - HEAD.y;
        spot[2] = PITCH * 1.1 * LENS / deep * 0.76;
    }

    /* ---------------- What the dots show. 1 is white, 2 is red ---------------- */

    let on = new Uint8Array(W * H), ink = 1;
    const put = (x, y) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) on[y * W + x] = ink; };
    const box = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j); };
    const rows = (x, y, art) => art.forEach((r, j) => [...r].forEach((c, i) => { if (c !== " ") put(x + i, y + j); }));

    // 5 x 7 letters, one byte per column
    const FONT = {
        " ": "0000000000", "!": "00005f0000", "'": "0005030000", "+": "08083e0808", ",": "0050300000", "-": "0808080808", ".": "0060600000", "?": "0201510906",
        0: "3e5149453e", 1: "00427f4000", 2: "4261514946", 3: "2141454b31", 4: "1814127f10", 5: "2745454539", 6: "3c4a494930", 7: "0171090503", 8: "3649494936", 9: "064949291e",
        A: "7e1111117e", B: "7f49494936", C: "3e41414122", D: "7f4141221c", E: "7f49494941", F: "7f09090901", G: "3e4149497a", H: "7f0808087f", I: "00417f4100", J: "2040413f01",
        K: "7f08142241", L: "7f40404040", M: "7f020c027f", N: "7f0408107f", O: "3e4141413e", P: "7f09090906", Q: "3e4151215e", R: "7f09192946", S: "4649494931", T: "01017f0101",
        U: "3f4040403f", V: "1f2040201f", W: "3f4038403f", X: "6314081463", Y: "0708700807", Z: "6151494543"
    };
    function word(text, x, y, size) {
        for (const ch of text) {
            const code = FONT[ch] || FONT["?"];
            for (let c = 0; c < 5; c++) {
                const bits = parseInt(code.substr(c * 2, 2), 16);
                for (let r = 0; r < 7; r++) if (bits >> r & 1) box(x + c * size, y + r * size, size, size);
            }
            x += 6 * size;
        }
        return x;
    }
    // Words, as big as they fit, typed one letter at a time
    function words(lines, t) {
        const size = Math.max(...lines.map((s) => s.length)) <= 5 ? 2 : 1, step = size === 2 ? 17 : 11;
        const top = Math.round((H - (lines.length * step - (step - 7 * size))) / 2);
        let left = still ? 999 : Math.floor(t * 22), end = null;
        lines.forEach((s, i) => {
            const part = s.slice(0, Math.max(0, left)), y = top + i * step;
            left -= s.length;
            if (part) end = [word(part, Math.round((W - (s.length * 6 - 1) * size) / 2), y, size), y, part.length === s.length];
        });
        if (end && !end[2]) box(end[0], end[1], 4 * size, 7 * size);
    }

    // The face of the avatar: angry eyes with slits, little mouth, whiskers
    let blink = 0;
    function face(t, open) {
        const shut = blink > t, lx = look[0] * 3, ly = look[1] * 2;
        for (const s of [-1, 1]) {
            const cx = 31.5 + s * 15.5, cy = 15;
            for (let y = 4; y < 27; y++) for (let x = 0; x < W; x++) {
                const dx = (x - cx) * s, dy = y - cy, lid = -6.2 - dx * 0.34;        // slants down towards the nose
                if ((dx / 10) ** 2 + (dy / 9) ** 2 > 0.97 || dy < lid) continue;
                if (shut) { if (dy >= 1 && dy < 3) { ink = 1; put(x, y); } continue; }
                const ix = x - cx - lx, iy = dy - 0.5 - ly, iris = (ix / 5.2) ** 2 + (iy / 7.4) ** 2;
                if (dy < lid + 1.6 || iris > 1) { ink = 1; put(x, y); }
                else if ((ix / 1.5) ** 2 + (iy / 5.6) ** 2 > 1 && iris < 0.86) { ink = 2; put(x, y); }
            }
        }
        ink = 1;
        if (open) { rows(27, 25, ["  ###### ", " ########", " ########", "  ###### ", "   ####  "].map((r) => r.slice(0, 9))); return; }
        rows(27, 25, ["   ####  ", "    ##   ", "#   ##  #", " ### ### "]);
    }
    const DRAW = {
        face: (t) => face(t, false),
        meow: (t) => face(t, true),
        asleep(t) {
            for (const x of [10, 41]) rows(x, 14, ["#           #", "##         ##", " ###     ### ", "   #######   "]);
            rows(27, 25, ["   ####  ", "    ##   ", "#   ##  #", " ### ### "]);
            ink = 2;
            const up = still ? 2 : Math.floor(t * 3) % 6;
            rows(56, 9 - up, ["#####", "   # ", "  #  ", " #   ", "#####"]);
            ink = 1;
        },
        mail(t) {
            const n = still ? 11 : Math.min(11, Math.floor(t * 30));
            box(14, 5, 36, 1); box(14, 29, 36, 2); box(14, 5, 1, 26); box(49, 5, 1, 26);
            for (let i = 0; i <= n * 1.5; i++) { box(15 + i, 6 + i * 0.8, 2, 1); box(47 - i, 6 + i * 0.8, 2, 1); }
        },
        heart(t) {
            ink = 2;
            const s = still ? 1.1 : 1.05 + 0.12 * Math.max(0, Math.sin(t * 7));
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
                const X = (x - 31.5) / (12.5 * s), Y = (16.5 - y) / (12.5 * s), k = X * X + Y * Y - 1;
                if (k * k * k - X * X * Y * Y * Y < 0) put(x, y);
            }
            ink = 1;
        },
        live(t) {
            word("LIVE", 15, 11, 2);
            if (still || t % 1 < 0.6) { ink = 2; for (let y = -4; y < 5; y++) for (let x = -4; x < 5; x++) if (x * x + y * y < 18) put(7 + x, 17 + y); ink = 1; }
        }
    };

    let what = "face", since = 0, noise = 0, drawn = 0;
    function show(next) {
        if (String(next) === String(what)) return;
        what = next;
        since = performance.now() / 1000;
        noise = still ? 0 : 3;
        drawn = 0;
        wake();
    }

    const led = document.createElement("canvas"), l = led.getContext("2d"), glow = document.createElement("canvas"), gl = glow.getContext("2d");
    led.width = HEAD.w; led.height = HEAD.h; glow.width = HEAD.w / 8; glow.height = HEAD.h / 8;
    const INKS = ["", "#eef2ff", "#ff4226"];
    function fillDots(now) {
        on.fill(0);
        const t = now - since;
        if (Array.isArray(what)) words(what, t); else DRAW[what](what === "face" || what === "meow" ? now : t);
        if (noise > 0) {
            noise--;
            const old = on; on = new Uint8Array(W * H);
            for (let y = 0; y < H; y++) {
                const by = Math.floor(y / 4) % 3 === noise % 3 ? Math.round((Math.random() - 0.5) * 26) : 0;
                for (let x = 0; x < W; x++) if (old[y * W + x] || Math.random() < 0.04) { ink = old[y * W + x] || 1; put(x + by, y); }
            }
            ink = 1;
        }
    }
    function drawDots() {
        const yaw = pose.yaw * Math.PI / 180, pitch = (3 - pose.pitch * 0.8) * Math.PI / 180;
        const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
        l.clearRect(0, 0, HEAD.w, HEAD.h);
        for (const color of [1, 2]) {
            l.fillStyle = INKS[color];
            l.beginPath();
            for (let i = 0; i < on.length; i++) if (on[i] === color) { place(i, cy, sy, cp, sp); l.rect(spot[0] - spot[2] / 2, spot[1] - spot[2] / 2, spot[2], spot[2]); }
            l.fill();
        }
        gl.globalAlpha = 1;
        gl.clearRect(0, 0, glow.width, glow.height);
        gl.globalAlpha = 0.6;
        gl.drawImage(led, 0, 0, glow.width, glow.height);
    }

    /* ---------------- Clock. Stops when the menu is out of sight ---------------- */

    let nextTear = performance.now() / 1000 + 5, tear = 0, before = 0;
    function tick(ms) {
        running = 0;
        if (!ready()) return;
        if (!before) view.parentElement.classList.add("is-ready");
        const now = ms / 1000, dt = Math.min(0.05, Math.max(0.001, now - before));
        before = now;
        if (!still) move(now, dt);
        if (!still && now > nextTear) glitch();
        if (now - drawn > 1 / 24) {
            drawn = now;
            if (!still && now > blink + 2.5 + (Math.sin(blink * 99) + 1) * 2) blink = now + 0.13;
            fillDots(now);
        }
        drawDots();
        drawFigure();
        if (tear > 0) {
            tear--;
            if (tear % 3) rip();
            const a = Math.random() * 70;
            stage.style.setProperty("--a", `${a}%`); stage.style.setProperty("--b", `${a + 12 + Math.random() * 18}%`); stage.style.setProperty("--by", `${(Math.random() - 0.5) * 60}px`);
            if (!tear) stage.classList.remove("is-torn");
        }
        if (hosting) { h.clearRect(0, 0, host.width, host.height); h.drawImage(view, 0, 0); }
        if (seen) drift(now, dt);
        if (!still) wake();
    }
    function wake() { if (!running && (seen || hosting)) running = requestAnimationFrame(tick); }
    function glitch() {
        if (still) return;
        tear = 7;
        nextTear = performance.now() / 1000 + 5 + Math.random() * 7;
        stage.classList.add("is-torn");
    }

    // From -1, left, to 1, right. Not all the way: the words have to stay on the glass
    function lookAt(x, y) { aim.yaw = x * 21; aim.pitch = y * 5; aim.since = performance.now() / 1000; }
    addEventListener("pointermove", (e) => {
        if (still || e.pointerType !== "mouse" || !(seen || hosting)) return;
        const r = (hosting ? host : view).getBoundingClientRect(), cap = (v) => Math.max(-1, Math.min(1, v));
        lookAt(cap((e.clientX - r.left - r.width / 2) / (innerWidth * 0.45)), cap((e.clientY - r.top - r.height * 0.16) / (innerHeight * 0.6)));
        near.x = e.clientX / innerWidth - 0.5; near.y = e.clientY / innerHeight - 0.5;
    }, { passive: true });

    /* ---------------- The air: smoke moves behind, dust floats in front ---------------- */

    const dust = document.querySelector("#dust"), d = dust.getContext("2d"), near = { x: 0, y: 0 }, lean = { x: joint(0.9), y: joint(0.9) };
    const motes = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), z: 0.25 + Math.random() ** 2 * 1.5, s: Math.random() * 6.28 }));
    function drift(now, dt) {
        const w = stage.clientWidth, h = stage.clientHeight;
        if (dust.width !== w || dust.height !== h) { dust.width = w; dust.height = h; }
        const lx = lean.x.go(near.x, dt), ly = lean.y.go(near.y, dt);
        stage.style.setProperty("--lx", lx.toFixed(4)); stage.style.setProperty("--ly", ly.toFixed(4));
        d.clearRect(0, 0, w, h);
        for (const m of motes) {
            m.x += (0.006 + Math.sin(now * 0.4 + m.s) * 0.004) * m.z * dt * 2; m.y -= 0.009 * m.z * dt * 2;
            if (m.x > 1.05) m.x = -0.05; if (m.y < -0.05) { m.y = 1.05; m.x = Math.random(); }
            const x = m.x * w - lx * 90 * m.z, y = m.y * h - ly * 60 * m.z, light = Math.max(0.08, 1 - Math.hypot(m.x - 0.3, m.y - 0.32) * 1.5), size = 0.9 + m.z * 1.5;
            d.globalAlpha = light * (0.45 + 0.4 * Math.sin(now * 0.9 + m.s)) * (m.z > 1.3 ? 0.35 : 0.9);
            d.fillStyle = m.z > 1.3 ? "#ff2a1c" : "#ff8d7a";
            d.beginPath(); d.arc(x, y, m.z > 1.3 ? size * 2.2 : size, 0, 6.3); d.fill();
        }
    }
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(stage);
    new IntersectionObserver(([e]) => { hosting = e.isIntersecting; if (hosting) wake(); }).observe(host);
    (async () => {
        [body, collar] = await Promise.all([picture("body", 1400), picture("collar", HEAD.w), angle(FIRST)]);
        wake();
        // The rest, from the middle outwards, a few at a time
        const rest = [...heads.keys()].filter((n) => n !== FIRST).sort((a, b) => Math.abs(a - FIRST) - Math.abs(b - FIRST));
        await Promise.all([1, 2, 3, 4].map(async () => { while (rest.length) await angle(rest.shift()).catch(() => { /* the nearest one stands in */ }); }));
        if (still) wake();
    })();

    return { show, glitch, pose, turn: (x) => lookAt(x, 0.6) };
})();
