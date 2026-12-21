
let x = 30;
let y = 130;
let temperature = 0;

const player = document.getElementById("player");
const tempDisplay = document.getElementById("temperature");
const message = document.getElementById("message");

document.addEventListener("keydown", function(event) {

    const key = event.key.toLowerCase();

    if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        event.preventDefault();
    }

    // Player movement
    if (key === "arrowright" || key === "d") {
        x += 10;
    }

    if (key === "arrowleft" || key === "a") {
        x -= 10;
    }

    if (key === "arrowup" || key === "w") {
        y -= 10;
    }

    if (key === "arrowdown" || key === "s") {
        y += 10;
    }

    // Keep player inside game
    x = Math.max(0, Math.min(460, x));
    y = Math.max(0, Math.min(260, y));

    player.style.left = x + "px";
    player.style.top = y + "px";

    // Pump the hearth
    if (key === "e") {

        let distance = Math.sqrt(
            Math.pow(x - 220, 2) +
            Math.pow(y - 130, 2)
        );

        if (distance < 70 && temperature < 65) {
            temperature += 10;

            if (temperature > 65) {
                temperature = 65;
            }

            tempDisplay.textContent = temperature;

            if (temperature >= 65) {
                message.textContent =
                    "Hearth activated! Reach the exit!";
            } else {
                message.textContent =
                    "Keep pumping the hearth!";
            }

        } else if (distance >= 70) {
            message.textContent =
                "Move closer to the hearth!";
        }
    }

    // Complete phase
    if (
        temperature >= 65 &&
        x >= 440 &&
        Math.abs(y - 130) < 40
    ) {
        message.textContent =
            "🎉 Congratulations! Phase 1 Completed!";
    }

    // Restart game
    if (key === "r") {
        location.reload();
    }

});
