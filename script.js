
let x = 30;
let y = 130;
let temperature = 0;
let currentLevel = 1;
let completed = false;

const player = document.getElementById("player");
const tempDisplay = document.getElementById("temperature");
const message = document.getElementById("message");
const levelTitle = document.getElementById("levelTitle");
const instructions = document.getElementById("instructions");
const nextButton = document.getElementById("nextButton");

const obstacles = [
    document.getElementById("kelp1"),
    document.getElementById("kelp2"),
    document.getElementById("bubble1"),
    document.getElementById("bubble2")
];

const levelNames = [
    "The Shallow Shelf",
    "Whispering Kelp",
    "The Pearl Channels"
];

function updatePlayer() {
    player.style.left = x + "px";
    player.style.top = y + "px";
}

function resetLevel() {
    x = 30;
    y = 130;
    temperature = 0;
    completed = false;

    tempDisplay.textContent = temperature;
    nextButton.hidden = true;
    updatePlayer();

    levelTitle.textContent =
        "Phase " + currentLevel + " - " + levelNames[currentLevel - 1];

    if (currentLevel === 1) {
        message.textContent = "Go near the hearth and press E!";
        instructions.textContent = "Move and activate the hearth!";
    } else if (currentLevel === 2) {
        message.textContent = "Avoid the kelp and activate the hearth!";
        instructions.textContent = "Avoid moving kelp obstacles!";
    } else {
        message.textContent = "Avoid the bubbles and activate the hearth!";
        instructions.textContent = "Welcome to the Pearl Channels!";
    }

    obstacles[0].style.display =
        currentLevel === 2 ? "block" : "none";
    obstacles[1].style.display =
        currentLevel === 2 ? "block" : "none";
    obstacles[2].style.display =
        currentLevel === 3 ? "block" : "none";
    obstacles[3].style.display =
        currentLevel === 3 ? "block" : "none";
}

function touchesObstacle() {
    const playerRect = player.getBoundingClientRect();

    for (const obstacle of obstacles) {
        if (obstacle.style.display === "none") continue;

        const obstacleRect = obstacle.getBoundingClientRect();

        if (
            playerRect.left < obstacleRect.right &&
            playerRect.right > obstacleRect.left &&
            playerRect.top < obstacleRect.bottom &&
            playerRect.bottom > obstacleRect.top
        ) {
            return true;
        }
    }

    return false;
}

document.addEventListener("keydown", function(event) {
    const key = event.key.toLowerCase();

    if (completed) return;

    if ([
        "arrowup", "arrowdown",
        "arrowleft", "arrowright"
    ].includes(key)) {
        event.preventDefault();
    }

    let oldX = x;
    let oldY = y;

    // Player movement
    if (key === "arrowright" || key === "d") x += 10;
    if (key === "arrowleft" || key === "a") x -= 10;
    if (key === "arrowup" || key === "w") y -= 10;
    if (key === "arrowdown" || key === "s") y += 10;

    x = Math.max(0, Math.min(460, x));
    y = Math.max(0, Math.min(260, y));

    updatePlayer();

    // Obstacle collision
    if (touchesObstacle()) {
        x = oldX;
        y = oldY;
        updatePlayer();
        message.textContent = "Careful! Avoid the obstacles!";
    }

    // Pump hearth
    if (key === "e") {
        const distance = Math.sqrt(
            Math.pow(x - 220, 2) +
            Math.pow(y - 130, 2)
        );

        if (distance < 70) {
            temperature = Math.min(65, temperature + 10);
            tempDisplay.textContent = temperature;

            if (temperature >= 65) {
                message.textContent = "Hearth activated! Reach the exit!";
            } else {
                message.textContent = "Keep pumping the hearth!";
            }
        } else {
            message.textContent = "Move closer to the hearth!";
        }
    }

    // Exit check
    if (
        temperature >= 65 &&
        x >= 440 &&
        Math.abs(y - 130) < 40
    ) {
        completed = true;
        message.textContent =
            "🎉 Phase " + currentLevel + " Completed!";

        if (currentLevel < 3) {
            nextButton.hidden = false;
            nextButton.textContent =
                "Unlock Phase " + (currentLevel + 1);
        } else {
            message.textContent =
                "🏆 Congratulations! 3 Phases Completed!";
        }
    }

    // Restart
    if (key === "r") {
        resetLevel();
    }
});

function nextLevel() {
    if (completed && currentLevel < 3) {
        currentLevel++;
        resetLevel();
    }
}

resetLevel();
