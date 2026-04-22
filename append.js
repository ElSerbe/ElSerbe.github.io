const fs = require('fs');
let content = fs.readFileSync('index.html', 'utf8');

const newPanel = `
                <div class="server-box">
                    <div class="server-box-bg-clipper" style="--bg-url: url('https://cdn.akamai.steamstatic.com/steam/apps/427410/header.jpg');"></div>
                    <div class="server-box-content">
                        <h2>Abiotic Factor</h2>
                        <p>(ElSerbe) PvE Abiotic Factor Coop X2 xp hard mode</p>
                        <p>Server IP: <b>45.13.225.83:7777</b></p>
                        <p><a href="https://store.steampowered.com/app/427410/Abiotic_Factor/" target="_blank">Steam Page</a></p>
                        <div class="iframe-container">
                            <iframe src="https://store.steampowered.com/widget/427410/" frameborder="0" width="646" height="190"></iframe>
                        </div>
                    </div>
                </div>`;

content = content.replace('<div class="server-list">', '<div class="server-list">\n' + newPanel);
fs.writeFileSync('index.html', content);
console.log('Finished.');
