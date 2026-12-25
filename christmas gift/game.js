
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

ctx.imageSmoothingEnabled = false;

// ==========================================
// 1. GAME SETTINGS
// ==========================================

const WIDTH = 960;
const HEIGHT = 540;

const WORLD_WIDTH = 3500;
const GROUND_Y = 430;

let cameraX = 0;
let animationTime = 0;

const keys = {};

// Snow particle settings
const snowflakes = [];

for (let i = 0; i < 100; i++) {
    snowflakes.push({
        x: Math.random() * WIDTH,
        y: Math.random() * HEIGHT,
        size: Math.random() < 0.7 ? 3 : 5,
        speed: 0.5 + Math.random() * 1.2,
        drift: 0.3 + Math.random() * 0.5
    });
}

// ==========================================
// 2. KEYBOARD CONTROLS
// ==========================================


window.addEventListener("keydown", (e) => {

    if (["ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
    }

    const key = e.key.toLowerCase();

    // Detect a new E press
    if (key === "e" && !keys.e) {
        interactionPressed = true;
    }

    // Close popup with Escape or Enter
    if (
        activeCheckpoint &&
        (key === "escape" || key === "enter")
    ) {
        activeCheckpoint = null;
    }

    keys[key] = true;
});

window.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});


// ==========================================
// 3. PLAYER
// ==========================================

const player = {
    x: 100,
    y: GROUND_Y - 64,
    width: 32,
    height: 64,
    speed: 3,
    direction: 1,
    walking: false,
    frame: 0
};

// ==========================================
// 4. HELPER FUNCTION
// ==========================================

function pixel(x, y, width, height, color) {
    ctx.fillStyle = color;

    ctx.fillRect(
        Math.round(x),
        Math.round(y),
        width,
        height
    );
}
function getSnowAmount() {
    const start = 2200;
    const end = 2700;

    return Math.max(0, Math.min(1, (player.x - start) / (end - start)));
}

function blendColors(color1, color2, amount) {
    const c1 = color1.match(/[a-f0-9]{2}/gi).map(v => parseInt(v, 16));
    const c2 = color2.match(/[a-f0-9]{2}/gi).map(v => parseInt(v, 16));

    const result = c1.map((v, i) =>
        Math.round(v + (c2[i] - v) * amount)
    );

    return "#" + result.map(v => v.toString(16).padStart(2, "0")).join("");
}
// ==========================================
// 5. BACKGROUND
// ==========================================

function drawBackground() {

    const snow = getSnowAmount();

    // Sky
    const skyColor = blendColors("#b9d9e8", "#dceaf5", snow);
    pixel(0, 0, WIDTH, HEIGHT, skyColor);

    // Sun
    const sunColor = blendColors("#ffe3a3", "#ffffff", snow);
    pixel(740 - cameraX * 0.1, 75, 65, 65, sunColor);

    // Distant hills
    const hillColor = blendColors("#a8c9b0", "#dce8f0", snow);

    for (let i = 0; i < 15; i++) {

        const x = i * 250 - cameraX * 0.25;

        pixel(x, 280, 190, 150, hillColor);
        pixel(x + 30, 250, 130, 30, hillColor);
        pixel(x + 60, 230, 70, 20, hillColor);
    }

    // Clouds
    for (let i = 0; i < 10; i++) {

        const x = (i * 350 - cameraX * 0.4) % 1200;
        const cloudX = x < -100 ? x + 1200 : x;
        const y = 80 + (i % 3) * 45;

        pixel(cloudX, y, 75, 20, "#ffffff");
        pixel(cloudX + 20, y - 15, 40, 20, "#ffffff");
        pixel(cloudX + 50, y, 35, 15, "#ffffff");
    }
}

// ==========================================
// 6. GROUND
// ==========================================

function drawGround() {

    const snow = getSnowAmount();

    const groundColor = blendColors("#83a96d", "#edf3f7", snow);
    const lightTexture = blendColors("#a4c98b", "#ffffff", snow);
    const darkTexture = blendColors("#648b58", "#c5d9e8", snow);

    pixel(
        0,
        GROUND_Y,
        WIDTH,
        HEIGHT - GROUND_Y,
        groundColor
    );

    // Ground texture
    for (let i = 0; i < 120; i++) {

        const x = (i * 45 - cameraX) % 1000;
        const groundX = x < 0 ? x + 1000 : x;

        pixel(groundX, GROUND_Y + 15, 7, 5, lightTexture);
        pixel(groundX + 15, GROUND_Y + 40, 6, 5, darkTexture);
        pixel(groundX + 30, GROUND_Y + 65, 5, 5, lightTexture);
    }
}

