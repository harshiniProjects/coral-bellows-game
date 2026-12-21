
const player = document.getElementById("player");
const hearth = document.getElementById("hearth");
const exit = document.getElementById("exit");
const message = document.getElementById("message");
const temperatureText = document.getElementById("temperature");
const levelText = document.getElementById("levelName");
const phaseText = document.getElementById("phase");

const obstacles = [
    document.getElementById("kelp1"),
    document.getElementById("kelp2"),
    document.getElementById("bubble1"),
    document.getElementById("bubble2"),
    document.getElementById("stone1"),
    document.getElementById("stone2"),
    document.getElementById("worm1"),
    document.getElementById("worm2"),
    document.getElementById("coral1"),
    document.getElementById("coral2")
];

const levelNames = [
    "The Shallow Shelf",
    "Whispering Kelp",
    "The Pearl Channels",
    "Sunken Causeway",
    "Glowworm Gardens",
    "The Broken Atoll"
];

let playerX = 30;
let playerY = 270;
let temperature = 0;
let currentLevel = 1;
let completed = false;

function resetLevel() {
    playerX = 30;
    playerY = 270;
    temperature = 0;
    completed = false;

    player.style.left = playerX + "px";
    player.style.top = playerY + "px";

    temperatureText.textContent = "Temperature: 0°C";
    levelText.textContent =
        "Phase " + currentLevel + ": " + levelNames[currentLevel - 1];

    phaseText.textContent = "Phase: " + currentLevel + " / 6";

    exit.style.opacity = "0.4";

    obstacles.forEach((obstacle, index) => {
        const showObstacle =
            (currentLevel === 2 && index < 2) ||
            (currentLevel === 3 && index >= 2 && index < 4) ||
            (currentLevel === 4 && index >= 4 && index < 6) ||
            (currentLevel === 5 && index >= 6 && index < 8) ||
            (currentLevel === 6 && index >= 8);

        obstacle.style.display = showObstacle ? "block" : "none";
    });

    const messages = [
        "Move to the hearth and press E!",
        "Avoid the moving kelp!",
        "Avoid the bubbles!",
        "Cross the moving stones carefully!",
        "Avoid the glowing worms!",
        "Watch out for the broken coral shards!"
    ];

    message.textContent = messages[currentLevel - 1];
}

document.addEventListener("keydown", function(event) {
    if (completed) return;

    const key = event.key.toLowerCase();

    if (key.startsWith("arrow")) {
        event.preventDefault();
    }

    if (key === "arrowup" || key === "w") {
        playerY -= 15;
    }

    if (key === "arrowdown" || key === "s") {
        playerY += 15;
    }

    if (key === "arrowleft" || key === "a") {
        playerX -= 15;
    }

    if (key === "arrowright" || key === "d") {
        playerX += 15;
    }

    playerX = Math.max(0, Math.min(550, playerX));
    playerY = Math.max(0, Math.min(300, playerY));

    player.style.left = playerX + "px";
    player.style.top = playerY + "px";

    if (key === "e") {
        pumpHearth();
    }

    if (key === "r") {
        resetLevel();
    }

    checkExit();
});

function pumpHearth() {
    const distance = Math.hypot(
        playerX - 270,
        playerY - 150
    );

    if (distance < 80) {
        temperature = Math.min(65, temperature + 10);

        temperatureText.textContent =
            "Temperature: " + temperature + "°C";

        message.textContent = "Hearth temperature increased!";

        if (temperature >= 65) {
            message.textContent =
                "Hearth activated! Reach the exit!";
            exit.style.opacity = "1";
        }
    } else {
        message.textContent = "Move closer to the hearth!";
    }
}

function checkExit() {
    const distance = Math.hypot(
        playerX - 535,
        playerY - 20
    );

    if (distance < 45 && temperature >= 65) {
        completed = true;

        if (currentLevel < 6) {
            message.textContent =
                "Phase completed! Click Next Phase!";
        } else {
            message.textContent =
                "🎉 Congratulations! All 6 Phases Completed!";
        }
    }
}

function nextLevel() {
    if (completed && currentLevel < 6) {
        currentLevel++;
        resetLevel();
    }
}

resetLevel();
