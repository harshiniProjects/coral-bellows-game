
const player = document.getElementById("player");
const gameArea = document.getElementById("gameArea");
const temperatureText = document.getElementById("temperature");
const temperatureFill = document.getElementById("temperatureFill");
const message = document.getElementById("message");
const exit = document.getElementById("exit");
const hearth = document.getElementById("hearth");

let playerX = 30;
let playerY = 180;
let temperature = 20;
let gameWon = false;

const speed = 15;

function updatePlayer() {
    player.style.left = playerX + "px";
    player.style.top = playerY + "px";
}

function movePlayer(event) {
    if (gameWon) return;

    const key = event.key.toLowerCase();

    if (["arrowup", "arrowdown", "arrowleft", "arrowright",
         "w", "a", "s", "d", "e", "r"].includes(key)) {
        event.preventDefault();
    }

    if (key === "arrowup" || key === "w") playerY -= speed;
    if (key === "arrowdown" || key === "s") playerY += speed;
    if (key === "arrowleft" || key === "a") playerX -= speed;
    if (key === "arrowright" || key === "d") playerX += speed;

    if (key === "e") heatHearth();
    if (key === "r") restartGame();

    playerX = Math.max(0, Math.min(playerX, gameArea.clientWidth - player.offsetWidth));
    playerY = Math.max(0, Math.min(playerY, gameArea.clientHeight - player.offsetHeight));

    updatePlayer();
    checkExit();
}

function heatHearth() {
    const playerCenterX = playerX + player.offsetWidth / 2;
    const playerCenterY = playerY + player.offsetHeight / 2;

    const hearthCenterX = hearth.offsetLeft + hearth.offsetWidth / 2;
    const hearthCenterY = hearth.offsetTop + hearth.offsetHeight / 2;

    const distance = Math.hypot(
        playerCenterX - hearthCenterX,
        playerCenterY - hearthCenterY
    );

    if (distance < 85) {
        temperature = Math.min(65, temperature + 10);

        temperatureText.textContent =
            "Temperature: " + temperature + "°C";

        temperatureFill.style.width =
            (temperature / 65 * 100) + "%";

        if (temperature >= 65) {
            message.textContent =
                "🔥 Volcanic Hearth activated! Find the exit!";
            exit.style.opacity = "1";
        } else {
            message.textContent =
                "The Volcanic Trench is getting warmer!";
        }
    } else {
        message.textContent = "Move closer to the hearth!";
    }
}

function checkExit() {
    const playerRect = player.getBoundingClientRect();
    const exitRect = exit.getBoundingClientRect();

    const touching =
        playerRect.left < exitRect.right &&
        playerRect.right > exitRect.left &&
        playerRect.top < exitRect.bottom &&
        playerRect.bottom > exitRect.top;

    if (touching && temperature >= 65) {
        gameWon = true;
        message.textContent =
            "🎉 Phase 16 Completed! You survived the Volcanic Trench!";
    } else if (touching) {
        message.textContent =
            "Heat the hearth to 65°C to unlock the exit!";
    }
}

function restartGame() {
    playerX = 30;
    playerY = 180;
    temperature = 20;
    gameWon = false;

    temperatureText.textContent = "Temperature: 20°C";
    temperatureFill.style.width = "30.76%";
    exit.style.opacity = "0.4";

    message.textContent = "Explore the dangerous Volcanic Trench!";

    updatePlayer();
}

document.addEventListener("keydown", movePlayer);

updatePlayer();
