/**
 * GD Space Blast 2.0 - "Galaxy Attack" Edition
 * Engine: HTML5 Canvas
 */

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');

// Spielfeld-Größe
canvas.width = 800;
canvas.height = 600;

// --- CONFIG & SETTINGS ---
const gameSpeedSetting = parseInt(localStorage.getItem('gameSpeed')) || 5;

let score = 0;
let gameActive = true;
let frames = 0;

// Spieler-Objekt
const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 80,
    width: 50,
    height: 50,
    color: '#00ff41',
    speed: gameSpeedSetting + 3,
    weaponLevel: 1 // 1 = Single, 2 = Double, 3 = Triple
};

const bullets = [];
const enemies = [];
const keys = {};

// --- INPUT HANDLING ---
window.addEventListener('keydown', e => keys[e.code] = true);
window.addEventListener('keyup', e => keys[e.code] = false);

// Schuss-Logik (Dauerfeuer wird im Loop geprüft)
function fireBullet() {
    const bulletSpeed = 12;
    
    if (player.weaponLevel === 1) {
        // Einzelschuss aus der Mitte
        bullets.push({ x: player.x + player.width / 2 - 2, y: player.y, w: 4, h: 15, s: bulletSpeed, angle: 0 });
    } 
    else if (player.weaponLevel === 2) {
        // Doppelschuss links und rechts
        bullets.push({ x: player.x + 5, y: player.y + 10, w: 4, h: 15, s: bulletSpeed, angle: 0 });
        bullets.push({ x: player.x + player.width - 9, y: player.y + 10, w: 4, h: 15, s: bulletSpeed, angle: 0 });
    } 
    else if (player.weaponLevel === 3) {
        // Fächer-Schuss (Mitte, Links geneigt, Rechts geneigt)
        bullets.push({ x: player.x + player.width / 2 - 2, y: player.y, w: 4, h: 15, s: bulletSpeed, angle: 0 });
        bullets.push({ x: player.x, y: player.y + 10, w: 4, h: 15, s: bulletSpeed, angle: -1.5 });
        bullets.push({ x: player.x + player.width - 4, y: player.y + 10, w: 4, h: 15, s: bulletSpeed, angle: 1.5 });
    }
}

// --- CORE LOGIC ---
function spawnEnemy() {
    if (!gameActive) return;
    
    const size = 45;
    enemies.push({
        x: Math.random() * (canvas.width - size),
        y: -size,
        width: size,
        height: size,
        // Geschwindigkeit skaliert mit dem Slider aus den Settings
        speed: (Math.random() * 2) + (gameSpeedSetting / 3) + 1,
        hp: (score > 500) ? 2 : 1 // Stärkere Gegner ab 500 Punkten
    });

    // Spawn-Rate wird höher, je schneller das Spiel eingestellt ist
    let nextSpawn = 1200 - (gameSpeedSetting * 50);
    setTimeout(spawnEnemy, Math.max(300, nextSpawn));
}

function update() {
    if (!gameActive) return;
    frames++;

    // 1. Spieler-Steuerung
    if ((keys['ArrowLeft'] || keys['KeyA']) && player.x > 0) player.x -= player.speed;
    if ((keys['ArrowRight'] || keys['KeyD']) && player.x < canvas.width - player.width) player.x += player.speed;

    // 2. Dauerfeuer (Alle 12 Frames ein Schuss, wenn Leertaste gehalten)
    if (keys['Space'] && frames % 12 === 0) {
        fireBullet();
    }

    // 3. Waffen-Upgrades basierend auf Score
    if (score >= 150 && player.weaponLevel === 1) player.weaponLevel = 2;
    if (score >= 400 && player.weaponLevel === 2) player.weaponLevel = 3;

    // 4. Projektile bewegen
    bullets.forEach((b, index) => {
        b.y -= b.s;
        b.x += b.angle; // Seitliche Bewegung für Fächerschüsse
        if (b.y < -20) bullets.splice(index, 1);
    });

    // 5. Gegner-Logik & Kollision
    enemies.forEach((enemy, eIndex) => {
        enemy.y += enemy.speed;

        // Kollision: Gegner trifft Spieler
        if (enemy.x < player.x + player.width &&
            enemy.x + enemy.width > player.x &&
            enemy.y < player.y + player.height &&
            enemy.y + enemy.height > player.y) {
            gameOver();
        }

        // Gegner verlässt Spielfeld
        if (enemy.y > canvas.height) enemies.splice(eIndex, 1);

        // Kollision: Bullet trifft Gegner
        bullets.forEach((bullet, bIndex) => {
            if (bullet.x < enemy.x + enemy.width &&
                bullet.x + bullet.w > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + bullet.h > enemy.y) {
                
                enemy.hp--;
                bullets.splice(bIndex, 1);
                
                if (enemy.hp <= 0) {
                    enemies.splice(eIndex, 1);
                    score += 10;
                    scoreElement.innerText = score;
                }
            }
        });
    });
}

// --- RENDERING ---
function draw() {
    // Canvas leeren
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Spieler (Stylisches Raumschiff-Dreieck)
    ctx.shadowBlur = 20;
    ctx.shadowColor = player.color;
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2, player.y);
    ctx.lineTo(player.x, player.y + player.height);
    ctx.lineTo(player.x + player.width, player.y + player.height);
    ctx.fill();

    // Bullets (Gleißendes Weiß/Grün)
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#fff";
    ctx.fillStyle = "#fff";
    bullets.forEach(b => {
        ctx.fillRect(b.x, b.y, b.w, b.h);
    });

    // Gegner (Bedrohliches Rot)
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#ff3e3e";
    ctx.fillStyle = "#ff3e3e";
    enemies.forEach(enemy => {
        // Bei 2 HP zeichnen wir einen Rahmen drumherum
        if (enemy.hp > 1) {
            ctx.strokeStyle = "#fff";
            ctx.lineWidth = 2;
            ctx.strokeRect(enemy.x, enemy.y, enemy.width, enemy.height);
        }
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    });

    if (gameActive) {
        requestAnimationFrame(main);
    }
}

function gameOver() {
    gameActive = false;
    alert("CRITICAL ERROR: SHIP DESTROYED\nFinal Score: " + score);
    window.location.href = "index.html";
}

function main() {
    update();
    draw();
}

// System-Start
spawnEnemy();
main();