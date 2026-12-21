
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const homeScreen = document.getElementById("homeScreen");
const instructionsScreen = document.getElementById("instructionsScreen");
const messageScreen = document.getElementById("messageScreen");

let mode = "home";
let level = 1;
let score = 0;
let lives = 3;
let timeLeft = 90;
let lastTime = 0;
let timerCount = 0;
let hitCooldown = 0;
let animationTime = 0;
let messageAction = null;

const keys = {};

const player = {
    x: 70,
    y: 280,
    width: 38,
    height: 42,
    speed: 4,
    facing: 1
};

let pearls = [];
let enemies = [];
let fish = [];
let bubbles = [];
let coral = [];
let particles = [];
let turtles = [];
let chest = {};

const fishColors = [
    "#ffad42", "#ff6b9d", "#72e6d0",
    "#a88aff", "#ffe16b", "#55c7ff"
];

function random(min, max) {
    return Math.random() * (max - min) + min;
}

function createLevel() {
    player.x = 70;
    player.y = 280;
    hitCooldown = 0;
    timerCount = 0;
    timeLeft = 90;

    particles = [];

    if (level === 1) {
        pearls = [
            { x: 180, y: 130, collected: false },
            { x: 350, y: 460, collected: false },
            { x: 530, y: 170, collected: false },
            { x: 720, y: 430, collected: false },
            { x: 850, y: 170, collected: false }
        ];

        enemies = [
            { x: 250, y: 260, speed: 2, direction: 1, size: 32, phase: 0 },
            { x: 550, y: 380, speed: 2.5, direction: -1, size: 34, phase: 2 },
            { x: 780, y: 280, speed: 1.8, direction: 1, size: 30, phase: 4 }
        ];

        chest = { x: 900, y: 500, size: 55 };

        coral = [
            { x: 90, y: 575, size: 55, phase: 0 },
            { x: 250, y: 575, size: 45, phase: 1 },
            { x: 480, y: 575, size: 65, phase: 2 },
            { x: 700, y: 575, size: 50, phase: 3 },
            { x: 850, y: 575, size: 60, phase: 4 }
        ];

    } else {
        pearls = [
            { x: 150, y: 120, collected: false },
            { x: 330, y: 400, collected: false },
            { x: 500, y: 120, collected: false },
            { x: 680, y: 430, collected: false },
            { x: 830, y: 150, collected: false },
            { x: 900, y: 350, collected: false }
        ];

        enemies = [
            { x: 200, y: 300, speed: 3, direction: 1, size: 35, phase: 1 },
            { x: 450, y: 250, speed: 2.7, direction: -1, size: 34, phase: 3 },
            { x: 700, y: 300, speed: 3, direction: 1, size: 38, phase: 2 },
            { x: 850, y: 450, speed: 2, direction: -1, size: 32, phase: 5 }
        ];

        chest = { x: 900, y: 500, size: 55 };

        coral = [
            { x: 80, y: 575, size: 60, phase: 0 },
            { x: 220, y: 575, size: 50, phase: 2 },
            { x: 420, y: 575, size: 65, phase: 3 },
            { x: 620, y: 575, size: 55, phase: 4 },
            { x: 800, y: 575, size: 65, phase: 1 }
        ];
    }

    createFish();
    createTurtles();
}

function createBubbles() {
    bubbles = [];

    for (let i = 0; i < 55; i++) {
        bubbles.push({
            x: random(0, 1000),
            y: random(0, 600),
            radius: random(2, 7),
            speed: random(0.4, 1.7),
            sway: random(0, 6)
        });
    }
}

function createFish() {
    fish = [];

    for (let i = 0; i < 9; i++) {
        fish.push({
            x: random(0, 1000),
            y: random(90, 480),
            speed: random(0.5, 1.5),
            size: random(22, 36),
            direction: Math.random() > 0.5 ? 1 : -1,
            color: fishColors[i % fishColors.length],
            phase: random(0, 6)
        });
    }
}

