const boardSize = { width: 30, height: 20 };

// Create a large snake (e.g., 550 segments out of 600)
const snake = [];
for (let x = 0; x < 27; x++) {
    for (let y = 0; y < 20; y++) {
        snake.push({x, y});
    }
}
for (let y = 0; y < 10; y++) {
    snake.push({x: 27, y});
}

function generateFoodGrid() {
    const grid = new Array(boardSize.width);
    for (let x = 0; x < boardSize.width; x++) {
        grid[x] = new Array(boardSize.height).fill(true);
    }

    for (let i = 0; i < snake.length; i++) {
        const segment = snake[i];
        if (segment.x >= 0 && segment.x < boardSize.width &&
            segment.y >= 0 && segment.y < boardSize.height) {
            grid[segment.x][segment.y] = false;
        }
    }

    const emptyCells = [];
    for (let x = 0; x < boardSize.width; x++) {
        for (let y = 0; y < boardSize.height; y++) {
            if (grid[x][y]) {
                emptyCells.push({ x, y });
            }
        }
    }

    if (emptyCells.length > 0) {
        const randomIndex = Math.floor(Math.random() * emptyCells.length);
        return emptyCells[randomIndex];
    }
    return { x: 0, y: 0 };
}

function generateFoodSet() {
    const occupied = new Set();
    for (let i = 0; i < snake.length; i++) {
        occupied.add(`${snake[i].x},${snake[i].y}`);
    }

    const emptyCells = [];
    for (let x = 0; x < boardSize.width; x++) {
        for (let y = 0; y < boardSize.height; y++) {
            if (!occupied.has(`${x},${y}`)) {
                emptyCells.push({ x, y });
            }
        }
    }

    if (emptyCells.length > 0) {
        const randomIndex = Math.floor(Math.random() * emptyCells.length);
        return emptyCells[randomIndex];
    }
    return { x: 0, y: 0 };
}

function generateFoodFlatArray() {
    const boardArea = boardSize.width * boardSize.height;
    const occupied = new Uint8Array(boardArea);

    for (let i = 0; i < snake.length; i++) {
        const segment = snake[i];
        if (segment.x >= 0 && segment.x < boardSize.width &&
            segment.y >= 0 && segment.y < boardSize.height) {
            occupied[segment.y * boardSize.width + segment.x] = 1;
        }
    }

    const emptyCells = [];
    for (let i = 0; i < boardArea; i++) {
        if (occupied[i] === 0) {
            emptyCells.push(i);
        }
    }

    if (emptyCells.length > 0) {
        const randomIndex = Math.floor(Math.random() * emptyCells.length);
        const index = emptyCells[randomIndex];
        return { x: index % boardSize.width, y: Math.floor(index / boardSize.width) };
    }
    return { x: 0, y: 0 };
}

console.time('grid');
for (let i = 0; i < 10000; i++) {
    generateFoodGrid();
}
console.timeEnd('grid');

console.time('set');
for (let i = 0; i < 10000; i++) {
    generateFoodSet();
}
console.timeEnd('set');

console.time('flatArray');
for (let i = 0; i < 10000; i++) {
    generateFoodFlatArray();
}
console.timeEnd('flatArray');
