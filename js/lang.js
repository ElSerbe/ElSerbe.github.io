/* The language of the site: English or Spanish.
   The first visit follows the language of the browser. The button with data-lang changes it, and that is remembered.
   Changing it loads the page again, so everything is written once, in the right language.

   It goes before every other script of the page. The text of the pages is translated here (ES, below);
   what the scripts write, with T("English", "Español"). */
(() => {
    "use strict";

    let lang = null;
    try { lang = localStorage.getItem("elserbe-lang"); } catch { /* private window */ }
    if (lang !== "en" && lang !== "es") lang = /^es\b/i.test(navigator.language || "") ? "es" : "en";
    window.LANG = lang;
    window.T = (en, es) => (lang === "es" && es != null ? es : en);
    document.documentElement.lang = lang;

    /* ================= Edit here: the Spanish of the pages. The English text, as it is in the page, and its Spanish ================= */

    const ES = {
        /* ---------- Shared ---------- */
        "Copy": "Copiar",
        "Open": "Abrir",
        "Close": "Cerrar",

        /* ---------- ElSerbe (index.html) ---------- */
        "A community for unique gaming experiences, usually not the most mainstream ones, but definitely special. Game servers, Discord and more.":
            "Una comunidad de experiencias de juego únicas: normalmente no las más populares, pero sin duda especiales. Servidores, Discord y más.",
        "Unique gaming experiences, usually not the most mainstream ones, but definitely special.":
            "Experiencias de juego únicas: normalmente no las más populares, pero sin duda especiales.",
        "More by Yuri": "Más de Yuri",
        "Sections": "Secciones",
        "Servers": "Servidores",
        "News": "Noticias",
        "About": "Info",
        "Go home": "Ir al inicio",
        "Links": "Enlaces",
        "Donate": "Donar",
        "Home": "Inicio",
        "Here you'll find all the server IP addresses and their status. They're also on": "Aquí tienes las direcciones IP de todos los servidores y su estado. También están en",
        "Discord!": "Discord",
        "Hello and welcome to the ElSerbe community!": "¡Hola! Te doy la bienvenida a la comunidad de ElSerbe.",
        "This is a community I created for people to enjoy unique gaming experiences, usually not the most mainstream ones, but definitely special.":
            "Es una comunidad que creé para que la gente disfrute de experiencias de juego únicas: normalmente no las más populares, pero sin duda especiales.",
        "We have a": "Tenemos un",
        "Discord server": "servidor de Discord",
        "to chat about them!": "para hablar de ellas.",
        "About me": "Sobre mí",
        "Hi, I'm": "Hola, soy",
        ", a passionate gamer and all-around art enthusiast. I work as a freelance Level Designer, 3D design, and occasionally as an IT technician.":
            ". Me apasionan los videojuegos y el arte en todas sus formas. Trabajo como Level Designer freelance, en diseño 3D y, de vez en cuando, como técnico informático.",
        "I founded the ElSerbe community because what I love most about gaming is sharing the experience with others. In my philosophy, playing with someone, whether cooperatively or competitively, makes any game infinitely better, as it becomes a shared journey of perspectives.":
            "Fundé la comunidad de ElSerbe porque lo que más me gusta de los videojuegos es compartir la experiencia con otras personas. Para mí, jugar con alguien, en cooperativo o en competitivo, hace que cualquier juego sea infinitamente mejor, porque se convierte en un viaje compartido de perspectivas.",
        "If you'd like to check out my work, you can visit my": "Si quieres ver mi trabajo, puedes visitar mis páginas de",
        "and": "y",
        "pages, though many of my projects are private or unfinished. I hope to muster the willpower to complete them someday! It's a struggle due to personal circumstances, but gaming is a passion I'll never stop pursuing.":
            ", aunque muchos de mis proyectos son privados o están sin terminar. ¡Espero reunir la fuerza de voluntad para acabarlos algún día! Me cuesta por circunstancias personales, pero los videojuegos son una pasión que nunca dejaré de perseguir.",
        "If you've read this far, know that you have my deepest respect. Thank you for being part of this community! I'd be eternally grateful":
            "Si has leído hasta aquí, que sepas que tienes todo mi respeto. ¡Gracias por formar parte de esta comunidad! Te lo agradecería eternamente",
        "if you could support me to help cover server costs or even just keep me fed": "si pudieras apoyarme para ayudar a pagar los servidores, o aunque solo sea para que pueda comer",
        ". Thank you so much!": ". ¡Muchísimas gracias!",
        "If you'd like to contact me via email or for business inquiries, please message me at:": "Si quieres contactarme por correo o para temas de trabajo, escríbeme a:",
        "Play music": "Poner la música",
        "Play": "Reproducir",
        "Fuse box": "Caja de fusibles",
        "Push the fuse": "Empuja el fusible",
        "A cat's paw": "La pata de un gato",
        "A bare wire": "Un cable pelado",

        /* ---------- ItsYuri (itsyuri.html) ---------- */
        "ItsYuri, freelance level designer and 3D artist. Maps, mods and bots with more than 170,000 subscriptions on Steam. Available for projects.":
            "ItsYuri, level designer y artista 3D freelance. Mapas, mods y bots con más de 170.000 suscripciones en Steam. Disponible para proyectos.",
        "Freelance level designer and 3D artist. See my work or write to me.": "Level designer y artista 3D freelance. Mira mi trabajo o escríbeme.",
        "Music: Underwater Sun by Sidewalks and Skeletons": "Música: Underwater Sun, de Sidewalks and Skeletons",
        "Poke the cat": "Pincha al gato",
        "Select": "Elegir",
        "Hi, I'm Yuri, a freelance level designer and 3D artist. I make maps, mods and bots for the games I love, and I run the":
            "Hola, soy Yuri, level designer y artista 3D freelance. Hago mapas, mods y bots para los juegos que me encantan, y llevo los",
        "ElSerbe servers": "servidores de ElSerbe",
        "Main menu": "Menú principal",
        "My work": "Mi trabajo",
        "Things people actually play: more than": "Cosas a las que la gente juega de verdad: más de",
        "170,000": "170.000",
        "subscriptions on the Steam Workshop and": "suscripciones en Steam Workshop y",
        "30,000": "30.000",
        "downloads on mod.io.": "descargas en mod.io.",
        "A survival horror map for Garry's Mod, alone or in co-op. One night of bad luck, you crash in the middle of nowhere and have to find help. A passion project that took me many months.":
            "Un mapa de survival horror para Garry's Mod, en solitario o en cooperativo. Una noche de mala suerte, te estrellas en mitad de la nada y tienes que encontrar ayuda. Un proyecto hecho con pasión que me llevó muchos meses.",
        "49,000+ subscriptions": "49.000+ suscripciones",
        "See it on Steam": "Verlo en Steam",
        "Go deeper": "Ir más adentro",
        "High Rise on Steam": "High Rise en Steam",
        "Sunny rooftops of a city seen from above": "Azoteas soleadas de una ciudad vistas desde arriba",
        "A parkour map for Garry's Mod: from rooftop to rooftop across a city, all the way to the end. See watermelons? Throw them off the roof!":
            "Un mapa de parkour para Garry's Mod: de azotea en azotea por una ciudad, hasta el final. ¿Ves sandías? ¡Tíralas desde el tejado!",
        "Pistol Whip levels": "Niveles de Pistol Whip",
        "Custom levels for the VR shooter where everything moves to the beat.": "Niveles hechos por mí para el shooter de realidad virtual en el que todo se mueve al ritmo.",
        "14,000+ downloads": "14.000+ descargas",
        "7,000+ downloads": "7.000+ descargas",
        "5,000+ downloads": "5.000+ descargas",
        "3,000+ downloads": "3.000+ descargas",
        "1,000+ downloads": "1.000+ descargas",
        "Mods and bots": "Mods y bots",
        "The cat": "El gato",
        "Pull the cat's face": "Estira la cara del gato",
        "Grab an ear, a cheek, the headphones, whatever you like.": "Coge una oreja, un moflete, los cascos, lo que quieras.",
        "Cat sounds on": "Sonidos del gato: sí",
        "Got a project?": "¿Tienes un proyecto?",
        "I work freelance on level design, 3D and mods, for studios, servers and creators. Tell me what you have in mind, in English or in Spanish.":
            "Trabajo como freelance en level design, 3D y mods, para estudios, servidores y creadores. Cuéntame qué tienes en mente, en inglés o en español.",
        "Elsewhere": "En otros sitios",
        "Thank you": "Gracias",
        "Thanks to everyone who supports me on Patreon. Without you I would be nothing.": "Gracias a todas las personas que me apoyan en Patreon. Sin vosotros no sería nada.",
        "Thank you for trusting me, and for wanting to help me carry on with projects that create experiences for thousands of people.":
            "Gracias por confiar en mí y por querer ayudarme a seguir con los proyectos que crean experiencias para miles de personas.",
        "The people who support me": "Las personas que me apoyan",
        "Support me on Patreon": "Apóyame en Patreon",
        "A cat, fast asleep. See what it is dreaming": "Un gato profundamente dormido. Mira lo que está soñando",
        "Shh. It\u2019s dreaming.": "Shh. Está soñando.",
        "The dream of the cat": "El sueño del gato",
        "Sackboy, sitting on the moon. Listen to him": "Sackboy, sentado en la luna. Escúchalo",
        "The princess, next to him. Listen to her": "La princesa, a su lado. Escúchala",
        "Wake up": "Despertar",
        "Sound on": "Con sonido",

        /* ---------- Counter-Strike Nexon: Revived (nexon-revived.html) ---------- */
        "Play Counter-Strike Nexon: Zombies offline on your own PC, with bots in every mode, or online with friends. Free launcher.":
            "Juega a Counter-Strike Nexon: Zombies sin conexión en tu PC, con bots en todos los modos, o en línea con tus amigos. Launcher gratis.",
        "Counter-Strike Nexon: Zombies, offline on your own PC, with bots in every mode.": "Counter-Strike Nexon: Zombies, sin conexión en tu PC, con bots en todos los modos.",
        "Site": "Web",
        "Counter-Strike Nexon: Zombies on your own PC, offline, against bots that play every mode. Or online, with your friends.":
            "Counter-Strike Nexon: Zombies en tu propio PC, sin conexión, contra bots que juegan a todos los modos. O en línea, con tus amigos.",
        "Download the launcher": "Descargar el launcher",
        "Free, for Windows. Works on Steam Deck too.": "Gratis, para Windows. También funciona en Steam Deck.",
        "Shut down, then brought back": "Lo cerraron, y volvió",
        "On September 30, 2026, Nexon closed the game for most of the world. This is what came next.": "El 30 de septiembre de 2026, Nexon cerró el juego en casi todo el mundo. Esto es lo que vino después.",
        "Play the video, 4 minutes 26 seconds": "Ver el vídeo, 4 minutos y 26 segundos",
        "How Nexon killed Counter-Strike Nexon": "Cómo Nexon mató a Counter-Strike Nexon",
        "The launcher": "El launcher",
        "A rebuilt shop with no real money": "Una tienda rehecha, sin dinero real",
        "Missions, medals and the bot panel": "Misiones, medallas y el panel de bots",
        "Weapon filters": "Filtros de armas",
        "Bots in almost every mode": "Bots en casi todos los modos",
        "Online with friends through Steam": "En línea con amigos a través de Steam",
        "Bots that know what they're doing": "Bots que saben lo que hacen",
        "Each mode has its own AI. They hunt, hide, hold positions and play football.": "Cada modo tiene su propia IA. Cazan, se esconden, defienden posiciones y juegan al fútbol.",
        "Pictures of the game": "Imágenes del juego",
        "Two zombies running down a dark street towards a golden crossbow": "Dos zombis corriendo por una calle oscura hacia una ballesta dorada",
        "A zombie's claw reaching for a player with a riot shield in Dust": "La garra de un zombi intentando alcanzar a un jugador con un escudo antidisturbios en Dust",
        "Two enemies in a snowy container yard under a green aurora": "Dos enemigos en un patio de contenedores nevado, bajo una aurora verde",
        "A zombie up close, hit by a crossbow with golden wings": "Un zombi de cerca, alcanzado por una ballesta con alas doradas",
        "Zombies coming through Dust at night": "Zombis atravesando Dust de noche",
        "Background": "Fondo",
        "Make your crosshair": "Crea tu mira",
        "Shoot at the picture to try it, then take it into the game: in the launcher, open More > Crosshair and camera and press Paste.":
            "Dispara a la imagen para probarla y luego llévala al juego: en el launcher, abre More > Crosshair and camera y pulsa Paste.",
        "Length": "Longitud",
        "Thickness": "Grosor",
        "Gap": "Separación",
        "Colour": "Color",
        "Dot": "Punto",
        "T shape": "Forma de T",
        "Outline": "Contorno",
        "Crosshair code": "Código de la mira",
        "You can paste a Counter-Strike code here too.": "También puedes pegar aquí un código de Counter-Strike.",
        "There's a lot in here": "Aquí dentro hay mucho",
        "Play with friends": "Juega con amigos",
        "Rooms, friends list and chat through Steam, with any Steam account.": "Salas, lista de amigos y chat a través de Steam, con cualquier cuenta de Steam.",
        "Maps, weapons, characters and music from other players on": "Mapas, armas, personajes y música de otros jugadores en",
        ", installed from the launcher. Or": ", que se instalan desde el launcher. O",
        "make your own": "haz los tuyos",
        "Build maps inside the game and share them with a short code.": "Construye mapas dentro del juego y compártelos con un código corto.",
        "Counter-Strike 1.6 maps": "Mapas de Counter-Strike 1.6",
        "Drop one in, make its navigation mesh in the editor and the bots will play it.": "Mete uno, crea su malla de navegación en el editor y los bots lo jugarán.",
        "Your progress": "Tu progreso",
        "Shop, inventory, missions, medals and crafting. Save it all to one file and take it to another PC.": "Tienda, inventario, misiones, medallas y crafteo. Guárdalo todo en un archivo y llévatelo a otro PC.",
        "Always reversible": "Siempre se puede deshacer",
        "The launcher keeps a copy of every game file it changes, and one button puts the original back.": "El launcher guarda una copia de cada archivo del juego que cambia, y con un botón vuelve a poner el original.",
        "How to start": "Cómo empezar",
        "Download the launcher.": "Descarga el launcher.",
        "Put it in a folder of its own. If Windows warns you, choose More info > Run anyway: it's new and isn't signed yet.":
            "Ponlo en una carpeta para él solo. Si Windows te avisa, elige Más información > Ejecutar de todas formas: es nuevo y todavía no está firmado.",
        "Press Install.": "Pulsa Install.",
        "It finds your game, or gets it for you if you don't have it.": "Encuentra tu juego, o te lo consigue si no lo tienes.",
        "Press Play.": "Pulsa Play.",
        "The first time, Windows asks for administrator rights. That's what keeps the game on your PC. Updates install by themselves.":
            "La primera vez, Windows te pide permisos de administrador. Es lo que mantiene el juego en tu PC. Las actualizaciones se instalan solas.",
        "Linux and Steam Deck": "Linux y Steam Deck",
        "Source code": "Código fuente",
        "Made by ItsYuri": "Hecho por ItsYuri",
        "A fan project, not connected with Nexon or Valve. The game isn't included; its pictures belong to their owners. If you like it, you can":
            "Un proyecto de fans, sin relación con Nexon ni con Valve. El juego no está incluido; sus imágenes son de sus dueños. Si te gusta, puedes",
        "support it on Patreon": "apoyarlo en Patreon",
        ". The music is the lobby of Counter-Strike Online, by Koo Ja Wan.": ". La música es la del lobby de Counter-Strike Online, de Koo Ja Wan.",
        "Music: Counter-Strike Online, the lobby": "Música: Counter-Strike Online, el lobby"
    };

    /* ============================================= */

    if (lang === "es") {
        const key = (s) => s.replace(/\s+/g, " ").trim();
        const say = (s) => ES[key(s)];
        const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
            acceptNode: (n) => (n.parentNode.closest("script, style") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
        });
        const texts = [];
        while (walk.nextNode()) texts.push(walk.currentNode);
        for (const n of texts) {
            const es = say(n.data);
            if (es != null) n.data = (/^[,.;:]/.test(es) ? "" : n.data.match(/^\s*/)[0]) + es + n.data.match(/\s*$/)[0];
        }
        for (const el of document.querySelectorAll("[aria-label], [title], [alt]")) {
            for (const a of ["aria-label", "title", "alt"]) {
                const v = el.getAttribute(a), es = v && say(v);
                if (es != null) el.setAttribute(a, es);
            }
        }
        for (const m of document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[property="og:title"]')) {
            const es = say(m.content);
            if (es != null) m.content = es;
        }
        const title = say(document.title);
        if (title != null) document.title = title;
    }

    // The button: it shows the other language, written in that language
    // The switch: two flags, the language you are reading lit up (css/lang.css)
    const FLAGS = {
        en: '<svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice"><path d="M0 0h60v30H0z" fill="#012169"/><path d="M0 0l60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l30 15M60 0L30 15M0 30l30-15M60 30L30 15" stroke="#c8102e" stroke-width="2.4"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#c8102e" stroke-width="6"/></svg>',
        es: '<svg viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice"><path d="M0 0h30v20H0z" fill="#c60b1e"/><path d="M0 5h30v10H0z" fill="#ffc400"/></svg>'
    };
    for (const b of document.querySelectorAll("[data-lang]")) {
        const other = lang === "es" ? "en" : "es";
        b.innerHTML = ["en", "es"].map((l) => `<span class="flag${l === lang ? " is-on" : ""}" aria-hidden="true">${FLAGS[l]}</span>`).join("");
        b.setAttribute("aria-label", other === "es" ? "Ver la web en español" : "See the site in English");
        b.title = other === "es" ? "Ver en español" : "See it in English";
        b.addEventListener("click", () => {
            try { localStorage.setItem("elserbe-lang", other); } catch { /* private window */ }
            location.reload();
        });
    }
})();
