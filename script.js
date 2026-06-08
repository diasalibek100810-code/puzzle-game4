const menu = document.getElementById("menu");
const game = document.getElementById("game");

const startBtn = document.getElementById("startBtn");
const backBtn = document.getElementById("backBtn");

const imageInput = document.getElementById("imageInput");
const mode = document.getElementById("mode");

const board = document.getElementById("board");
const movesEl = document.getElementById("moves");
const timerEl = document.getElementById("timer");
const messageEl = document.getElementById("message");

let size = 3;
let imageURL = "";
let moves = 0;

let dragged = null;

// таймер
let time = 0;
let timerInterval = null;

// старт игры
startBtn.onclick = () => {
    if (!imageInput.files[0]) {
        alert("Выбери картинку!");
        return;
    }

    const file = imageInput.files[0];
    imageURL = URL.createObjectURL(file);

    size = parseInt(mode.value);

    menu.classList.add("hidden");
    game.classList.remove("hidden");

    createPuzzle();
    startTimer();
};

// назад в меню
backBtn.onclick = () => {
    game.classList.add("hidden");
    menu.classList.remove("hidden");

    stopTimer();
};

// таймер
function startTimer() {
    time = 0;
    timerEl.textContent = "Время: 0 сек";

    timerInterval = setInterval(() => {
        time++;
        timerEl.textContent = "Время: " + time + " сек";
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
}

// создание пазла
function createPuzzle() {
    board.innerHTML = "";
    moves = 0;
    movesEl.textContent = "Ходы: 0";
    messageEl.textContent = "";

    board.style.gridTemplateColumns = `repeat(${size}, 1fr)`;

    for (let i = 0; i < size * size; i++) {
        const piece = document.createElement("div");

        piece.classList.add("piece");
        piece.dataset.correct = i;
        piece.dataset.current = i;

        piece.style.backgroundImage = `url(${imageURL})`;
        piece.style.backgroundSize = `${size * 100}% ${size * 100}%`;

        const x = i % size;
        const y = Math.floor(i / size);

        piece.style.backgroundPosition =
            `${(x * 100) / (size - 1)}% ${(y * 100) / (size - 1)}%`;

        addControls(piece);
        board.appendChild(piece);
    }

    shuffle();
}

// управление
function addControls(piece) {

    piece.setAttribute("draggable", true);

    piece.addEventListener("dragstart", () => {
        dragged = piece;
    });

    piece.addEventListener("dragover", e => e.preventDefault());

    piece.addEventListener("drop", () => {
        swap(piece, dragged);
    });

    piece.addEventListener("touchstart", () => {
        dragged = piece;
    });

    piece.addEventListener("touchend", (e) => {
        const t = e.changedTouches[0];
        const target = document.elementFromPoint(t.clientX, t.clientY);

        if (target && target.classList.contains("piece")) {
            swap(piece, target);
        }
    });
}

// swap
function swap(a, b) {
    if (!a || !b || a === b) return;

    const temp = a.dataset.current;
    a.dataset.current = b.dataset.current;
    b.dataset.current = temp;

    const next = a.nextSibling;
    board.insertBefore(a, b);
    board.insertBefore(b, next);

    moves++;
    movesEl.textContent = "Ходы: " + moves;

    checkWin();
}

// shuffle
function shuffle() {
    const arr = Array.from(board.children);

    // делаем гарантированно решаемую перемешку
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        board.appendChild(arr[j]);
        arr.splice(j, 1);
    }
}

// победа
function checkWin() {
    const pieces = Array.from(board.children);

    const win = pieces.every((p, index) => {
        return Number(p.dataset.correct) === index;
    });

    if (win) {
        stopTimer();
        messageEl.textContent = `🏆 Победа! Время: ${time} сек | Ходы: ${moves}`;

        saveRecord();

        setTimeout(() => {
            alert("Ты собрал пазл! 🔥");

            saveScore();
updateLeaderboard();

        }, 300);
    }
}

// Рекорд
function saveRecord() {
    const key = "puzzle_best_" + size;
    const best = localStorage.getItem(key);

    if (!best || time < best) {
        localStorage.setItem(key, time);
    }
}

const recordEl = document.getElementById("record");

function updateRecord() {
    const key = "puzzle_best_" + size;
    const best = localStorage.getItem(key);

    recordEl.textContent = best
        ? "Рекорд: " + best + " сек"
        : "Рекорд: -";
}

const starsEl = document.getElementById("stars");

function showStars() {
    let stars = 3;

    if (moves > size * size * 2) stars = 2;
    if (moves > size * size * 3) stars = 1;

    starsEl.textContent = "⭐".repeat(stars);
}

const theme = document.getElementById("theme");

theme.addEventListener("change", () => {
    document.body.className = theme.value;
});

const leaderboard = document.getElementById("leaderboard");

function saveScore() {
    const key = "leader_" + size;
    let data = JSON.parse(localStorage.getItem(key)) || [];

    data.push({ time, moves });
    data.sort((a, b) => a.time - b.time);

    data = data.slice(0, 5); // топ 5

    localStorage.setItem(key, JSON.stringify(data));
}

function updateLeaderboard() {
    const key = "leader_" + size;
    const data = JSON.parse(localStorage.getItem(key)) || [];

    leaderboard.innerHTML =
        "<h3>🏆 Лидеры</h3>" +
        data.map((d, i) =>
            `<div>${i + 1}. ⏱ ${d.time}s | 👣 ${d.moves}</div>`
        ).join("");
}