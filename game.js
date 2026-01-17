// Configuration du canvas
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 800;
canvas.height = 500;

// Variables du jeu
let score = 0;
let lives = 3;
let gameRunning = false;
let keys = {};

// ============ MODE DE JEU ============
let gameMode = 'menu'; // 'menu', 'normal', 'survival'

// Variables Mode Survie
let survivalWave = 1;
let survivalKills = 0;
let survivalTime = 0;
let survivalTimer = null;
let enemySpawnTimer = null;
let waveEnemiesLeft = 0;
let waveEnemiesSpawned = 0;
let timeBetweenSpawns = 2000;
let maxEnemiesOnScreen = 5;

// ============ MODE PROPRIETAIRE (SECRET) ============
let ownerMode = false;
let invincible = false;
let infiniteLives = false;
const SECRET_CODE = "selimowner2024";

// Ouvrir le menu codes
function openCodesMenu() {
    document.getElementById('codes-menu').style.display = 'block';
    document.getElementById('code-input').value = '';
    document.getElementById('code-message').textContent = '';
    document.getElementById('code-input').focus();
}

// Fermer le menu codes
function closeCodesMenu() {
    document.getElementById('codes-menu').style.display = 'none';
}

// Verifier le code
function checkCode() {
    const input = document.getElementById('code-input').value;
    const message = document.getElementById('code-message');

    if (input === SECRET_CODE) {
        ownerMode = true;
        message.textContent = "MODE PROPRIETAIRE ACTIVE!";
        message.className = "success";
        setTimeout(() => {
            closeCodesMenu();
            alert("Commandes activees:\nW = +10000 score\nX = Tuer tous les ennemis\nC = Argent illimite\nV = Teleportation au drapeau");
        }, 500);
    } else {
        message.textContent = "Code invalide!";
        message.className = "error";
    }
}

// Valider avec Entree
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && document.getElementById('codes-menu').style.display === 'block') {
        checkCode();
    }
});

// Commandes proprietaire (touches AZERTY)
document.addEventListener('keydown', (e) => {
    if (!ownerMode) return;

    // W = +10000 score
    if (e.key.toLowerCase() === 'w') {
        e.preventDefault();
        score += 10000;
        console.log("OWNER: +10000 score!");
    }
    // X = Tuer tous les ennemis
    if (e.key.toLowerCase() === 'x') {
        e.preventDefault();
        enemies.forEach(enemy => enemy.x = -1000);
        console.log("OWNER: Tous les ennemis elimines!");
    }
    // C = Argent illimite (999999)
    if (e.key.toLowerCase() === 'c') {
        e.preventDefault();
        score = 999999;
        console.log("OWNER: Argent illimite!");
    }
    // V = Teleportation au drapeau
    if (e.key.toLowerCase() === 'v') {
        e.preventDefault();
        player.x = flag.x;
        player.y = flag.y - player.height;
        console.log("OWNER: Teleportation au drapeau!");
    }
});
// ============ FIN MODE PROPRIETAIRE ============

// Joueur
const player = {
    x: 50,
    y: 300,
    width: 40,
    height: 50,
    velocityX: 0,
    velocityY: 0,
    speed: 5,
    jumpForce: -15,
    gravity: 0.8,
    grounded: false,
    color: '#FF6B6B',
    direction: 1
};

// Plateformes
const platforms = [
    { x: 0, y: 450, width: 800, height: 50, color: '#4A4A4A' },      // Sol
    { x: 100, y: 350, width: 150, height: 20, color: '#8B4513' },
    { x: 300, y: 280, width: 150, height: 20, color: '#8B4513' },
    { x: 500, y: 350, width: 150, height: 20, color: '#8B4513' },
    { x: 650, y: 250, width: 120, height: 20, color: '#8B4513' },
    { x: 50, y: 200, width: 120, height: 20, color: '#8B4513' },
    { x: 250, y: 150, width: 150, height: 20, color: '#8B4513' },
    { x: 500, y: 120, width: 100, height: 20, color: '#8B4513' },
];

