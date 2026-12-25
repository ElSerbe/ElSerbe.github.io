// The two signs that hang over the page: they swing like pendulums when the cursor or a click pushes them
window.Signs = (() => {
    "use strict";
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const box = document.querySelector(".hangs");
    const signs = [...box.querySelectorAll(".hang")].map((el, i) => ({ el, a: 0, v: 0, at: i * 2.1, r: null }));
    let frame = 0, before = 0;
    signs.forEach((s, n) => {
        for (const t of ["pointerenter", "focus"]) s.el.addEventListener(t, () => Scene.pointAt(n, true));
        for (const t of ["pointerleave", "blur"]) s.el.addEventListener(t, () => Scene.pointAt(n, false));
    });

    // The cat winks now and then, and whenever you point at it
    const cat = box.querySelector(".hang-yuri"), symbol = document.querySelector("#neon-cat");
    let eye;
    function wink(ms) {
        symbol.querySelector(".eye-open").style.display = "none";
        symbol.querySelector(".eye-wink").style.display = "inline";
        clearTimeout(eye);
        if (ms) eye = setTimeout(open, ms);
    }
    function open() {
        symbol.querySelector(".eye-open").style.display = "";
        symbol.querySelector(".eye-wink").style.display = "";
    }
    cat.addEventListener("pointerenter", () => wink());
    cat.addEventListener("pointerleave", open);
    if (!still) setInterval(() => { if (!cat.matches(":hover") && !document.hidden) wink(260); }, 5200);

    function measure() { for (const s of signs) s.r = s.el.getBoundingClientRect(); }
    function step(now) {
        const dt = Math.min(0.034, (now - before) / 1000 || 0.016);
        before = now;
        for (const s of signs) {
            const breeze = Math.sin(now / 1300 + s.at) * 0.05;
            s.v += (-s.a * 17 + breeze - s.v * 0.95) * dt;
            s.a = Math.max(-0.6, Math.min(0.6, s.a + s.v * dt));
            s.el.style.transform = `rotate(${s.a.toFixed(4)}rad)`;
        }
        frame = document.body.classList.contains("open") ? 0 : requestAnimationFrame(step);
    }
    function wake() { if (!frame && !still) { before = performance.now(); frame = requestAnimationFrame(step); } }

    let x = null, y = 0;
    window.addEventListener("pointermove", (e) => {
        if (document.body.classList.contains("open")) return;
        const dx = x === null ? 0 : e.clientX - x;
        x = e.clientX; y = e.clientY;
        if (e.pointerType !== "mouse" || !dx) return;
        measure();
        for (const s of signs) {
            if (x > s.r.left - 8 && x < s.r.right + 8 && y > s.r.top && y < s.r.bottom + 8)
                s.v -= Math.max(-60, Math.min(60, dx)) * 0.011 * Math.min(1, y / s.r.bottom + 0.2);
        }
    }, { passive: true });
    // a click anywhere else sends a gust, like it does with the big sign
    window.addEventListener("pointerdown", (e) => {
        if (e.target.closest("a, button")) return;
        measure();
        for (const s of signs) {
            const d = s.r.left + s.r.width / 2 - e.clientX;
            s.v -= Math.sign(d) * 260 / (Math.abs(d) + 220);
        }
    });
    window.addEventListener("hashchange", () => setTimeout(wake));
    wake();
    return { setLevel(v) { box.style.setProperty("--hum", v.toFixed(2)); } };
})();
