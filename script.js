
const game = document.getElementById("game");
const player = document.getElementById("player");
const hearth = document.getElementById("hearth");
const exit = document.getElementById("exit");

const temperatureText = document.getElementById("temperature");
const message = document.getElementById("message");
const restartButton = document.getElementById("restart");

let playerX = 50;
let playerY = 330;
let temperature = 20;
let unlocked = false;
let completed = false;

const speed = 15;

function updatePlayer() {
    player.style.left = playerX + "px";
    player.style.top = playerY + "px";
}

function nearElement(element, distance = 65) {
    const playerRect = player.getBoundingClientRect();
    const elementRect = element.getBoundingClientRect();

    const dx =
        (playerRect.left + playerRect.width / 2) -
        (elementRect.left + elementRect.width / 2);

    const dy =
        (playerRect.top + playerRect.height / 2) -
        (elementRect.top + elementRect.height / 2);

    return Math.sqrt(dx * dx + dy * dy) < distance;
}

function increaseTemperature() {
    if (completed) return;

    if (nearElement(hearth)) {
        if (temperature < 65) {
            temperature = Math.min(temperature + 10, 65);
            temperatureText.textContent = temperature;
            message.textContent = "Guardian's sacred fire activated! 🔥";
        }

        if (temperature >= 65) {
            unlocked = true;
            exit.classList.add("unlocked");
            message.textContent = "The Abyssal Guardian has opened the exit! 🐉";
        }
    } else {
        message.textContent = "Move closer to the guardian's hearth!";
    }
}

function movePlayer(key) {
    if (completed) return;

    const gameWidth = game.clientWidth;
    const gameHeight = game.clientHeight;

    if (key === "arrowup" || key === "w") {
        playerY -= speed;
    }

    if (key === "arrowdown" || key === "s") {
        playerY += speed;
    }

    if (key === "arrowleft" || key === "a") {
        playerX -= speed;
    }

    if (key === "arrowright" || key === "d") {
        playerX += speed;
    }

    playerX = Math.max(
        0,
        Math.min(gameWidth - player.offsetWidth, playerX)
    );

    playerY = Math.max(
        0,
        Math.min(gameHeight - player.offsetHeight, playerY)
    );

    updatePlayer();
    checkExit();
}

function checkExit() {
    if (nearElement(exit, 55)) {
        if (unlocked) {
            completed = true;
            message.textContent =
                "🎉 PHASE 19 COMPLETED! You earned the Guardian's blessing!";
        } else {
            message.textContent =
                "The exit is locked! Heat the hearth to 65°C.";
        }
    }
}

function restartGame() {
    playerX = 50;
    playerY = 330;
    temperature = 20;
    unlocked = false;
    completed = false;

    temperatureText.textContent = temperature;
    message.textContent = "Find the guardian's sacred hearth!";
    exit.classList.remove("unlocked");

    updatePlayer();
}

document.addEventListener("keydown", function(event) {
    const key = event.key.toLowerCase();

    if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        event.preventDefault();
    }

    if (key === "e") {
        increaseTemperature();
    } else if (key === "r") {
        restartGame();
    } else {
        movePlayer(key);
    }
});

restartButton.addEventListener("click", restartGame);

updatePlayer();
