document.addEventListener('DOMContentLoaded', () => {
    // Firebase configuration
    const firebaseConfig = {
        apiKey: "AIzaSyD_1kMpYj6ijT5ufCCNhpKHImN0PVwJbG4",
        authDomain: "s4snake-game.firebaseapp.com",
        projectId: "s4snake-game",
        storageBucket: "s4snake-game.appspot.com",
        messagingSenderId: "123456789012",
        appId: "1:123456789012:web:abcdef1234567890abcdef",
        databaseURL: "https://s4snake-game-default-rtdb.firebaseio.com",
    };

    // Initialize Firebase
    firebase.initializeApp(firebaseConfig);
    
    // User authentication state
    let currentUser = null;
    
    // Variáveis do jogo
    let coins = 0;
    let points = 0;
    let isFullscreen = false;
    
    // Referências dos elementos
    const coinsDisplay = document.getElementById('coins-amount');
    const currentPointsDisplay = document.getElementById('current-points');
    const achievementProgress = document.getElementById('achievement-progress');
    const orientationMessage = document.getElementById('orientation-message');
    const gameContainer = document.getElementById('game-container');
    
    // Botões do menu
    const playBtn = document.getElementById('play-btn');
    const settingsBtn = document.getElementById('settings-btn');
    const achievementsBtn = document.getElementById('achievements-btn');
    
    // Modais
    const settingsModal = document.getElementById('settings-modal');
    const achievementsModal = document.getElementById('achievements-modal');
    const closeSettingsBtn = document.getElementById('close-settings');
    const closeAchievementsBtn = document.getElementById('close-achievements');
    
    // Toggle buttons
    const soundToggle = document.getElementById('sound-toggle');
    const vibrationToggle = document.getElementById('vibration-toggle');
    
    // Checar orientação do dispositivo
    function checkOrientation() {
        if (window.innerHeight > window.innerWidth) {
            // Modo retrato (vertical)
            orientationMessage.style.display = 'flex';
            exitFullscreen();
        } else {
            // Modo paisagem (horizontal)
            orientationMessage.style.display = 'none';
            // Don't automatically request fullscreen - this causes permission errors
            // It will be triggered by user interaction instead
        }
    }
    
    // Solicitar modo tela cheia
    function requestFullscreen() {
        // Only attempt fullscreen if triggered by a user interaction
        if (!isFullscreen && !document.fullscreenElement && 
            !document.mozFullScreenElement && !document.webkitFullscreenElement && !document.msFullscreenElement) {
            try {
                if (document.documentElement.requestFullscreen) {
                    document.documentElement.requestFullscreen();
                } else if (document.documentElement.msRequestFullscreen) {
                    document.documentElement.msRequestFullscreen();
                } else if (document.documentElement.mozRequestFullScreen) {
                    document.documentElement.mozRequestFullScreen();
                } else if (document.documentElement.webkitRequestFullscreen) {
                    document.documentElement.webkitRequestFullscreen(Element.ALLOW_KEYBOARD_INPUT);
                }
                isFullscreen = true;
            } catch (error) {
                console.log("Fullscreen error: ", error);
            }
        }
    }
    
    // Sair do modo tela cheia
    function exitFullscreen() {
        if (isFullscreen && (document.fullscreenElement || document.mozFullScreenElement || 
            document.webkitFullscreenElement || document.msFullscreenElement)) {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            } else if (document.mozCancelFullScreen) {
                document.mozCancelFullScreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            }
            isFullscreen = false;
        }
    }
    
    // Eventos para o modo tela cheia
    document.addEventListener('fullscreenchange', updateFullscreenStatus);
    document.addEventListener('webkitfullscreenchange', updateFullscreenStatus);
    document.addEventListener('mozfullscreenchange', updateFullscreenStatus);
    document.addEventListener('MSFullscreenChange', updateFullscreenStatus);
    
    function updateFullscreenStatus() {
        isFullscreen = !!(document.fullscreenElement || document.mozFullScreenElement || 
                         document.webkitFullscreenElement || document.msFullscreenElement);
    }
    
    // Inicializar
    function init() {
        // Check if user is logged in
        firebase.auth().onAuthStateChanged(function(user) {
            if (user) {
                // User is signed in
                currentUser = user;
                document.getElementById('login-container').style.display = 'none';
                document.getElementById('user-profile').style.display = 'block';
                document.getElementById('user-photo').src = user.photoURL || 'https://via.placeholder.com/40';
                document.getElementById('user-name').textContent = user.displayName || 'Jogador';
                
                // Load game data from Firebase
                loadGameDataFromFirebase();
            } else {
                // User is signed out
                currentUser = null;
                document.getElementById('login-container').style.display = 'block';
                document.getElementById('user-profile').style.display = 'none';
                
                // Load from local storage
                loadGameData();
            }
        });
        
        // Setup login button
        document.getElementById('login-btn').addEventListener('click', signInWithGoogle);
        document.getElementById('logout-btn').addEventListener('click', signOut);
        
        // Verificar local storage para dados salvos
        updateUI();
        
        // Configurar event listeners
        window.addEventListener('resize', checkOrientation);
        window.addEventListener('orientationchange', checkOrientation);
        
        // Botões do menu
        playBtn.addEventListener('click', () => {
            document.getElementById('menu-container').style.display = 'none';
            document.getElementById('game-area').style.display = 'flex';
            const snakeGame = new SnakeGame();
            snakeGame.init({
                coins: coins,
                points: points,
                playSound: playSound,
                saveGameData: saveGameData
            });
        });
        
        updateModalListeners();
        
        // Permitir toque para entrar em tela cheia em dispositivos móveis
        gameContainer.addEventListener('click', () => {
            if (window.innerHeight < window.innerWidth && !isFullscreen) {
                //requestFullscreen();
            }
        });
        
        // Add a button to trigger fullscreen
        const enterFullscreenButton = document.createElement('button');
        enterFullscreenButton.id = 'fullscreen-btn';
        enterFullscreenButton.className = 'menu-btn';
        enterFullscreenButton.textContent = 'TELA CHEIA';
        enterFullscreenButton.addEventListener('click', requestFullscreen);
        document.getElementById('buttons-container').appendChild(enterFullscreenButton);
        
        // Verificar orientação inicial
        checkOrientation();
        
        // Game over modal buttons
        document.getElementById('play-again-btn').addEventListener('click', () => {
            closeModal(document.getElementById('game-over-modal'));
            const snakeGame = new SnakeGame();
            snakeGame.init({
                coins: coins,
                points: points,
                playSound: playSound,
                saveGameData: saveGameData
            });
        });
        
        document.getElementById('return-menu-btn').addEventListener('click', () => {
            closeModal(document.getElementById('game-over-modal'));
            document.getElementById('game-area').style.display = 'none';
            document.getElementById('menu-container').style.display = 'flex';
            updateUI(); // Update coin display on main menu
        });
    }
    
    // Google Sign In
    function signInWithGoogle() {
        const provider = new firebase.auth.GoogleAuthProvider();
        firebase.auth().signInWithPopup(provider).catch(function(error) {
            console.error("Error during sign in:", error);
            // Show error message
            document.getElementById('login-message').textContent = 'Erro ao fazer login. Tente novamente.';
            document.getElementById('login-message').style.color = '#ff0000';
        });
    }
    
    // Sign Out
    function signOut() {
        firebase.auth().signOut().then(() => {
            // Sign-out successful
            saveGameData(); // Save to local storage before logging out
            // Reset UI
            document.getElementById('login-container').style.display = 'block';
            document.getElementById('user-profile').style.display = 'none';
        }).catch((error) => {
            console.error("Error during sign out:", error);
        });
    }
    
    // Load game data from Firebase
    function loadGameDataFromFirebase() {
        if (!currentUser) return;
        
        const userId = currentUser.uid;
        firebase.database().ref('users/' + userId).once('value').then((snapshot) => {
            const data = snapshot.val();
            if (data) {
                coins = data.coins || 0;
                points = data.points || 0;
                
                // Carregar configurações
                if (data.settings) {
                    soundToggle.checked = data.settings.sound !== false;
                    vibrationToggle.checked = data.settings.vibration !== false;
                }
                
                updateUI();
            } else {
                // No data in Firebase, use local data if available
                loadGameData();
            }
        }).catch(error => {
            console.error("Error loading data from Firebase:", error);
            loadGameData(); // Fallback to local storage
        });
    }
    
    // Save game data to Firebase
    function saveGameDataToFirebase() {
        if (!currentUser) {
            saveGameData(); // Fallback to local storage
            return;
        }
        
        const userId = currentUser.uid;
        firebase.database().ref('users/' + userId).set({
            coins: coins,
            points: points,
            settings: {
                sound: soundToggle.checked,
                vibration: vibrationToggle.checked
            },
            lastUpdated: firebase.database.ServerValue.TIMESTAMP
        }).catch(error => {
            console.error("Error saving data to Firebase:", error);
            saveGameData(); // Fallback to local storage
        });
    }
    
    // Carregar dados do jogo (local storage)
    function loadGameData() {
        if (localStorage.getItem('s4snake_data')) {
            const gameData = JSON.parse(localStorage.getItem('s4snake_data'));
            coins = gameData.coins || 0;
            points = gameData.points || 0;
            
            // Carregar configurações
            soundToggle.checked = gameData.sound !== false;
            vibrationToggle.checked = gameData.vibration !== false;
        }
    }
    
    // Salvar dados do jogo (local storage)
    function saveGameData() {
        // Always save to local storage as backup
        const gameData = {
            coins: coins,
            points: points,
            sound: soundToggle.checked,
            vibration: vibrationToggle.checked
        };
        localStorage.setItem('s4snake_data', JSON.stringify(gameData));
        
        // If user is logged in, also save to Firebase
        if (currentUser) {
            saveGameDataToFirebase();
        }
    }
    
    // Atualizar a interface
    function updateUI() {
        coinsDisplay.textContent = coins;
        currentPointsDisplay.textContent = points;
        
        // Calcular progresso para conquista (50 pontos)
        const progressPercentage = Math.min((points / 50) * 100, 100);
        achievementProgress.style.width = `${progressPercentage}%`;
    }
    
    // Inicializar jogo (simulação por enquanto)
    function handlePlay() {
        playButtonAnimation();
        setTimeout(() => {
            alert('Jogo será implementado em etapa posterior!');
        }, 500);
    }
    
    // Adicionando animação ao botão de jogar
    function playButtonAnimation() {
        playBtn.classList.add('play-animation');
        setTimeout(() => {
            playBtn.classList.remove('play-animation');
        }, 800);
        
        // Vibrar se habilitado
        if (vibrationToggle.checked && navigator.vibrate) {
            navigator.vibrate([30, 50, 30]);
        }
    }
    
    // Melhoria na animação de moedas
    function animateCoins() {
        const coinDisplay = document.getElementById('currency-display');
        coinDisplay.classList.add('pulse');
        
        // Criar partículas de moedas
        createCoinParticles();
        
        // Remover classe após animação
        setTimeout(() => {
            coinDisplay.classList.remove('pulse');
        }, 500);
        
        // Vibrar se habilitado
        if (vibrationToggle.checked && navigator.vibrate) {
            navigator.vibrate([50, 30, 50]);
        }
    }
    
    // Criar partículas de moedas para efeito visual
    function createCoinParticles() {
        const container = document.getElementById('currency-display');
        const containerRect = container.getBoundingClientRect();
        
        for (let i = 0; i < 5; i++) {
            const particle = document.createElement('div');
            particle.className = 'coin-particle';
            particle.style.position = 'absolute';
            particle.style.width = '10px';
            particle.style.height = '10px';
            particle.style.backgroundColor = '#FFD700';
            particle.style.borderRadius = '50%';
            particle.style.boxShadow = '0 0 5px rgba(255, 215, 0, 0.8)';
            particle.style.zIndex = '1000';
            particle.style.opacity = '0.8';
            
            // Posição inicial aleatória dentro do contêiner de moedas
            const x = containerRect.left + containerRect.width/2 + (Math.random() * 20 - 10);
            const y = containerRect.top + containerRect.height/2 + (Math.random() * 20 - 10);
            
            particle.style.left = x + 'px';
            particle.style.top = y + 'px';
            
            document.body.appendChild(particle);
            
            // Animação de partícula
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 3;
            const dx = Math.cos(angle) * speed;
            const dy = Math.sin(angle) * speed;
            let opacity = 0.8;
            
            const animate = () => {
                const currentX = parseFloat(particle.style.left);
                const currentY = parseFloat(particle.style.top);
                
                particle.style.left = (currentX + dx) + 'px';
                particle.style.top = (currentY + dy) + 'px';
                
                opacity -= 0.02;
                particle.style.opacity = opacity;
                
                if (opacity > 0) {
                    requestAnimationFrame(animate);
                } else {
                    particle.remove();
                }
            };
            
            requestAnimationFrame(animate);
        }
    }
    
    // Melhorias na interação de modais
    function showModal(modal) {
        modal.style.display = 'flex';
        setTimeout(() => {
            modal.classList.add('active');
        }, 10);
        
        // Adicionar efeito de escala no menu
        document.getElementById('menu-container').style.transform = 'scale(0.95)';
        
        // Efeito sonoro se habilitado
        playSound('open');
    }
    
    function closeModal(modal) {
        modal.classList.remove('active');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
        
        // Restaurar escala do menu
        document.getElementById('menu-container').style.transform = '';
        
        // Efeito sonoro se habilitado
        playSound('close');
    }
    
    // Sistema de áudio simples
    function playSound(type) {
        if (!soundToggle.checked) return;
        
        // Criar som usando OscillatorNode (Web Audio API)
        const context = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = context.createOscillator();
        const gainNode = context.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(context.destination);
        
        // Configurar tipo de som
        if (type === 'open') {
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(600, context.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(800, context.currentTime + 0.1);
            gainNode.gain.setValueAtTime(0.1, context.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.2);
            oscillator.start();
            oscillator.stop(context.currentTime + 0.2);
        } else if (type === 'close') {
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(800, context.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(600, context.currentTime + 0.1);
            gainNode.gain.setValueAtTime(0.1, context.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.2);
            oscillator.start();
            oscillator.stop(context.currentTime + 0.2);
        } else if (type === 'coin') {
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(700, context.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(1400, context.currentTime + 0.1);
            gainNode.gain.setValueAtTime(0.1, context.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.2);
            oscillator.start();
            oscillator.stop(context.currentTime + 0.2);
        }
    }
    
    // Atualizar configurações de listeners para modais
    function updateModalListeners() {
        settingsBtn.addEventListener('click', () => {
            showModal(settingsModal);
        });
        
        achievementsBtn.addEventListener('click', () => {
            showModal(achievementsModal);
        });
        
        closeSettingsBtn.addEventListener('click', () => {
            closeModal(settingsModal);
            saveGameData();
        });
        
        closeAchievementsBtn.addEventListener('click', () => {
            closeModal(achievementsModal);
        });

        // Handle keyboard accessibility (Escape to close) and click outside
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const activeModal = document.querySelector('.modal.active');
                if (activeModal && activeModal.id !== 'game-over-modal') {
                    closeModal(activeModal);
                    if (activeModal.id === 'settings-modal') {
                        saveGameData();
                    }
                }
            }
        });

        // Click outside to close
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal && modal.id !== 'game-over-modal') {
                    closeModal(modal);
                    if (modal.id === 'settings-modal') {
                        saveGameData();
                    }
                }
            });
        });
    }
    
    // Simular coleta de fruta com efeitos melhorados
    function collectFruit() {
        // Cada fruta vale 10 pontos e 10 moedas
        points += 10;
        coins += 10;
        
        // Efeito sonoro
        playSound('coin');
        
        // Verificar conquista (50 pontos)
        if (points >= 50 && points - 10 < 50) {
            // Completou a conquista
            coins += 100;
            
            setTimeout(() => {
                alert('Conquista desbloqueada: Colecionador Iniciante! Ganhou 100 moedas!');
            }, 500);
        }
        
        // Se pontos excederem 50, resetar para permitir ganhar conquista novamente
        if (points >= 50) {
            points = points % 50;
        }
        
        // Atualizar UI e salvar dados
        updateUI();
        saveGameData(); // Will save to Firebase if user is logged in
        
        // Feedback visual para simulação
        animateCoins();
    }
    
    // Adicionar a animação de play para o botão
    const stylePlay = document.createElement('style');
    stylePlay.textContent = `
        @keyframes playButtonPress {
            0% { transform: scale(1); }
            40% { transform: scale(0.95); box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3), 0 0 5px rgba(0, 255, 0, 0.4); }
            100% { transform: scale(1); }
        }
        .play-animation {
            animation: playButtonPress 0.8s cubic-bezier(0.19, 1, 0.22, 1);
        }
        
        .coin-particle {
            position: absolute;
            pointer-events: none;
        }
    `;
    document.head.appendChild(stylePlay);
    
    // Adicionar a animação de pulse
    const style = document.createElement('style');
    style.textContent = `
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
        }
        .pulse {
            animation: pulse 0.5s;
        }
    `;
    document.head.appendChild(style);
    
    // Inicializar o jogo
    init();
    
    // Para simulação de desenvolvimento
    document.addEventListener('keydown', (e) => {
        // Simulação de ganhar pontos e moedas pressionando a tecla 'F'
        if (e.key === 'f') {
            collectFruit();
        }
    });
});