// Pieces a collecter
let coins = [
    { x: 150, y: 310, radius: 15, collected: false },
    { x: 350, y: 240, radius: 15, collected: false },
    { x: 550, y: 310, radius: 15, collected: false },
    { x: 700, y: 210, radius: 15, collected: false },
    { x: 100, y: 160, radius: 15, collected: false },
    { x: 320, y: 110, radius: 15, collected: false },
    { x: 540, y: 80, radius: 15, collected: false },
];

// Ennemis
let enemies = [
    { x: 300, y: 410, width: 40, height: 40, speed: 2, direction: 1, minX: 200, maxX: 450 },
    { x: 500, y: 310, width: 40, height: 40, speed: 1.5, direction: 1, minX: 500, maxX: 620 },
    { x: 250, y: 110, width: 40, height: 40, speed: 2, direction: 1, minX: 250, maxX: 370 },
];

// Drapeau de victoire
const flag = {
    x: 520,
    y: 60,
    width: 60,
    height: 60
};

// Gestion des touches
document.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

// Collision rectangle
function rectCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// Collision cercle-rectangle
function circleRectCollision(circle, rect) {
    const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
    const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
    const distanceX = circle.x - closestX;
    const distanceY = circle.y - closestY;
    return (distanceX * distanceX + distanceY * distanceY) < (circle.radius * circle.radius);
}

// Mise a jour du joueur
function updatePlayer() {
    // Mouvement horizontal (AZERTY: A=gauche, E=droite)
    if (keys['ArrowLeft'] || keys['KeyA'] || keys['KeyQ']) {
        player.velocityX = -player.speed;
        player.direction = -1;
    } else if (keys['ArrowRight'] || keys['KeyE'] || keys['KeyD']) {
        player.velocityX = player.speed;
        player.direction = 1;
    } else {
        player.velocityX = 0;
    }

    // Saut (Espace uniquement)
    if (keys['Space'] && player.grounded) {
        player.velocityY = player.jumpForce;
        player.grounded = false;
    }

    // Gravite
    player.velocityY += player.gravity;

    // Mise a jour position
    player.x += player.velocityX;
    player.y += player.velocityY;

    // Limites du canvas
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;

    // Reset grounded
    player.grounded = false;

    // Collision avec les plateformes
    for (const platform of platforms) {
        if (rectCollision(player, platform)) {
            // Collision par le haut (atterrissage)
            if (player.velocityY > 0 && player.y + player.height - player.velocityY <= platform.y) {
                player.y = platform.y - player.height;
                player.velocityY = 0;
                player.grounded = true;
            }
            // Collision par le bas
            else if (player.velocityY < 0 && player.y - player.velocityY >= platform.y + platform.height) {
                player.y = platform.y + platform.height;
                player.velocityY = 0;
            }
            // Collision laterale
            else {
                if (player.velocityX > 0) {
                    player.x = platform.x - player.width;
                } else if (player.velocityX < 0) {
                    player.x = platform.x + platform.width;
                }
            }
        }
    }

    // Chute hors ecran
    if (player.y > canvas.height) {
        loseLife();
    }
}

// Mise a jour des ennemis
function updateEnemies() {
    for (const enemy of enemies) {
        enemy.x += enemy.speed * enemy.direction;

        if (enemy.x <= enemy.minX || enemy.x + enemy.width >= enemy.maxX) {
            enemy.direction *= -1;
        }

        // Collision avec le joueur
        if (rectCollision(player, enemy)) {
            // Sauter sur l'ennemi
            if (player.velocityY > 0 && player.y + player.height - player.velocityY < enemy.y + 10) {
                enemy.x = -1000; // Enlever l'ennemi
                player.velocityY = -10; // Rebond
                score += 50;

                // Compteur kills en mode survie
                if (gameMode === 'survival') {
                    survivalKills++;
                    updateSurvivalUI();
                }
            } else {
                loseLife();
            }
        }
    }

    // Verifier fin de vague en mode survie
    if (gameMode === 'survival') {
        checkWaveComplete();
    }
}

// Collection des pieces
function collectCoins() {
    for (const coin of coins) {
        if (!coin.collected) {
            const playerCenter = {
                x: player.x + player.width / 2,
                y: player.y + player.height / 2,
                radius: 25
            };
            if (circleRectCollision(coin, player)) {
                coin.collected = true;
                score += 100;
            }
        }
    }
}

