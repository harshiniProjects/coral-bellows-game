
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
    document.getElementById("bubble2"),
    document.getElementById("stone1"),
    document.getElementById("stone2")
];

const levelNames = [
    "The Shallow Shelf",
    "Whispering Kelp",
    "The Pearl Channels",
    "Sunken Causeway"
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
    } else if (currentLevel === 2) {
        message.textContent = "Avoid the moving kelp!";
    } else if (currentLevel === 3) {
        message.textContent = "Avoid the floating bubbles!";
    } else {
        message.textContent = "Cross the moving stones carefully!";
    }

    instructions.textContent =
        "Move: Arrow Keys / WASD | Pump: E | Restart: R";

    obstacles.forEach((obstacle, index) => {
        obstacle.style.display =
            (currentLevel === 2 && index < 2) ||
            (currentLevel === 3 && index >= 2 && index < 4) ||
            (currentLevel === 4 && index >= 4)
                ? "block"
                : "none";
    });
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

    if (key === "arrowright" || key === "d") x += 10;
    if (key === "arrowleft" || key === "a") x -= 10;
    if (key === "arrowup" || key === "w") y -= 10;
    if (key === "arrowdown" || key === "s") y += 10;

    x = Math.max(0, Math.min(460, x));
    y = Math.max(0, Math.min(260, y));

    updatePlayer();

    if (touchesObstacle()) {
        x = oldX;
        y = oldY;
        updatePlayer();
        message.textContent = "Careful! Obstacle ahead!";
    }

    if (key === "e") {
        const distance = Math.sqrt(
            Math.pow(x - 220, 2) +
            Math.pow(y - 130, 2)
        );

        if (distance < 70) {
            temperature = Math.min(65, temperature + 10);
            tempDisplay.textContent = temperature;

            message.textContent = temperature >= 65
                ? "Hearth activated! Reach the exit!"
                : "Keep pumping the hearth!";
        } else {
            message.textContent = "Move closer to the hearth!";
        }
    }

    if (
        temperature >= 65 &&
        x >= 440 &&
        Math.abs(y - 130) < 40
    ) {
        completed = true;
        message.textContent =
            "🎉 Phase " + currentLevel + " Completed!";

        if (currentLevel < 4) {
            nextButton.hidden = false;
            nextButton.textContent =
                "Unlock Phase " + (currentLevel + 1);
        } else {
            message.textContent =
                "🏆 Congratulations! 4 Phases Completed!";
        }
    }

    if (key === "r") {
        resetLevel();
    }
});

function nextLevel() {
    if (completed && currentLevel < 4) {
        currentLevel++;
        resetLevel();
    }
}

resetLevel();