// ==========================================
// 7. FLOWERS
// ==========================================

function drawFlowers() {

    for (let i = 0; i < 70; i++) {

        const x = i * 45 - cameraX;

        if (x < -20 || x > WIDTH + 20) continue;

        const y = GROUND_Y + 12 + (i % 3) * 18;

        // Flower petals
        pixel(x, y, 6, 6, "#ffffff");
        pixel(x + 6, y, 6, 6, "#f4b7cc");
        pixel(x + 3, y - 4, 6, 6, "#f4b7cc");

        // Flower centre
        pixel(x + 4, y + 2, 4, 4, "#f7d879");
    }
}

// ==========================================
// 8. TREES
// ==========================================

const trees = [
    // Meadow trees
    { x: 350, size: 1.2 },
    { x: 800, size: 1.5 },
    { x: 1100, size: 1.1 },
    { x: 1550, size: 1.6 },
    { x: 2050, size: 1.2 },
    { x: 2450, size: 1.5 },

    // Snowy forest
    { x: 2750, size: 1.3 },
    { x: 2950, size: 1.5 },
    { x: 3150, size: 1.2 },
    { x: 3350, size: 1.6 }
];

function drawTree(tree) {

    const x = tree.x - cameraX;
    const s = tree.size;

    if (x < -100 || x > WIDTH + 100) return;

    const snow = getSnowAmount();

    // Trunk
    pixel(x + 25 * s, GROUND_Y - 75 * s,
          15 * s, 75 * s, "#79523a");

    // Tree colours gradually change
    const leaf1 = blendColors("#568b61", "#456b70", snow);
    const leaf2 = blendColors("#6ba574", "#638b9b", snow);
    const leaf3 = blendColors("#477b56", "#385b73", snow);

    // Leaves
    pixel(x + 5 * s, GROUND_Y - 120 * s,
          55 * s, 50 * s, leaf1);

    pixel(x - 5 * s, GROUND_Y - 95 * s,
          35 * s, 35 * s, leaf2);

    pixel(x + 35 * s, GROUND_Y - 100 * s,
          40 * s, 40 * s, leaf3);

    pixel(x + 15 * s, GROUND_Y - 145 * s,
          35 * s, 40 * s, leaf2);

    // Snow on branches
    if (snow > 0) {

        const white = `rgba(255,255,255,${snow})`;

        ctx.fillStyle = white;

        ctx.fillRect(x + 8 * s, GROUND_Y - 122 * s, 48 * s, 7 * s);
        ctx.fillRect(x - 3 * s, GROUND_Y - 97 * s, 30 * s, 6 * s);
        ctx.fillRect(x + 37 * s, GROUND_Y - 102 * s, 35 * s, 6 * s);
        ctx.fillRect(x + 17 * s, GROUND_Y - 147 * s, 31 * s, 6 * s);
    }
}
function drawTrees() {
    trees.forEach(drawTree);
}
function drawChristmasDecorations() {

    // Christmas presents
    const presents = [
        { x: 2850, colour: "#c95e70", size: 30 },
        { x: 2890, colour: "#5d9b83", size: 35 },
        { x: 2940, colour: "#d8ad58", size: 28 },
        { x: 3060, colour: "#c95e70", size: 40 },
        { x: 3110, colour: "#85a9cf", size: 30 },
        { x: 3170, colour: "#d8ad58", size: 38 },
        { x: 3260, colour: "#5d9b83", size: 35 },
        { x: 3310, colour: "#c95e70", size: 30 },
        { x: 3370, colour: "#85a9cf", size: 42 },
        { x: 3430, colour: "#d8ad58", size: 32 }
    ];

    presents.forEach(present => {

        const x = present.x - cameraX;
        const size = present.size;
        const y = GROUND_Y - size;

        // Gift box
        pixel(x, y, size, size, present.colour);

        // Vertical ribbon
        pixel(x + size / 2 - 2, y, 4, size, "#fff0d0");

        // Horizontal ribbon
        pixel(x, y + size / 2 - 2, size, 4, "#fff0d0");

        // Bow
        pixel(x + size / 2 - 9, y - 6, 8, 7, "#fff0d0");
        pixel(x + size / 2 + 1, y - 6, 8, 7, "#fff0d0");
    });
}
function drawSnow() {

    const snow = getSnowAmount();

    if (snow <= 0) return;

    ctx.fillStyle = `rgba(255, 255, 255, ${snow})`;

    snowflakes.forEach(flake => {

        // Move snowflakes downwards
        flake.y += flake.speed;

        // Slight horizontal drifting
        flake.x += flake.drift;

        // Reset flakes when they leave the screen
        if (flake.y > HEIGHT) {
            flake.y = -5;
            flake.x = Math.random() * WIDTH;
        }

        if (flake.x > WIDTH) {
            flake.x = 0;
        }

        // Draw snowflake
        ctx.fillRect(
            Math.round(flake.x),
            Math.round(flake.y),
            flake.size,
            flake.size
        );
    });
}
// ==========================================
// 9. BUSHES
// ==========================================