// Verification victoire
function checkWin() {
    // Pas de victoire en mode survie
    if (gameMode === 'survival') return;

    if (rectCollision(player, flag)) {
        gameRunning = false;
        document.getElementById('win-screen').style.display = 'block';
        document.getElementById('win-score').textContent = score;
    }
}

// Perdre une vie
function loseLife() {
    // Mode proprio: invincible = pas de degats
    if (invincible) {
        player.x = 50;
        player.y = 300;
        player.velocityX = 0;
        player.velocityY = 0;
        return;
    }

    lives--;
    if (lives <= 0) {
        gameOver();
    } else {
        // Reset position
        player.x = 50;
        player.y = 300;
        player.velocityX = 0;
        player.velocityY = 0;
    }
}

// Game Over
function gameOver() {
    gameRunning = false;

    if (gameMode === 'survival') {
        survivalGameOver();
    } else {
        document.getElementById('game-over').style.display = 'block';
        document.getElementById('final-score').textContent = score;
    }
}

// Redemarrer le jeu
function restartGame() {
    document.getElementById('game-over').style.display = 'none';
    document.getElementById('win-screen').style.display = 'none';

    if (gameMode === 'survival') {
        restartSurvival();
    } else {
        resetNormalGame();
        gameRunning = true;
        gameLoop();
    }
}

// Dessiner le joueur
function drawPlayer() {
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Yeux
    ctx.fillStyle = 'white';
    const eyeX = player.direction === 1 ? player.x + 25 : player.x + 8;
    ctx.fillRect(eyeX, player.y + 10, 8, 8);
    ctx.fillStyle = 'black';
    ctx.fillRect(eyeX + 2, player.y + 12, 4, 4);
}

// Dessiner les plateformes
function drawPlatforms() {
    for (const platform of platforms) {
        ctx.fillStyle = platform.color;
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height);

        // Effet d'herbe sur le sol
        if (platform.y === 450) {
            ctx.fillStyle = '#228B22';
            ctx.fillRect(platform.x, platform.y, platform.width, 10);
        }
    }
}

// Dessiner les pieces
function drawCoins() {
    for (const coin of coins) {
        if (!coin.collected) {
            ctx.beginPath();
            ctx.arc(coin.x, coin.y, coin.radius, 0, Math.PI * 2);
            ctx.fillStyle = '#FFD700';
            ctx.fill();
            ctx.strokeStyle = '#FFA500';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.closePath();

            // Symbole $
            ctx.fillStyle = '#FFA500';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('$', coin.x, coin.y);
        }
    }
}

// Dessiner les ennemis
function drawEnemies() {
    for (const enemy of enemies) {
        if (enemy.x > -100) {
            ctx.fillStyle = '#9932CC';
            ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);

            // Yeux mechants
            ctx.fillStyle = 'white';
            ctx.fillRect(enemy.x + 5, enemy.y + 8, 12, 10);
            ctx.fillRect(enemy.x + 23, enemy.y + 8, 12, 10);
            ctx.fillStyle = 'red';
            ctx.fillRect(enemy.x + 9, enemy.y + 11, 5, 5);
            ctx.fillRect(enemy.x + 27, enemy.y + 11, 5, 5);
        }
    }
}

// Dessiner le drapeau
function drawFlag() {
    // Pas de drapeau en mode survie
    if (gameMode === 'survival') return;

    // Poteau
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(flag.x + 5, flag.y, 8, flag.height);

    // Drapeau
    ctx.fillStyle = '#4CAF50';
    ctx.beginPath();
    ctx.moveTo(flag.x + 13, flag.y);
    ctx.lineTo(flag.x + 55, flag.y + 15);
    ctx.lineTo(flag.x + 13, flag.y + 30);
    ctx.closePath();
    ctx.fill();

    // Etoile
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 20px Arial';
    ctx.fillText('*', flag.x + 25, flag.y + 20);
}

