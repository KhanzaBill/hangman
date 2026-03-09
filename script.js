
        let currentGrid = [];
        let solutionGrid = [];
        let originalGrid = []; // To track which cells are prefilled
        let hearts = 3;
        let consecutiveFailures = 0;
        let completedPuzzles = 0;
        let currentStep = 1;
        let horrorLevel = 0;
        let gameTime = 0;
        let timeInterval;
        let selectedCell = null;
        let selectedNumber = null;
        let errorCount = 0; // Track errors in current session

        // Predefined puzzle like in the image
        const puzzleTemplate = [
            [9,0,0,4,1,5,0,7,8],
            [1,8,5,7,0,0,0,0,9],
            [3,0,0,0,0,8,5,6,0],
            [0,1,0,3,9,0,7,4,0],
            [0,0,0,1,0,0,0,3,0],
            [0,0,3,0,0,4,0,9,0],
            [5,0,1,6,7,0,0,8,0],
            [8,0,0,0,0,9,6,0,0],
            [6,4,0,0,0,1,2,5,0]
        ];

        const puzzleSolution = [
            [9,6,2,4,1,5,3,7,8],
            [1,8,5,7,3,2,4,1,9],
            [3,7,4,9,2,8,5,6,1],
            [2,1,6,3,9,5,7,4,8],
            [4,5,8,1,6,7,9,3,2],
            [7,3,3,2,8,4,1,9,6],
            [5,2,1,6,7,3,9,8,4],
            [8,3,7,5,4,9,6,2,3],
            [6,4,9,8,3,1,2,5,7]
        ];

        // Horror elements
        const horrorMessages = [
            "Kamu tidak bisa berhenti bermain...",
            "Setiap angka yang salah membuatku lebih kuat...",
            "Kenapa kamu terus gagal?",
            "Grid ini... hidup...",
            "Aku sudah menunggumu lama..."
        ];

        function initGame() {
            generateSudokuGrid();
            startTimer();
            document.addEventListener('keydown', handleKeyPress);
        }

        function startTimer() {
            timeInterval = setInterval(() => {
                gameTime++;
                const minutes = Math.floor(gameTime / 60);
                const seconds = gameTime % 60;
                document.getElementById('timeDisplay').textContent = 
                    `Waktu: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            }, 1000);
        }

        function generateSudokuGrid() {
            // Use predefined puzzle
            currentGrid = puzzleTemplate.map(row => [...row]);
            solutionGrid = puzzleSolution.map(row => [...row]);
            originalGrid = puzzleTemplate.map(row => row.map(cell => cell !== 0));
            
            renderGrid();
        }

        function renderGrid() {
            const grid = document.getElementById('sudokuGrid');
            grid.innerHTML = '';
            
            for(let i = 0; i < 9; i++) {
                for(let j = 0; j < 9; j++) {
                    const cell = document.createElement('div');
                    cell.className = 'sudoku-cell';
                    cell.dataset.row = i;
                    cell.dataset.col = j;
                    
                    if(originalGrid[i][j]) {
                        cell.textContent = currentGrid[i][j];
                        cell.classList.add('prefilled');
                    } else if(currentGrid[i][j] !== 0) {
                        cell.textContent = currentGrid[i][j];
                    }
                    
                    if(horrorLevel > 0) {
                        cell.classList.add('horror-mode');
                        if(horrorLevel >= 2 && Math.random() > 0.8) {
                            cell.classList.add('haunted');
                        }
                    }
                    
                    cell.addEventListener('click', () => selectCell(cell));
                    
                    grid.appendChild(cell);
                }
            }
        }

        function selectCell(cell) {
            if(cell.classList.contains('prefilled')) return;
            
            // Clear previous selections
            document.querySelectorAll('.sudoku-cell').forEach(c => {
                c.classList.remove('selected', 'highlighted');
            });
            
            selectedCell = cell;
            cell.classList.add('selected');
            
            // Highlight same numbers
            const currentValue = cell.textContent;
            if(currentValue) {
                highlightSameNumbers(currentValue);
            }
        }

        function selectNumber(num) {
            selectedNumber = num;
            
            // Clear highlights
            document.querySelectorAll('.sudoku-cell').forEach(c => {
                c.classList.remove('highlighted');
            });
            
            // Highlight all cells with this number
            highlightSameNumbers(num);
            
            // If a cell is selected, place the number
            if(selectedCell && !selectedCell.classList.contains('prefilled')) {
                placeNumber(selectedCell, num);
            }
        }

        function highlightSameNumbers(num) {
            document.querySelectorAll('.sudoku-cell').forEach(cell => {
                if(cell.textContent == num) {
                    cell.classList.add('highlighted');
                }
            });
        }

        function placeNumber(cell, num) {
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            
            // Horror twist - occasionally show wrong numbers
            if(horrorLevel >= 2 && Math.random() > 0.9) {
                cell.textContent = Math.floor(Math.random() * 9) + 10; // Numbers > 9
                setTimeout(() => {
                    cell.textContent = num;
                }, 500);
            } else {
                cell.textContent = num;
            }
            
            if(isValidMove(currentGrid, row, col, num)) {
                currentGrid[row][col] = num;
                cell.classList.remove('error');
                
                // Highlight same numbers
                highlightSameNumbers(num);
                
                if(checkWin()) {
                    completedPuzzles++;
                    document.getElementById('completedCount').textContent = `Selesai: ${completedPuzzles}`;
                    setTimeout(() => {
                        alert('Selamat! Puzzle selesai!');
                        generateNewPuzzle();
                    }, 500);
                }
            } else {
                handleWrongMove(cell);
            }
        }

        function handleWrongMove(cell) {
            errorCount++;
            
            // Only lose heart after certain number of errors to prevent too fast loss
            if(errorCount >= 3) {
                loseHeart();
                errorCount = 0; // Reset error count
            }
            
            cell.classList.add('error');
            cell.textContent = '';
            
            setTimeout(() => {
                cell.classList.remove('error');
            }, 500);
            
            // Trigger horror elements based on failures
            triggerHorrorEvent();
        }

        function loseHeart() {
            if(hearts > 0) {
                const heartElement = document.getElementById(`heart${hearts}`);
                heartElement.classList.add('lost');
                hearts--;
                
                if(hearts === 0) {
                    consecutiveFailures++;
                    document.getElementById('failureCount').textContent = `Gagal: ${consecutiveFailures}`;
                    setTimeout(resetHearts, 2000);
                }
                
                // Make remaining hearts beat faster when low
                if(hearts <= 1) {
                    document.querySelectorAll('.heart:not(.lost)').forEach(heart => {
                        heart.classList.add('beating');
                    });
                }
            }
        }

        function resetHearts() {
            hearts = 3;
            errorCount = 0;
            document.querySelectorAll('.heart').forEach((heart, index) => {
                heart.classList.remove('lost', 'beating');
            });
        }

        function isValidMove(grid, row, col, num) {
            // Check row
            for(let j = 0; j < 9; j++) {
                if(j !== col && grid[row][j] === num) return false;
            }
            
            // Check column
            for(let i = 0; i < 9; i++) {
                if(i !== row && grid[i][col] === num) return false;
            }
            
            // Check 3x3 box
            const startRow = Math.floor(row / 3) * 3;
            const startCol = Math.floor(col / 3) * 3;
            for(let i = 0; i < 3; i++) {
                for(let j = 0; j < 3; j++) {
                    if((startRow + i !== row || startCol + j !== col) && 
                       grid[startRow + i][startCol + j] === num) return false;
                }
            }
            
            return true;
        }

        function triggerHorrorEvent() {
            if(consecutiveFailures >= 1 && horrorLevel === 0) {
                // First horror level - UI changes
                enableHorrorMode();
                showWarning(horrorMessages[0]);
                horrorLevel = 1;
            } else if(consecutiveFailures >= 2 && horrorLevel === 1) {
                // Second horror level - grid anomalies
                showWarning(horrorMessages[1]);
                startGridGlitches();
                horrorLevel = 2;
            } else if(consecutiveFailures >= 3) {
                // Final horror event
                triggerFinalHorror();
            }
        }

        function enableHorrorMode() {
            document.body.classList.add('horror-mode');
            document.getElementById('gameContainer').classList.add('horror-mode');
            document.getElementById('gameTitle').classList.add('horror-mode');
            document.getElementById('sudokuContainer').classList.add('horror-mode');
            document.querySelectorAll('.stat').forEach(stat => stat.classList.add('horror-mode'));
            document.querySelectorAll('.btn').forEach(btn => btn.classList.add('horror-mode'));
            document.querySelectorAll('.number-btn').forEach(btn => btn.classList.add('horror-mode'));
            
            renderGrid(); // Re-render with horror styling
        }

        function startGridGlitches() {
            setInterval(() => {
                if(Math.random() > 0.7) {
                    document.body.classList.add('glitch');
                    document.getElementById('gameTitle').classList.add('glitch');
                    setTimeout(() => {
                        document.body.classList.remove('glitch');
                        document.getElementById('gameTitle').classList.remove('glitch');
                    }, 200);
                }
            }, 3000);
        }

        function showWarning(message) {
            const warningEl = document.getElementById('warningMessage');
            document.getElementById('warningText').textContent = message;
            warningEl.classList.add('show');
            
            setTimeout(() => {
                warningEl.classList.remove('show');
            }, 3000);
        }

        function triggerFinalHorror() {
            clearInterval(timeInterval);
            
            const finalHorror = document.createElement('div');
            finalHorror.className = 'final-horror';
            finalHorror.innerHTML = `
                <div class="corrupted-text">
                    <h1>T3RIM4 K4S1H...</h1>
                    <p>Kamu telah memberi makan entitas digital...</p>
                    <p>Setiap kesalahan membuatku lebih kuat...</p>
                    <p>Sekarang aku bebas...</p>
                </div>
            `;
            
            document.body.appendChild(finalHorror);
            
            // Gradual text corruption
            setTimeout(() => {
                const texts = finalHorror.querySelectorAll('p');
                texts.forEach((text, index) => {
                    setTimeout(() => {
                        let original = text.textContent;
                        let corrupted = original.split('').map(char => 
                            Math.random() > 0.7 ? String.fromCharCode(Math.floor(Math.random() * 94) + 33) : char
                        ).join('');
                        text.textContent = corrupted;
                    }, index * 1000);
                });
            }, 2000);
        }

        function checkWin() {
            for(let i = 0; i < 9; i++) {
                for(let j = 0; j < 9; j++) {
                    if(currentGrid[i][j] === 0) return false;
                }
            }
            return true;
        }

        function generateNewPuzzle() {
            hearts = 3;
            errorCount = 0;
            resetHearts();
            generateSudokuGrid();
        }

        function giveHint() {
            if(horrorLevel >= 2 && Math.random() > 0.5) {
                showWarning("Petunjuk tidak akan menyelamatkanmu...");
                return;
            }
            
            const emptyCells = [];
            for(let i = 0; i < 9; i++) {
                for(let j = 0; j < 9; j++) {
                    if(currentGrid[i][j] === 0) {
                        emptyCells.push({row: i, col: j});
                    }
                }
            }
            
            if(emptyCells.length > 0) {
                const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
                const cellElement = document.querySelector(`[data-row="${randomCell.row}"][data-col="${randomCell.col}"]`);
                cellElement.textContent = solutionGrid[randomCell.row][randomCell.col];
                currentGrid[randomCell.row][randomCell.col] = solutionGrid[randomCell.row][randomCell.col];
                cellElement.style.background = '#4CAF50';
                
                setTimeout(() => {
                    cellElement.style.background = '';
                }, 1000);
            }
        }

        function handleKeyPress(e) {
            if(selectedCell && !selectedCell.classList.contains('prefilled')) {
                const num = parseInt(e.key);
                if(num >= 1 && num <= 9) {
                    placeNumber(selectedCell, num);
                } else if(e.key === 'Backspace' || e.key === 'Delete') {
                    selectedCell.textContent = '';
                    const row = parseInt(selectedCell.dataset.row);
                    const col = parseInt(selectedCell.dataset.col);
                    currentGrid[row][col] = 0;
                    
                    // Clear highlights
                    document.querySelectorAll('.sudoku-cell').forEach(c => {
                        c.classList.remove('highlighted');
                    });
                }
            }
        }

        // Tutorial functions
        function nextTutorialStep() {
            document.getElementById(`step${currentStep}`).classList.remove('active');
            currentStep++;
            if(currentStep <= 5) {
                document.getElementById(`step${currentStep}`).classList.add('active');
            }
        }

        function closeTutorial() {
            document.getElementById('tutorialOverlay').classList.add('hidden');
            
            // Show ominous message after tutorial
            setTimeout(() => {
                showWarning("Selamat bermain... semoga beruntung...");
            }, 1000);
        }

        // Initialize game when page loads
        window.onload = function() {
            initGame();
        }