const bushes = [
    200, 600, 950, 1350, 1750, 2200, 2650,
    2800, 3000, 3200, 3400
];

function drawBush(x) {

    const screenX = x - cameraX;

    if (screenX < -80 || screenX > WIDTH + 80) return;

    const snow = getSnowAmount();

    const colour1 = blendColors("#568b61", "#567b79", snow);
    const colour2 = blendColors("#6ba574", "#729b9f", snow);
    const colour3 = blendColors("#477b56", "#456c75", snow);

    pixel(screenX, GROUND_Y - 25, 35, 25, colour1);
    pixel(screenX + 15, GROUND_Y - 40, 35, 40, colour2);
    pixel(screenX + 35, GROUND_Y - 25, 30, 25, colour3);

    // Snow on top
    if (snow > 0) {
        ctx.fillStyle = `rgba(255,255,255,${snow})`;
        ctx.fillRect(screenX + 5, GROUND_Y - 40, 40, 6);
        ctx.fillRect(screenX + 35, GROUND_Y - 27, 25, 5);
    }
}

function drawBushes() {
    bushes.forEach(drawBush);
}
// ==========================================
// 10. CHECKPOINT SIGNS
// ==========================================


const checkpoints = [
    {
        x: 650,
        label: "HOW WE MET",
        title: "How We Met",
        message: "Everything about our first date was perfect. From laying eyes on such a cutie for the first time to how much fun we had at the arcade to our kiss at the end. Just perfect.",
        image: "images/beginning.jpg"
    },
    {
        x: 1250,
        label: "FIRST I LOVE YOU",
        title: "The First I Love You",
        message: "I was so nervous, but having you in my arms made saying it a lot easier. I love you now more than ever",
        image: "images/first-love.jpg"
    },
    {
        x: 1900,
        label: "LONG DISTANCE",
        title: "Our First Long Distance",
        message: "We’ve had to spend a lot of time apart, including now. I think all it did was make our bond stronger. I can't wait to hold you again.",
        image: "images/long-distance.jpg"
    },
    {
        x: 2700,
        label: "CHRISTMAS",
        title: "Merry Christmas, baby 🎄",
        message: "I wish I was there to celebrate with you; I hope this lil world i built for you can be some consolation. I miss you so much",
        image: "images/christmas.jpg"
    }
];
const checkpointImages = {};

checkpoints.forEach(checkpoint => {
    const img = new Image();

    img.onload = () => {
        console.log(`Loaded: ${checkpoint.image}`);
    };

    img.src = checkpoint.image;
    checkpointImages[checkpoint.x] = img;
});

// Currently open memory
let activeCheckpoint = null;

// Prevent repeated interactions while holding E
let interactionPressed = false;


function drawCheckpoints() {

    checkpoints.forEach((checkpoint, index) => {

        const x = checkpoint.x - cameraX;

        if (x < -150 || x > WIDTH + 150) return;

        // Sign post
        pixel(x, GROUND_Y - 85, 8, 85, "#79523a");

        // Sign background
        pixel(x - 55, GROUND_Y - 115, 120, 35, "#a65f75");

        // Sign border
        pixel(x - 55, GROUND_Y - 115, 120, 4, "#f5d5dc");
        pixel(x - 55, GROUND_Y - 84, 120, 4, "#f5d5dc");

        // Sign text
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 10px monospace";
        ctx.textAlign = "center";

        ctx.fillText(
            checkpoint.label,
            x + 5,
            GROUND_Y - 93
        );

        // Small heart decoration
        ctx.fillStyle = "#ffd5df";
        ctx.font = "12px monospace";

        ctx.fillText("♥", x + 5, GROUND_Y - 125);
    });
}

// ==========================================
// CHECKPOINT INTERACTIONS
// ==========================================

