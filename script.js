// script.js - Memory Match Pairs completo
class MemoryMatchGame {
  constructor() {
    this.gameState = 'menu';
    this.difficulty = 'easy';
    this.theme = 'animals';
    this.colorTheme = 'purple';
    this.timer = 0;
    this.timerInterval = null;
    this.moves = 0;
    this.matchedPairs = 0;
    this.totalPairs = 8;
    this.score = 0;
    this.cards = [];
    this.flippedCards = [];
    this.canFlip = true;
    this.playerName = '';
    this.matchStreak = 0;
    this.isFrozen = false;
    this.audioEnabled = true;

    this.difficultySettings = {
      easy:   { grid: 'grid-4x4', pairs: 8,  maxTime: 120, multiplier: 1 },
      medium: { grid: 'grid-6x6', pairs: 18, maxTime: 180, multiplier: 1.5 },
      hard:   { grid: 'grid-8x4', pairs: 16, maxTime: 150, multiplier: 2 },
      expert: { grid: 'grid-8x6', pairs: 20, maxTime: 200, multiplier: 2.5 }
    };

    this.themes = {
      animals: ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🐦','🦄','🐴','🦓','🦒','🐮','🐗'],
      food:    ['🍕','🍔','🍟','🌭','🍿','🧂','🥓','🥚','🍞','🥐','🥨','🧀','🥗','🍝','🍜','🍲','🍛','🍣','🍩','🍪','🍰','🍫','🍦','🍇'],
      sports:  ['⚽','🏀','🏈','⚾','🥎','🎾','🏐','🏉','🥏','🎱','🏓','🏸','🏒','🏑','🥍','🏏','⛳','🏹','🥊','🪁','🎳','🏋️‍♀️','🚴‍♀️','🏄‍♂️'],
      nature:  ['🌸','🌺','🌻','🌷','🌹','🥀','🌼','🌲','🌳','🌴','🌱','🍀','🍁','🍂','🍃','🌿','☘️','🌾','🍄','🌵','🌞','🌙','☁️','⚡'],
      space:   ['🚀','🛸','🌟','⭐','✨','🌙','🌎','🪐','☄️','🌌','🔭','👽','🛰️','🌠','🌕','🌖','🌗','🛩️','🪂','🪐','🛰️','🛸','🪁']
    };

    this.dom = {
      timer: document.getElementById('timer'),
      moves: document.getElementById('moves'),
      pairs: document.getElementById('pairs'),
      score: document.getElementById('score'),
      cardsGrid: document.getElementById('cardsGrid'),
      menuScreen: document.getElementById('menuScreen'),
      gameoverScreen: document.getElementById('gameoverScreen'),
      leaderboardScreen: document.getElementById('leaderboardScreen'),
      startBtn: document.getElementById('startBtn'),
      pauseBtn: document.getElementById('pauseBtn'),
      newGameBtn: document.getElementById('newGameBtn'),
      themeSelector: document.getElementById('themeSelector'),
      themeStartSelector: document.getElementById('themeStartSelector'),
      difficultySelector: document.getElementById('difficultySelector'),
      viewLeaderboardBtn: document.getElementById('viewLeaderboardBtn'),
      leaderboardBtn: document.getElementById('leaderboardBtn'),
      leaderboardList: document.getElementById('leaderboardList'),
      playAgainBtn: document.getElementById('playAgainBtn'),
      viewScoresBtn: document.getElementById('viewScoresBtn'),
      mainMenuBtn: document.getElementById('mainMenuBtn'),
      backToMenuBtn: document.getElementById('backToMenuBtn'),
      finalTime: document.getElementById('finalTime'),
      finalMoves: document.getElementById('finalMoves'),
      finalScore: document.getElementById('finalScore'),
      celebration: document.getElementById('celebration'),
      muteBtn: document.getElementById('muteBtn'),
      colorButtons: document.querySelectorAll('.color-theme-btn')
    };

    this.sounds = {
      flip: new Audio('assets/flipcard-91468.mp3'),
      match: new Audio('assets/diamond-slot-35963.mp3'),
      wrong: new Audio('assets/wrong-47985.mp3'),
      start: new Audio('assets/game-start-6104.mp3')
    };

    this.setupEventListeners();
    this.loadColorTheme();
    this.loadMuted();
  }

