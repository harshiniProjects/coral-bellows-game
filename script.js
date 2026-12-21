
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const homeScreen = document.getElementById("homeScreen");
const instructionsScreen = document.getElementById("instructionsScreen");
const messageScreen = document.getElementById("messageScreen");

let mode = "home";
let level = 1;
let score = 0;
let lives = 3;
let timeLeft = 60;
let timerCount = 0;
let lastTime = 0;
let messageAction = null;
let invulnerable = 0;

const keys = {};

const player = {
    x: 55,
    y: 475,
    width: 42,
    height: 48,
    speed: 5,
    velocityY: 0,
    jumpPower: -13,
    grounded: false
};

let platforms = [];
let coins = [];
let enemies = [];
let chest = {};

function hideScreens() {
    homeScreen.classList.add("hidden");
    instructionsScreen.classList.add("hidden");
    messageScreen.classList.add("hidden");
}

function startGame() {
    level = 1;
    score = 0;
    lives = 3;
    hideScreens();
    resetLevel();
    mode = "playing";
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

function showMessage(title, description, actionText, action) {
    mode = "message";

    document.getElementById("messageTitle").textContent = title;
    document.getElementById("messageText").textContent = description;
    document.getElementById("messageButton").textContent = actionText;

    messageAction = action;
    messageScreen.classList.remove("hidden");
}

function handleMessageAction() {
    if (messageAction) {
        messageAction();
    }
}

function resetLevel() {
    timeLeft = 60;
    timerCount = 0;
    invulnerable = 0;

    player.x = 55;
    player.y = 475;
    player.velocityY = 0;
    player.grounded = false;

    if (level === 1) {
        platforms = [
            { x: 0, y: 540, width: 1000, height: 60 },
            { x: 180, y: 440, width: 150, height: 20 },
            { x: 400, y: 350, width: 150, height: 20 },
            { x: 650, y: 270, width: 150, height: 20 }
        ];

        coins = [
            { x: 220, y: 400, collected: false },
            { x: 450, y: 310, collected: false },
            { x: 700, y: 230, collected: false }
        ];

        enemies = [
            { x: 350, y: 505, width: 40, height: 35, speed: 2, direction: 1 },
            { x: 600, y: 505, width: 40, height: 35, speed: 2, direction: -1 }
        ];

        chest = { x: 900, y: 480, width: 55, height: 55 };

    } else {
        platforms = [
            { x: 0, y: 540, width: 1000, height: 60 },
            { x: 150, y: 450, width: 130, height: 20 },
            { x: 350, y: 370, width: 130, height: 20 },
            { x: 550, y: 290, width: 130, height: 20 },
            { x: 780, y: 400, width: 150, height: 20 }
        ];

        coins = [
            { x: 190, y: 410, collected: false },
            { x: 390, y: 330, collected: false },
            { x: 590, y: 250, collected: false },
            { x: 830, y: 360, collected: false }
        ];

        enemies = [
            { x: 300, y: 505, width: 40, height: 35, speed: 3, direction: 1 },
            { x: 650, y: 505, width: 40, height: 35, speed: 2, direction: -1 }
        ];

        chest = { x: 900, y: 480, width: 55, height: 55 };
    }
}

function isColliding(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function updatePlayer() {
    if (keys.ArrowLeft || keys.a) {
        player.x -= player.speed;
    }

    if (keys.ArrowRight || keys.d) {
        player.x += player.speed;
    }

    player.x = Math.max(
        0,
        Math.min(canvas.width - player.width, player.x)
    );

    const previousBottom = player.y + player.height;

    player.velocityY += 0.6;
    player.y += player.velocityY;

    player.grounded = false;

    platforms.forEach(platform => {
        const currentBottom = player.y + player.height;

        if (
            player.x + player.width > platform.x &&
            player.x < platform.x + platform.width &&
            previousBottom <= platform.y &&
            currentBottom >= platform.y &&
            player.velocityY >= 0
        ) {
            player.y = platform.y - player.height;
            player.velocityY = 0;
            player.grounded = true;
        }
    });

    if (player.y > canvas.height) {
        hurtPlayer();
    }
}

function jump() {
    if (mode === "playing" && player.grounded) {
        player.velocityY = player.jumpPower;
        player.grounded = false;
    }
}

function hurtPlayer() {
    if (invulnerable > 0) return;

    lives--;
    invulnerable = 1000;

    player.x = 55;
    player.y = 475;
    player.velocityY = 0;

    if (lives <= 0) {
        showMessage(
            "Game Over!",
            "Your ocean adventure has ended. Try again!",
            "RESTART",
            startGame
        );
    }
}

function updateEnemies(deltaTime) {
    enemies.forEach(enemy => {
        enemy.x += enemy.speed * enemy.direction;

        if (
            enemy.x < 0 ||
            enemy.x + enemy.width > canvas.width
        ) {
            enemy.direction *= -1;
        }

        if (isColliding(player, enemy)) {
            hurtPlayer();
        }
    });
}

function updateCoins() {
    coins.forEach(coin => {
        if (!coin.collected) {
            const coinBox = {
                x: coin.x,
                y: coin.y,
                width: 25,
                height: 25
            };

            if (isColliding(player, coinBox)) {
                coin.collected = true;
                score += 10;
            }
        }
    });
}

function checkChest() {
    if (isColliding(player, chest)) {
        if (level === 1) {
            showMessage(
                "Level 1 Completed!",
                "Wonderful! Now explore the Deep Coral Reef.",
                "NEXT LEVEL",
                nextLevel
            );
        } else {
            showMessage(
                "Congratulations!",
                "You completed Coral Ocean Adventure!",
                "PLAY AGAIN",
                startGame
            );
        }
    }
}

function nextLevel() {
    hideScreens();
    level = 2;
    resetLevel();
    mode = "playing";
}

function updateTimer(deltaTime) {
    timerCount += deltaTime;

    if (timerCount >= 1000) {
        timeLeft--;
        timerCount -= 1000;
    }

    if (timeLeft <= 0) {
        showMessage(
            "Time Up!",
            "You ran out of time. Try the adventure again!",
            "RESTART",
            startGame
        );
    }
}

function update(deltaTime) {
    if (mode !== "playing") return;

    if (invulnerable > 0) {
        invulnerable -= deltaTime;
    }

    updatePlayer();

    if (mode !== "playing") return;

    updateEnemies(deltaTime);
    updateCoins();

    if (mode !== "playing") return;

    checkChest();

    if (mode !== "playing") return;

    updateTimer(deltaTime);
}

function drawBackground() {
    const gradient = ctx.createLinearGradient(
        0, 0, 0, canvas.height
    );

    gradient.addColorStop(0, "#0477a8");
    gradient.addColorStop(1, "#001e40");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 30; i++) {
        const x = (i * 97) % canvas.width;
        const y = (i * 53) % canvas.height;

        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.25)";
        ctx.fill();
    }
}

