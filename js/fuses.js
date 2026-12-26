/* The secret of the page. A bare wire hangs from the edge; behind it there is a fuse box with four fuses missing:

     water   floats on the water of the front page. Tapping next to it pushes it: it has to go off the side
     signs   the names of the offline servers light up for a moment when clicked. All of them lit at once
     topic   the locked topic of the forum. The password is the letters that flicker in About
     cat     a paw comes out of the sides now and then. The third time you catch it, it lets the fuse go

   With the four in place the lever works: the light goes, the sign comes back, and it can change colour.
   Everything is remembered in the browser. "Take the fuses out" starts it again. */
window.Fuses = (() => {
    "use strict";
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, rnd = (a, b) => a + Math.random() * (b - a);
    const cable = document.getElementById("cable"), box = document.getElementById("fusebox"), KEY = "elserbe-fuses", WORD = T("RAIN", "LLUVIA");
    const CLUES = {
        water: T("One fell in the water, on the front page. It's too slippery to grab: push it out by the side.", "Uno se cayó al agua, en la portada. Resbala demasiado para cogerlo: empújalo hasta que salga por un lado."),
        signs: T("One is behind the offline servers. Get all their signs lit at the same time.", "Otro está detrás de los servidores apagados. Haz que todos sus letreros se enciendan a la vez."),
        topic: T("One is in a locked topic, in News. Something in About flickers.", "Otro está en un tema cerrado, en Noticias. Algo parpadea en Info."),
        cat: T("The cat has the last one. It lives past the edge of the page, and it lets go at the third try.", "El último lo tiene el gato. Vive más allá del borde de la página, y lo suelta al tercer intento.")
    };
    const COLOURS = {
        pink: { name: T("Pink", "Rosa"), sign: ["#ab7bff", "#e03fbd", "#ff0f62"], bead: ["#ff5cf4", "#9a1fc4", "255,60,240"], neon: ["#ff2ee6", "#7d1fb8"], fill: ["#b8139a", "#5d1391"], main: "#ff4fd8", light: "#ff8ae8", g: "255 46 230" },
        red: { name: T("Red", "Rojo"), sign: ["#ff8a3c", "#ff3a20", "#e0002f"], bead: ["#ff6a4a", "#b3081c", "255,60,40"], neon: ["#ff4a2e", "#8f0a20"], fill: ["#b81f10", "#650818"], main: "#ff5038", light: "#ff9c88", g: "255 60 36",
            town: { sky: ["190,34,20", "150,16,40", "225,70,16"], walls: ["#43100f", "#2a0a0b", "#120406"], windows: ["#ff6a4a", "#ff3a4e", "#ffb39a", "#ff8a2e"], shore: ["255,80,50", "170,20,30"], ripple: "#ff7a5c", spark: "#ffb8a4" } },
        green: { name: T("Green", "Verde"), sign: ["#c8ff4a", "#3df07a", "#00c9a0"], bead: ["#8dff8a", "#0c9a62", "70,255,130"], neon: ["#4dff8f", "#0a7a58"], fill: ["#0f7a43", "#07493a"], main: "#46f08c", light: "#90ffb8", g: "60 240 130",
            town: { sky: ["14,140,76", "10,110,110", "60,160,40"], walls: ["#0c3527", "#08211b", "#030f0c"], windows: ["#4dff9a", "#2fe0c0", "#b0ffcf", "#a6f04a"], shore: ["70,240,140", "10,130,100"], ripple: "#5cf09c", spark: "#b4ffd0" } },
        blue: { name: T("Blue", "Azul"), sign: ["#7af6ff", "#3aa6ff", "#5a4dff"], bead: ["#7ad8ff", "#2348d0", "70,160,255"], neon: ["#46c8ff", "#2a35c0"], fill: ["#1668b8", "#1c2590"], main: "#4cb8ff", light: "#9adcff", g: "60 160 255",
            town: { sky: ["24,92,200", "50,50,205", "10,140,190"], walls: ["#0f2350", "#0a1633", "#040a18"], windows: ["#5cc4ff", "#7a8cff", "#b4e4ff", "#3af0f0"], shore: ["80,170,255", "40,60,200"], ripple: "#6cc0ff", spark: "#b8e2ff" } },
        gold: { name: T("Gold", "Dorado"), sign: ["#fff08a", "#ffc02e", "#ff7a1a"], bead: ["#ffdc6a", "#c46a08", "255,190,60"], neon: ["#ffcf45", "#a34e08"], fill: ["#96590a", "#663006"], main: "#ffc23c", light: "#ffdc8c", g: "255 180 50",
            town: { sky: ["176,104,14", "160,62,12", "196,140,20"], walls: ["#3d240c", "#261608", "#110a04"], windows: ["#ffc648", "#ff9838", "#ffe6a4", "#ffee6a"], shore: ["255,190,70", "170,80,14"], ripple: "#ffc860", spark: "#ffe4a4" } }
    };

    const blank = () => ({ started: false, opened: false, done: false, colour: "pink", got: {} });
    let state = blank();
    try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* first visit */ }
    if (!COLOURS[state.colour]) state.colour = "pink";
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private window */ } };
    const count = () => Object.keys(CLUES).filter((k) => state.got[k]).length;
    const fuse = '<svg class="fuse" aria-hidden="true"><use href="#fuse"/></svg>';
    const say = (t) => { document.getElementById("say").textContent = t; };

    /* ---------------- Sounds ---------------- */

    let ac;
    function buzz(from, to, time, vol, type = "sawtooth") {
        const A = window.AudioContext || window.webkitAudioContext;
        if (!A) return;
        try {
            ac = ac || new A(); if (ac.state === "suspended") ac.resume();
            const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime;
            o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + time);
            v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0001, t + time);
            o.connect(v); v.connect(ac.destination); o.start(t); o.stop(t + time);
        } catch { /* no sound */ }
    }
    const clink = () => { buzz(1900, 1700, 0.16, 0.09, "triangle"); setTimeout(() => buzz(2600, 2400, 0.22, 0.07, "triangle"), 90); };

    /* ---------------- The colour of the page ---------------- */

    function paint() {
        const c = COLOURS[state.done ? state.colour : "pink"], css = document.documentElement.style;
        Scene.setColours(c.sign, c.bead, c.town);
        css.setProperty("--neon", `linear-gradient(to bottom, ${c.neon})`); css.setProperty("--fill", `linear-gradient(to bottom, ${c.fill})`);
        css.setProperty("--pink", c.main); css.setProperty("--light", c.light); css.setProperty("--g", c.g);
    }

    /* ---------------- The box ---------------- */

    function draw() {
        const n = count();
        cable.setAttribute("aria-label", state.done ? T("Fuse box", "Caja de fusibles") : state.started ? T(`Fuse box, ${n} of 4 fuses`, `Caja de fusibles, ${n} de 4 fusibles`) : T("A bare wire", "Un cable pelado"));
        cable.classList.toggle("is-started", state.started && !state.done);
        cable.querySelectorAll(".lamps i").forEach((l, i) => l.classList.toggle("is-on", i < n));
        document.body.classList.toggle("hunting", state.started && !state.done);
        box.querySelector(".box-in").innerHTML = state.done ? `
            <h2>${T("The light is back", "Ha vuelto la luz")}</h2>
            <p>${T("Choose the colour of the sign.", "Elige el color del letrero.")}</p>
            <div class="swatches">${Object.entries(COLOURS).map(([k, c]) => `<button type="button" data-colour="${k}" aria-pressed="${k === state.colour}" style="--a:${c.sign[0]};--b:${c.sign[1]};--c:${c.sign[2]}">${c.name}</button>`).join("")}</div>
            <p>${T('<a href="#news-basement">The basement</a> is open too.', 'También se ha abierto <a href="#news-basement">el sótano</a>.')}</p>
            <button type="button" class="as-link" data-reset>${T("Take the fuses out", "Quitar los fusibles")}</button>` : `
            <h2>${T(["Four fuses missing", "Three fuses missing", "Two fuses missing", "One fuse missing", "All in place"], ["Faltan cuatro fusibles", "Faltan tres fusibles", "Faltan dos fusibles", "Falta un fusible", "Todos en su sitio"])[n]}</h2>
            <ul>${Object.entries(CLUES).map(([k, t]) => `<li class="${state.got[k] ? "is-in" : ""}"><span class="socket">${state.got[k] ? fuse : ""}</span><span>${state.got[k] ? T("In place.", "En su sitio.") : t}</span></li>`).join("")}</ul>
            <button type="button" class="btn lever" data-lever ${n < 4 ? "disabled" : ""}><span>${T("Pull the lever", "Baja la palanca")}</span></button>`;
    }
    function change() { save(); draw(); document.dispatchEvent(new Event("fuses")); water(); loose(); }
    function toggle(on) {
        box.classList.toggle("is-open", on); box.inert = !on; cable.setAttribute("aria-expanded", on);
        if (on) { if (!state.started) { state.started = true; change(); } box.querySelector(".box-close").focus({ preventScroll: true }); }
    }
    cable.addEventListener("click", () => { buzz(90, 50, 0.12, 0.12); toggle(!box.classList.contains("is-open")); });
    box.addEventListener("click", (e) => {
        const b = e.target.closest("button, a");
        if (!b) return;
        if (b.matches(".box-close")) { toggle(false); cable.focus({ preventScroll: true }); }
        if (b.matches("a")) toggle(false);
        if (b.dataset.colour) { state.colour = b.dataset.colour; paint(); Scene.relight(); buzz(110, 80, 0.2, 0.08); change(); box.querySelector(`[data-colour="${state.colour}"]`).focus(); }
        if ("reset" in b.dataset) { state = { ...blank(), started: true }; paint(); change(); box.querySelector(".box-close").focus(); }
        if ("lever" in b.dataset) lever();
    });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && box.classList.contains("is-open")) { toggle(false); cable.focus(); } });

    function lever() {
        toggle(false);
        buzz(160, 28, 0.8, 0.2);
        state.done = true; state.colour = "gold";
        document.body.classList.add("is-dark");
        say(T("The light goes out.", "Se va la luz."));
        setTimeout(() => {
            document.body.classList.remove("is-dark"); document.body.classList.add("is-back");
            paint(); Scene.relight(); change(); buzz(60, 240, 0.7, 0.1);
            say(T("The light is back. The basement is open.", "Ha vuelto la luz. El sótano está abierto."));
            setTimeout(() => { document.body.classList.remove("is-back"); toggle(true); }, still ? 0 : 2100);
        }, still ? 50 : 1700);
    }

    // A fuse goes from wherever it was to the wire
    function take(name, from) {
        if (state.got[name] || state.done) return;
        const a = from.getBoundingClientRect(), b = cable.getBoundingClientRect(), x = Math.max(10, Math.min(innerWidth - 70, a.left + a.width / 2 - 20)), y = a.top + a.height / 2 - 8;
        state.got[name] = true; state.started = true;
        clink(); say(T(`You found a fuse. ${count()} of 4.`, `Has encontrado un fusible. ${count()} de 4.`));
        const end = () => { change(); cable.classList.remove("is-fed"); void cable.offsetWidth; cable.classList.add("is-fed"); if (count() === 4) toggle(true); };
        if (still) { end(); return; }
        save();
        const f = document.createElement("div");
        f.className = "flying"; f.innerHTML = fuse; f.style.left = `${x}px`; f.style.top = `${y}px`;
        document.body.append(f);
        const dx = b.left + 6 - x, dy = b.top + 26 - y;
        f.animate([{ transform: "scale(1)" }, { transform: "translateY(-40px) scale(1.5) rotate(-20deg)", offset: 0.35, easing: "ease-in" }, { transform: `translate(${dx}px, ${dy}px) scale(.8) rotate(340deg)` }], { duration: 1300, easing: "ease-out" }).onfinish = () => { f.remove(); end(); };
    }

    /* ---------------- 1. The one in the water ---------------- */

    const swim = document.getElementById("swim"), home = document.getElementById("page-home");
    let sx = 0, sv = 0, sy = 0, sframe = 0, slast = 0;
    const inWater = () => state.started && !state.done && !state.got.water && !home.hidden;
    function water() {
        const on = inWater();
        if (on && swim.hidden) { sx = innerWidth * 0.62; sv = 0; }
        swim.hidden = !on;
        if (on && !sframe) { slast = performance.now(); sframe = requestAnimationFrame(float); }
    }
    function float(now) {
        const dt = Math.min(0.05, Math.max(0, now - slast) / 1000);
        slast = now;
        if (!inWater()) { swim.hidden = true; sframe = 0; return; }
        const W = innerWidth, phone = W < 760;
        sv *= Math.exp(-1.5 * dt);
        sx += (sv + Math.sin(now / 1900) * 5) * dt;
        sy = document.getElementById("scene").clientHeight * (phone ? 0.8 : 0.86) + (still ? 0 : Math.sin(now / 700) * 3);
        swim.style.transform = `translate(${sx - 20}px, ${sy - 8}px) rotate(${(still ? 0 : Math.sin(now / 900) * 9 + sv * 0.05).toFixed(1)}deg)`;
        if (sx < 6 || sx > W - 6) { take("water", swim); swim.hidden = true; sframe = 0; return; }
        sframe = requestAnimationFrame(float);
    }
    addEventListener("pointerdown", (e) => {
        if (!inWater() || e.target.closest("a, button:not(#swim), .fusebox")) return;
        const dx = sx - e.clientX, dy = sy - (e.clientY + scrollY), far = Math.hypot(dx, dy * 1.6);
        if (far < 230) sv += (Math.abs(dx) < 3 ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(dx)) * (1 - far / 230) * 420 * Math.min(1, innerWidth / 900);
    });
    swim.addEventListener("click", (e) => { if (!e.detail) sv += 300; });      // with the keyboard

    /* ---------------- 2. The letters in About ---------------- */

    function loose() {
        const old = document.querySelectorAll(".loose");
        const on = state.started && !state.done && !state.opened;
        if (!on) { old.forEach((s) => { const p = s.parentNode; s.replaceWith(s.textContent); p.normalize(); }); return; }
        if (old.length) return;
        const walk = document.createTreeWalker(document.querySelector(".about-me"), NodeFilter.SHOW_TEXT), nodes = [];
        while (walk.nextNode()) if (walk.currentNode.parentNode.tagName === "P") nodes.push(walk.currentNode);
        let i = 0, skip = 60;                      // well apart from each other, and always in order
        for (let node of nodes) {
            while (node && i < WORD.length) {
                const at = node.data.toUpperCase().indexOf(WORD[i], skip);
                if (at < 0) { skip = Math.max(0, skip - node.length); break; }
                const letter = node.splitText(at), rest = letter.splitText(1), s = document.createElement("span");
                s.className = "loose"; s.style.setProperty("--i", i); letter.replaceWith(s); s.append(letter);
                node = rest; i++; skip = 130;
            }
        }
    }

    /* ---------------- 4. The paw ---------------- */

    const paw = document.getElementById("paw");
    let tries = 0, pawTimer = 0, out = false;
    const wants = () => state.started && !state.done && !state.got.cat;
    // on narrow screens the sides are full of text: there it only visits the front page
    const room = () => !document.hidden && !box.classList.contains("is-open") && (!home.hidden || innerWidth > 1390);
    function later(s) { clearTimeout(pawTimer); pawTimer = setTimeout(reach, s * 1000); }
    function reach() {
        if (!room()) { later(3); return; }
        out = true;
        const right = Math.random() < 0.5;
        paw.classList.toggle("is-right", right);
        paw.classList.toggle("has-fuse", wants());
        paw.style.top = `${(home.hidden ? rnd(0.3, 0.72) : right ? 0.25 : rnd(0.5, 0.7)) * innerHeight}px`;
        paw.style.setProperty("--long", `${home.hidden ? Math.min(115, (innerWidth - 1180) / 2 - 8) : Math.max(84, Math.min(115, innerWidth * 0.08))}px`);
        paw.hidden = false; void paw.offsetWidth;
        paw.classList.add("is-out");
        pawTimer = setTimeout(() => back(wants() ? rnd(5, 9) : rnd(60, 120)), wants() ? 5200 : 3400);      // it only insists while you look for the fuse
    }
    function back(next) {
        out = false; paw.classList.remove("is-out");
        setTimeout(() => { if (!out) paw.hidden = true; }, 450);
        later(next);
    }
    paw.addEventListener("click", () => {
        if (!out) return;
        buzz(620, 900, 0.12, 0.05, "triangle"); setTimeout(() => buzz(900, 480, 0.3, 0.05, "triangle"), 110);
        if (wants() && ++tries >= 3) { paw.classList.remove("has-fuse"); take("cat", paw); back(25); } else back(wants() ? rnd(0.7, 1.6) : rnd(60, 120));
    });
    later(wants() ? 6 : 30);
    document.addEventListener("fuses", () => { if (wants() && !out) later(4); });

    document.addEventListener("signs-lit", (e) => take("signs", e.detail));
    addEventListener("hashchange", () => setTimeout(() => { water(); if (out && !room()) { clearTimeout(pawTimer); back(4); } }));

    paint(); draw(); loose(); box.inert = true;
    setTimeout(water);
    return { get state() { return state; }, take, open() { state.opened = true; change(); } };
})();
