/* The news, as a forum of the early 2000s. The topics come from js/news.js.
   What you have read, and the style you choose, are remembered in your browser.

   Public API: Forum.show(id) shows a topic, or the list if there is no id */
window.Forum = (() => {
    "use strict";
    const root = document.getElementById("forum"), FACES = "img/itsyuri/emotes/";
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
    const links = (s) => esc(s).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${/^https/.test(u) ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`);
    const day = (d) => new Date(`${d}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    const store = {
        get(k, or) { try { return JSON.parse(localStorage.getItem(`elserbe-${k}`)) ?? or; } catch { return or; } },
        set(k, v) { try { localStorage.setItem(`elserbe-${k}`, JSON.stringify(v)); } catch { /* private window */ } }
    };

    /* ---------------- Topics that are not news ---------------- */

    const PASSWORD = "RAIN";                    // js/fuses.js hides these letters in About
    const LOCKED = {
        id: "do-not-open", forum: "The site", date: "2026-12-24", by: "The cat", title: "do NOT open",
        text: ["I said do not open.", "Fine. I found this under the sofa. It's not food, I checked."]
    };
    const BASEMENT = {
        id: "basement", forum: "The basement", date: "2026-12-24", by: "The cat", title: "so you fixed the light",
        text: ["Nobody comes down here. That was the good thing about it.", "Since you know how the fuse box works, you can choose the colour of the sign. The wire at the edge of the page is still there.", "Don't tell anyone. If they ask, it was the rain."]
    };
    const WHO = { Yuri: { rank: "Admin", face: "laugh" }, "The cat": { rank: "Lives here", face: "evil" } };
    const MOODS = ["laugh", "poker", "angry", "crying", "facepalm", "evil", "pepe"];
    const STYLES = { neon: "Neon", silver: "Silver", red: "Red" };

    let read = new Set(store.get("read", [])), style = store.get("style", "neon"), sort = { by: "date", up: false }, now = null, wrong = false;
    if (!STYLES[style]) style = "neon";

    const topics = () => [...NEWS, LOCKED, ...(Fuses.state.done ? [BASEMENT] : [])];
    const isShut = (t) => t === LOCKED && !Fuses.state.opened;
    const by = (t) => t.by || "Yuri";

    const folder = (t) => {
        const fresh = !read.has(t.id), shut = isShut(t);
        return `<svg class="folder${fresh ? " is-new" : ""}" viewBox="0 0 34 26" role="img" aria-label="${shut ? "Locked" : fresh ? "Not read yet" : "Read"}">
            <path d="M2 5h10l3 4h17v15H2z"/>${shut ? '<path class="lock" d="M13 15h8v6h-8zM14.5 15v-2a2.5 2.5 0 0 1 5 0v2"/>' : '<path class="lines" d="M8 14h18M8 18.500h12"/>'}</svg>`;
    };
    const arrow = (k) => (sort.by === k ? (sort.up ? " ▲" : " ▼") : "");
    const head = (k, text) => `<th scope="col" class="col-${k}" aria-sort="${sort.by === k ? (sort.up ? "ascending" : "descending") : "none"}"><button type="button" data-sort="${k}">${text}${arrow(k)}</button></th>`;

    function list() {
        const all = topics(), rooms = [...new Set(["Servers", ...all.map((t) => t.forum)])];
        const key = { title: (t) => t.title.toLowerCase(), by, date: (t) => t.date }[sort.by];
        const fresh = all.filter((t) => !read.has(t.id)).length;
        return `
        <p class="crumbs"><b>ElSerbe forum</b></p>
        <table class="topics">
            <thead><tr><td></td>${head("title", "Topic")}${head("by", "Author")}${head("date", "Posted")}</tr></thead>
            ${rooms.map((r) => `
            <tbody>
                <tr class="room"><th colspan="4" scope="rowgroup">${esc(r)}</th></tr>
                ${all.filter((t) => t.forum === r).sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0) * (sort.up ? 1 : -1)).map((t) => `
                <tr class="topic${read.has(t.id) ? "" : " is-new"}">
                    <td class="col-icon">${folder(t)}</td>
                    <td class="col-title"><a href="#news-${t.id}">${esc(t.title)}</a></td>
                    <td class="col-by">${esc(by(t))}</td>
                    <td class="col-date"><time datetime="${t.date}">${day(t.date)}</time></td>
                </tr>`).join("")}
            </tbody>`).join("")}
        </table>
        <div class="forum-foot">
            <p>${fresh ? `${fresh} ${fresh === 1 ? "topic" : "topics"} you haven't read. <button type="button" class="as-link" data-read>Mark all as read</button>` : "You have read everything. Go and play."}</p>
            <p>Your rank: <b>${Fuses.state.done ? "Electrician" : "Guest"}</b></p>
            <label>Style <select id="forum-style">${Object.entries(STYLES).map(([k, v]) => `<option value="${k}"${k === style ? " selected" : ""}>${v}</option>`).join("")}</select></label>
        </div>`;
    }

    function post(t) {
        const who = WHO[by(t)], all = topics().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)), i = all.indexOf(t), older = all[i + 1], newer = all[i - 1];
        const s = SERVERS.find((v) => v.game === t.game), a = s && s.addresses && s.addresses[0], count = topics().filter((v) => by(v) === by(t)).length;
        const body = isShut(t) ? `
            <form class="shut" id="shut">
                <label for="shut-word">This topic is locked. Password:</label>
                <div><input id="shut-word" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12"><button class="old-btn">Open</button></div>
                <p role="status">${wrong ? "Wrong password." : ""}</p>
            </form>` : `
            ${t.text.map((p) => `<p>${links(p)}</p>`).join("")}
            ${t === LOCKED && !Fuses.state.got.topic ? `<button type="button" class="old-btn take" id="take"><svg class="fuse" aria-hidden="true"><use href="#fuse"/></svg>Take the fuse</button>` : ""}
            ${a ? `<p class="post-ip"><button class="copyable" type="button" data-copy="${esc(a.ip)}"><span>${esc(a.ip)}</span><span class="copyable-hint">Copy</span></button>${a.connect ? ` <a class="old-btn" href="${esc(a.connect)}">Connect</a>` : ""}</p>` : ""}`;
        return `
        <p class="crumbs"><a href="#news">ElSerbe forum</a> » ${esc(t.forum)}</p>
        <article class="post">
            <h2>${esc(t.title)}</h2>
            <div class="post-who">
                <b>${esc(by(t))}</b>
                <button type="button" class="face" data-face="${who.face}" aria-label="Poke ${esc(by(t))}"><img src="${FACES}${who.face}.webp" alt="" width="96" height="96"></button>
                <span>${who.rank}</span><span>Topics: ${count}</span>
            </div>
            <div class="post-body"><p class="post-date">Posted: <time datetime="${t.date}">${day(t.date)}</time></p>${body}</div>
        </article>
        <div class="forum-foot">
            <a class="old-btn" href="#news">Back to the list</a>
            <a class="old-btn" href="https://discord.gg/MtFMXUaAww" target="_blank" rel="noopener">Reply on Discord</a>
            <span class="turn">${newer ? `<a href="#news-${newer.id}">« Newer</a>` : ""} ${older ? `<a href="#news-${older.id}">Older »</a>` : ""}</span>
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
        Board.play((t && t.board) || (t ? [t.title.replace(/[^\w .,!?:'&+/-]/g, "")] : NEWS[0].board || [NEWS[0].title]));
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
        if (root.querySelector("#shut-word").value.trim().toUpperCase() === PASSWORD) { Fuses.open(); show(LOCKED.id); return; }
        wrong = true; draw(); root.querySelector("#shut-word").focus();
    });
    document.addEventListener("fuses", () => { if (root.offsetParent) draw(); });

    return { show, PASSWORD };
})();
