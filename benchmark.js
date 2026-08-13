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

function generateFoodOld() {
    let position;
    do {
        position = {
            x: Math.floor(Math.random() * boardSize.width),
            y: Math.floor(Math.random() * boardSize.height)
        };
    } while (snake.some(segment => segment.x === position.x && segment.y === position.y));
    return position;
}

function generateFoodNew() {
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

console.time('old');
for (let i = 0; i < 1000; i++) {
    generateFoodOld();
}
console.timeEnd('old');

console.time('new');
for (let i = 0; i < 1000; i++) {
    generateFoodNew();
}
console.timeEnd('new');
