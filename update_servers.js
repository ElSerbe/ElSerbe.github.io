const fs = require('fs');
let content = fs.readFileSync('index.html', 'utf8');

const updatedServers = `        <!-- SERVERS -->
        <style>
            .server-list {
                display: flex;
                flex-direction: column;
                align-items: center;
                width: 100%;
            }
            .server-box {
                background-color: rgba(10, 0, 15, 0.8);
                border: 2px solid;
                border-image: linear-gradient(to bottom right, #ff00ff, #5500ff) 1;
                padding: 30px 20px;
                margin: 20px 0;
                box-shadow: 0 0 15px rgba(255, 0, 255, 0.2), inset 0 0 20px rgba(85, 0, 255, 0.2);
                color: white;
                text-align: center;
                width: 90%;
                max-width: 700px;
                position: relative;
                transition: transform 0.3s ease, box-shadow 0.3s ease;
            }
            /* Extra container to enforce border-radius clipping for the ::before background */
            .server-box-bg-clipper {
                position: absolute;
                top: 0; left: 0; right: 0; bottom: 0;
                z-index: 0;
                overflow: hidden;
            }
            .server-box:hover {
                transform: translateY(-5px);
                box-shadow: 0 0 25px rgba(255, 0, 255, 0.6), inset 0 0 30px rgba(85, 0, 255, 0.4);
            }
            .server-box-bg-clipper::before {
                content: '';
                position: absolute;
                top: 0; left: 0; width: 100%; height: 100%;
                background-image: var(--bg-url);
                background-size: cover;
                background-position: center;
                background-repeat: no-repeat;
                opacity: 0.6;
                /* Diagonally mask from 40% (which we just scale using opacity above and strong mask here) to 0% */
                -webkit-mask-image: linear-gradient(135deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 80%);
                mask-image: linear-gradient(135deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 80%);
                pointer-events: none;
            }
            .server-box-content {
                position: relative;
                z-index: 1;
                text-shadow: 0 2px 4px rgba(0,0,0,0.8);
            }
            .server-box h2 {
                margin: 0 0 15px;
                font-size: 2em;
                color: #ff00ff;
                text-transform: uppercase;
                letter-spacing: 2px;
                text-shadow: 0 0 10px #ff00ff, 0 0 20px #5500ff, 2px 2px 0px rgba(0,0,0,0.8);
            }
            .server-box p {
                margin: 5px 0;
                font-size: 1.1em;
                line-height: 1.6;
                text-shadow: 1px 1px 2px black;
            }
            .server-box a {
                color: #00ffff;
                text-decoration: none;
                text-shadow: 0 0 5px #00ffff, 0 0 15px #0055ff, 1px 1px 0px black;
                font-weight: bold;
                transition: color 0.2s;
            }
            .server-box a:hover {
                color: #ffffff;
                text-shadow: 0 0 10px #ffffff, 0 0 20px #00ffff;
            }
            .server-box b {
                color: #ff00ff;
                text-shadow: 0 0 5px #ff00ff, 1px 1px 2px black;
            }
            .intro-box {
                margin-bottom: 40px;
                box-shadow: none;
                border-color: rgba(255, 0, 255, 0.5);
                border-image: none;
                border-radius: 10px;
                background: rgba(0,0,0,0.5);
            }
            .iframe-container {
                position: relative;
                z-index: 2;
                margin-top: 15px;
            }

            /* Sven-Coop Hover Box */
            .sven-box {
                position: relative;
            }
            .sven-hover-msg {
                position: absolute;
                top: 50%;
                left: 105%;
                transform: translateY(-50%);
                width: 300px;
                background-color: rgba(0, 0, 0, 0.9);
                color: #fff;
                padding: 15px;
                border: 2px solid #ff0055;
                box-shadow: 0 0 10px #ff0055, 0 0 20px #ff0055, inset 0 0 10px #ff0055;
                border-radius: 8px;
                opacity: 0;
                pointer-events: none;
                transition: opacity 0.3s ease, left 0.3s ease;
                z-index: 10;
                font-size: 14px;
                text-align: left;
            }
            .sven-box:hover .sven-hover-msg {
                opacity: 1;
                left: calc(100% + 15px);
            }

            /* Mobile adaptation */
            @media (max-width: 768px) {
                .container { flex-direction: column; padding: 10px; }
                body.has-content .container { min-height: auto; }
                .section { margin: 5px; }
                .content-box { width: 95%; padding: 15px; }
                .server-box { width: 95%; margin: 10px 0; }
                iframe { max-width: 100%; border-radius: 5px; }
                .sven-hover-msg {
                    top: 100% !important; left: 50% !important;
                    transform: translateX(-50%) !important;
                    width: 90% !important; margin-top: 10px;
                }
                .sven-box:hover .sven-hover-msg {
                    left: 50% !important;
                }
                #main-logo { max-width: 80%; }
            }
        </style>

        <div id="servers-section" class="content-section">
            <div class="content-box intro-box">
                <h2>SERVER LIST:</h2>
                <br>
                <p>Here you'll find all the server IP addresses and their status. They're also on <b>Discord!</b></p>
                <br><br>
            </div>
            
            <div class="server-list">
                <div class="server-box sven-box">
                    <div class="server-box-bg-clipper" style="--bg-url: url('https://cdn.akamai.steamstatic.com/steam/apps/225840/header.jpg');"></div>
                    <div class="server-box-content">
                        <h2>Sven-Coop</h2>
                        <p>[EU] ElSerbe Sven Serbe Backup</p>
                        <p>Server IP: <b>45.13.225.83:55555</b></p>
                        <p><a href="https://store.steampowered.com/app/225840/Sven_Coop/" target="_blank">Steam Page</a></p>
                        <div class="iframe-container">
                            <iframe src="https://store.steampowered.com/widget/225840/" frameborder="0" width="646" height="190"></iframe>
                        </div>
                    </div>
                    <div class="sven-hover-msg">
                        <p>I was unable to pay the costs of the original server, and all its content was deleted as a consequence. I have uploaded a new one but with less than 20% of the base content. Not even my custom scripts or anything are there. Hopefully at some point I can remake them, for now the "backup" remains.<br><br>Sorry for the inconvenience - Yuri</p>
                    </div>
                </div>

                <div class="server-box">
                    <div class="server-box-bg-clipper" style="--bg-url: url('https://cdn.akamai.steamstatic.com/steam/apps/2280/header.jpg');"></div>
                    <div class="server-box-content">
                        <h2>DOOM II</h2>
                        <p>Servers: (Click to connect) <br> 
                        <a href="zandronum://104.194.11.54:10729"><b>ElSerbe Old time Classics - Complex Doom Invasion</b></a><br>
                        <a href="zandronum://104.194.11.54:10832"><b>[ElSerbe] Classics Brutal Doom with E-Day</b></a></p>
                        <p><a href="https://yurisvault.blogspot.com/2023/02/doom-ii.html" target="_blank">HOW TO SET IT UP/ DOWNLOAD</a></p>
                        <div class="iframe-container">
                            <iframe src="https://store.steampowered.com/widget/2280/" frameborder="0" width="646" height="190"></iframe>
                        </div>
                    </div>
                </div>

                <div class="server-box">
                    <div class="server-box-bg-clipper" style="--bg-url: url('https://cdn.akamai.steamstatic.com/steam/apps/304930/header.jpg');"></div>
                    <div class="server-box-content">
                        <h2>Unturned</h2>
                        <p>Server IP: <b>192.168.1.6:27015</b></p>
                        <p><a href="https://store.steampowered.com/app/304930/Unturned/" target="_blank">Steam Page</a></p>
                        <div class="iframe-container">
                            <iframe src="https://store.steampowered.com/widget/304930/" frameborder="0" width="646" height="190"></iframe>
                        </div>
                    </div>
                </div>

                <div class="server-box">
                    <div class="server-box-bg-clipper" style="--bg-url: url('https://cdn.akamai.steamstatic.com/steam/apps/440900/header.jpg');"></div>
                    <div class="server-box-content">
                        <h2>Conan</h2>
                        <p>Server IP: <b>OFFLINE</b></p>
                        <p><a href="https://store.steampowered.com/app/440900/Conan_Exiles/" target="_blank">Steam Page</a></p>
                        <div class="iframe-container">
                            <iframe src="https://store.steampowered.com/widget/440900/" frameborder="0" width="646" height="190"></iframe>
                        </div>
                    </div>
                </div>

                <div class="server-box">
                    <div class="server-box-bg-clipper" style="--bg-url: url('https://cdn.akamai.steamstatic.com/steam/apps/4000/header.jpg');"></div>
                    <div class="server-box-content">
                        <h2>Gmod</h2>
                        <p>Server IP: <b>OFFLINE</b></p>
                        <p><a href="https://store.steampowered.com/app/4000/Garrys_Mod/" target="_blank">Steam Page</a></p>
                        <div class="iframe-container">
                            <iframe src="https://store.steampowered.com/widget/4000/" frameborder="0" width="646" height="190"></iframe>
                        </div>
                    </div>
                </div>

                <div class="server-box">
                    <div class="server-box-bg-clipper" style="--bg-url: url('https://cdn.akamai.steamstatic.com/steam/apps/252490/header.jpg');"></div>
                    <div class="server-box-content">
                        <h2>Rust</h2>
                        <p>Server IP: <b>OFFLINE</b></p>
                        <p><a href="https://store.steampowered.com/app/252490/Rust/" target="_blank">Steam Page</a></p>
                        <div class="iframe-container">
                            <iframe src="https://store.steampowered.com/widget/252490/" frameborder="0" width="646" height="190"></iframe>
                        </div>
                    </div>
                </div>
            </div>
        </div>`;

const searchRegex = /<!-- SERVERS -->[\s\S]*?(?=<!-- ABOUT -->)/;
content = content.replace(searchRegex, updatedServers + '\n\n        ');

fs.writeFileSync('index.html', content);
console.log('Update complete.');
