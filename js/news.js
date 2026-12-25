/* NEWS: edit this file to add topics to the forum. The newest one goes first.

   id       short name for the link: elserbe.com/#news-<id>. Never repeat one
   forum    "Servers" or "The site"
   date     year-month-day
   game     optional. If it is the name of a server in js/servers.js, its address appears under the text
   title    the topic
   board    optional, what the big board shows, one screen after another.
            Short: capital letters, numbers and . , ! ? : ' - & + /
   text     one entry per paragraph. Links: [text](address) */

window.NEWS = [
    {
        id: "sven-scripts",
        forum: "Servers",
        date: "2026-12-24",
        game: "Sven Co-op",
        title: "Sven Co-op: new scripts, and much of the content is back",
        board: ["SVEN CO-OP", "NEW SCRIPTS!", "THE CONTENT IS BACK", "COME AND PLAY"],
        text: [
            "New scripts have been added to the Sven Co-op server, and a large part of the content that was lost with the old one has returned.",
            "If you stopped playing when it went down, this is a good moment to come back. Copy the address, bring some friends and see what's new."
        ]
    },
    {
        id: "new-site",
        forum: "The site",
        date: "2026-12-24",
        title: "The site has a new look",
        board: ["NEW SITE", "MIND THE WIRES"],
        text: [
            "The whole site has been made again. The neon sign bends if you touch it, the servers have their own page, and the news live here now.",
            "[ItsYuri](itsyuri.html) and [Counter-Strike Nexon: Revived](nexon-revived.html) have a page each. The two signs hanging on the front page take you there."
        ]
    },
    {
        id: "unturned-and-sven",
        forum: "Servers",
        date: "2026-05-02",
        title: "Unturned and Sven Co-op servers updated",
        text: ["The Unturned and Sven Co-op servers have been updated. The addresses that work today are always in [Servers](#servers)."]
    },
    {
        id: "rework",
        forum: "The site",
        date: "2026-04-22",
        title: "Big rework of the site",
        text: ["The site was reworked from top to bottom. Not for the last time."]
    },
    {
        id: "server-list",
        forum: "Servers",
        date: "2025-10-31",
        title: "Server list updated",
        text: ["The server list was updated. The addresses that work today are always in [Servers](#servers)."]
    },
    {
        id: "discord-link",
        forum: "The site",
        date: "2025-05-03",
        title: "Discord link fixed",
        text: ["The invite to Discord was broken. Now it works: [come in](https://discord.gg/MtFMXUaAww)."]
    },
    {
        id: "hello",
        forum: "The site",
        date: "2025-04-21",
        title: "The site is online",
        text: ["The ElSerbe site goes online."]
    }
];
