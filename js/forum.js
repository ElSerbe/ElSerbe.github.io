/* The news, as a forum of the early 2000s. The topics come from js/news.js.
   What you have read, and the style you choose, are remembered in your browser.

   Public API: Forum.show(id) shows a topic, or the list if there is no id */
window.Forum = (() => {
    "use strict";
    const root = document.getElementById("forum"), FACES = "img/itsyuri/emotes/";
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
    const links = (s) => esc(s).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${/^https/.test(u) ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`);
    const day = (d) => new Date(`${d}T12:00:00`).toLocaleDateString(T("en-GB", "es-ES"), { day: "numeric", month: "short", year: "numeric" });
    const store = {
        get(k, or) { try { return JSON.parse(localStorage.getItem(`elserbe-${k}`)) ?? or; } catch { return or; } },
        set(k, v) { try { localStorage.setItem(`elserbe-${k}`, JSON.stringify(v)); } catch { /* private window */ } }
    };

    /* ---------------- Topics that are not news ---------------- */

    const PASSWORDS = ["RAIN", "LLUVIA"];       // js/fuses.js hides the letters of one of them in About, depending on the language
    const LOCKED = {
        id: "do-not-open", forum: "The site", date: "2026-12-24", by: "The cat", title: T("do NOT open", "NO abrir"),
        text: T(["I said do not open.", "Fine. I found this under the sofa. It's not food, I checked."],
            ["He dicho que no abras.", "Vale. Encontré esto debajo del sofá. No es comida, lo he comprobado."])
    };
    const BASEMENT = {
        id: "basement", forum: "The basement", date: "2026-12-24", by: "The cat", title: T("so you fixed the light", "así que has arreglado la luz"),
        text: T(["Nobody comes down here. That was the good thing about it.", "Since you know how the fuse box works, you can choose the colour of the sign. The wire at the edge of the page is still there.", "Don't tell anyone. If they ask, it was the rain."],
            ["Aquí abajo no baja nadie. Eso era lo bueno.", "Como ya sabes cómo funciona la caja de fusibles, puedes elegir el color del letrero. El cable del borde de la página sigue ahí.", "No se lo digas a nadie. Si preguntan, fue la lluvia."])
    };
    const WHO = { Yuri: { rank: "Admin", face: "laugh" }, "The cat": { rank: T("Lives here", "Vive aquí"), face: "evil" } };
    const NAMES = { "The cat": T("The cat", "El gato") };
    const ROOMS = { Servers: T("Servers", "Servidores"), "The site": T("The site", "La web"), "The basement": T("The basement", "El sótano") };
    const name = (who) => NAMES[who] || who, room = (r) => ROOMS[r] || r;
    const MOODS = ["laugh", "poker", "angry", "crying", "facepalm", "evil", "pepe"];
    const STYLES = { neon: T("Neon", "Neón"), silver: T("Silver", "Plata"), red: T("Red", "Rojo") };

    let read = new Set(store.get("read", [])), style = store.get("style", "neon"), sort = { by: "date", up: false }, now = null, wrong = false;
    if (!STYLES[style]) style = "neon";

    const topics = () => [...NEWS, LOCKED, ...(Fuses.state.done ? [BASEMENT] : [])];
    const isShut = (t) => t === LOCKED && !Fuses.state.opened;
    const by = (t) => t.by || "Yuri";

    const folder = (t) => {
        const fresh = !read.has(t.id), shut = isShut(t);
        return `<svg class="folder${fresh ? " is-new" : ""}" viewBox="0 0 34 26" role="img" aria-label="${shut ? T("Locked", "Cerrado") : fresh ? T("Not read yet", "Sin leer") : T("Read", "Leído")}">
            <path d="M2 5h10l3 4h17v15H2z"/>${shut ? '<path class="lock" d="M13 15h8v6h-8zM14.5 15v-2a2.5 2.5 0 0 1 5 0v2"/>' : '<path class="lines" d="M8 14h18M8 18.500h12"/>'}</svg>`;
    };
    const arrow = (k) => (sort.by === k ? (sort.up ? " ▲" : " ▼") : "");
    const head = (k, text) => `<th scope="col" class="col-${k}" aria-sort="${sort.by === k ? (sort.up ? "ascending" : "descending") : "none"}"><button type="button" data-sort="${k}">${text}${arrow(k)}</button></th>`;

    function list() {
        const all = topics(), rooms = [...new Set(["Servers", ...all.map((t) => t.forum)])];
        const key = { title: (t) => t.title.toLowerCase(), by, date: (t) => t.date }[sort.by];
        const fresh = all.filter((t) => !read.has(t.id)).length;
        return `
        <p class="crumbs"><b>${T("ElSerbe forum", "Foro de ElSerbe")}</b></p>
        <table class="topics">
            <thead><tr><td></td>${head("title", T("Topic", "Tema"))}${head("by", T("Author", "Autor"))}${head("date", T("Posted", "Fecha"))}</tr></thead>
            ${rooms.map((r) => `
            <tbody>
                <tr class="room"><th colspan="4" scope="rowgroup">${esc(room(r))}</th></tr>
                ${all.filter((t) => t.forum === r).sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0) * (sort.up ? 1 : -1)).map((t) => `
                <tr class="topic${read.has(t.id) ? "" : " is-new"}">
                    <td class="col-icon">${folder(t)}</td>
                    <td class="col-title"><a href="#news-${t.id}">${esc(t.title)}</a></td>
                    <td class="col-by">${esc(name(by(t)))}</td>
                    <td class="col-date"><time datetime="${t.date}">${day(t.date)}</time></td>
                </tr>`).join("")}
            </tbody>`).join("")}
        </table>
        <div class="forum-foot">
            <p>${fresh ? `${T(`${fresh} ${fresh === 1 ? "topic" : "topics"} you haven't read.`, `${fresh} ${fresh === 1 ? "tema" : "temas"} sin leer.`)} <button type="button" class="as-link" data-read>${T("Mark all as read", "Marcar todo como leído")}</button>` : T("You have read everything. Go and play.", "Lo has leído todo. Ve a jugar.")}</p>
            <p>${T("Your rank:", "Tu rango:")} <b>${Fuses.state.done ? T("Electrician", "Electricista") : T("Guest", "Invitado")}</b></p>
            <label>${T("Style", "Estilo")} <select id="forum-style">${Object.entries(STYLES).map(([k, v]) => `<option value="${k}"${k === style ? " selected" : ""}>${v}</option>`).join("")}</select></label>
        </div>`;
    }

    function post(t) {
        const who = WHO[by(t)], all = topics().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)), i = all.indexOf(t), older = all[i + 1], newer = all[i - 1];
        const s = SERVERS.find((v) => v.game === t.game), a = s && s.addresses && s.addresses[0], count = topics().filter((v) => by(v) === by(t)).length;
        const body = isShut(t) ? `
            <form class="shut" id="shut">
                <label for="shut-word">${T("This topic is locked. Password:", "Este tema está cerrado. Contraseña:")}</label>
                <div><input id="shut-word" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12"><button class="old-btn">${T("Open", "Abrir")}</button></div>
                <p role="status">${wrong ? T("Wrong password.", "Contraseña incorrecta.") : ""}</p>
            </form>` : `
            ${t.text.map((p) => `<p>${links(p)}</p>`).join("")}
            ${t === LOCKED && !Fuses.state.got.topic ? `<button type="button" class="old-btn take" id="take"><svg class="fuse" aria-hidden="true"><use href="#fuse"/></svg>${T("Take the fuse", "Coger el fusible")}</button>` : ""}
            ${a ? `<p class="post-ip"><button class="copyable" type="button" data-copy="${esc(a.ip)}"><span>${esc(a.ip)}</span><span class="copyable-hint">${T("Copy", "Copiar")}</span></button>${a.connect ? ` <a class="old-btn" href="${esc(a.connect)}">${T("Connect", "Conectar")}</a>` : ""}</p>` : ""}`;
        return `
        <p class="crumbs"><a href="#news">${T("ElSerbe forum", "Foro de ElSerbe")}</a> » ${esc(room(t.forum))}</p>
        <article class="post">
            <h2>${esc(t.title)}</h2>
            <div class="post-who">
                <b>${esc(name(by(t)))}</b>
                <button type="button" class="face" data-face="${who.face}" aria-label="${T("Poke", "Pincha a")} ${esc(name(by(t)))}"><img src="${FACES}${who.face}.webp" alt="" width="96" height="96"></button>
                <span>${who.rank}</span><span>${T("Topics", "Temas")}: ${count}</span>
            </div>
            <div class="post-body"><p class="post-date">${T("Posted", "Publicado")}: <time datetime="${t.date}">${day(t.date)}</time></p>${body}</div>
        </article>
        <div class="forum-foot">
            <a class="old-btn" href="#news">${T("Back to the list", "Volver a la lista")}</a>
            <a class="old-btn" href="https://discord.gg/MtFMXUaAww" target="_blank" rel="noopener">${T("Reply on Discord", "Responder en Discord")}</a>
            <span class="turn">${newer ? `<a href="#news-${newer.id}">« ${T("Newer", "Más nuevo")}</a>` : ""} ${older ? `<a href="#news-${older.id}">${T("Older", "Más antiguo")} »</a>` : ""}</span>
        </div>`;
    }

    function draw() {
        const t = topics().find((v) => v.id === now);
        root.dataset.style = style;
        root.innerHTML = t ? post(t) : list();
        return t;
    }
    function show(id) {
        now = id || null; wrong = false;
        const t = topics().find((v) => v.id === now);
        if (t && !isShut(t)) { read.add(t.id); store.set("read", [...read]); }
        draw();
        Board.play((t && t.board) || (t ? [t.title.replace(/[^\p{L}\d .,!?:'&+/-]/gu, "")] : NEWS[0].board || [NEWS[0].title]));
        return t && t.title;
    }

    root.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.dataset.sort) {
            sort = { by: b.dataset.sort, up: sort.by === b.dataset.sort ? !sort.up : b.dataset.sort !== "date" };
            draw(); root.querySelector(`[data-sort="${sort.by}"]`).focus();
        } else if ("read" in b.dataset) {
            topics().filter((t) => !isShut(t)).forEach((t) => read.add(t.id)); read.add(LOCKED.id);
            store.set("read", [...read]); draw();
        } else if (b.dataset.face) {
            const next = MOODS[(MOODS.indexOf(b.dataset.face) + 1) % MOODS.length];
            b.dataset.face = next; b.firstElementChild.src = `${FACES}${next}.webp`;
            b.classList.remove("is-poked"); void b.offsetWidth; b.classList.add("is-poked");
        } else if (b.id === "take") Fuses.take("topic", b);
    });
    root.addEventListener("change", (e) => { if (e.target.id === "forum-style") { style = root.dataset.style = e.target.value; store.set("style", style); } });
    root.addEventListener("submit", (e) => {
        e.preventDefault();
        if (PASSWORDS.includes(root.querySelector("#shut-word").value.trim().toUpperCase())) { Fuses.open(); show(LOCKED.id); return; }
        wrong = true; draw(); root.querySelector("#shut-word").focus();
    });
    document.addEventListener("fuses", () => { if (root.offsetParent) draw(); });

    return { show, PASSWORDS };
})();