  setupEventListeners() {
    this.dom.startBtn.addEventListener('click', () => this.startGame());
    this.dom.viewLeaderboardBtn.addEventListener('click', () => this.showLeaderboard());
    this.dom.leaderboardBtn.addEventListener('click', () => this.showLeaderboard());
    this.dom.pauseBtn.addEventListener('click', () => this.togglePause());
    this.dom.newGameBtn.addEventListener('click', () => this.resetToMenuIfPlaying());
    this.dom.playAgainBtn.addEventListener('click', () => this.resetGame());
    this.dom.viewScoresBtn.addEventListener('click', () => this.showLeaderboard());
    this.dom.mainMenuBtn.addEventListener('click', () => this.showMenu());
    this.dom.backToMenuBtn.addEventListener('click', () => this.showMenu());

    this.dom.themeSelector.addEventListener('change', (e) => { this.theme = e.target.value; });
    this.dom.themeStartSelector.addEventListener('change', (e) => { this.theme = e.target.value; });
    this.dom.difficultySelector.addEventListener('change', (e) => { this.difficulty = e.target.value; });
    this.dom.muteBtn.addEventListener('click', () => this.toggleMute());
    this.dom.colorButtons.forEach(btn => {
      btn.addEventListener('click', () => this.setColorTheme(btn.dataset.theme));
    });
  }

  loadColorTheme() {
    const saved = localStorage.getItem('memoryMatchColorTheme') || 'purple';
    this.setColorTheme(saved);
  }

  setColorTheme(theme) {
    this.colorTheme = theme;
    document.body.className = `theme-${theme}`;
    this.dom.colorButtons.forEach(b => b.classList.toggle('active', b.dataset.theme === theme));
    localStorage.setItem('memoryMatchColorTheme', theme);
  }

  toggleMute() {
    this.audioEnabled = !this.audioEnabled;
    localStorage.setItem('memoryMatchMuted', this.audioEnabled ? 'false' : 'true');
    this.dom.muteBtn.textContent = this.audioEnabled ? '🔊 Sound' : '🔇 Muted';
  }

  loadMuted() {
    const saved = localStorage.getItem('memoryMatchMuted');
    if(saved === 'true'){ this.audioEnabled=false; this.dom.muteBtn.textContent='🔇 Muted'; }
  }

  playSound(type) {
    if(!this.audioEnabled) return;
    const s = this.sounds[type];
    if(!s) return;
    try { s.currentTime = 0; s.play(); } catch(e) {}
  }