function getNearbyCheckpoint() {

    for (const checkpoint of checkpoints) {

        const distance = Math.abs(
            player.x + player.width / 2 - checkpoint.x
        );

        if (distance < 85) {
            return checkpoint;
        }
    }

    return null;
}

function updateCheckpoints() {

    const nearby = getNearbyCheckpoint();

    if (interactionPressed) {

        if (activeCheckpoint) {
            // Close current memory
            activeCheckpoint = null;

        } else if (nearby) {
            // Open nearby memory
            activeCheckpoint = nearby;
        }

        interactionPressed = false;
    }
}

// ==========================================
// INTERACTION PROMPT
// ==========================================

function drawInteractionPrompt() {
    if (activeCheckpoint) return;

    const nearby = getNearbyCheckpoint();
    if (!nearby) return;

    const promptX = WIDTH / 2 + 60;
    const promptY = 380;

    pixel(promptX - 18, promptY - 14, 36, 28, "#704c57");

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px monospace";
    ctx.textAlign = "center";
    ctx.fillText("E", promptX, promptY + 5);
}

// ==========================================
// MEMORY POPUP
// ==========================================

function drawMemoryPopup() {
    if (!activeCheckpoint) return;

    // Dark overlay
    ctx.fillStyle = "rgba(35, 25, 40, 0.65)";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Popup dimensions
    const boxWidth = 650;
    const boxHeight = 330;
    const boxX = (WIDTH - boxWidth) / 2;
    const boxY = (HEIGHT - boxHeight) / 2;

    // Popup background
    pixel(boxX, boxY, boxWidth, boxHeight, "#fff5ed");
    pixel(boxX, boxY, boxWidth, 7, "#d889a5");
    pixel(boxX, boxY + boxHeight - 7, boxWidth, 7, "#d889a5");

    // Photograph dimensions and position
    const photoX = boxX + 30;
    const photoY = boxY + 55;
    const photoSize = 240;

    // Display checkpoint photograph
    const img = checkpointImages[activeCheckpoint.x];

if (img && img.complete && img.naturalWidth > 0) {

    const scale = Math.min(
        photoSize / img.naturalWidth,
        photoSize / img.naturalHeight
    );

    const drawWidth = img.naturalWidth * scale;
    const drawHeight = img.naturalHeight * scale;

    const drawX = photoX + (photoSize - drawWidth) / 2;
    const drawY = photoY + (photoSize - drawHeight) / 2;

    ctx.save();

    ctx.beginPath();
    ctx.roundRect(drawX, drawY, drawWidth, drawHeight, 12);
    ctx.clip();

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);

    ctx.restore();

} else {
    pixel(photoX, photoY, photoSize, photoSize, "#ead6d0");
}

    // Text area
    const textX = boxX + 320;
    const textWidth = 295;

    // Heart decoration
    ctx.fillStyle = "#d889a5";
    ctx.font = "24px monospace";
    ctx.textAlign = "center";
    ctx.fillText("♥", textX + textWidth / 2, boxY + 65);

    // Title
    ctx.fillStyle = "#a65f75";
    ctx.font = "bold 23px Georgia";
    ctx.fillText(activeCheckpoint.title, textX + textWidth / 2, boxY + 115);

    // Message
    ctx.fillStyle = "#704c57";
    ctx.font = "17px Georgia";

    const words = activeCheckpoint.message.split(" ");
    let line = "";
    let lines = [];

    for (const word of words) {
        const testLine = line + word + " ";

        if (ctx.measureText(testLine).width > textWidth - 20) {
            lines.push(line);
            line = word + " ";
        } else {
            line = testLine;
        }
    }

    lines.push(line);

    lines.forEach((text, index) => {
        ctx.fillText(
            text.trim(),
            textX + textWidth / 2,
            boxY + 165 + index * 25
        );
    });

    // Closing instruction
    ctx.fillStyle = "#a65f75";
    ctx.font = "13px monospace";
    ctx.fillText(
        "PRESS E or Enter TO CLOSE",
        WIDTH / 1.55,
        boxY + 305
    );
}

// ==========================================
// 11. CHARACTER
// ==========================================