// Dessiner les nuages
function drawClouds() {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';

    // Nuage 1
    ctx.beginPath();
    ctx.arc(100, 60, 25, 0, Math.PI * 2);
    ctx.arc(130, 50, 30, 0, Math.PI * 2);
    ctx.arc(160, 60, 25, 0, Math.PI * 2);
    ctx.fill();

    // Nuage 2
    ctx.beginPath();
    ctx.arc(400, 40, 20, 0, Math.PI * 2);
    ctx.arc(425, 35, 25, 0, Math.PI * 2);
    ctx.arc(450, 40, 20, 0, Math.PI * 2);
    ctx.fill();

    // Nuage 3
    ctx.beginPath();
    ctx.arc(650, 70, 22, 0, Math.PI * 2);
    ctx.arc(680, 60, 28, 0, Math.PI * 2);
    ctx.arc(710, 70, 22, 0, Math.PI * 2);
    ctx.fill();
}

// Mise a jour de l'affichage du score
function updateUI() {
    document.getElementById('score-value').textContent = score;
    document.getElementById('lives-value').textContent = lives;
}

// Boucle principale du jeu
function gameLoop() {
    if (!gameRunning) return;

    // Effacer le canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Dessiner le fond
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(1, '#E0F6FF');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Dessiner les elements
    drawClouds();
    drawPlatforms();
    drawCoins();
    drawEnemies();
    drawFlag();
    drawPlayer();

    // Mise a jour
    updatePlayer();
    updateEnemies();
    collectCoins();
    checkWin();
    updateUI();

    requestAnimationFrame(gameLoop);
}

// ============ FONCTIONS MODE DE JEU ============

// Retour au menu
function backToMenu() {
    gameRunning = false;
    gameMode = 'menu';
    clearSurvivalTimers();

    document.getElementById('mode-menu').style.display = 'block';
    document.getElementById('game-over').style.display = 'none';
    document.getElementById('win-screen').style.display = 'none';
    document.getElementById('survival-over').style.display = 'none';
    document.getElementById('survival-stats').style.display = 'none';

    // Cacher le canvas
    canvas.style.display = 'none';
}

// Demarrer mode normal
function startNormalMode() {
    gameMode = 'normal';
    document.getElementById('mode-menu').style.display = 'none';
    document.getElementById('survival-stats').style.display = 'none';
    canvas.style.display = 'block';

    resetNormalGame();
    gameRunning = true;
    gameLoop();
}

// Demarrer mode survie
function startSurvivalMode() {
    gameMode = 'survival';
    document.getElementById('mode-menu').style.display = 'none';
    document.getElementById('survival-stats').style.display = 'block';
    canvas.style.display = 'block';

    resetSurvivalGame();
    gameRunning = true;
    startSurvivalTimers();
    gameLoop();
}

// Reset jeu normal
function resetNormalGame() {
    score = 0;
    lives = 3;
    player.x = 50;
    player.y = 300;
    player.velocityX = 0;
    player.velocityY = 0;

    coins.forEach(coin => coin.collected = false);

    enemies = [
        { x: 300, y: 410, width: 40, height: 40, speed: 2, direction: 1, minX: 200, maxX: 450 },
        { x: 500, y: 310, width: 40, height: 40, speed: 1.5, direction: 1, minX: 500, maxX: 620 },
        { x: 250, y: 110, width: 40, height: 40, speed: 2, direction: 1, minX: 250, maxX: 370 },
    ];
}

// Reset jeu survie
function resetSurvivalGame() {
    score = 0;
    lives = 5; // Plus de vies en survie
    survivalWave = 1;
    survivalKills = 0;
    survivalTime = 0;
    waveEnemiesLeft = 3;
    waveEnemiesSpawned = 0;
    timeBetweenSpawns = 2000;
    maxEnemiesOnScreen = 5;

    player.x = 400;
    player.y = 300;
    player.velocityX = 0;
    player.velocityY = 0;

    coins.forEach(coin => coin.collected = false);
    enemies = [];

    updateSurvivalUI();
}

// Timers survie
function startSurvivalTimers() {
    // Timer du temps
    survivalTimer = setInterval(() => {
        survivalTime++;
        updateSurvivalUI();
    }, 1000);

    // Timer spawn ennemis
    scheduleNextSpawn();
}

function clearSurvivalTimers() {
    if (survivalTimer) clearInterval(survivalTimer);
    if (enemySpawnTimer) clearTimeout(enemySpawnTimer);
    survivalTimer = null;
    enemySpawnTimer = null;
}

