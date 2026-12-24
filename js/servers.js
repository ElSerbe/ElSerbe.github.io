/* SERVER LIST: edit this file to add, change or remove servers.

   status      "online", "backup" or "offline"
   art         wide picture for the panel (offline servers don't need one)
   focus       optional, which part of the picture to show: "left% top%"
   zoom        optional, 1 = whole picture, 1.3 = closer
   addresses   one entry per server:
                 label    name shown above the address
                 ip       address people copy
                 connect  optional link that opens the game directly
   note        optional message shown inside the panel
   links       optional extra links
   store       Steam page */

window.SERVERS = [
    {
        game: "Abiotic Factor",
        status: "online",
        art: "https://cdn.akamai.steamstatic.com/steam/apps/427410/library_hero.jpg",
        focus: "4% 40%",
        addresses: [
            { label: "(ElSerbe) PvE Abiotic Factor Coop X2 xp hard mode", ip: "45.13.225.83:7777" }
        ],
        store: "https://store.steampowered.com/app/427410/Abiotic_Factor/"
    },
    {
        game: "Sven Co-op",
        status: "backup",
        art: "https://cdn.akamai.steamstatic.com/steam/apps/225840/library_hero.jpg",
        focus: "30% 50%",
        addresses: [
            { label: "[EU] ElSerbe Sven Serbe Backup", ip: "45.13.225.83:55555", connect: "steam://connect/45.13.225.83:55555" }
        ],
        note: "I was unable to pay the costs of the original server, and all its content was deleted as a consequence. I have uploaded a new one but with less than 20% of the base content. Not even my custom scripts or anything are there. Hopefully at some point I can remake them, for now the \"backup\" remains. Sorry for the inconvenience - Yuri",
        store: "https://store.steampowered.com/app/225840/Sven_Coop/"
    },
    {
        game: "DOOM II",
        status: "online",
        art: "https://cdn.akamai.steamstatic.com/steam/apps/2280/library_hero.jpg",
        focus: "92% 30%",
        zoom: 1.85,
        addresses: [
            { label: "ElSerbe Old time Classics - Complex Doom Invasion", ip: "104.194.11.54:10729", connect: "zandronum://104.194.11.54:10729" },
            { label: "[ElSerbe] Classics Brutal Doom with E-Day", ip: "104.194.11.54:10832", connect: "zandronum://104.194.11.54:10832" }
        ],
        links: [
            { label: "How to set it up / download", url: "https://yurisvault.blogspot.com/2023/02/doom-ii.html" }
        ],
        store: "https://store.steampowered.com/app/2280/"
    },

    { game: "Unturned", status: "offline", store: "https://store.steampowered.com/app/304930/Unturned/" },
    { game: "Conan", status: "offline", store: "https://store.steampowered.com/app/440900/Conan_Exiles/" },
    { game: "Gmod", status: "offline", store: "https://store.steampowered.com/app/4000/Garrys_Mod/" },
    { game: "Rust", status: "offline", store: "https://store.steampowered.com/app/252490/Rust/" }
];