function drawPlayer() {

    const x = Math.round(player.x - cameraX);
    const y = Math.round(player.y);

    // Walking animation
    const step = player.walking
        ? Math.floor(player.frame / 8) % 2
        : 0;

    const legOffset = step === 0 ? 0 : 3;

    ctx.save();

    // Character direction
    if (player.direction === -1) {
        ctx.translate(x + player.width, 0);
        ctx.scale(-1, 1);
    } else {
        ctx.translate(x, 0);
    }

    // Hair at the back
    pixel(3, y, 26, 17, "#302329");
    pixel(2, y + 10, 7, 24, "#302329");
    pixel(24, y + 10, 7, 24, "#302329");

    // Face
    pixel(7, y + 9, 19, 23, "#c99b70");

    // Hair fringe
    pixel(5, y + 7, 23, 8, "#302329");
    pixel(5, y + 13, 5, 7, "#302329");

    
    // Eyes
    pixel(11, y + 20, 3, 3, "#302329");
    pixel(20, y + 20, 3, 3, "#302329");

    // Small smile
    pixel(15, y + 27, 5, 2, "#9b6259");


    // Neck
    pixel(13, y + 31, 7, 5, "#c99b70");

    // Body
    pixel(5, y + 34, 23, 17, "#d889a5");

    // Shirt detail
    pixel(13, y + 37, 7, 4, "#f3c4d2");

    // Arms
    pixel(1, y + 36, 5, 15, "#c99b70");
    pixel(27, y + 36, 5, 15, "#c99b70");

    // Skirt
    pixel(4, y + 49, 25, 7, "#a65f75");

    // Animated legs
    if (player.walking) {

        pixel(7, y + 55, 8, 7, "#654b63");
        pixel(20, y + 55, 8, 7, "#654b63");

        if (step === 0) {
            pixel(5, y + 60, 11, 4, "#4b3545");
            pixel(21, y + 62, 10, 4, "#4b3545");
        } else {
            pixel(5, y + 62, 10, 4, "#4b3545");
            pixel(19, y + 60, 11, 4, "#4b3545");
        }

    } else {

        pixel(7, y + 55, 8, 7, "#654b63");
        pixel(20, y + 55, 8, 7, "#654b63");

        pixel(5, y + 61, 11, 4, "#4b3545");
        pixel(19, y + 61, 11, 4, "#4b3545");
    }

    ctx.restore();
}
function drawPug() {
    const x = player.x - cameraX + 38;
    const y = GROUND_Y - 4;

    const body = "#38383d";
    const muzzle = "#77777d";
    const dark = "#242428";

    // Body
    pixel(x + 5, y - 15, 23, 15, body);

    // Legs
    pixel(x + 7, y - 5, 5, 9, dark);
    pixel(x + 20, y - 5, 5, 9, dark);

    // Head
    pixel(x + 15, y - 24, 18, 17, body);

    // Ears
    pixel(x + 28, y - 25, 6, 8, dark);
    pixel(x + 12, y - 26, 6, 8, dark);

    // Lighter muzzle
    pixel(x + 20, y - 13, 13, 7, muzzle);

    // Eyes
    pixel(x + 28, y - 20, 3, 3, "#ffffff");
    pixel(x + 20, y - 20, 3, 3, "#ffffff");

    // Nose
    pixel(x + 26, y - 12, 4, 3, "#171719");
}

// ==========================================
// 12. PLAYER MOVEMENT
// ==========================================

function updatePlayer() {
    if (activeCheckpoint) {
    player.walking = false;
    player.frame = 0;
    return;
    }
    player.walking = false;

    if (keys["arrowright"] || keys["d"]) {

        player.x += player.speed;
        player.direction = 1;
        player.walking = true;
    }

    if (keys["arrowleft"] || keys["a"]) {

        player.x -= player.speed;
        player.direction = -1;
        player.walking = true;
    }

    // World boundaries
    player.x = Math.max(
        0,
        Math.min(WORLD_WIDTH - player.width, player.x)
    );

    // Walking animation
    if (player.walking) {
        player.frame++;
    } else {
        player.frame = 0;
    }

    // Camera follows player
    cameraX = player.x - WIDTH / 2;

    cameraX = Math.max(
        0,
        Math.min(WORLD_WIDTH - WIDTH, cameraX)
    );
}

// ==========================================
// 13. MAIN GAME LOOP
// ==========================================

    
function gameLoop() {

    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    updatePlayer();
    updateCheckpoints();

    drawBackground();
    drawGround();
    drawTrees();
    drawBushes();
    drawFlowers();
    drawChristmasDecorations();
    drawCheckpoints();
    drawSnow();
    drawPlayer();
    drawPug();

    // Draw interaction prompt or memory popup
    drawInteractionPrompt();
    drawMemoryPopup();

    animationTime++;

    requestAnimationFrame(gameLoop);
}

// ==========================================
// 14. START GAME
// ==========================================

gameLoop();
