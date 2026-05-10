const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const gridCols = 16;
const gridRows = 10;
const cellSize = 50;

let currentPlayer = 1;
let catCheese = 0;
let mouseCheese = 0;
let totalCheeseOnMap = 0;
let units = [];
let selectedUnit = null;
let turnTimer = 30;

let activeBubble = null;
let powerUpActive = false;
let pulseSize = 24;
let pulseDir = 0.2;

let gameStarted = false;

let gameMap = [
    [2, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0],
    [0, 1, 0, 4, 0, 0, 1, 0, 0, 0, 0, 0, 4, 1, 0, 0],
    [0, 0, 0, 0, 0, 4, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0],
    [0, 0, 0, 4, 4, 0, 0, 0, 0, 4, 4, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    [0, 1, 0, 0, 0, 1, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 4, 4, 4, 0, 0, 4, 0, 1, 0, 0, 0, 0],
    [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 1, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 3]
];

function countInitialCheese() {
    totalCheeseOnMap = 0;
    for(let r=0; r<gridRows; r++) {
        for(let c=0; c<gridCols; c++) {
            if(gameMap[r][c] === 1) totalCheeseOnMap++;
        }
    }
}


function drawMap() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let r = 0; r < gridRows; r++) {
        for (let c = 0; c < gridCols; c++) {
            let x = c * cellSize;
            let y = r * cellSize;
            ctx.strokeStyle = "#dcdde1";
            ctx.strokeRect(x, y, cellSize, cellSize);

            if (gameMap[r][c] === 1) drawCheese(x + 25, y + 25);
            else if (gameMap[r][c] === 2) drawBase(x + 25, y + 25, "#e74c3c");
            else if (gameMap[r][c] === 3) drawBase(x + 25, y + 25, "#34495e");
            else if (gameMap[r][c] === 4) drawObstacle(x, y);
        }
    }
}

function drawObstacle(x, y) {
    ctx.fillStyle = "#5d4037";
    ctx.beginPath();
    ctx.roundRect(x + 5, y + 5, cellSize - 10, cellSize - 10, 8);
    ctx.fill();
}

function drawCheese(x, y) {
    ctx.fillStyle = "#f1c40f";
    ctx.beginPath();
    ctx.moveTo(x - 15, y + 10); ctx.lineTo(x + 15, y + 10); ctx.lineTo(x, y - 15);
    ctx.fill();
    ctx.fillStyle = "#d4ac0d";
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
}

function drawBase(x, y, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill();
}

function drawCatHead(x, y) {
    ctx.fillStyle = "#95a5a6";
    ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 5); ctx.lineTo(x - 10, y - 20); ctx.lineTo(x - 5, y - 10);
    ctx.moveTo(x + 15, y - 5); ctx.lineTo(x + 10, y - 20); ctx.lineTo(x + 5, y - 10);
    ctx.fill();
}

function drawMouseHead(x, y) {
    ctx.fillStyle = "#7f8c8d";
    ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x - 10, y - 10, 7, 0, Math.PI * 2);
    ctx.arc(x + 10, y - 10, 7, 0, Math.PI * 2); ctx.fill();
}

function drawUnits() {
    if (powerUpActive) {
        pulseSize += pulseDir;
        if (pulseSize > 32 || pulseSize < 22) pulseDir *= -1;
    } else {
        pulseSize = 24;
    }

    units.forEach(unit => {
        let x = unit.col * cellSize + 25;
        let y = unit.row * cellSize + 25;
        if (selectedUnit === unit) {
            ctx.fillStyle = powerUpActive ? "rgba(255, 215, 0, 0.6)" : "rgba(241, 196, 15, 0.4)";
            ctx.beginPath(); ctx.arc(x, y, pulseSize, 0, Math.PI * 2); ctx.fill();
        }
        if (unit.player === 1) drawCatHead(x, y);
        else drawMouseHead(x, y);
        ctx.fillStyle = "white"; ctx.font = "bold 14px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(unit.ap, x, y);
    });
}

function drawBubble() {
    if (activeBubble && activeBubble.timer > 0) {
        ctx.fillStyle = "white"; ctx.strokeStyle = "#5d4037"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(activeBubble.x - 70, activeBubble.y - 50, 140, 35, 10);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "black"; ctx.font = "bold 13px Arial"; ctx.textAlign = "center";
        ctx.fillText(activeBubble.text, activeBubble.x, activeBubble.y - 28);
        activeBubble.timer--;
    }
}

function drawEverything() {
    drawMap();
    drawUnits();
    drawBubble();
}


function checkVictory() {
    if (totalCheeseOnMap === 0) {
        playSound('end');
        if (sounds.music) sounds.music.pause();
        let winnerText = (catCheese > mouseCheese) ? "A Cicák nyertek!" : (mouseCheese > catCheese) ? "Az Egerek nyertek!" : "Döntetlen!";
        setTimeout(() => { alert("ELFOGYOTT A SAJT!\n" + winnerText); location.reload(); }, 200);
        return true;
    }
    return false;
}