function createTurtles() {
    turtles = [
        {
            x: 400,
            y: 200,
            speed: 0.65,
            phase: 0
        },
        {
            x: 850,
            y: 380,
            speed: 0.4,
            phase: 3
        }
    ];
}

function startGame() {
    level = 1;
    score = 0;
    lives = 3;
    hideScreens();
    createLevel();
    mode = "playing";
}

function hideScreens() {
    homeScreen.classList.add("hidden");
    instructionsScreen.classList.add("hidden");
    messageScreen.classList.add("hidden");
}

function showInstructions() {
    hideScreens();
    instructionsScreen.classList.remove("hidden");
    mode = "instructions";
}

function backHome() {
    hideScreens();
    homeScreen.classList.remove("hidden");
    mode = "home";
}

function showMessage(title, description, buttonText, action, emoji) {
    mode = "message";

    document.getElementById("messageTitle").textContent = title;
    document.getElementById("messageText").textContent = description;
    document.getElementById("messageButton").textContent = buttonText;
    document.getElementById("messageEmoji").textContent = emoji;

    messageAction = action;
    messageScreen.classList.remove("hidden");
}

function handleMessageAction() {
    if (messageAction) messageAction();
}

function nextLevel() {
    hideScreens();
    level = 2;
    createLevel();
    mode = "playing";
}

function restartLevel() {
    if (mode === "home" || mode === "instructions") return;

    hideScreens();
    createLevel();
    mode = "playing";
}

function togglePause() {
    if (mode === "playing") {
        mode = "paused";
        document.getElementById("pauseButton").textContent = "▶";
    } else if (mode === "paused") {
        mode = "playing";
        document.getElementById("pauseButton").textContent = "Ⅱ";
    }
}

function collides(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

// PARTICLE EFFECT

function createParticles(x, y, color = "#fff1a8") {
    for (let i = 0; i < 18; i++) {
        const angle = random(0, Math.PI * 2);
        const speed = random(1, 4);

        particles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            size: random(2, 5),
            color
        });
    }
}

function updateParticles() {
    particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.025;
        p.vy += 0.02;
    });

    particles = particles.filter(p => p.life > 0);
}

