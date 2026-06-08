// Game Variables
let n = 3;
let board = [];
let currentPlayer = 1; // 1 or 2
let phase = 'placement'; // 'placement' or 'movement'
let piecesPlaced = { 1: 0, 2: 0 };
let selectedPiece = null; // {r, c}
let gameOver = false;
let p1Symbol = 'X';
let p2Symbol = 'O';

// DOM Elements
const configPanel = document.getElementById('config-panel');
const gameArea = document.getElementById('game-area');
const boardSizeInput = document.getElementById('board-size');
const btnStart = document.getElementById('btn-start');
const boardElement = document.getElementById('board');

const currentPlayerName = document.getElementById('current-player-name');
const gamePhaseText = document.getElementById('game-phase-text');
const p1PiecesText = document.getElementById('p1-pieces');
const p2PiecesText = document.getElementById('p2-pieces');
const totalPieces1 = document.getElementById('total-pieces');
const totalPieces2 = document.getElementById('total-pieces-2');

const btnRestart = document.getElementById('btn-restart');
const winnerModal = document.getElementById('winner-modal');
const winnerText = document.getElementById('winner-text');
const btnPlayAgain = document.getElementById('btn-play-again');

// Event Listeners
btnStart.addEventListener('click', startGame);
btnRestart.addEventListener('click', () => {
    configPanel.classList.remove('hidden');
    gameArea.classList.add('hidden');
});
btnPlayAgain.addEventListener('click', startGame);

function startGame() {
    n = parseInt(boardSizeInput.value);
    if (n < 3 || n > 8) {
        alert("El tamaño debe ser entre 3 y 8");
        return;
    }

    // Config Symbols
    const symbolChoice = document.getElementById('p1-symbol').value;
    p1Symbol = symbolChoice;
    p2Symbol = symbolChoice === 'X' ? 'O' : 'X';

    // Reset State
    board = Array(n).fill(null).map(() => Array(n).fill(0));
    currentPlayer = 1;
    phase = 'placement';
    piecesPlaced = { 1: 0, 2: 0 };
    selectedPiece = null;
    gameOver = false;

    // Update UI
    totalPieces1.innerText = n;
    totalPieces2.innerText = n;
    configPanel.classList.add('hidden');
    gameArea.classList.remove('hidden');
    winnerModal.classList.add('hidden');
    
    updateStatusUI();
    renderBoard();
}

function renderBoard() {
    boardElement.innerHTML = '';
    // Set Grid dynamically
    boardElement.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
    boardElement.style.gridTemplateRows = `repeat(${n}, 1fr)`;

    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.r = r;
            cell.dataset.c = c;
            
            // Add piece if exists
            const cellValue = board[r][c];
            if (cellValue !== 0) {
                const piece = document.createElement('div');
                piece.classList.add('piece', `p${cellValue}`);
                piece.innerText = cellValue === 1 ? p1Symbol : p2Symbol;
                
                // Highlight if selected
                if (selectedPiece && selectedPiece.r === r && selectedPiece.c === c) {
                    piece.classList.add('selected');
                }
                cell.appendChild(piece);
            }

            // Highlight valid moves during movement phase
            if (phase === 'movement' && selectedPiece && cellValue === 0) {
                if (isAdjacent(selectedPiece.r, selectedPiece.c, r, c)) {
                    cell.classList.add('valid-move');
                }
            }

            cell.addEventListener('click', () => handleCellClick(r, c));
            boardElement.appendChild(cell);
        }
    }
}

function handleCellClick(r, c) {
    if (gameOver) return;
    const cellValue = board[r][c];

    if (phase === 'placement') {
        // Must click empty cell
        if (cellValue !== 0) return;

        // Place piece
        board[r][c] = currentPlayer;
        piecesPlaced[currentPlayer]++;
        
        checkGameStateAfterMove();

    } else if (phase === 'movement') {
        // Select own piece
        if (cellValue === currentPlayer) {
            // Deselect if clicking the same piece
            if (selectedPiece && selectedPiece.r === r && selectedPiece.c === c) {
                selectedPiece = null;
            } else {
                selectedPiece = { r, c };
            }
            renderBoard();
            return;
        }

        // Move to empty cell if a piece is selected
        if (cellValue === 0 && selectedPiece) {
            if (isAdjacent(selectedPiece.r, selectedPiece.c, r, c)) {
                // Move
                board[selectedPiece.r][selectedPiece.c] = 0;
                board[r][c] = currentPlayer;
                selectedPiece = null;
                
                checkGameStateAfterMove();
            }
        }
    }
}

function isAdjacent(r1, c1, r2, c2) {
    const rowDiff = Math.abs(r1 - r2);
    const colDiff = Math.abs(c1 - c2);
    // 8 directions (rowDiff <= 1 and colDiff <= 1, but not same cell)
    return (rowDiff <= 1 && colDiff <= 1) && !(rowDiff === 0 && colDiff === 0);
}

function checkGameStateAfterMove() {
    renderBoard();
    
    // Check win
    if (checkWin(currentPlayer)) {
        gameOver = true;
        showWinner();
        return;
    }

    // Switch Player
    currentPlayer = currentPlayer === 1 ? 2 : 1;

    // Check if phase should change to movement
    if (phase === 'placement' && piecesPlaced[1] === n && piecesPlaced[2] === n) {
        phase = 'movement';
    }

    updateStatusUI();
    renderBoard(); // Re-render to update UI (like valid moves if player changed, though selected is null)
}

function checkWin(player) {
    // Check rows
    for (let r = 0; r < n; r++) {
        let win = true;
        for (let c = 0; c < n; c++) {
            if (board[r][c] !== player) { win = false; break; }
        }
        if (win) return true;
    }

    // Check columns
    for (let c = 0; c < n; c++) {
        let win = true;
        for (let r = 0; r < n; r++) {
            if (board[r][c] !== player) { win = false; break; }
        }
        if (win) return true;
    }

    // Check main diagonal
    let winDiag1 = true;
    for (let i = 0; i < n; i++) {
        if (board[i][i] !== player) { winDiag1 = false; break; }
    }
    if (winDiag1) return true;

    // Check anti-diagonal
    let winDiag2 = true;
    for (let i = 0; i < n; i++) {
        if (board[i][n - 1 - i] !== player) { winDiag2 = false; break; }
    }
    if (winDiag2) return true;

    return false;
}

function updateStatusUI() {
    currentPlayerName.innerText = `Jugador ${currentPlayer}`;
    currentPlayerName.className = `player${currentPlayer}-text`;
    
    if (phase === 'placement') {
        gamePhaseText.innerText = "Fase: Colocación de Fichas";
    } else {
        gamePhaseText.innerText = "Fase: Movimiento de Fichas";
    }

    p1PiecesText.innerText = piecesPlaced[1];
    p2PiecesText.innerText = piecesPlaced[2];
}

function showWinner() {
    winnerText.innerText = `¡Jugador ${currentPlayer} Gana!`;
    winnerText.className = `gradient-text player${currentPlayer}-text`;
    // Forcer the color to match the player
    winnerText.style.background = currentPlayer === 1 ? "var(--player1-color)" : "var(--player2-color)";
    winnerText.style.webkitBackgroundClip = "text";
    winnerModal.classList.remove('hidden');
}