function activatePowerUp() {
    playSound('powerUp');
    powerUpActive = true;
    if (selectedUnit) selectedUnit.ap += 3;
}

function checkMeeting(mover) {
    units.forEach(other => {
        if (other.player !== mover.player) {
            let dist = Math.abs(mover.row - other.row) + Math.abs(mover.col - other.col);
            if (dist === 1) {
                if (catCheese < mouseCheese) {
                    let catUnit = (mover.player === 1) ? mover : other;
                    executeTheft(catUnit, 1);
                } else if (mouseCheese < catCheese) {
                    let mouseUnit = (mover.player === 2) ? mover : other;
                    executeTheft(mouseUnit, 2);
                }
            }
        }
    });
}

function executeTheft(stealerUnit, stealerPlayer) {
    let amount = 2;
    if (stealerPlayer === 1 && mouseCheese > 0) {
        mouseCheese -= Math.min(mouseCheese, amount); catCheese += amount;
        activeBubble = { x: stealerUnit.col * cellSize + 25, y: stealerUnit.row * cellSize, text: "Azt még megeszed?", timer: 100 };
    } else if (stealerPlayer === 2 && catCheese > 0) {
        catCheese -= Math.min(catCheese, amount); mouseCheese += amount;
        activeBubble = { x: stealerUnit.col * cellSize + 25, y: stealerUnit.row * cellSize, text: "Azt még megeszed?", timer: 100 };
    }
    updateScore();
}

function updateScore() {
    document.getElementById("cat-cheese").innerText = catCheese;
    document.getElementById("mouse-cheese").innerText = mouseCheese;
}

canvas.addEventListener("click", function(event) {
    if (!gameStarted) {
        startBackgroundMusic();
        playSound('meow');
        gameStarted = true;
    }

    const rect = canvas.getBoundingClientRect();
    const col = Math.floor((event.clientX - rect.left) / cellSize);
    const row = Math.floor((event.clientY - rect.top) / cellSize);

    let clickedUnit = units.find(u => u.row === row && u.col === col && u.player === currentPlayer);

    if (clickedUnit) {
        selectedUnit = clickedUnit;
    } else if (selectedUnit && selectedUnit.ap > 0) {
        let dist = Math.abs(selectedUnit.row - row) + Math.abs(selectedUnit.col - col);
        if (dist === 1 && row >= 0 && row < gridRows && col >= 0 && col < gridCols && gameMap[row][col] !== 4) {
            selectedUnit.row = row;
            selectedUnit.col = col;
            selectedUnit.ap--;

            checkMeeting(selectedUnit);

            if (gameMap[row][col] === 1) {
                playSound('eat');

                if (currentPlayer === 1) {
                    catCheese++;
                    if (catCheese % 4 === 0) activatePowerUp();
                } else {
                    mouseCheese++;
                    if (mouseCheese % 4 === 0) activatePowerUp();
                }
                gameMap[row][col] = 0;
                totalCheeseOnMap--;
                updateScore();
                checkVictory();
            }
        }
    }
});

function endTurn() {
    if (checkVictory()) return;

    currentPlayer = (currentPlayer === 1) ? 2 : 1;
    if (currentPlayer === 1) {
        playSound('meow');
    } else {
        playSound('squeak');
    }

    selectedUnit = null;
    turnTimer = 30;
    powerUpActive = false;
    units.forEach(u => u.ap = 3);
    document.getElementById("player-name").innerText = (currentPlayer === 1 ? "Cicák" : "Egerek");
}

setInterval(() => {
    if (turnTimer > 0) {
        turnTimer--;
        document.getElementById("timer").innerText = turnTimer;
    } else {
        endTurn();
    }
}, 1000);

function gameLoop() {
    drawEverything();
    requestAnimationFrame(gameLoop);
}

function toggleHelp() { document.getElementById("help-window").classList.toggle("hidden"); }
function saveGame() {
    const state = { map: gameMap, units: units, cat: catCheese, mouse: mouseCheese, p: currentPlayer, t: totalCheeseOnMap };
    localStorage.setItem("h49xj2_save", JSON.stringify(state));
    alert("Mentve!");
}
function loadGame() {
    const saved = localStorage.getItem("h49xj2_save");
    if (saved) {
        const d = JSON.parse(saved);
        gameMap = d.map; units = d.units; catCheese = d.cat; mouseCheese = d.mouse; currentPlayer = d.p; totalCheeseOnMap = d.t;
        updateScore(); alert("Betöltve!");
    }
}

countInitialCheese();
units = [{ type: "scout", player: 1, row: 0, col: 0, ap: 3 }, { type: "scout", player: 2, row: 9, col: 15, ap: 3 }];
gameLoop();