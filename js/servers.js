/* SERVER LIST: edit this file to add, change or remove servers.

   status      "online", "backup" or "offline"
   art         wide picture
   focus       optional, which part of the picture to show: "left% top%"
   addresses   one entry per server (offline ones don't need any):
                 label    name shown above the address
                 ip       address people copy
                 connect  optional link that opens the game directly
   note        optional message. Text in two languages: T("English", "Español")
   links       optional extra links
   store       Steam page */

window.SERVERS = [
    {
        game: "Abiotic Factor",
        status: "online",
        art: "https://cdn.akamai.steamstatic.com/steam/apps/427410/library_hero.jpg",
        addresses: [
            { label: "(ElSerbe) PvE Abiotic Factor Coop X2 xp hard mode", ip: "45.13.225.83:7777" }
        ],
        store: "https://store.steampowered.com/app/427410/Abiotic_Factor/"
    },
    {
        game: "Sven Co-op",
        status: "online",
        art: "https://cdn.akamai.steamstatic.com/steam/apps/225840/library_hero.jpg",
        addresses: [
            { label: "[EU] ElSerbe Sven Serbe Backup", ip: "45.13.225.83:55555", connect: "steam://connect/45.13.225.83:55555" }
        ],
        note: T("The original server and all its content were deleted when I couldn't pay for it. This is the new one: it now has new scripts, and much of the content is back. - Yuri",
            "El servidor original y todo su contenido se borraron cuando no pude pagarlo. Este es el nuevo: ahora tiene scripts nuevos, y ha vuelto gran parte del contenido. - Yuri"),
        store: "https://store.steampowered.com/app/225840/Sven_Coop/"
    },
    {
        game: "DOOM II",
        status: "online",
        art: "https://cdn.akamai.steamstatic.com/steam/apps/2280/library_hero.jpg",
        addresses: [
            { label: "ElSerbe Old time Classics - Complex Doom Invasion", ip: "104.194.11.54:10729", connect: "zandronum://104.194.11.54:10729" },
            { label: "[ElSerbe] Classics Brutal Doom with E-Day", ip: "104.194.11.54:10832", connect: "zandronum://104.194.11.54:10832" }
        ],
        links: [
            { label: T("How to set it up / download", "Cómo instalarlo / descargar"), url: "https://yurisvault.blogspot.com/2023/02/doom-ii.html" }
        ],
        store: "https://store.steampowered.com/app/2280/"
    },

    { game: "Unturned", status: "offline", art: "https://cdn.akamai.steamstatic.com/steam/apps/304930/library_hero.jpg", store: "https://store.steampowered.com/app/304930/Unturned/" },
    { game: "Conan", status: "offline", art: "https://cdn.akamai.steamstatic.com/steam/apps/440900/library_hero.jpg", store: "https://store.steampowered.com/app/440900/Conan_Exiles/" },
    { game: "Gmod", status: "offline", art: "https://cdn.akamai.steamstatic.com/steam/apps/4000/library_hero.jpg", store: "https://store.steampowered.com/app/4000/Garrys_Mod/" },
    { game: "Rust", status: "offline", art: "https://cdn.akamai.steamstatic.com/steam/apps/252490/library_hero.jpg", store: "https://store.steampowered.com/app/252490/Rust/" }
];
