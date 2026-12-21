
<<<<<<< HEAD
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
=======
(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");

  const W = canvas.width;
  const H = canvas.height;

  const screens = {
    home: document.getElementById("homeScreen"),
    help: document.getElementById("instructionsScreen"),
    message: document.getElementById("messageScreen")
  };

  const messageTitle = document.getElementById("messageTitle");
  const messageText = document.getElementById("messageText");
  const messageEyebrow = document.getElementById("messageEyebrow");
  const messageBtn = document.getElementById("messageBtn");

  let mode = "home";
  let level = 1;
  let score = 0;
  let lives = 3;

  let keys = {};
  let lastTime = 0;
  let worldTime = 0;

  let player;
  let platforms;
  let coins;
  let enemies;
  let chest;
  let particles;

  // TWO GAME LEVELS
  const levels = {
    1: {
      name: "Sunken Ship",
      bg1: "#28b6c4",
      bg2: "#06456c",

      platforms: [
        [0,540,1000,60],
        [120,445,180,22],
        [380,365,170,22],
        [650,455,190,22],
        [820,310,150,22],
        [30,270,140,22]
      ],

      coins: [
        [180,405],[235,405],
        [425,325],[485,325],
        [700,415],[760,415],
        [875,270],[930,270],
        [80,230]
      ],

      enemies: [
        [330,500,1.2],
        [590,500,-1.1],
        [770,420,1.25]
      ],

      chest: [900,245]
    },

    2: {
      name: "Deep Coral Reef",
      bg1: "#1687b6",
      bg2: "#061e54",

      platforms: [
        [0,540,1000,60],
        [70,440,150,22],
        [300,350,170,22],
        [540,440,160,22],
        [760,340,190,22],
        [390,235,150,22],
        [60,270,120,22]
      ],

      coins: [
        [115,400],[170,400],
        [345,310],[405,310],
        [585,400],[645,400],
        [810,300],[870,300],
        [440,195],[95,230]
      ],

      enemies: [
        [250,500,1.5],
        [500,405,-1.4],
        [720,500,1.5],
        [610,205,-1.1]
      ],

      chest: [870,275]
    }
  };

  // SCREEN CONTROL
  function showScreen(which) {
    Object.values(screens).forEach(screen => {
      screen.classList.add("hidden");
    });

    if (which) {
      screens[which].classList.remove("hidden");
    }
  }

  // RESET LEVEL
  function resetLevel() {
    const data = levels[level];

    platforms = data.platforms.map(p => ({
      x: p[0],
      y: p[1],
      w: p[2],
      h: p[3]
    }));

    coins = data.coins.map(c => ({
      x: c[0],
      y: c[1],
      taken: false,
      phase: Math.random() * 6
    }));

    enemies = data.enemies.map(e => ({
      x: e[0],
      y: e[1],
      vx: e[2],
      start: e[0],
      range: 75,
      alive: true
    }));

    chest = {
      x: data.chest[0],
      y: data.chest[1],
      w: 62,
      h: 48
    };

    particles = [];

    player = {
      x: 55,
      y: 475,
      w: 34,
      h: 48,
      vx: 0,
      vy: 0,
      onGround: false,
      invuln: 0
    };
  }

  // START GAME
  function startGame() {
    level = 1;
    score = 0;
    lives = 3;

    resetLevel();

    mode = "playing";
    showScreen(null);
  }

  // MESSAGE SCREEN
  function showMessage(title, text, button, eyebrow = "LEVEL COMPLETE") {
    mode = "message";

    messageTitle.textContent = title;
    messageText.textContent = text;
    messageBtn.textContent = button;
    messageEyebrow.textContent = eyebrow;

    showScreen("message");
  }

  // BUTTON EVENTS
  document.getElementById("startBtn").onclick = startGame;

  document.getElementById("playFromHelpBtn").onclick = startGame;

  document.getElementById("instructionsBtn").onclick = () => {
    showScreen("help");
  };

  document.getElementById("backBtn").onclick = () => {
    showScreen("home");
  };

  document.getElementById("homeBtn").onclick = () => {
    mode = "home";
    showScreen("home");
  };

  messageBtn.onclick = () => {
    if (mode !== "message") return;

    if (level === 1 && messageBtn.dataset.action === "level2") {
      level = 2;
      resetLevel();
      mode = "playing";
      showScreen(null);
    }
    else if (messageBtn.dataset.action === "restart") {
      startGame();
    }
    else {
      mode = "home";
      showScreen("home");
    }
  };

  // MOBILE BUTTONS
  function bindTouch(id, key) {
    const el = document.getElementById(id);

    const down = e => {
      e.preventDefault();
      keys[key] = true;
    };

    const up = e => {
      e.preventDefault();
      keys[key] = false;
    };

    el.addEventListener("pointerdown", down);

    ["pointerup", "pointerleave", "pointercancel"].forEach(event => {
      el.addEventListener(event, up);
    });
  }

  bindTouch("leftTouch", "ArrowLeft");
  bindTouch("rightTouch", "ArrowRight");
  bindTouch("jumpTouch", "Space");

  // KEYBOARD CONTROLS
  window.addEventListener("keydown", e => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(e.code)) {
      e.preventDefault();
    }

    keys[e.code] = true;

    if (e.code === "KeyR" && mode === "playing") {
      resetLevel();
    }
  });

  window.addEventListener("keyup", e => {
    keys[e.code] = false;
  });

  // COLLISION CHECK
  function rectHit(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  // PARTICLE EFFECT
  function burst(x, y, color) {
    for (let i = 0; i < 10; i++) {
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 3,
        vy: (Math.random() - 0.5) * 3,
        life: 30,
        color
      });
    }
  }

  // GAME UPDATE
  function update(dt) {
    if (mode !== "playing") return;

    worldTime += dt;

    const left = keys.ArrowLeft || keys.KeyA;
    const right = keys.ArrowRight || keys.KeyD;

    const jump =
      keys.ArrowUp ||
      keys.KeyW ||
      keys.Space;

    // PLAYER MOVEMENT
    player.vx = (right ? 3.4 : 0) - (left ? 3.4 : 0);

    player.x += player.vx * dt * 60;

    player.x = Math.max(
      0,
      Math.min(W - player.w, player.x)
    );

    // JUMP
    if (jump && player.onGround) {
      player.vy = -10.5;
      player.onGround = false;
    }

    player.vy += 0.42 * dt * 60;
    player.y += player.vy * dt * 60;

    player.onGround = false;

    // PLATFORM COLLISION
    for (const p of platforms) {
      if (
        player.vy >= 0 &&
        player.x + player.w > p.x &&
        player.x < p.x + p.w &&
        player.y + player.h >= p.y &&
        player.y + player.h - player.vy * dt * 60 <= p.y + 8
      ) {
        player.y = p.y - player.h;
        player.vy = 0;
        player.onGround = true;
      }
    }

    if (player.y > H + 30) {
      hurtPlayer();
    }

    // COLLECT COINS
    for (const c of coins) {
      if (
        !c.taken &&
        rectHit(player, {
          x: c.x - 12,
          y: c.y - 12,
          w: 24,
          h: 24
        })
      ) {
        c.taken = true;
        score += 10;
        burst(c.x, c.y, "#ffe06a");
      }
    }

    // ENEMY MOVEMENT AND COLLISION
    for (const en of enemies) {
      if (!en.alive) continue;

      en.x += en.vx * dt * 60;

      if (Math.abs(en.x - en.start) > en.range) {
        en.vx *= -1;
      }

      if (
        rectHit(player, {
          x: en.x - 20,
          y: en.y - 16,
          w: 40,
          h: 32
        }) &&
        player.invuln <= 0
      ) {
        if (player.vy > 1 && player.y + player.h < en.y + 8) {
          en.alive = false;
          player.vy = -7;
          score += 20;
          burst(en.x, en.y, "#ffbd70");
        } else {
          hurtPlayer();
        }
      }
    }

    if (player.invuln > 0) {
      player.invuln -= dt * 60;
    }

    // TREASURE CHEST COLLISION
    if (rectHit(player, chest)) {
      if (level === 1) {
        showMessage(
          "Level 1 Complete!",
          `You found the Sunken Ship treasure! Score: ${score}`,
          "LEVEL 2",
          "TREASURE FOUND"
        );

        messageBtn.dataset.action = "level2";
      }
      else {
        showMessage(
          "You Saved the Ocean!",
          `Both levels completed! Final score: ${score}`,
          "PLAY AGAIN",
          "GAME COMPLETE"
        );

        messageBtn.dataset.action = "restart";
      }
    }

    particles = particles.filter(p => p.life > 0);

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
    });
  }

  // PLAYER DAMAGE
  function hurtPlayer() {
    if (player.invuln > 0) return;

    lives--;

    player.invuln = 90;
    player.x = 45;
    player.y = 470;
    player.vy = 0;

    burst(player.x, player.y, "#ff8b82");

    if (lives <= 0) {
      showMessage(
        "Dive Over!",
        `You collected ${score} points. Try again and reach the treasure!`,
        "TRY AGAIN",
        "GAME OVER"
      );

      messageBtn.dataset.action = "restart";
    }
  }

  // DRAW ROUNDED SHAPES
  function rounded(x, y, w, h, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }

  // UNDERWATER BACKGROUND
  function drawBackground() {
    const d = levels[level];

    const grad = ctx.createLinearGradient(0, 0, 0, H);

    grad.addColorStop(0, d.bg1);
    grad.addColorStop(1, d.bg2);

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // SUN RAYS
    ctx.save();

    ctx.globalAlpha = 0.12;
    ctx.fillStyle = "#d8ffff";

    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo(90 + i * 150, 0);
      ctx.lineTo(20 + i * 150, 420);
      ctx.lineTo(160 + i * 150, 420);
      ctx.fill();
    }

    ctx.restore();

    // SEAWEED
    for (let i = 0; i < 13; i++) {
      const x = i * 88 + 20;
      const base = 540;

      ctx.strokeStyle = i % 2 ? "#1b9d83" : "#56bd8e";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";

      ctx.beginPath();
      ctx.moveTo(x, base);

      ctx.quadraticCurveTo(
        x - 25,
        base - 55,
        x + Math.sin(worldTime + i) * 18,
        base - 105
      );

      ctx.stroke();
    }

    // BUBBLES
    for (let i = 0; i < 24; i++) {
      const x = (i * 71 + Math.sin(worldTime * 0.5 + i) * 18) % W;
      const y = (i * 47 + worldTime * 22) % H;

      ctx.strokeStyle = "#c5ffff88";
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.arc(x, y, 3 + (i % 4), 0, Math.PI * 2);
      ctx.stroke();
    }

    // SAND
    ctx.fillStyle = "#d5d39a";
    ctx.fillRect(0, 560, W, 40);
  }

  // PLATFORMS
  function drawPlatforms() {
    for (const p of platforms) {
      rounded(p.x, p.y, p.w, p.h, 8, "#6bbd9c");

      ctx.fillStyle = "#b7e8b8";
      ctx.fillRect(p.x, p.y, p.w, 7);

      ctx.fillStyle = "#397d78";
      ctx.fillRect(p.x + 8, p.y + 10, p.w - 16, 5);
    }
  }

  // COINS
  function drawCoin(c) {
    if (c.taken) return;

    const bob = Math.sin(worldTime * 4 + c.phase) * 4;

    ctx.fillStyle = "#ffd34f";

    ctx.beginPath();
    ctx.arc(c.x, c.y + bob, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#fff0a2";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#b87518";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";

    ctx.fillText("$", c.x, c.y + 4 + bob);
  }

  // ENEMY FISH
  function drawEnemy(e) {
    if (!e.alive) return;

    ctx.save();
    ctx.translate(e.x, e.y);

    if (e.vx < 0) {
      ctx.scale(-1, 1);
    }

    ctx.fillStyle = "#f36c50";

    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffbd57";

    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(31, -13);
    ctx.lineTo(29, 13);
    ctx.fill();

    ctx.fillStyle = "white";

    ctx.beginPath();
    ctx.arc(-8, -5, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#172b48";

    ctx.beginPath();
    ctx.arc(-9, -5, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#793b46";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(-15, 5);
    ctx.lineTo(-5, 8);
    ctx.stroke();

    ctx.restore();
  }

  // PLAYER CHARACTER
  function drawPlayer() {
    if (
      player.invuln > 0 &&
      Math.floor(worldTime * 15) % 2 === 0
    ) {
      return;
    }

    const x = player.x;
    const y = player.y;

    // FACE
    ctx.fillStyle = "#efb27a";

    ctx.beginPath();
    ctx.arc(x + 17, y + 10, 13, 0, Math.PI * 2);
    ctx.fill();

    // BLUE HAIR
    ctx.fillStyle = "#168bd0";

    ctx.beginPath();
    ctx.arc(x + 17, y + 7, 14, Math.PI, Math.PI * 2);
    ctx.lineTo(x + 29, y + 10);
    ctx.lineTo(x + 6, y + 11);
    ctx.fill();

    // BODY
    ctx.fillStyle = "#183d67";
    ctx.fillRect(x + 5, y + 23, 24, 18);

    // LEGS
    ctx.fillStyle = "#e5a04f";
    ctx.fillRect(x + 4, y + 40, 10, 8);
    ctx.fillRect(x + 20, y + 40, 10, 8);

    // ARM
    ctx.fillStyle = "#ffe2a5";
    ctx.fillRect(x + 28, y + 24, 8, 17);

    // EYE
    ctx.fillStyle = "#8de7e2";

    ctx.beginPath();
    ctx.arc(x + 18, y + 11, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#172f52";

    ctx.beginPath();
    ctx.arc(x + 22, y + 10, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // TREASURE CHEST
  function drawChest() {
    const x = chest.x;
    const y = chest.y;

    rounded(x, y + 12, chest.w, chest.h - 12, 8, "#a94c2c");
    rounded(x, y, chest.w, 23, 9, "#f3c45d");

    ctx.fillStyle = "#e8a63d";
    ctx.fillRect(x + 7, y + 24, chest.w - 14, 7);

    ctx.fillStyle = "#ffe68a";
    ctx.fillRect(x + 27, y + 10, 9, 34);

    ctx.fillStyle = "#fff0a0";

    ctx.beginPath();
    ctx.arc(x + 31, y + 27, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // SCORE AND LIVES
  function drawHUD() {
    rounded(18, 16, 230, 72, 15, "#062a49b9");

    ctx.fillStyle = "#fff";
    ctx.font = "bold 20px Arial";
    ctx.textAlign = "left";

    ctx.fillText("♥ ".repeat(lives).trim(), 32, 43);

    ctx.font = "bold 16px Arial";
    ctx.fillText(`COINS  ${score}`, 32, 70);

    rounded(730, 18, 250, 54, 14, "#062a49b9");

    ctx.fillStyle = "#ffe17b";
    ctx.font = "bold 18px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
      `LEVEL ${level}  •  ${levels[level].name}`,
      855,
      51
    );

    ctx.fillStyle = "#eaffff";
    ctx.font = "13px Arial";
    ctx.textAlign = "left";

    ctx.fillText("Reach the treasure chest!", 18, 112);
  }

  // DRAW GAME
  function draw() {
    drawBackground();

    if (mode === "playing" || mode === "message") {
      drawPlatforms();

      coins.forEach(drawCoin);
      enemies.forEach(drawEnemy);

      drawChest();
      drawPlayer();

      particles.forEach(p => {
        ctx.globalAlpha = p.life / 30;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 4, 4);
        ctx.globalAlpha = 1;
      });

      drawHUD();
    }
    else {
      // MENU FISH ANIMATION
      for (let i = 0; i < 9; i++) {
        drawEnemy({
          x: 90 + i * 105 + Math.sin(worldTime + i) * 18,
          y: 330 + (i % 3) * 65,
          vx: 1,
          alive: true
        });
      }

      ctx.fillStyle = "#e7ffff";
      ctx.font = "bold 25px Arial";
      ctx.textAlign = "center";

      ctx.fillText(
        "A bright ocean adventure awaits...",
        W / 2,
        500
      );
    }
  }

  // GAME LOOP
  function loop(t) {
    const dt = Math.min((t - lastTime) / 1000 || 0, 0.032);

    lastTime = t;

    update(dt);
    draw();

    requestAnimationFrame(loop);
  }

  // INITIALIZE
  resetLevel();
  requestAnimationFrame(loop);

})();
>>>>>>> 9ec3668a8481457493389e3ad5083dc2c686bde9