function drawPlatforms() {
    platforms.forEach(platform => {
        ctx.fillStyle = "#8b5a2b";
        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );

        ctx.fillStyle = "#35c76f";
        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            7
        );
    });
}

function drawCoins() {
    coins.forEach(coin => {
        if (!coin.collected) {
            ctx.beginPath();

            ctx.arc(
                coin.x + 12,
                coin.y + 12,
                12,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = "#ffd700";
            ctx.fill();

            ctx.strokeStyle = "#fff2a0";
            ctx.stroke();
        }
    });
}

function drawEnemies() {
    enemies.forEach(enemy => {
        ctx.fillStyle = "#ff5555";

        ctx.beginPath();

        ctx.ellipse(
            enemy.x + 20,
            enemy.y + 18,
            22,
            16,
            0,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.fillStyle = "white";
        ctx.fillRect(enemy.x + 10, enemy.y + 10, 7, 7);
        ctx.fillRect(enemy.x + 25, enemy.y + 10, 7, 7);
    });
}

function drawChest() {
    ctx.fillStyle = "#9b5a18";
    ctx.fillRect(
        chest.x,
        chest.y + 15,
        chest.width,
        40
    );

    ctx.fillStyle = "#e8b323";
    ctx.fillRect(
        chest.x,
        chest.y + 10,
        chest.width,
        12
    );

    ctx.fillStyle = "#ffe45c";
    ctx.fillRect(
        chest.x + 23,
        chest.y + 25,
        10,
        15
    );
}

function drawPlayer() {
    if (invulnerable > 0 && Math.floor(invulnerable / 100) % 2 === 0) {
        return;
    }

    // Face
    ctx.fillStyle = "#ffcc99";
    ctx.fillRect(
        player.x + 8,
        player.y,
        27,
        25
    );

    // Body
    ctx.fillStyle = "#1565c0";
    ctx.fillRect(
        player.x + 5,
        player.y + 25,
        32,
        23
    );

    // Eyes
    ctx.fillStyle = "#222";
    ctx.fillRect(player.x + 13, player.y + 9, 4, 4);
    ctx.fillRect(player.x + 27, player.y + 9, 4, 4);
}

function drawHUD() {
    ctx.fillStyle = "white";
    ctx.font = "bold 22px Arial";

    ctx.fillText("Score: " + score, 20, 35);
    ctx.fillText("Lives: " + lives, 200, 35);
    ctx.fillText("Time: " + timeLeft, 350, 35);
    ctx.fillText("Level: " + level, 500, 35);
}

function draw() {
    drawBackground();

    if (mode === "playing" || mode === "message") {
        drawPlatforms();
        drawCoins();
        drawEnemies();
        drawChest();
        drawPlayer();
        drawHUD();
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

    if (
        ["arrowleft", "arrowright", "arrowup", " "].includes(key)
    ) {
        event.preventDefault();
    }

    keys[key] = true;

    if (
        (key === " " || key === "arrowup" || key === "w") &&
        !event.repeat
    ) {
        jump();
    }

    if (key === "r" && mode === "playing") {
        resetLevel();
    }
});

document.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });
});

// MOBILE CONTROLS

function moveLeft() {
    keys.arrowleft = true;
}

function moveRight() {
    keys.arrowright = true;
}

function stopMove() {
    keys.arrowleft = false;
    keys.arrowright = false;
}

// START GAME LOOP

resetLevel();
requestAnimationFrame(gameLoop);