function drawParticles() {
    particles.forEach(p => {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
}

// PLAYER MOVEMENT

function updatePlayer() {
    let dx = 0;
    let dy = 0;

    if (keys.arrowleft || keys.a) dx--;
    if (keys.arrowright || keys.d) dx++;
    if (keys.arrowup || keys.w) dy--;
    if (keys.arrowdown || keys.s) dy++;

    if (dx && dy) {
        dx *= 0.707;
        dy *= 0.707;
    }

    if (dx !== 0) player.facing = dx > 0 ? 1 : -1;

    player.x += dx * player.speed;
    player.y += dy * player.speed;

    player.x = Math.max(8, Math.min(954, player.x));
    player.y = Math.max(68, Math.min(525, player.y));
}

function hurtPlayer() {
    lives--;
    hitCooldown = 1600;

    createParticles(player.x + 19, player.y + 20, "#ff8ca5");

    player.x = 70;
    player.y = 280;

    if (lives <= 0) {
        showMessage(
            "Game Over!",
            "Your underwater adventure has ended. Try again!",
            "PLAY AGAIN",
            startGame,
            "💙"
        );
    }
}

function updateEnemies(deltaTime) {
    enemies.forEach(enemy => {
        enemy.x += enemy.speed * enemy.direction;
        enemy.y += Math.sin(animationTime / 400 + enemy.phase) * 0.45;

        if (enemy.x < 20 || enemy.x > 930) {
            enemy.direction *= -1;
        }

        const enemyBox = {
            x: enemy.x,
            y: enemy.y,
            width: enemy.size,
            height: enemy.size
        };

        if (collides(player, enemyBox) && hitCooldown <= 0) {
            hurtPlayer();
        }
    });
}

function updatePearls() {
    pearls.forEach(pearl => {
        if (pearl.collected) return;

        const box = {
            x: pearl.x - 13,
            y: pearl.y - 13,
            width: 26,
            height: 26
        };

        if (collides(player, box)) {
            pearl.collected = true;
            score += 10;
            createParticles(pearl.x, pearl.y, "#ffe88b");
        }
    });
}

function checkChest() {
    const box = {
        x: chest.x,
        y: chest.y,
        width: chest.size,
        height: chest.size
    };

    if (!collides(player, box)) return;

    const remaining = pearls.filter(p => !p.collected).length;

    if (remaining > 0) return;

    createParticles(chest.x + 25, chest.y + 20, "#ffe36b");

    if (level === 1) {
        showMessage(
            "Level 1 Completed!",
            "Amazing! You found the ship treasure. Get ready for the Deep Coral Reef!",
            "NEXT LEVEL",
            nextLevel,
            "🏆"
        );
    } else {
        showMessage(
            "Ocean Champion!",
            "Wonderful! You completed both ocean levels and found every treasure!",
            "PLAY AGAIN",
            startGame,
            "🏆"
        );
    }
}

function updateTimer(deltaTime) {
    timerCount += deltaTime;

    if (timerCount >= 1000) {
        timeLeft -= Math.floor(timerCount / 1000);
        timerCount %= 1000;
    }

    if (timeLeft <= 0) {
        timeLeft = 0;

        showMessage(
            "Time's Up!",
            "Your adventure time is over. Try again!",
            "RESTART",
            startGame,
            "⏰"
        );
    }
}

// ANIMATION UPDATES

function updateAnimations(deltaTime) {
    animationTime += deltaTime;

    bubbles.forEach(bubble => {
        bubble.y -= bubble.speed;
        bubble.x += Math.sin(animationTime / 800 + bubble.sway) * 0.35;

        if (bubble.y < -10) {
            bubble.y = 610;
            bubble.x = random(0, 1000);
        }
    });

    fish.forEach(f => {
        f.x += f.speed * f.direction;

        if (f.x > 1050) f.x = -50;
        if (f.x < -50) f.x = 1050;
    });

    turtles.forEach(turtle => {
        turtle.x += turtle.speed;
        turtle.y += Math.sin(animationTime / 700 + turtle.phase) * 0.35;

        if (turtle.x > 1100) turtle.x = -100;
    });

    updateParticles();
}

// BACKGROUND

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 600);

    if (level === 1) {
        gradient.addColorStop(0, "#078db9");
        gradient.addColorStop(0.5, "#05628d");
        gradient.addColorStop(1, "#00233f");
    } else {
        gradient.addColorStop(0, "#145eaa");
        gradient.addColorStop(0.5, "#073e79");
        gradient.addColorStop(1, "#081a46");
    }

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1000, 600);

    // Animated sun rays
    ctx.save();
    ctx.globalAlpha = 0.09;
    ctx.fillStyle = "#d9ffff";

    for (let i = 0; i < 7; i++) {
        const sway = Math.sin(animationTime / 1800 + i) * 35;

        ctx.beginPath();
        ctx.moveTo(i * 160 + sway, 0);
        ctx.lineTo(i * 160 + 65 + sway, 0);
        ctx.lineTo(i * 160 + 180, 600);
        ctx.lineTo(i * 160 + 70, 600);
        ctx.fill();
    }

    ctx.restore();

    // Distant underwater hills
    ctx.fillStyle = level === 1 ? "#07516d" : "#172c66";

    ctx.beginPath();
    ctx.moveTo(0, 520);

    for (let x = 0; x <= 1000; x += 30) {
        ctx.lineTo(
            x,
            520 + Math.sin(x / 100 + animationTime / 3000) * 15
        );
    }

    ctx.lineTo(1000, 600);
    ctx.lineTo(0, 600);
    ctx.fill();
}

