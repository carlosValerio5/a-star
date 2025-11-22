import { Node } from "./Node.js";
import { heuristic, getNeighbors } from "./AStar.js";
// Constants
const ROWS = 20;
const COLS = 30;
const ANIMATION_DELAY_CURRENT = 20;
const ANIMATION_DELAY_PATH = 30;
// Grid state
const grid = [];
let startNode = null;
let endNode = null;
let isDrawing = false;
let isVisualizing = false;
// Grid initialization
function initGrid() {
    const gridEl = document.getElementById('grid');
    if (!gridEl) {
        throw new Error("Failed to load grid element");
    }
    gridEl.style.gridTemplateColumns = `repeat(${COLS}, 25px)`;
    for (let row = 0; row < ROWS; row++) {
        grid[row] = [];
        for (let col = 0; col < COLS; col++) {
            const node = new Node(row, col);
            const rowArray = grid[row];
            if (!rowArray)
                throw new Error("Grid row not initialized");
            rowArray[col] = node;
            const cell = createCell(row, col, node);
            gridEl.appendChild(cell);
        }
    }
    document.addEventListener('mouseup', handleMouseUp);
    setDefaultStartAndEnd();
}
function createCell(row, col, node) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.dataset.row = String(row);
    cell.dataset.col = String(col);
    cell.addEventListener('mousedown', (e) => handleMouseDown(e, node, cell));
    cell.addEventListener('mouseenter', (e) => handleMouseEnter(e, node, cell));
    cell.addEventListener('contextmenu', (e) => e.preventDefault());
    return cell;
}
function setDefaultStartAndEnd() {
    const defaultStartRow = 10;
    const defaultStartCol = 5;
    const defaultEndRow = 10;
    const defaultEndCol = 24;
    const gridRowStart = grid[defaultStartRow];
    if (!gridRowStart)
        throw new Error("Grid row not initialized");
    if (!gridRowStart[defaultStartCol])
        throw new Error('Start Node could not be initialized');
    startNode = gridRowStart[defaultStartCol];
    if (!startNode)
        throw new Error('Failed to resolve startNode');
    startNode.isStart = true;
    const startCell = getCellElement(defaultStartRow, defaultStartCol);
    if (!startCell)
        console.log('Start cell not found');
    startCell?.classList.add('start');
    const gridRowEnd = grid[defaultEndRow];
    if (!gridRowEnd)
        throw new Error("Grid row for end node not initialized");
    if (!gridRowEnd[defaultEndCol])
        throw new Error('End Node could not be initialized');
    endNode = gridRowEnd[defaultEndCol];
    if (!endNode)
        throw new Error('Failed to resolve end Node');
    endNode.isEnd = true;
    const endCell = getCellElement(defaultEndRow, defaultEndCol);
    if (!endCell)
        console.log("End cell not found");
    endCell?.classList.add('end');
}
// Event handlers
function handleMouseDown(e, node, cell) {
    if (isVisualizing)
        return;
    e.preventDefault();
    isDrawing = true;
    if (e.ctrlKey || e.metaKey) {
        setEnd(node, cell);
    }
    else if (e.button === 2) {
        setStart(node, cell);
    }
    else {
        toggleWall(node, cell);
    }
}
function handleMouseEnter(e, node, cell) {
    if (!isDrawing || isVisualizing)
        return;
    if (e.buttons === 1 && !e.ctrlKey && !e.metaKey) {
        toggleWall(node, cell);
    }
}
function handleMouseUp() {
    isDrawing = false;
}
// Node manipulation
function setStart(node, cell) {
    if (node.isEnd)
        return;
    if (startNode) {
        startNode.isStart = false;
        const oldCell = getCellElement(startNode.row, startNode.col);
        oldCell?.classList.remove('start');
    }
    startNode = node;
    node.isStart = true;
    node.isWall = false;
    cell.classList.remove('wall');
    cell.classList.add('start');
}
function setEnd(node, cell) {
    if (node.isStart)
        return;
    if (endNode) {
        endNode.isEnd = false;
        const oldCell = getCellElement(endNode.row, endNode.col);
        oldCell?.classList.remove('end');
    }
    endNode = node;
    node.isEnd = true;
    node.isWall = false;
    cell.classList.remove('wall');
    cell.classList.add('end');
}
function toggleWall(node, cell) {
    if (node.isStart || node.isEnd)
        return;
    node.isWall = !node.isWall;
    cell.classList.toggle('wall');
}
// Grid operations
function clearPath() {
    const cells = document.querySelectorAll('.cell');
    cells.forEach(cell => {
        cell.classList.remove('visited', 'path', 'current');
    });
    grid.forEach(row => {
        row.forEach(node => node.reset());
    });
    updateStatus('');
    isVisualizing = false;
}
function clearGrid() {
    clearPath();
    const cells = document.querySelectorAll('.cell');
    cells.forEach(cell => {
        const rowStr = cell.getAttribute('data-row');
        const colStr = cell.getAttribute('data-col');
        if (!rowStr || !colStr)
            return;
        const row = parseInt(rowStr, 10);
        const col = parseInt(colStr, 10);
        const node = grid[row]?.[col];
        if (node && !node.isStart && !node.isEnd) {
            node.isWall = false;
            cell.classList.remove('wall');
        }
    });
}
async function visualize() {
    if (!startNode || !endNode) {
        updateStatus('⚠️ Please set start and end points!');
        return;
    }
    if (isVisualizing)
        return;
    isVisualizing = true;
    clearPath();
    updateStatus('🔍 Searching for path...');
    const result = await aStar();
    if (result.found) {
        await drawPath(result.path);
        updateStatus(`✅ Path found! Length: ${result.path.length}`);
    }
    else {
        updateStatus('❌ No path found!');
    }
    isVisualizing = false;
}
async function aStar() {
    if (!startNode || !endNode) {
        throw new Error("Start or end node is missing");
    }
    const openSet = [startNode];
    const closedSet = new Set();
    startNode.g = 0;
    startNode.h = heuristic(startNode, endNode);
    startNode.f = startNode.h;
    while (openSet.length > 0) {
        const { node: current, index: currentIdx } = findLowestFScore(openSet);
        await visualizeCurrentNode(current);
        if (current === endNode) {
            const path = reconstructPath(current);
            return { found: true, path };
        }
        openSet.splice(currentIdx, 1);
        closedSet.add(current);
        visualizeVisitedNode(current);
        const neighbors = getNeighbors(current, grid, ROWS, COLS);
        for (const neighbor of neighbors) {
            if (closedSet.has(neighbor))
                continue;
            const tentativeG = current.g + 1;
            if (!openSet.includes(neighbor)) {
                openSet.push(neighbor);
            }
            else if (tentativeG >= neighbor.g) {
                continue;
            }
            updateNeighborCosts(neighbor, current, tentativeG, endNode);
        }
    }
    return { found: false, path: [] };
}
function findLowestFScore(openSet) {
    let lowestNode = openSet[0];
    let lowestIndex = 0;
    for (let i = 1; i < openSet.length; i++) {
        const currentNode = openSet[i];
        if (!currentNode)
            throw new Error(`Open set ${i} not initialized`);
        if (!lowestNode)
            throw new Error('Lowest Node not initialized');
        if (currentNode.f < lowestNode.f) {
            lowestNode = openSet[i];
            lowestIndex = i;
        }
    }
    if (!lowestNode)
        throw new Error('Failed to initialize lowest node');
    return { node: lowestNode, index: lowestIndex };
}
async function visualizeCurrentNode(node) {
    if (node.isStart || node.isEnd)
        return;
    const cell = getCellElement(node.row, node.col);
    if (!cell)
        return;
    cell.classList.add('current');
    await sleep(ANIMATION_DELAY_CURRENT);
    cell.classList.remove('current');
}
function visualizeVisitedNode(node) {
    if (node.isStart || node.isEnd)
        return;
    const cell = getCellElement(node.row, node.col);
    cell?.classList.add('visited');
}
function updateNeighborCosts(neighbor, current, tentativeG, endNode) {
    neighbor.parent = current;
    neighbor.g = tentativeG;
    neighbor.h = heuristic(neighbor, endNode);
    neighbor.f = neighbor.g + neighbor.h;
}
function reconstructPath(node) {
    const path = [];
    let current = node;
    while (current !== null) {
        path.unshift(current);
        current = current.parent;
    }
    return path;
}
async function drawPath(path) {
    for (let i = 1; i < path.length - 1; i++) {
        const node = path[i];
        if (!node)
            continue;
        const cell = getCellElement(node.row, node.col);
        if (!cell)
            continue;
        cell.classList.remove('visited');
        cell.classList.add('path');
        await sleep(ANIMATION_DELAY_PATH);
    }
}
// Utility functions
function getCellElement(row, col) {
    return document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
}
function updateStatus(message) {
    const statusEl = document.getElementById('status');
    if (statusEl) {
        statusEl.textContent = message;
    }
}
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
// Initialize on load
try {
    initGrid();
}
catch (e) {
    if (e instanceof Error)
        console.log(e.message);
}
// Export functions for HTML button handlers
window.visualize = visualize;
window.clearPath = clearPath;
window.clearGrid = clearGrid;
//# sourceMappingURL=main.js.map