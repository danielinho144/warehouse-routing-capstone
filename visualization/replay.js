const picker = document.getElementById("replayFile");

let replay;
let deliveryPositions = [];
let pickupPositions = [];
let snapshotIndex = 0;
let timerID = null;


async function readReplay() {
    const file = picker.files[0];
    if (!file) {
        return;
    }
    clearInterval(timerID);
    timerID = null;
    playButton.textContent = "Play";
    const text = await file.text();
    replay = JSON.parse(text);
    const deliveries = new Map();
    for (const order of replay.orders ?? []) {
        const position = order.delivery;
        if (position) {
            deliveries.set(position.row * replay.map.cols + position.col, position);
        }
    }
    deliveryPositions = [...deliveries.values()];
    const pickups = new Map();
    for (const cell of replay.inventory ?? []) {
        const position = cell.pickup;
        if (position) {
            pickups.set(position.row * replay.map.cols + position.col, position);
        }
    }
    pickupPositions = [...pickups.values()];
    snapshotIndex = 0;
    drawGrid(replay.map);
    drawAgents(replay.snapshots[0].agents);
    drawLocations(pickupPositions, "green");
    drawLocations(deliveryPositions, "#c44f00");
    console.log(replay.snapshots[0].tick);
    plannerLabel.textContent = "Planner: " + (replay.planner === "cbs" ? "CBS" :
        replay.planner === "baseline" ? "Baseline" : "Unknown");
    showSnapshotInfo(replay.snapshots[0]);
}

picker.addEventListener("change", readReplay);

const nextButton = document.getElementById("nextTick");
const tickLabel = document.getElementById("tickLabel");
const plannerLabel = document.getElementById("plannerLabel");
const completedLabel = document.getElementById("completedLabel");
nextButton.addEventListener("click", showNextTick);
const playButton = document.getElementById("playPause");
playButton.addEventListener("click", togglePlayback);
const speedPicker = document.getElementById("playbackSpeed");
speedPicker.addEventListener("change", function () {
    if (timerID != null) {
        clearInterval(timerID);
        startPlayback();
    }
});

function togglePlayback() {
    //console.log("Play clicked");
    if (timerID != null) {
        clearInterval(timerID);
        timerID = null;
        playButton.textContent = "Play";
        return;
    } 
    if (!replay || snapshotIndex == replay.snapshots.length -1) {
        return;
    }
    playButton.textContent = "Pause";
    startPlayback();
    
}

function startPlayback() {
    timerID = setInterval(playNextTick, 250 / Number(speedPicker.value));
}

function playNextTick() {
    showNextTick();
    if (snapshotIndex === replay.snapshots.length - 1) {
        clearInterval(timerID);
        timerID = null;
        playButton.textContent = "Play";
    }
}

function showNextTick() {
    //console.log("Next tick clicked");
    if (!replay) {
        return;
    }
    if (snapshotIndex == replay.snapshots.length -1) {
        return;
    }
    snapshotIndex++;
    const snapshot = replay.snapshots[snapshotIndex];
    drawGrid(replay.map);
    drawAgents(snapshot.agents);
    drawLocations(pickupPositions, "green");
    drawLocations(deliveryPositions, "#c44f00");
    console.log(snapshot.tick)
    showSnapshotInfo(snapshot);
}

function showSnapshotInfo(snapshot) {
    tickLabel.textContent = "Tick " + snapshot.tick;
    completedLabel.textContent = "Completed orders: " + (snapshot.completed_orders ?? "Unknown");
    if (snapshot.completed_orders != null && Array.isArray(replay.orders)) {
        completedLabel.textContent += "/" + replay.orders.length;
    }
}

function drawGrid(map) {
    const canvas = document.getElementById("warehouseMap");
    const context = canvas.getContext("2d");
    const cellSize = 6;
    canvas.width = map.cols * cellSize;
    canvas.height = map.rows * cellSize;
    context.fillStyle = "gray";

    for (let row = 0; row < map.rows; row++) {
        for (let col = 0; col < map.cols; col++) {
            const cell = map.cells[row][col];
            if (cell === "T") {
                context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
            }
        }
    }
}

function drawLocations(positions, color) {
    const canvas = document.getElementById("warehouseMap");
    const context = canvas.getContext("2d");
    const cellSize = 6;
    context.strokeStyle = color;
    context.lineWidth = 1;

    for (const position of positions) {
        context.strokeRect(
            position.col * cellSize + 0.5,
            position.row * cellSize + 0.5,
            cellSize - 1,
            cellSize - 1
        );
    }
}

function drawAgents(agents) {
    const canvas = document.getElementById("warehouseMap");
    const context = canvas.getContext("2d");
    const cellSize = 6;
    context.fillStyle = "blue";
    for (const agent of agents) {
       const x = agent.col * cellSize;
       const y = agent.row * cellSize;
       context.fillRect(x, y, cellSize, cellSize);
        
    }
}