function scheduleNextSpawn() {
    if (!gameRunning || gameMode !== 'survival') return;

    enemySpawnTimer = setTimeout(() => {
        spawnSurvivalEnemy();
        scheduleNextSpawn();
    }, timeBetweenSpawns);
}

// Spawn ennemi survie
function spawnSurvivalEnemy() {
    if (!gameRunning || gameMode !== 'survival') return;

    // Verifier si on peut spawn
    const activeEnemies = enemies.filter(e => e.x > -100).length;
    if (activeEnemies >= maxEnemiesOnScreen) return;
    if (waveEnemiesSpawned >= waveEnemiesLeft + survivalWave * 2) return;

    // Position aleatoire sur une plateforme
    const spawnPoints = [
        { x: 100, y: 310, minX: 100, maxX: 220 },
        { x: 300, y: 240, minX: 300, maxX: 420 },
        { x: 500, y: 310, minX: 500, maxX: 620 },
        { x: 650, y: 210, minX: 650, maxX: 740 },
        { x: 50, y: 160, minX: 50, maxX: 140 },
        { x: 250, y: 110, minX: 250, maxX: 370 },
        { x: 200, y: 410, minX: 50, maxX: 750 }, // Sol
    ];

    const spawn = spawnPoints[Math.floor(Math.random() * spawnPoints.length)];
    const speed = 1.5 + (survivalWave * 0.3) + (Math.random() * 0.5);

    enemies.push({
        x: spawn.x,
        y: spawn.y,
        width: 40,
        height: 40,
        speed: Math.min(speed, 5), // Vitesse max
        direction: Math.random() > 0.5 ? 1 : -1,
        minX: spawn.minX,
        maxX: spawn.maxX,
        isSurvival: true
    });

    waveEnemiesSpawned++;
}

// Verifier fin de vague
function checkWaveComplete() {
    if (gameMode !== 'survival') return;

    const activeEnemies = enemies.filter(e => e.x > -100).length;
    const totalEnemiesThisWave = waveEnemiesLeft + survivalWave * 2;

    if (waveEnemiesSpawned >= totalEnemiesThisWave && activeEnemies === 0) {
        // Nouvelle vague!
        survivalWave++;
        waveEnemiesSpawned = 0;
        waveEnemiesLeft = 3 + survivalWave;

        // Augmenter difficulte
        timeBetweenSpawns = Math.max(500, timeBetweenSpawns - 150);
        maxEnemiesOnScreen = Math.min(10, maxEnemiesOnScreen + 1);

        // Bonus de points
        score += survivalWave * 100;

        // Bonus de vie toutes les 3 vagues
        if (survivalWave % 3 === 0 && lives < 10) {
            lives++;
        }

        updateSurvivalUI();
    }
}

// UI Survie
function updateSurvivalUI() {
    document.getElementById('wave-value').textContent = survivalWave;
    document.getElementById('kills-value').textContent = survivalKills;

    const minutes = Math.floor(survivalTime / 60);
    const seconds = survivalTime % 60;
    document.getElementById('time-value').textContent =
        minutes + ':' + (seconds < 10 ? '0' : '') + seconds;
}

// Game Over Survie
function survivalGameOver() {
    gameRunning = false;
    clearSurvivalTimers();

    document.getElementById('survival-over').style.display = 'block';
    document.getElementById('final-wave').textContent = survivalWave;
    document.getElementById('final-kills').textContent = survivalKills;

    const minutes = Math.floor(survivalTime / 60);
    const seconds = survivalTime % 60;
    document.getElementById('final-time').textContent =
        minutes + ':' + (seconds < 10 ? '0' : '') + seconds;

    // Score final = score + bonus temps + bonus vague
    const finalScore = score + (survivalTime * 10) + (survivalWave * 500);
    document.getElementById('survival-final-score').textContent = finalScore;
}

// Rejouer survie
function restartSurvival() {
    document.getElementById('survival-over').style.display = 'none';
    resetSurvivalGame();
    gameRunning = true;
    startSurvivalTimers();
    gameLoop();
}

// Demarrer le jeu (afficher menu)
backToMenu();
