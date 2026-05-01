const fs = require('fs');

const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <link rel="icon" href="img/log.ico" type="image/x-icon">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ElSerbe</title>
    <style>
        body {
            margin: 0;
            font-family: Arial, sans-serif;
            background-color: black;
            overflow: auto;
        }
        .container {
            display: flex;
            flex-direction: row;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            position: relative;
            z-index: 1;
            padding: 20px;
            box-sizing: border-box;
            transition: min-height 0.5s ease;
        }
        body.has-content .container {
            min-height: 40vh;
        }
        .sections { display: flex; flex-wrap: wrap; justify-content: center; margin: 20px 0; }
        .section {
            margin: 10px; padding: 0; background-color: black; border: 2px solid;
            border-image: linear-gradient(to bottom, magenta, purple) 1; border-radius: 5px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.5); text-align: center; transition: box-shadow 0.3s ease;
        }
        .section:hover { box-shadow: 0 0 10px 2px purple; }
        .section a {
            text-decoration: none; color: white; font-weight: bold; display: flex;
            align-items: center; justify-content: center; padding: 10px 20px;
        }
        .logo {
            max-width: 90%; height: auto; margin: 20px 0; cursor: pointer;
            transition: transform 0.3s ease;
        }
        .logo:hover { transform: scale(1.05); }
        canvas { position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: 0; pointer-events: none; }
        
        #dynamic-content {
            display: flex; flex-direction: column; align-items: center; z-index: 1; position: relative;
            padding-bottom: 80px;
        }
        .content-section { display: none; flex-direction: column; align-items: center; width: 100%; }
        .content-section.active { display: flex; }
        
        .content-box {
            background-color: black; border: 2px solid; border-image: linear-gradient(to bottom, magenta, purple) 1;
            border-radius: 5px; padding: 20px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
            color: white; text-align: center; width: 90%; max-width: 700px;
        }
        .content-box h2 { margin: 0 0 10px; font-size: 1.5em; color: magenta; }
        .content-box p { margin: 0; font-size: 1em; line-height: 1.5; }
        .content-box a, .content-box b { color: magenta; text-shadow: 0 0 10px purple, 0 0 5px magenta; }
        .content-box a { text-decoration: none; }

        /* Sven-Coop Hover Box */
        .sven-box { position: relative; }
        .sven-hover-msg {
            position: absolute;
            top: 50%; left: 105%;
            transform: translateY(-50%);
            width: 300px;
            background-color: rgba(0, 0, 0, 0.9);
            color: #fff; padding: 15px; border: 2px solid #ff0055;
            box-shadow: 0 0 10px #ff0055, 0 0 20px #ff0055, inset 0 0 10px #ff0055;
            border-radius: 8px; opacity: 0; pointer-events: none;
            transition: opacity 0.3s ease, left 0.3s ease;
            z-index: 10; font-size: 14px; text-align: left; text-shadow: 0 0 5px #ff0055;
        }
        .sven-box:hover .sven-hover-msg { opacity: 1; left: calc(100% + 15px); }

        /* Mobile adaptation */
        @media (max-width: 768px) {
            .container { flex-direction: column; padding: 10px; }
            body.has-content .container { min-height: auto; }
            .section { margin: 5px; }
            .content-box { width: 95%; padding: 15px; }
            iframe { max-width: 100%; border-radius: 5px; }
            /* Fix Sven-Coop hover msg for mobile */
            .sven-hover-msg {
                top: 100%; left: 50% !important;
                transform: translateX(-50%);
                width: 90%; margin-top: 10px;
            }
            .sven-box:hover .sven-hover-msg {
                left: 50% !important;
            }
        }
    </style>