function drawBubbles() {
    bubbles.forEach(b => {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);

        ctx.fillStyle = "rgba(170,245,255,0.12)";
        ctx.fill();

        ctx.strokeStyle = "rgba(220,255,255,0.55)";
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(
            b.x - b.radius / 3,
            b.y - b.radius / 3,
            Math.max(1, b.radius / 4),
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#ffffffaa";
        ctx.fill();
    });
}

// FISH ANIMATION

function drawFish(f) {
    const bob = Math.sin(animationTime / 250 + f.phase) * 4;

    ctx.save();
    ctx.translate(f.x, f.y + bob);

    if (f.direction < 0) {
        ctx.scale(-1, 1);
    }

    // Tail
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.moveTo(-f.size / 2, 0);
    ctx.lineTo(-f.size, -f.size / 3);
    ctx.lineTo(-f.size, f.size / 3);
    ctx.closePath();
    ctx.fill();

    // Body
    ctx.beginPath();
    ctx.ellipse(0, 0, f.size / 2, f.size / 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fin
    ctx.beginPath();
    ctx.moveTo(-5, -5);
    ctx.lineTo(0, -f.size / 2);
    ctx.lineTo(10, -5);
    ctx.fillStyle = "#ffffff99";
    ctx.fill();

    // Eye
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(f.size / 4, -3, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#13283d";
    ctx.beginPath();
    ctx.arc(f.size / 4 + 1, -3, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// TURTLE ANIMATION

function drawTurtle(t) {
    const bob = Math.sin(animationTime / 450 + t.phase) * 5;

    ctx.save();
    ctx.translate(t.x, t.y + bob);

    // Flippers
    ctx.fillStyle = "#61c99b";

    ctx.beginPath();
    ctx.ellipse(-13, -10, 17, 7, -0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(-13, 13, 17, 7, 0.5, 0, Math.PI * 2);
    ctx.fill();

    // Shell
    ctx.fillStyle = "#287e5b";
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#b6e5a1";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Shell pattern
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(0, -10);
    ctx.lineTo(11, 0);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.stroke();

    // Head
    ctx.fillStyle = "#72d6a4";
    ctx.beginPath();
    ctx.arc(23, 0, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#123c34";
    ctx.beginPath();
    ctx.arc(26, -3, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// CORAL ANIMATION

function drawCoral() {
    coral.forEach((item, index) => {
        const sway = Math.sin(animationTime / 500 + item.phase) * 7;

        const colors = [
            "#ff797e", "#ffb45c", "#db76df",
            "#ff6fa9", "#71e5ca"
        ];

        ctx.strokeStyle = colors[index % colors.length];
        ctx.lineWidth = 9;
        ctx.lineCap = "round";

        ctx.beginPath();

        ctx.moveTo(item.x, item.y);
        ctx.quadraticCurveTo(
            item.x - 15 + sway,
            item.y - item.size / 2,
            item.x - 10 + sway,
            item.y - item.size
        );

        ctx.moveTo(item.x, item.y);
        ctx.quadraticCurveTo(
            item.x + 15 + sway,
            item.y - item.size / 2,
            item.x + 22 + sway,
            item.y - item.size * 0.8
        );

        ctx.moveTo(item.x, item.y);
        ctx.lineTo(item.x + sway, item.y - item.size * 0.75);

        ctx.stroke();
    });

    ctx.fillStyle = "#153e56";
    ctx.fillRect(0, 575, 1000, 25);
}

// GLOWING PEARLS

function drawPearls() {
    pearls.forEach(pearl => {
        if (pearl.collected) return;

        const pulse = 1 + Math.sin(animationTime / 180 + pearl.x) * 0.12;
        const float = Math.sin(animationTime / 450 + pearl.y) * 5;

        ctx.save();
        ctx.translate(pearl.x, pearl.y + float);
        ctx.scale(pulse, pulse);

        // Outer glow
        const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, 28);
        glow.addColorStop(0, "#fff8d9aa");
        glow.addColorStop(1, "#ffe16b00");

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 28, 0, Math.PI * 2);
        ctx.fill();

        // Pearl
        const pearlGradient = ctx.createRadialGradient(-5, -6, 2, 0, 0, 15);
        pearlGradient.addColorStop(0, "#ffffff");
        pearlGradient.addColorStop(0.55, "#fff3cf");
        pearlGradient.addColorStop(1, "#e4a9e5");

        ctx.fillStyle = pearlGradient;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-4, -5, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    });
}

// JELLYFISH ENEMIES

function drawEnemy(enemy) {
    const bob = Math.sin(animationTime / 200 + enemy.phase) * 8;
    const x = enemy.x;
    const y = enemy.y + bob;
    const size = enemy.size;

    ctx.save();

    ctx.shadowColor = "#ff9bfa";
    ctx.shadowBlur = 14;

    ctx.fillStyle = level === 1 ? "#f16bb4" : "#b78cff";

    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, size / 2, Math.PI, 0);
    ctx.lineTo(x + size, y + size);
    ctx.quadraticCurveTo(
        x + size * 0.8,
        y + size * 0.8,
        x + size * 0.66,
        y + size
    );
    ctx.quadraticCurveTo(
        x + size * 0.5,
        y + size * 0.8,
        x + size * 0.33,
        y + size
    );
    ctx.quadraticCurveTo(
        x + size * 0.15,
        y + size * 0.8,
        x,
        y + size
    );
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.fillStyle = "#33204b";
    ctx.beginPath();
    ctx.arc(x + size * 0.35, y + size * 0.45, 2.5, 0, Math.PI * 2);
    ctx.arc(x + size * 0.68, y + size * 0.45, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawEnemies() {
    enemies.forEach(drawEnemy);
}

// TREASURE CHEST

function drawChest() {
    const remaining = pearls.filter(p => !p.collected).length;
    const unlocked = remaining === 0;
    const glow = 8 + Math.sin(animationTime / 200) * 5;

    ctx.save();

    if (unlocked) {
        ctx.shadowColor = "#ffe36b";
        ctx.shadowBlur = glow * 2;
    }

    // Chest base
    ctx.fillStyle = "#a85e23";
    ctx.fillRect(chest.x, chest.y + 15, chest.size, 40);

    ctx.fillStyle = "#e7a72f";
    ctx.fillRect(chest.x, chest.y + 9, chest.size, 15);

    ctx.fillStyle = "#f7cf54";
    ctx.fillRect(chest.x + 22, chest.y + 24, 12, 17);

    ctx.fillStyle = "#fff0a5";
    ctx.fillRect(chest.x + 25, chest.y + 28, 5, 5);

    ctx.restore();

    ctx.fillStyle = unlocked ? "#fff1a2" : "#ffffff";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "center";
    ctx.fillText(
        unlocked ? "OPEN!" : "LOCKED",
        chest.x + 27,
        chest.y - 9
    );

    ctx.textAlign = "left";

    if (unlocked) {
        for (let i = 0; i < 4; i++) {
            const angle = animationTime / 300 + i * Math.PI / 2;

            const sx = chest.x + 27 + Math.cos(angle) * 37;
            const sy = chest.y + 28 + Math.sin(angle) * 30;

            ctx.fillStyle = "#ffe36b";
            ctx.font = "17px Arial";
            ctx.fillText("✦", sx, sy);
        }
    }
}

// PLAYER - DIVING CHARACTER

function drawPlayer() {
    const swim = Math.sin(animationTime / 120) * 3;

    ctx.save();

    if (hitCooldown > 0 && Math.floor(hitCooldown / 100) % 2 === 0) {
        ctx.globalAlpha = 0.4;
    }

    ctx.translate(player.x + 19, player.y + 20);
    ctx.scale(player.facing, 1);
    ctx.translate(-19, -20);

    // Oxygen tank
    ctx.fillStyle = "#f8cf55";
    ctx.fillRect(30, 7 + swim, 9, 25);

    // Body
    ctx.fillStyle = "#ff9e42";
    ctx.beginPath();
    ctx.roundRect(7, 18 + swim, 25, 19, 7);
    ctx.fill();

    // Helmet
    ctx.fillStyle = "#ffe0aa";
    ctx.beginPath();
    ctx.arc(19, 13 + swim, 17, 0, Math.PI * 2);
    ctx.fill();

    // Glass
    ctx.fillStyle = "#77e5f1";
    ctx.beginPath();
    ctx.arc(19, 13 + swim, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Face
    ctx.fillStyle = "#17405a";
    ctx.beginPath();
    ctx.arc(15, 12 + swim, 2, 0, Math.PI * 2);
    ctx.arc(23, 12 + swim, 2, 0, Math.PI * 2);
    ctx.fill();

    // Fins
    ctx.fillStyle = "#f4d66a";

    ctx.beginPath();
    ctx.moveTo(11, 35 + swim);
    ctx.lineTo(4, 42 + swim);
    ctx.lineTo(17, 40 + swim);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(24, 35 + swim);
    ctx.lineTo(31, 42 + swim);
    ctx.lineTo(20, 40 + swim);
    ctx.fill();

    ctx.restore();
}

// HUD

function drawHUD() {
    ctx.fillStyle = "rgba(0,20,50,0.75)";
    ctx.beginPath();
    ctx.roundRect(12, 12, 575, 48, 14);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 19px Arial";

    const remaining = pearls.filter(p => !p.collected).length;

    ctx.fillText("⭐ " + score, 28, 43);
    ctx.fillText("❤️ " + lives, 150, 43);
    ctx.fillText("⏱ " + timeLeft, 265, 43);
    ctx.fillText("LEVEL " + level, 390, 43);
    ctx.fillText("💎 " + remaining, 490, 43);
}

function drawPause() {
    ctx.fillStyle = "rgba(0,15,35,0.7)";
    ctx.fillRect(0, 0, 1000, 600);

    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.font = "bold 55px Arial";
    ctx.fillText("PAUSED", 500, 280);

    ctx.font = "20px Arial";
    ctx.fillText("Press play to continue", 500, 325);

    ctx.textAlign = "left";
}

function update(deltaTime) {
    updateAnimations(deltaTime);

    if (mode !== "playing") return;

    if (hitCooldown > 0) {
        hitCooldown -= deltaTime;
    }

    updatePlayer();
    updateEnemies(deltaTime);

    if (mode !== "playing") return;

    updatePearls();
    checkChest();

    if (mode !== "playing") return;

    updateTimer(deltaTime);
}

function draw() {
    drawBackground();
    drawBubbles();

    // Background sea life
    fish.forEach(drawFish);
    turtles.forEach(drawTurtle);

    drawCoral();

    if (
        mode === "playing" ||
        mode === "paused" ||
        mode === "message"
    ) {
        drawPearls();
        drawEnemies();
        drawChest();
        drawPlayer();
        drawParticles();
        drawHUD();
    }

    if (mode === "paused") {
        drawPause();
    }
}

function gameLoop(timestamp) {
    const deltaTime = lastTime
        ? Math.min(timestamp - lastTime, 100)
        : 0;

    lastTime = timestamp;

    update(deltaTime);
    draw();

    requestAnimationFrame(gameLoop);
}

// KEYBOARD CONTROLS

document.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    if ([
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
        " "
    ].includes(key)) {
        event.preventDefault();
    }

    keys[key] = true;
});

document.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
    Object.keys(keys).forEach(key => keys[key] = false);
});

// MOBILE CONTROLS

document.querySelectorAll(".dpad button").forEach(button => {
    const key = button.dataset.key.toLowerCase();

    button.addEventListener("pointerdown", event => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        keys[key] = true;
    });

    function release() {
        keys[key] = false;
    }

    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
});

// INITIALIZE

createBubbles();
createLevel();
requestAnimationFrame(gameLoop);