class SnakeGame {
    constructor() {
        this.boardSize = { width: 30, height: 20 }; // Grid size
        this.cellSize = 0; // Will be calculated based on board size
        this.snake = []; // Array of snake segments
        this.food = null; // Food position
        this.direction = 'right'; // Initial direction
        this.nextDirection = 'right'; // Next direction (to prevent 180° turns)
        this.gameLoop = null; // Game interval
        this.score = 0; // Current score
        this.gameBoard = document.getElementById('game-board');
        this.scoreDisplay = document.getElementById('score');
        this.gameSpeed = 150; // Milliseconds between moves
        this.gameActive = false; // Is game running
        this.coinsEarned = 0; // Coins earned in current game
        this.achievementUnlocked = false; // Track if achievement was unlocked
        
        // Functions and variables will be set in init
        this.globalPlaySound = null;
        this.globalSaveGameData = null;
        this.globalCoins = 0;
        this.globalPoints = 0;
    }
    
    // Initialize the game
    init(globals) {
        // Set global functions and variables
        this.globalPlaySound = globals.playSound;
        this.globalSaveGameData = globals.saveGameData;
        this.globalCoins = globals.coins;
        this.globalPoints = globals.points;
        
        // Calculate cell size based on board dimensions
        this.cellSize = Math.min(
            this.gameBoard.offsetWidth / this.boardSize.width,
            this.gameBoard.offsetHeight / this.boardSize.height
        );
        
        // Reset game state
        this.snake = [];
        this.direction = 'right';
        this.nextDirection = 'right';
        this.score = 0;
        this.coinsEarned = 0;
        this.achievementUnlocked = false;
        
        // Update score display
        this.scoreDisplay.textContent = this.score;
        
        // Clear the board
        this.gameBoard.innerHTML = '';
        
        // Create initial snake (3 segments)
        const startX = Math.floor(this.boardSize.width / 4);
        const startY = Math.floor(this.boardSize.height / 2);
        
        for (let i = 0; i < 3; i++) {
            this.snake.push({
                x: startX - i,
                y: startY
            });
        }
        
        // Render initial snake
        this.renderSnake();
        
        // Generate first food
        this.generateFood();
        
        // Setup swipe controls
        this.setupControls();
        
        // Start game loop
        this.gameActive = true;
        this.gameLoop = setInterval(() => this.update(), this.gameSpeed);
    }
    
