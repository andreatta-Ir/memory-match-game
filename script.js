document.addEventListener('DOMContentLoaded', () => {
    // Elementos do jogo
    const gameBoard = document.getElementById('game-board');
    const timerElement = document.getElementById('timer');
    const movesElement = document.getElementById('moves');
    const pairsElement = document.getElementById('pairs');
    const newGameBtn = document.getElementById('new-game');
    const pauseBtn = document.getElementById('pause');
    const themeButtons = document.querySelectorAll('.theme-btn');
    const winModal = document.getElementById('win-modal');
    const finalTimeElement = document.getElementById('final-time');
    const finalMovesElement = document.getElementById('final-moves');
    const playerNameInput = document.getElementById('player-name');
    const saveScoreBtn = document.getElementById('save-score');
    const playAgainBtn = document.getElementById('play-again');
    const leaderboardList = document.getElementById('leaderboard');
    
    // Estado do jogo
    let cards = [];
    let flippedCards = [];
    let matchedPairs = 0;
    let moves = 0;
    let gameStarted = false;
    let gamePaused = false;
    let timerInterval;
    let seconds = 0;
    let theme = '1';
    
    // Emojis para o jogo
    const emojis = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', 
                   '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔'];
    
    // Inicializar o jogo
    function initGame() {
        clearInterval(timerInterval);
        gameBoard.innerHTML = '';
        flippedCards = [];
        matchedPairs = 0;
        moves = 0;
        seconds = 0;
        gameStarted = false;
        gamePaused = false;
        
        movesElement.textContent = moves;
        pairsElement.textContent = `${matchedPairs}/8`;
        timerElement.textContent = '00:00';
        
        // Selecionar 8 emojis aleatórios e duplicá-los
        const selectedEmojis = [...emojis].sort(() => 0.5 - Math.random()).slice(0, 8);
        const gameEmojis = [...selectedEmojis, ...selectedEmojis].sort(() => 0.5 - Math.random());
        
        // Criar cartas
        gameEmojis.forEach((emoji, index) => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <div class="card-front">${emoji}</div>
                <div class="card-back"><i class="fas fa-question"></i></div>
            `;
            card.addEventListener('click', () => flipCard(card, index));
            gameBoard.appendChild(card);
            cards.push(card);
        });
        
        pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pausar';
    }
    
    // Virar carta
    function flipCard(card, index) {
        if (gamePaused || card.classList.contains('flipped') || card.classList.contains('matched') || flippedCards.length >= 2) {
            return;
        }
        
        if (!gameStarted) {
            startTimer();
            gameStarted = true;
        }
        
        card.classList.add('flipped');
        flippedCards.push({card, index});
        
        if (flippedCards.length === 2) {
            moves++;
            movesElement.textContent = moves;
            
            setTimeout(checkMatch, 700); // Aumentado para melhor animação
        }
    }
    
    // Verificar se as cartas viradas combinam
    function checkMatch() {
        const card1 = flippedCards[0];
        const card2 = flippedCards[1];
        
        const emoji1 = card1.card.querySelector('.card-front').textContent;
        const emoji2 = card2.card.querySelector('.card-front').textContent;
        
        if (emoji1 === emoji2) {
            card1.card.classList.add('matched');
            card2.card.classList.add('matched');
            matchedPairs++;
            pairsElement.textContent = `${matchedPairs}/8`;
            
            if (matchedPairs === 8) {
                endGame();
            }
        } else {
            card1.card.classList.remove('flipped');
            card2.card.classList.remove('flipped');
        }
        
        flippedCards = [];
    }
    
    // Funções do timer
    function startTimer() {
        clearInterval(timerInterval);
        timerInterval = setInterval(() => {
            if (!gamePaused) {
                seconds++;
                updateTimer();
            }
        }, 1000);
    }
    
    function updateTimer() {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    
    // Finalizar jogo
    function endGame() {
        clearInterval(timerInterval);
        finalTimeElement.textContent = timerElement.textContent;
        finalMovesElement.textContent = moves;
        setTimeout(() => {
            winModal.classList.add('active');
        }, 1000);
    }
    
    // Mudar tema
    function changeTheme(newTheme) {
        theme = newTheme;
        document.body.className = '';
        document.body.classList.add(`theme-${theme}`);
    }
    
    // Event listeners
    newGameBtn.addEventListener('click', initGame);
    
    pauseBtn.addEventListener('click', () => {
        if (gameStarted) {
            gamePaused = !gamePaused;
            if (gamePaused) {
                pauseBtn.innerHTML = '<i class="fas fa-play"></i> Continuar';
            } else {
                pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pausar';
            }
        }
    });
    
    themeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            changeTheme(btn.getAttribute('data-theme'));
        });
    });
    
    saveScoreBtn.addEventListener('click', () => {
        const playerName = playerNameInput.value || 'Jogador';
        const time = timerElement.textContent;
        
        // Em uma aplicação real, você salvaria em um banco de dados
        // Aqui vamos apenas atualizar a interface
        const leaderboardItem = document.createElement('li');
        leaderboardItem.className = 'leaderboard-item';
        leaderboardItem.innerHTML = `<span>${playerName}</span><span>${time}</span>`;
        leaderboardList.appendChild(leaderboardItem);
        
        alert('Pontuação salva no leaderboard!');
    });
    
    playAgainBtn.addEventListener('click', () => {
        winModal.classList.remove('active');
        playerNameInput.value = ''; // Limpar o campo de nome
        initGame();
    });
    
    // Fechar modal clicando fora dele
    winModal.addEventListener('click', (e) => {
        if (e.target === winModal) {
            winModal.classList.remove('active');
        }
    });
    
    // Inicializar o jogo ao carregar a página
    initGame();
});