</head>
<body>
    <canvas id="particleCanvas"></canvas>
    
    <div class="container">
        <div class="sections">
            <div class="section"><a href="#" onclick="showPage('servers', 'img/serbers.png'); return false;">Servers<img src="img/logos/servers.png" style="height: 1em; margin-left: 5px;"></a></div>
            <div class="section"><a href="#" onclick="showPage('about', 'img/about.png'); return false;">About<img src="img/logos/info.png" style="height: 1em; margin-left: 5px;"></a></div>
        </div>
        
        <img src="img/logo1.png" alt="ElSerbe Logo" class="logo" id="main-logo" onclick="showPage('home', 'img/logo1.png');" title="Go home">
        
        <div class="sections">
            <div class="section"><a href="https://discord.gg/MtFMXUaAww" target="_blank">Discord<img src="img/logos/discord.webp" style="height: 1em; margin-left: 5px;"></a></div>
            <div class="section"><a href="https://www.patreon.com/ltsYuri" target="_blank">Donate<img src="img/logos/patreon.png" style="height: 1em; margin-left: 5px;"></a></div>
        </div>
    </div>

    <div id="dynamic-content">
        <!-- SERVERS -->
        <div id="servers-section" class="content-section">
            <div class="content-box"><h2>SERVER LIST:</h2><br><p>Here you\\'ll find all the server IP addresses and their status. They\\'re also on <b>Discord!</b></p><br><br></div>
            <div class="content-box sven-box"><h2>Sven-Coop</h2><p>[EU] ElSerbe Sven Serbe Backup</p><p>Server IP: <b>45.13.225.83:55555</b></p><p><a href="https://store.steampowered.com/app/225840/Sven_Coop/" target="_blank">Steam Page</a></p><br><iframe src="https://store.steampowered.com/widget/225840/" frameborder="0" width="646" height="190"></iframe><div class="sven-hover-msg"><p>I was unable to pay the costs of the original server, and all its content was deleted as a consequence. I have uploaded a new one but with less than 20% of the base content. Not even my custom scripts or anything are there. Hopefully at some point I can remake them, for now the "backup" remains.<br><br>Sorry for the inconvenience - Yuri</p></div></div>
            <div class="content-box"><h2>DOOM II</h2><p>Servers: (Click to connect) <br> <a href="zandronum://104.194.11.54:10729"><b>ElSerbe Old time Classics - Complex Doom Invasion</b></a><br><a href="zandronum://104.194.11.54:10832"><b>[ElSerbe] Classics Brutal Doom with E-Day</b></a></p><p><a href="https://yurisvault.blogspot.com/2023/02/doom-ii.html" target="_blank">HOW TO SET IT UP/ DOWNLOAD</a></p><br><iframe src="https://store.steampowered.com/widget/2280/" frameborder="0" width="646" height="190"></iframe></div>
            <div class="content-box"><h2>Unturned</h2><p>Server IP: <b>192.168.1.6:27015</b></p><p><a href="https://store.steampowered.com/app/304930/Unturned/" target="_blank">Steam Page</a></p><br><iframe src="https://store.steampowered.com/widget/304930/" frameborder="0" width="646" height="190"></iframe></div>
            <div class="content-box"><h2>Conan</h2><p>Server IP: <b>OFFLINE</b></p><p><a href="https://store.steampowered.com/app/440900/Conan_Exiles/" target="_blank">Steam Page</a></p><br><iframe src="https://store.steampowered.com/widget/440900/" frameborder="0" width="646" height="190"></iframe></div>
            <div class="content-box"><h2>Gmod</h2><p>Server IP: <b>OFFLINE</b></p><p><a href="https://store.steampowered.com/app/4000/Garrys_Mod/" target="_blank">Steam Page</a></p><br><iframe src="https://store.steampowered.com/widget/4000/" frameborder="0" width="646" height="190"></iframe></div>
            <div class="content-box"><h2>Rust</h2><p>Server IP: <b>OFFLINE</b></p><p><a href="https://store.steampowered.com/app/252490/Rust/" target="_blank">Steam Page</a></p><br><iframe src="https://store.steampowered.com/widget/252490/" frameborder="0" width="646" height="190"></iframe></div>
        </div>

        <!-- ABOUT -->
        <div id="about-section" class="content-section">
            <div class="content-box"><h2>Hello and welcome to the ElSerbe community!</h2><br><br><p>This is a community I created for people to enjoy unique gaming experiences, usually not the most mainstream ones, but definitely special.<br> We have a Discord server to chat about them!</p><p>If you\\'d like to contact me via email or for business inquiries, please message me at:</p><br><br><h2><b>ElSerbe@proton.me</b></h2><br><h2>ABOUT ME:</h2><p>Hi, I\\'m <b>Yuri</b>, a passionate gamer and all-around art enthusiast. I work as a freelance Level Designer, 3D design, and occasionally as an IT technician.<br> I founded the ElSerbe community because what I love most about gaming is sharing the experience with others. In my philosophy, playing with someone, whether cooperatively or competitively, makes any game infinitely better, as it becomes a shared journey of perspectives.</p><br><p>If you\\'d like to check out my work, you can visit my <b><a href="https://mod.io/u/itsyurii/" target="_blank">Mod.io</a></b> and <b><a href="https://steamcommunity.com/id/itsyurii/myworkshopfiles/" target="_blank">Steam Workshop</a></b> pages, though many of my projects are private or unfinished. I hope to muster the willpower to complete them someday! It\\'s a struggle due to personal circumstances, but gaming is a passion I\\'ll never stop pursuing.</p><br><p>If you\\'ve read this far, know that you have my deepest respect. Thank you for being part of this community! I\\'d be eternally grateful <b><a href="https://patreon.com/ltsYuri/" target="_blank">if you could support me to help cover server costs or even just keep me fed</a></b>. Thank you so much!</p></div>
        </div>
    </div>

    <script>
        function showPage(pageId, imgSrc) {
            document.getElementById("main-logo").src = imgSrc;
            document.querySelectorAll(".content-section").forEach(el => el.classList.remove("active"));
            if (pageId === "home") {
                document.body.classList.remove("has-content");
                window.scrollTo({ top: 0, behavior: "smooth" });
            } else {
                document.body.classList.add("has-content");
                const section = document.getElementById(pageId + "-section");
                if (section) section.classList.add("active");
            }
        }
    </script>
    <script>
        const canvas = document.getElementById("particleCanvas");
        const ctx = canvas.getContext("2d");
        canvas.width = window.innerWidth; canvas.height = window.innerHeight;
        const particles = [];

        let mouseX = -100;
        let mouseY = -100;
        window.addEventListener("mousemove", (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });

        class Particle {
            constructor(x, y, s, sz) { this.x = x; this.y = y; this.s = s; this.size = sz; }
            draw() {
                const g = ctx.createLinearGradient(0, this.y - this.size, 0, this.y + this.size);
                g.addColorStop(0, "magenta"); g.addColorStop(1, "purple");
                ctx.fillStyle = g; ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill();
            }
            update() { 
                this.y += this.s; 
                
                const dx = this.x - mouseX;
                const dy = this.y - mouseY;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 50) {
                    const force = (50 - dist) / 50;
                    this.x += (dx / dist) * force * 5;
                    this.y += (dy / dist) * force * 5;
                }

                if(this.y > canvas.height) { this.y = 0; this.x = Math.random() * canvas.width; } 
                if(this.x < 0) this.x = canvas.width;
                if(this.x > canvas.width) this.x = 0;
            }
        }
        function initP() {
            particles.length = 0;
            for(let i=0; i<100; i++) particles.push(new Particle(Math.random()*canvas.width, Math.random()*canvas.height, Math.random()*2+1, Math.random()*3+1));
        }
        function anim() { ctx.clearRect(0,0,canvas.width,canvas.height); particles.forEach(p => { p.update(); p.draw(); }); requestAnimationFrame(anim); }
        initP(); anim();
        window.addEventListener("resize", () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; initP(); });
    </script>
    <script>
        // Music logic
        const audio = new Audio("sound/bgmusic.mp3");
        audio.loop = true; audio.volume = 0.3;
        
        const mc = document.createElement("div");
        mc.style.cssText = "position:fixed;bottom:20px;left:20px;display:flex;align-items:center;background:black;border:2px solid;border-image:linear-gradient(to bottom,magenta,purple) 1;border-radius:5px;padding:10px;box-shadow:0 2px 4px rgba(0,0,0,0.5);z-index:10;";
        
        const btn = document.createElement("button");
        btn.textContent = "Play"; btn.style.cssText = "background:black;color:white;border:2px solid;border-image:linear-gradient(to bottom,magenta,purple) 1;font-weight:bold;cursor:pointer;margin-right:10px;padding:5px 10px;border-radius:5px;";
        
        const txt = document.createElement("span");
        txt.textContent = "Elevator Music - Cobalt OST"; txt.style.cssText = "color:white;font-weight:bold;";
        
        mc.appendChild(btn); mc.appendChild(txt); document.body.appendChild(mc);

        let hit = false;
        function tryPlay() {
            if (audio.paused) {
                audio.play().then(() => btn.textContent = "Pause").catch(e => console.log("Autoplay blocked:", e));
            }
        }

        document.body.addEventListener("click", () => {
            if (!hit) { hit = true; tryPlay(); }
        }, { once: true });

        btn.addEventListener("click", (e) => {
            e.stopPropagation(); hit = true;
            if(audio.paused) { audio.play(); btn.textContent = "Pause"; } else { audio.pause(); btn.textContent = "Play"; }
        });

        setTimeout(tryPlay, 100);
    </script>
</body>
</html>`;

fs.writeFileSync('index.html', indexHtml, 'utf8');