    // Set up swipe controls only
    setupControls() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case 'ArrowUp': this.changeDirection('up'); break;
                case 'ArrowDown': this.changeDirection('down'); break;
                case 'ArrowLeft': this.changeDirection('left'); break;
                case 'ArrowRight': this.changeDirection('right'); break;
            }
        });
        
        // Swipe controls
        let touchStartX = 0;
        let touchStartY = 0;
        let touchEndX = 0;
        let touchEndY = 0;
        
        this.gameBoard.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
        }, { passive: true });
        
        this.gameBoard.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            touchEndY = e.changedTouches[0].screenY;
            this.handleSwipe(touchStartX, touchStartY, touchEndX, touchEndY);
        }, { passive: true });
    }
    
    // Handle swipe gestures
    handleSwipe(startX, startY, endX, endY) {
        const deltaX = endX - startX;
        const deltaY = endY - startY;
        
        // Check if swipe was significant enough
        if (Math.abs(deltaX) < 30 && Math.abs(deltaY) < 30) return;
        
        // Determine swipe direction (largest delta wins)
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            // Horizontal swipe
            if (deltaX > 0) {
                this.changeDirection('right');
            } else {
                this.changeDirection('left');
            }
        } else {
            // Vertical swipe
            if (deltaY > 0) {
                this.changeDirection('down');
            } else {
                this.changeDirection('up');
            }
        }
    }
    
    // Change snake direction
    changeDirection(newDirection) {
        // Prevent 180-degree turns
        if (
            (this.direction === 'up' && newDirection === 'down') ||
            (this.direction === 'down' && newDirection === 'up') ||
            (this.direction === 'left' && newDirection === 'right') ||
            (this.direction === 'right' && newDirection === 'left')
        ) {
            return;
        }
        
        this.nextDirection = newDirection;
    }
    
    // Main game update loop
    update() {
        if (!this.gameActive) return;
        
        // Apply direction change
        this.direction = this.nextDirection;
        
        // Calculate new head position
        const head = {...this.snake[0]};
        
        switch(this.direction) {
            case 'up': head.y--; break;
            case 'down': head.y++; break;
            case 'left': head.x--; break;
            case 'right': head.x++; break;
        }
        
        // Check for collisions
        if (this.checkCollision(head)) {
            this.gameOver();
            return;
        }
        
        // Add new head
        this.snake.unshift(head);
        
        // Check if food is eaten
        if (head.x === this.food.x && head.y === this.food.y) {
            // Food eaten, don't remove tail (snake grows)
            this.eatFood();
        } else {
            // Remove tail (snake moves)
            this.snake.pop();
        }
        
        // Update visual representation
        this.renderSnake();
    }
    
    // Check for collisions with walls or self
    checkCollision(head) {
        // Wall collision
        if (
            head.x < 0 || 
            head.x >= this.boardSize.width || 
            head.y < 0 || 
            head.y >= this.boardSize.height
        ) {
            return true;
        }
        
        // Self collision (check if head position matches any snake segment)
        return this.snake.some(segment => segment.x === head.x && segment.y === head.y);
    }
    
    // Handle food consumption
    eatFood() {
        // Increase score
        this.score += 10;
        this.coinsEarned += 10;
        this.scoreDisplay.textContent = this.score;
        
        // Show collection animation
        this.showFoodCollectAnimation();
        
        // Play sound
        if (this.globalPlaySound) {
            this.globalPlaySound('coin');
        }
        
        // Check for achievement
        if (this.score % 50 === 0) {
            this.achievementUnlocked = true;
            this.coinsEarned += 100;
        }
        
        // Generate new food
        this.generateFood();
        
        // Speed up game slightly (optional)
        if (this.gameSpeed > 70) {
            this.gameSpeed -= 2;
            clearInterval(this.gameLoop);
            this.gameLoop = setInterval(() => this.update(), this.gameSpeed);
        }
    }
    
    // Generate food at random position
    generateFood() {
        let position;
        
        // Make sure food doesn't spawn on snake
        do {
            position = {
                x: Math.floor(Math.random() * this.boardSize.width),
                y: Math.floor(Math.random() * this.boardSize.height)
            };
        } while (this.snake.some(segment => segment.x === position.x && segment.y === position.y));
        
        this.food = position;
        
        // Remove previous food
        const existingFood = document.querySelectorAll('.food');
        existingFood.forEach(food => food.remove());
        
        // Create food element
        const foodElement = document.createElement('div');
        foodElement.className = 'food';
        foodElement.style.width = `${this.cellSize}px`;
        foodElement.style.height = `${this.cellSize}px`;
        foodElement.style.left = `${position.x * this.cellSize}px`;
        foodElement.style.top = `${position.y * this.cellSize}px`;
        
        this.gameBoard.appendChild(foodElement);
    }
    
    // Render snake on the board
    renderSnake() {
        // Remove previous snake segments
        const existingSegments = document.querySelectorAll('.snake-segment');
        existingSegments.forEach(segment => segment.remove());
        
        // Create new segments
        this.snake.forEach((segment, index) => {
            const segmentElement = document.createElement('div');
            segmentElement.className = 'snake-segment';
            
            // Add head class to first segment
            if (index === 0) {
                segmentElement.classList.add('snake-head');
            }
            
            segmentElement.style.width = `${this.cellSize}px`;
            segmentElement.style.height = `${this.cellSize}px`;
            segmentElement.style.left = `${segment.x * this.cellSize}px`;
            segmentElement.style.top = `${segment.y * this.cellSize}px`;
            
            this.gameBoard.appendChild(segmentElement);
        });
    }
    
    // Show animation when food is collected
    showFoodCollectAnimation() {
        const foodPosition = {
            x: this.food.x * this.cellSize,
            y: this.food.y * this.cellSize
        };
        
        const animElement = document.createElement('div');
        animElement.className = 'food-collect';
        animElement.style.width = `${this.cellSize * 3}px`;
        animElement.style.height = `${this.cellSize * 3}px`;
        animElement.style.left = `${foodPosition.x - this.cellSize}px`;
        animElement.style.top = `${foodPosition.y - this.cellSize}px`;
        
        this.gameBoard.appendChild(animElement);
        
        // Remove animation element after animation completes
        setTimeout(() => {
            animElement.remove();
        }, 500);
        
        // Make the snake's head pulse briefly
        const head = document.querySelector('.snake-head');
        if (head) {
            head.classList.add('pulse');
            setTimeout(() => head.classList.remove('pulse'), 500);
        }
    }
    
    // Game over handling
    gameOver() {
        this.gameActive = false;
        clearInterval(this.gameLoop);
        
        // Update coins and points in global storage
        window.coins += this.coinsEarned;
        window.points += this.score;
        
        // Update displays
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('coins-earned').textContent = this.coinsEarned;
        
        // Show achievement notification if unlocked
        if (this.achievementUnlocked) {
            document.getElementById('achievement-notification').style.display = 'block';
        } else {
            document.getElementById('achievement-notification').style.display = 'none';
        }
        
        // Save game data
        if (this.globalSaveGameData) {
            this.globalSaveGameData();
        }
        
        // Show game over modal
        const gameOverModal = document.getElementById('game-over-modal');
        gameOverModal.style.display = 'flex';
        setTimeout(() => {
            gameOverModal.classList.add('active');
        }, 10);
    }
}