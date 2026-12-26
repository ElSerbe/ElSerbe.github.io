/* NEWS: edit this file to add topics to the forum. The newest one goes first.

   id       short name for the link: elserbe.com/#news-<id>. Never repeat one
   forum    "Servers" or "The site" (the forum shows them in Spanish too)
   date     year-month-day
   game     optional. If it is the name of a server in js/servers.js, its address appears under the text
   title    the topic
   board    optional, what the big board shows, one screen after another.
            Short: capital letters, numbers and . , ! ? : ' - & + /
   text     one entry per paragraph. Links: [text](address)

   Title, board and text in two languages: T("English", "Español"). The board has no accents: write them without */

window.NEWS = [
    {
        id: "sven-scripts",
        forum: "Servers",
        date: "2026-12-24",
        game: "Sven Co-op",
        title: T("Sven Co-op: new scripts, and much of the content is back", "Sven Co-op: scripts nuevos, y ha vuelto gran parte del contenido"),
        board: T(["SVEN CO-OP", "NEW SCRIPTS!", "THE CONTENT IS BACK", "COME AND PLAY"], ["SVEN CO-OP", "SCRIPTS NUEVOS!", "EL CONTENIDO HA VUELTO", "VEN A JUGAR"]),
        text: T([
            "New scripts have been added to the Sven Co-op server, and a large part of the content that was lost with the old one has returned.",
            "If you stopped playing when it went down, this is a good moment to come back. Copy the address, bring some friends and see what's new."
        ], [
            "El servidor de Sven Co-op tiene scripts nuevos, y ha vuelto gran parte del contenido que se perdió con el antiguo.",
            "Si dejaste de jugar cuando se cayó, es un buen momento para volver. Copia la dirección, trae a unos amigos y mira lo que hay de nuevo."
        ])
    },
    {
        id: "new-site",
        forum: "The site",
        date: "2026-12-24",
        title: T("The site has a new look", "La web estrena aspecto"),
        board: T(["NEW SITE", "MIND THE WIRES"], ["WEB NUEVA", "CUIDADO CON LOS CABLES"]),
        text: T([
            "The whole site has been made again. The neon sign bends if you touch it, the servers have their own page, and the news live here now.",
            "[ItsYuri](itsyuri.html) and [Counter-Strike Nexon: Revived](nexon-revived.html) have a page each. The two signs hanging on the front page take you there."
        ], [
            "Toda la web se ha hecho de nuevo. El letrero de neón se dobla si lo tocas, los servidores tienen su propia página y las noticias viven aquí ahora.",
            "[ItsYuri](itsyuri.html) y [Counter-Strike Nexon: Revived](nexon-revived.html) tienen una página cada uno. Los dos letreros que cuelgan en la portada te llevan allí."
        ])
    },
    {
        id: "unturned-and-sven",
        forum: "Servers",
        date: "2026-05-02",
        title: T("Unturned and Sven Co-op servers updated", "Servidores de Unturned y Sven Co-op actualizados"),
        text: T(["The Unturned and Sven Co-op servers have been updated. The addresses that work today are always in [Servers](#servers)."],
            ["Los servidores de Unturned y Sven Co-op se han actualizado. Las direcciones que funcionan hoy están siempre en [Servidores](#servers)."])
    },
    {
        id: "rework",
        forum: "The site",
        date: "2026-04-22",
        title: T("Big rework of the site", "Gran cambio en la web"),
        text: T(["The site was reworked from top to bottom. Not for the last time."], ["La web se rehízo de arriba abajo. No por última vez."])
    },
    {
        id: "server-list",
        forum: "Servers",
        date: "2025-10-31",
        title: T("Server list updated", "Lista de servidores actualizada"),
        text: T(["The server list was updated. The addresses that work today are always in [Servers](#servers)."],
            ["La lista de servidores se ha actualizado. Las direcciones que funcionan hoy están siempre en [Servidores](#servers)."])
    },
    {
        id: "discord-link",
        forum: "The site",
        date: "2025-05-03",
        title: T("Discord link fixed", "Enlace de Discord arreglado"),
        text: T(["The invite to Discord was broken. Now it works: [come in](https://discord.gg/MtFMXUaAww)."],
            ["La invitación a Discord estaba rota. Ya funciona: [entra](https://discord.gg/MtFMXUaAww)."])
    },
    {
        id: "hello",
        forum: "The site",
        date: "2025-04-21",
        title: T("The site is online", "La web ya está en línea"),
        text: T(["The ElSerbe site goes online."], ["La web de ElSerbe ya está en línea."])
    }
];
