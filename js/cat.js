// The ItsYuri cat: follows the cursor with its eyes, blinks, talks and likes being petted.
// Cat.mount(element) draws it inside the element and returns { talk(), at() }.
window.Cat = (() => {
    "use strict";
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const base = "img/itsyuri/cat-";
    let ids = 0;

    // Coordinates are the pixels of the 588x864 pictures. The pictures have no irises: they're drawn here
    const eye = (id, x) => `
        <g clip-path="url(#${id})"><g class="cat-iris">
            <ellipse cx="${x}" cy="327" rx="33" ry="44" fill="#ff3314" stroke="#050505" stroke-width="5"/>
            <ellipse class="cat-slit" cx="${x}" cy="327" rx="9" ry="41" fill="#050505"/>
        </g></g>`;

    function mount(box) {
        const n = ++ids;
        box.classList.add("cat");
        box.innerHTML = `
            <img class="cat-open" src="${base}open.webp" width="588" height="864" alt="" draggable="false">
            <img class="cat-talk" src="${base}talk.webp" width="588" height="864" alt="" draggable="false">
            <svg class="cat-eyes" viewBox="0 0 588 864" aria-hidden="true">
                <clipPath id="cat-l${n}"><path d="M163 290 270 305V385H200Q163 360 160 325Z"/></clipPath>
                <clipPath id="cat-r${n}"><path d="M463 290 355 305V385H425Q463 360 466 325Z"/></clipPath>
                ${eye(`cat-l${n}`, 220)}${eye(`cat-r${n}`, 406)}
                <path d="M178 287 269 301M449 287 358 301" stroke="#050505" stroke-width="12" stroke-linecap="round"/>
            </svg>
            <img class="cat-blink" src="${base}blink.webp" width="588" height="864" alt="" draggable="false">`;

        const irises = [...box.querySelectorAll(".cat-iris")];
        const slits = [...box.querySelectorAll(".cat-slit")];
        let tx = 0, ty = 0, x = 0, y = 0, near = 0, wide = 0, frame = 0;

        function step() {
            x += (tx - x) * 0.22;
            y += (ty - y) * 0.22;
            wide += (near - wide) * 0.12;
            irises.forEach((g) => g.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`));
            slits.forEach((s) => s.setAttribute("rx", (9 + wide * 13).toFixed(2)));
            const busy = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(near - wide) * 10 > 0.05;
            frame = busy ? requestAnimationFrame(step) : 0;
        }
        function look(px, py) {
            const r = box.getBoundingClientRect();
            if (!r.width || r.bottom < 0 || r.top > window.innerHeight) return;
            const dx = px - (r.left + r.width * 0.53), dy = py - (r.top + r.height * 0.38);
            const d = Math.hypot(dx, dy) || 1, pull = Math.min(1, d / (r.width * 0.9));
            tx = dx / d * pull * 15;
            ty = dy / d * pull * 9;
            near = Math.max(0, 1 - d / (r.width * 1.3));    // pupils open up when something comes close
            if (!frame) frame = requestAnimationFrame(step);
        }
        window.addEventListener("pointermove", (e) => look(e.clientX, e.clientY), { passive: true });
        window.addEventListener("pointerdown", (e) => look(e.clientX, e.clientY), { passive: true });

        (function blink() {
            setTimeout(() => {
                box.classList.add("is-blinking");
                setTimeout(() => box.classList.remove("is-blinking"), 130);
                blink();
            }, 1800 + Math.random() * 3800);
        })();

        // Rubbing the head with the cursor
        let rubbed = 0, last = null, calm;
        box.addEventListener("pointermove", (e) => {
            const r = box.getBoundingClientRect();
            if ((e.clientY - r.top) / r.height > 0.52) { last = null; return; }
            if (last) rubbed += Math.hypot(e.clientX - last[0], e.clientY - last[1]) / r.width;
            last = [e.clientX, e.clientY];
            if (rubbed > 1.6) box.classList.add("is-petted");
            clearTimeout(calm);
            calm = setTimeout(() => { rubbed = 0; last = null; box.classList.remove("is-petted"); }, 420);
        });

        let shut;
        return {
            talk() {
                box.classList.remove("is-petted");
                rubbed = 0;
                box.classList.add("is-talking");
                clearTimeout(shut);
                shut = setTimeout(() => box.classList.remove("is-talking"), 260);
                if (!still) box.animate([
                    { transform: "scale(1)" }, { transform: "scale(1.09, .88)", offset: 0.18 },
                    { transform: "scale(.94, 1.07)", offset: 0.42 }, { transform: "scale(1.03, .97)", offset: 0.68 }, { transform: "scale(1)" },
                ], { duration: 520, easing: "ease-out" });
            },
            // where things come out of its mouth, in window pixels
            mouth() {
                const r = box.getBoundingClientRect();
                return { x: r.left + r.width * 0.53, y: r.top + r.height * 0.46, w: r.width, h: r.height, box: r };
            },
        };
    }
    return { mount };
})();
