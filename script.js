
let x = 30;
let y = 130;
let temperature = 0;
let currentLevel = 1;
let completed = false;

const player = document.getElementById("player");
const tempDisplay = document.getElementById("temperature");
const message = document.getElementById("message");
const levelTitle = document.getElementById("levelTitle");
const nextButton = document.getElementById("nextButton");

const kelp1 = document.getElementById("kelp1");
const kelp2 = document.getElementById("kelp2");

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

    if (currentLevel === 1) {
        levelTitle.textContent = "Phase 1 - The Shallow Shelf";
        message.textContent = "Go near the hearth and press E!";
        instructions.textContent =
            "Use Arrow Keys or WASD to move. Press E to pump!";

        kelp1.style.display = "none";
        kelp2.style.display = "none";
    } else {
        levelTitle.textContent = "Phase 2 - Whispering Kelp";
        message.textContent = "Avoid the moving kelp and activate the hearth!";
        instructions.textContent =
            "Avoid kelp obstacles! Reach the hearth and press E.";

        kelp1.style.display = "block";
        kelp2.style.display = "block";
    }
}

const instructions = document.getElementById("instructions");

function touchesKelp() {
    if (currentLevel !== 2) return false;

    const playerRect = player.getBoundingClientRect();
    const kelpElements = [kelp1, kelp2];

    for (const kelp of kelpElements) {
        const kelpRect = kelp.getBoundingClientRect();

        if (
            playerRect.left < kelpRect.right &&
            playerRect.right > kelpRect.left &&
            playerRect.top < kelpRect.bottom &&
            playerRect.bottom > kelpRect.top
        ) {
            return true;
        }
    }

    return false;
}

document.addEventListener("keydown", function(event) {
    const key = event.key.toLowerCase();

    if (completed) return;

    if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)
    ) {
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

    if (touchesKelp()) {
        x = oldX;
        y = oldY;
        updatePlayer();
        message.textContent = "Careful! Kelp is blocking your way!";
    }

    // Pump the hearth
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

    // Reach the exit
    if (
        temperature >= 65 &&
        x >= 440 &&
        Math.abs(y - 130) < 40
    ) {
        completed = true;
        message.textContent =
            "🎉 Phase " + currentLevel + " Completed!";

        if (currentLevel === 1) {
            nextButton.hidden = false;
            nextButton.textContent = "Unlock Phase 2";
        } else {
            message.textContent =
                "🏆 Congratulations! Both Phases Completed!";
        }
    }

    // Restart current phase
    if (key === "r") {
        resetLevel();
    }
});

function nextLevel() {
    if (currentLevel === 1 && completed) {
        currentLevel = 2;
        resetLevel();
    }
}

resetLevel();
