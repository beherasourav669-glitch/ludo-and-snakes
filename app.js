const app = {
    selectedGame: null,
    selectedPlayers: 2,
    currentPlayer: 1,
    diceFaces: ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'],
    isRolling: false,

    // Game State
    gameState: {
        ludo: {
            pieces: {}, // {playerId: [pos1, pos2, pos3, pos4]}
            homePath: { 1: 0, 2: 0, 3: 0, 4: 0 }
        },
        snake: {
            positions: { 1: 1, 2: 1, 3: 1, 4: 1 }
        }
    },

    // Snake and Ladder Map (Start: End)
    snakeLadderMap: {
        3: 22, 5: 8, 11: 26, 20: 29, 36: 44, 48: 62, 71: 91, 80: 99, // Ladders
        27: 1, 21: 9, 17: 4, 19: 7, 47: 16, 54: 34, 87: 24, 98: 78   // Snakes
    },

    // Ludo Constants
    LUDO_CONFIG: {
        safeCells: ['cell-7-2', 'cell-3-7', 'cell-9-14', 'cell-13-9', 'cell-2-7', 'cell-7-14', 'cell-14-9', 'cell-9-2'],
        startCells: { red: 'cell-7-2', blue: 'cell-2-9', yellow: 'cell-9-14', green: 'cell-14-7' },
        homeExitCells: { red: 'cell-8-1', blue: 'cell-1-8', yellow: 'cell-8-15', green: 'cell-15-8' }
    },

    init() {
        this.bindEvents();
        this.generateLudoPath();
    },

    generateLudoPath() {
        // The 52 common path cells in clockwise order starting from (7,1)
        this.commonPath = [
            'cell-7-1', 'cell-7-2', 'cell-7-3', 'cell-7-4', 'cell-7-5', 'cell-7-6',
            'cell-6-7', 'cell-5-7', 'cell-4-7', 'cell-3-7', 'cell-2-7', 'cell-1-7',
            'cell-1-8', 'cell-1-9', 'cell-2-9', 'cell-3-9', 'cell-4-9', 'cell-5-9', 'cell-6-9',
            'cell-7-10', 'cell-7-11', 'cell-7-12', 'cell-7-13', 'cell-7-14', 'cell-7-15',
            'cell-8-15', 'cell-9-15', 'cell-9-14', 'cell-9-13', 'cell-9-12', 'cell-9-11', 'cell-9-10',
            'cell-10-9', 'cell-11-9', 'cell-12-9', 'cell-13-9', 'cell-14-9', 'cell-15-9',
            'cell-15-8', 'cell-15-7', 'cell-14-7', 'cell-13-7', 'cell-12-7', 'cell-11-7', 'cell-10-7',
            'cell-9-6', 'cell-9-5', 'cell-9-4', 'cell-9-3', 'cell-9-2', 'cell-9-1', 'cell-8-1'
        ];

        this.playerPaths = {
            red: this.buildPlayerPath(1).concat(['cell-8-2', 'cell-8-3', 'cell-8-4', 'cell-8-5', 'cell-8-6', 'cell-center']),
            blue: this.buildPlayerPath(14).concat(['cell-2-8', 'cell-3-8', 'cell-4-8', 'cell-5-8', 'cell-6-8', 'cell-center']),
            yellow: this.buildPlayerPath(27).concat(['cell-8-14', 'cell-8-13', 'cell-8-12', 'cell-8-11', 'cell-8-10', 'cell-center']),
            green: this.buildPlayerPath(40).concat(['cell-14-8', 'cell-13-8', 'cell-12-8', 'cell-11-8', 'cell-10-8', 'cell-center'])
        };
    },

    buildPlayerPath(startIndex) {
        const path = [];
        for (let i = 0; i < 51; i++) {
            path.push(this.commonPath[(startIndex + i) % 52]);
        }
        return path;
    },

    bindEvents() {
        document.getElementById('btn-snake').addEventListener('click', () => this.highlightCard('btn-snake', 'snake'));
        document.getElementById('btn-ludo').addEventListener('click', () => this.highlightCard('btn-ludo', 'ludo'));

        document.querySelectorAll('.player-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.player-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.selectedPlayers = parseInt(btn.getAttribute('data-players'));
            });
        });

        document.getElementById('btn-play').addEventListener('click', () => {
            if (!this.selectedGame) return alert('Select a game!');
            this.startGame();
        });
    },

    highlightCard(id, game) {
        document.querySelectorAll('.game-card').forEach(c => c.classList.remove('selected'));
        document.getElementById(id).classList.add('selected');
        this.selectedGame = game;
    },

    showScreen(id) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(id).classList.add('active');
    },

    backToHome() {
        this.showScreen('home-screen');
    },

    startGame() {
        this.currentPlayer = 1;
        this.gameState.ludo.pieces = {};
        for(let i=1; i<=this.selectedPlayers; i++) {
            this.gameState.ludo.pieces[i] = [-1, -1, -1, -1]; // -1 means in base
        }

        if (this.selectedGame === 'ludo') {
            this.showScreen('ludo-screen');
            this.initLudoBoard();
        } else {
            this.showScreen('snake-screen');
            this.initSnakeBoard();
        }
        this.updateTurnInfo();
        this.updateDiceUI(`${this.selectedGame}-dice`);
    },

    updateTurnInfo() {
        const info = document.getElementById(`${this.selectedGame}-turn`);
        const colors = ['Red', 'Blue', 'Yellow', 'Green'];
        info.innerText = `${colors[this.currentPlayer-1]} Player's Turn`;
        info.style.color = `var(--dice-${this.currentPlayer})`;
    },

    // --- Ludo Logic ---
    initLudoBoard() {
        const board = document.getElementById('ludo-board');
        board.innerHTML = '';

        // Home Bases
        const bases = [
            { id: 'red', r: 1, c: 1, class: 'home-red' },
            { id: 'blue', r: 1, c: 10, class: 'home-blue' },
            { id: 'yellow', r: 10, c: 10, class: 'home-yellow' },
            { id: 'green', r: 10, c: 1, class: 'home-green' }
        ];

        bases.forEach(b => {
            const base = document.createElement('div');
            base.className = `ludo-cell ${b.class}`;
            base.style.gridArea = `${b.r} / ${b.c} / span 6 / span 6`;
            base.innerHTML = `<div class="home-inner">
                <div class="home-spot" id="${b.id}-base-0"></div>
                <div class="home-spot" id="${b.id}-base-1"></div>
                <div class="home-spot" id="${b.id}-base-2"></div>
                <div class="home-spot" id="${b.id}-base-3"></div>
            </div>`;
            board.appendChild(base);
        });

        // Path cells
        for (let r = 1; r <= 15; r++) {
            for (let c = 1; c <= 15; c++) {
                if ((r > 6 && r < 10) || (c > 6 && c < 10)) {
                    if (r > 6 && r < 10 && c > 6 && c < 10) continue; // Skip center
                    const cell = document.createElement('div');
                    cell.className = 'ludo-cell';
                    cell.id = `cell-${r}-${c}`;
                    cell.style.gridRow = r;
                    cell.style.gridColumn = c;
                    
                    // Specific coloring
                    if (this.LUDO_CONFIG.safeCells.includes(cell.id)) cell.classList.add('cell-star');
                    if (r === 8 && c > 1 && c < 7) cell.classList.add('cell-red');
                    if (c === 8 && r > 1 && r < 7) cell.classList.add('cell-blue');
                    if (r === 8 && c > 9 && c < 15) cell.classList.add('cell-yellow');
                    if (c === 8 && r > 9 && r < 15) cell.classList.add('cell-green');
                    
                    // Start arrow colors
                    if (cell.id === 'cell-7-2') cell.style.background = '#ff4d4d33';
                    if (cell.id === 'cell-2-9') cell.style.background = '#4d94ff33';
                    if (cell.id === 'cell-9-14') cell.style.background = '#ffd63333';
                    if (cell.id === 'cell-14-7') cell.style.background = '#4dff8833';

                    board.appendChild(cell);
                }
            }
        }

        // Center
        const center = document.createElement('div');
        center.id = 'cell-center';
        center.className = 'ludo-center';
        center.style.gridArea = '7 / 7 / span 3 / span 3';
        center.innerHTML = `
            <div class="center-triangle triangle-red"></div>
            <div class="center-triangle triangle-blue"></div>
            <div class="center-triangle triangle-yellow"></div>
            <div class="center-triangle triangle-green"></div>
        `;
        board.appendChild(center);

        this.initLudoPieces();
    },

    initLudoPieces() {
        const colors = ['red', 'blue', 'yellow', 'green'];
        colors.forEach((color, pIdx) => {
            const playerNum = pIdx + 1;
            if (playerNum > this.selectedPlayers) return;
            for (let i = 0; i < 4; i++) {
                const piece = document.createElement('div');
                piece.className = `piece piece-${color}`;
                piece.id = `piece-${color}-${i}`;
                piece.onclick = () => this.onPieceClick(color, i);
                document.getElementById(`${color}-base-${i}`).appendChild(piece);
            }
        });
    },

    // --- Snake Logic ---
    initSnakeBoard() {
        const board = document.getElementById('snake-board');
        board.innerHTML = '';
        for (let i = 100; i >= 1; i--) {
            const cell = document.createElement('div');
            cell.className = 'snake-cell';
            cell.innerText = i;
            cell.id = `snake-cell-${i}`;
            board.appendChild(cell);
        }
        this.renderSnakesAndLadders(board);
        this.initSnakePieces();
    },

    renderSnakesAndLadders(board) {
        const visuals = [
            { type: 'snake', start: 98, end: 78, rotate: 15, scale: 0.8 },
            { type: 'snake', start: 47, end: 16, rotate: -30, scale: 1.2 },
            { type: 'ladder', start: 11, end: 26, rotate: 0, scale: 0.6 },
            { type: 'ladder', start: 71, end: 91, rotate: -10, scale: 0.8 }
        ];

        visuals.forEach(v => {
            const img = document.createElement('img');
            img.src = `./assets/${v.type}_asset.png`;
            img.className = `${v.type}-asset`;
            const cell = document.getElementById(`snake-cell-${v.start}`);
            if (!cell) return;
            img.style.top = `${cell.offsetTop}px`;
            img.style.left = `${cell.offsetLeft}px`;
            img.style.width = '60px';
            img.style.transform = `rotate(${v.rotate}deg) scale(${v.scale})`;
            board.appendChild(img);
        });
    },

    initSnakePieces() {
        for (let i = 1; i <= this.selectedPlayers; i++) {
            const piece = document.createElement('div');
            piece.className = `piece piece-${this.getPlayerColor(i)}`;
            piece.id = `snake-piece-${i}`;
            document.getElementById('snake-cell-1').appendChild(piece);
        }
    },

    getPlayerColor(n) {
        return ['red', 'blue', 'yellow', 'green'][n - 1];
    },

    // --- Core Game Loop ---
    playTurn(game) {
        if (this.isRolling) return;
        this.rollDice(`${game}-dice`, (val) => {
            this.currentDiceValue = val;
            if (game === 'snake') {
                this.handleSnakeMove(val);
            } else {
                this.handleLudoTurn(val);
            }
        });
    },

    rollDice(containerId, callback) {
        this.isRolling = true;
        const container = document.getElementById(containerId);
        container.innerHTML = `<div class="die player-${this.currentPlayer} rolling">⚀</div>`;

        setTimeout(() => {
            const val = Math.floor(Math.random() * 6) + 1;
            container.innerHTML = `<div class="die player-${this.currentPlayer}">${this.diceFaces[val - 1]}</div>`;
            this.isRolling = false;
            callback(val);
        }, 800);
    },

    async handleSnakeMove(val) {
        let currentPos = this.gameState.snake.positions[this.currentPlayer];
        const targetPos = Math.min(currentPos + val, 100);
        for (let i = currentPos + 1; i <= targetPos; i++) {
            await this.animateStep('snake', i);
        }
        currentPos = targetPos;
        if (this.snakeLadderMap[currentPos]) {
            const endPos = this.snakeLadderMap[currentPos];
            await this.animateStep('snake', endPos, true);
            currentPos = endPos;
        }
        this.gameState.snake.positions[this.currentPlayer] = currentPos;
        if (currentPos === 100) {
            alert(`Player ${this.currentPlayer} Wins!`);
            this.backToHome();
        } else {
            this.nextTurn();
        }
    },

    handleLudoTurn(val) {
        const color = this.getPlayerColor(this.currentPlayer);
        const pieces = this.gameState.ludo.pieces[this.currentPlayer];
        let movableCount = 0;

        pieces.forEach((pos, idx) => {
            const canMove = this.canPieceMove(color, pos, val);
            if (canMove) {
                document.getElementById(`piece-${color}-${idx}`).classList.add('highlight');
                movableCount++;
            }
        });

        if (movableCount === 0) {
            setTimeout(() => this.nextTurn(), 1000);
        } else if (movableCount === 1 && pieces.filter(p => this.canPieceMove(color, p, val)).length === 1) {
            // Auto move if only one choice? Optional. Let's keep it manual for better feel.
        }
    },

    canPieceMove(color, pos, val) {
        if (pos === -1) return val === 6;
        if (pos + val >= this.playerPaths[color].length) return false;
        return true;
    },

    async onPieceClick(color, idx) {
        if (this.getPlayerColor(this.currentPlayer) !== color || this.isRolling) return;
        const pos = this.gameState.ludo.pieces[this.currentPlayer][idx];
        const val = this.currentDiceValue;

        if (!this.canPieceMove(color, pos, val)) return;

        // Clear highlights
        document.querySelectorAll('.piece.highlight').forEach(p => p.classList.remove('highlight'));

        this.movingPieceId = `piece-${color}-${idx}`;

        let currentPos = pos;
        if (currentPos === -1) {
            // Move from base to start
            this.gameState.ludo.pieces[this.currentPlayer][idx] = 0;
            await this.animateStep('ludo', this.playerPaths[color][0]);
        } else {
            // Move steps
            for (let i = 1; i <= val; i++) {
                currentPos++;
                await this.animateStep('ludo', this.playerPaths[color][currentPos]);
            }
            this.gameState.ludo.pieces[this.currentPlayer][idx] = currentPos;
            
            // Handle Capturing
            const cellId = this.playerPaths[color][currentPos];
            if (cellId !== 'cell-center' && !this.LUDO_CONFIG.safeCells.includes(cellId)) {
                this.checkCapturing(cellId, color);
            }
        }

        if (this.currentDiceValue === 6) {
            // Roll again? Standard ludo rule.
            this.updateDiceUI(`${this.selectedGame}-dice`);
        } else {
            this.nextTurn();
        }
    },

    checkCapturing(cellId, attackerColor) {
        for (let pIdx = 1; pIdx <= this.selectedPlayers; pIdx++) {
            const color = this.getPlayerColor(pIdx);
            if (color === attackerColor) continue;
            
            this.gameState.ludo.pieces[pIdx].forEach((pos, idx) => {
                if (pos !== -1 && this.playerPaths[color][pos] === cellId) {
                    // Captured!
                    this.gameState.ludo.pieces[pIdx][idx] = -1;
                    const piece = document.getElementById(`piece-${color}-${idx}`);
                    document.getElementById(`${color}-base-${idx}`).appendChild(piece);
                    console.log(`${color} piece ${idx} captured by ${attackerColor}`);
                }
            });
        }
    },

    animateStep(prefix, targetId, isJump = false) {
        return new Promise(resolve => {
            let pieceId;
            if (prefix === 'snake') {
                pieceId = `snake-piece-${this.currentPlayer}`;
            } else {
                const color = this.getPlayerColor(this.currentPlayer);
                // For ludo animation, we need the specific piece being moved...
                // This helper needs to be more flexible or we use a global tracking.
                // For now, let's assume we know which piece is moving.
                pieceId = this.movingPieceId || `piece-${color}-0`;
            }

            const piece = document.getElementById(pieceId);
            const cell = document.getElementById(prefix === 'snake' ? `snake-cell-${targetId}` : targetId);

            if (piece && cell) {
                piece.classList.add('moving');
                cell.appendChild(piece);
                
                // Offset pieces if multiple in same cell
                const piecesInCell = cell.querySelectorAll('.piece');
                if (piecesInCell.length > 1) {
                    piecesInCell.forEach((p, i) => {
                        const offset = (i * 4) - ((piecesInCell.length - 1) * 2);
                        p.style.transform = `translate(${offset}px, ${offset}px)`;
                    });
                } else {
                    piece.style.transform = '';
                }

                setTimeout(() => {
                    piece.classList.remove('moving');
                    resolve();
                }, isJump ? 600 : 250);
            } else {
                resolve();
            }
        });
    },

    // Override animateStep for Ludo to specify piece
    async moveLudoPiece(color, pieceIdx, targetCellId) {
        this.movingPieceId = `piece-${color}-${pieceIdx}`;
        await this.animateStep('ludo', targetCellId);
    },

    nextTurn() {
        this.currentPlayer++;
        if (this.currentPlayer > this.selectedPlayers) this.currentPlayer = 1;
        this.updateTurnInfo();
        this.updateDiceUI(`${this.selectedGame}-dice`);
    },

    updateDiceUI(containerId) {
        const container = document.getElementById(containerId);
        container.innerHTML = `<div class="die player-${this.currentPlayer}">${this.diceFaces[0]}</div>`;
    }
};

app.init();