  shuffle(array) {
    for(let i=array.length-1; i>0; i--){
      const j=Math.floor(Math.random()*(i+1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  startGame() {
    // ✅ Pede nome apenas uma vez
    if(!this.playerName){
      let name='', valid=false;
      while(!valid){
        name = prompt('👤 Enter your name to start playing:', '');
        if(name === null) return;
        name = name.trim();
        if(!name){ alert('❌ Por favor insira um nome.'); continue; }
        if(name.length>20){ alert('❌ Nome muito longo (máx 20 chars).'); continue; }
        if(!this.isNameValid(name)){ alert('❌ Nome inválido.'); continue; }
        valid = true;
      }
      this.playerName = name;
    }

    this.difficulty = this.dom.difficultySelector.value;
    this.theme = this.dom.themeStartSelector.value;
    this.dom.themeSelector.value = this.theme;

    this.gameState = 'playing';
    this.timer = 0; this.moves = 0; this.matchedPairs = 0; this.score = 0;
    this.flippedCards = []; this.canFlip = true; this.matchStreak = 0; this.isFrozen = false;

    this.setupGrid();
    this.createCards();
    this.startTimer();
    this.updateStats();
    this.showPlayingUI();
    this.playSound('start');
  }

  isNameValid(name) {
    const nameLower = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const forbidden = ['iris','gostosa','puta','bosta','merda','porra','caralho'];
    for(const w of forbidden) if(nameLower.includes(w)) return false;
    return true;
  }

  setupGrid() {
    const grid = this.dom.cardsGrid;
    grid.innerHTML = '';
    const settings = this.difficultySettings[this.difficulty];
    grid.className = 'cards-grid ' + settings.grid;
    this.totalPairs = settings.pairs;
    this.dom.pairs.textContent = `${this.matchedPairs}/${this.totalPairs}`;
  }

  createCards() {
    const grid = this.dom.cardsGrid;
    grid.innerHTML = '';
    const themeEmojis = this.themes[this.theme] || this.themes.animals;
    const selectedEmojis = themeEmojis.slice(0,this.totalPairs);
    const cardEmojiSet = [...selectedEmojis, ...selectedEmojis];
    this.shuffle(cardEmojiSet);

    this.cards = cardEmojiSet.map((emoji, idx) => {
      const card = document.createElement('div');
      card.className = 'card';
      card.dataset.index = idx;
      card.dataset.emoji = emoji;
      const front = document.createElement('div'); front.className = 'card-front'; front.textContent = '?';
      const back = document.createElement('div'); back.className = 'card-back'; back.textContent = emoji;
      card.appendChild(front); card.appendChild(back);
      card.addEventListener('click', () => this.flipCard(card));
      grid.appendChild(card);
      return { element: card, emoji, matched: false };
    });
  }

  flipCard(card) {
    if(!this.canFlip || this.gameState !== 'playing' || this.isFrozen) return;
    if(card.classList.contains('flipped') || card.classList.contains('matched')) return;
    if(this.flippedCards.length >= 2) return;

    card.classList.add('flipped');
    this.flippedCards.push(card);
    this.playSound('flip');

    if(this.flippedCards.length === 2){
      this.moves++;
      this.updateStats();
      this.canFlip = false;
      setTimeout(() => this.checkMatch(), 700);
    }
  }

  checkMatch() {
    const [c1,c2] = this.flippedCards;
    if(!c1 || !c2){ this.canFlip = true; return; }
    if(c1.dataset.emoji === c2.dataset.emoji){
      c1.classList.add('matched'); c2.classList.add('matched');
      this.matchedPairs++;
      this.matchStreak++;
      this.playSound('match');
      if(this.matchedPairs === this.totalPairs){
        setTimeout(() => this.gameOver(), 600);
      }
    } else {
      this.matchStreak = 0;
      c1.classList.add('shake'); c2.classList.add('shake');
      this.playSound('wrong');
      setTimeout(()=>{
        c1.classList.remove('flipped','shake');
        c2.classList.remove('flipped','shake');
      },700);
    }
    this.flippedCards = [];
    this.canFlip = true;
    this.updateStats();
    this.calculateScore();
  }

  startTimer() {
    clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => {
      if(this.gameState === 'playing' && !this.isFrozen){
        this.timer++;
        this.updateStats();
      }
    },1000);
  }

  togglePause() {
    if(this.gameState !== 'playing') return;
    this.isFrozen = !this.isFrozen;
    if(this.isFrozen){
      this.dom.pauseBtn.textContent = '▶ Resume';
      this.dom.cardsGrid.classList.add('paused');
    } else {
      this.dom.pauseBtn.textContent = '⏸ Pause';
      this.dom.cardsGrid.classList.remove('paused');
    }
  }

  updateStats() {
    const min = Math.floor(this.timer/60);
    const sec = this.timer % 60;
    this.dom.timer.textContent = `${min}:${sec.toString().padStart(2,'0')}`;
    this.dom.moves.textContent = this.moves;
    this.dom.pairs.textContent = `${this.matchedPairs}/${this.totalPairs}`;
    this.dom.score.textContent = this.score;
  }

  calculateScore() {
    const settings = this.difficultySettings[this.difficulty];
    this.score = Math.floor((this.matchedPairs*100 + (this.matchStreak-1)*20)*settings.multiplier);
  }

  showPlayingUI() {
    this.dom.menuScreen.classList.add('hidden');
    this.dom.gameoverScreen.classList.add('hidden');
    this.dom.leaderboardScreen.classList.add('hidden');
    this.dom.cardsGrid.classList.remove('hidden');
    this.dom.newGameBtn.disabled = false;
  }

  showMenu() {
    this.gameState = 'menu';
    clearInterval(this.timerInterval);
    this.dom.menuScreen.classList.remove('hidden');
    this.dom.cardsGrid.classList.add('hidden');
    this.dom.gameoverScreen.classList.add('hidden');
    this.dom.leaderboardScreen.classList.add('hidden');
    this.dom.newGameBtn.disabled = true;
  }

  resetToMenuIfPlaying(skipConfirm=false){
    if(!skipConfirm && this.gameState === 'playing'){
      if(!confirm('Are you sure you want to quit the current game?')) return;
    }
    this.showMenu();
  }

  resetGame(){
    this.startGame();
  }

  gameOver() {
    this.gameState = 'gameover';
    clearInterval(this.timerInterval);
    this.dom.finalTime.textContent = this.dom.timer.textContent;
    this.dom.finalMoves.textContent = this.moves;
    this.dom.finalScore.textContent = this.score;
    this.dom.cardsGrid.classList.add('hidden');
    this.dom.gameoverScreen.classList.remove('hidden');
    this.showConfetti();
    this.saveScore();
  }

  showConfetti() {
    const count = 50;
    for(let i=0; i<count; i++){
      const c = document.createElement('div');
      c.className = 'confetti';
      c.style.left = Math.random()*100+'%';
      c.style.background = `hsl(${Math.random()*360},70%,50%)`;
      this.dom.celebration.appendChild(c);
      setTimeout(()=>c.remove(),2800);
    }
    this.dom.celebration.classList.remove('hidden');
    setTimeout(()=>this.dom.celebration.classList.add('hidden'),2800);
  }

  saveScore() {
    if(!this.playerName || !window.firebaseDB) return;
    const db = window.firebaseDB;
    const { collection, addDoc, serverTimestamp } = window.firebaseFns;

    addDoc(collection(db, "scores"), {
      name: this.playerName,
      score: this.score,
      moves: this.moves,
      time: this.timer,
      difficulty: this.difficulty,
      theme: this.theme,
      createdAt: serverTimestamp()
    }).then(()=>console.log("Score saved"))
      .catch(e=>console.error(e));
  }

  async showLeaderboard() {
    this.gameState = 'leaderboard';
    this.dom.menuScreen.classList.add('hidden');
    this.dom.gameoverScreen.classList.add('hidden');
    this.dom.cardsGrid.classList.add('hidden');
    this.dom.leaderboardScreen.classList.remove('hidden');

    if(!window.firebaseDB) return;
    const db = window.firebaseDB;
    const { collection, query, orderBy, limit, getDocs } = window.firebaseFns;

    try {
      const q = query(collection(db, "scores"), orderBy("score", "desc"), limit(50));
      const snapshot = await getDocs(q);
      this.dom.leaderboardList.innerHTML = '';
      let rank = 1;
      snapshot.forEach(doc => {
        const data = doc.data();
        const entry = document.createElement('div');
        entry.className = 'leaderboard-entry';
        entry.innerHTML = `<span class="leaderboard-rank">${rank}</span>
                           <span>${data.name}</span>
                           <span>${data.score}</span>`;
        this.dom.leaderboardList.appendChild(entry);
        rank++;
      });
    } catch(e) {
      console.error(e);
    }
  }
}

// Inicializa o jogo
window.addEventListener('DOMContentLoaded', ()=>{
  window.memoryGame = new MemoryMatchGame();
});
