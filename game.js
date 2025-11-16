// ============================================
// NEON RACER - Main Game Logic
// ============================================

// Game Configuration
const CONFIG = {
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 600,
    FPS: 60,
    ROAD_WIDTH: 300,
    LANE_COUNT: 3,
    LANE_WIDTH: 100,
    BASE_SPEED: 5,
    MAX_SPEED: 15,
    NITRO_BOOST: 3,
    NITRO_DURATION: 2000, // milliseconds
    NITRO_COOLDOWN: 5000,
    DRIFT_THRESHOLD: 0.5,
    DRIFT_MULTIPLIER_MAX: 3.0,
    COLLECTIBLE_SPAWN_RATE: 0.02,
    OBSTACLE_SPAWN_RATE: 0.03,
    WEATHER_CHANGE_INTERVAL: 30000, // 30 seconds
};

// Car Types
const CAR_TYPES = [
    {
        id: 1,
        name: 'Neon Flash',
        color: '#00ffff',
        speed: 1.0,
        handling: 1.0,
    },
    {
        id: 2,
        name: 'Cyber Blaze',
        color: '#ff00ff',
        speed: 1.2,
        handling: 0.9,
    },
    {
        id: 3,
        name: 'Quantum Rush',
        color: '#ffff00',
        speed: 0.9,
        handling: 1.2,
    },
    {
        id: 4,
        name: 'Plasma Drift',
        color: '#00ff00',
        speed: 1.1,
        handling: 1.1,
    },
];

// Game State
let gameState = {
    currentScreen: 'menu',
    selectedCar: 1,
    score: 0,
    distance: 0,
    multiplier: 1.0,
    isPaused: false,
    isGameOver: false,
    nitroActive: false,
    nitroLevel: 100,
    shieldActive: false,
    shieldTime: 0,
    driftTime: 0,
    weatherType: 'clear', // 'clear', 'rain', 'fog'
    weatherIntensity: 0,
};

// Canvas and Context
let canvas, ctx;
let roadOffset = 0;
let currentLane = 1; // 0, 1, 2 (left, center, right)

// Player Car
let playerCar = {
    x: 0,
    y: 0,
    width: 60,
    height: 100,
    targetX: 0,
    speed: 0,
};

// Game Objects
let obstacles = [];
let collectibles = [];
let particles = [];
let roadLines = [];

// Controls
let keys = {
    left: false,
    right: false,
    up: false,
    down: false,
    space: false,
};

// Touch Controls
let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;
let minSwipeDistance = 30;

// Animation Frame
let lastTime = 0;
let animationId = null;

// ============================================
// INITIALIZATION
// ============================================

function init() {
    // Get canvas and context
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // Set canvas size
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Initialize player car position
    resetPlayerCar();
    
    // Setup event listeners
    setupEventListeners();
    
    // Setup UI screens
    setupScreens();
    
    // Initialize car selection
    initializeCarSelection();
    
    // Load saved car selection
    loadSavedCar();
}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    CONFIG.CANVAS_WIDTH = canvas.width;
    CONFIG.CANVAS_HEIGHT = canvas.height;
    resetPlayerCar();
}

function resetPlayerCar() {
    playerCar.x = CONFIG.CANVAS_WIDTH / 2;
    playerCar.y = CONFIG.CANVAS_HEIGHT - 150;
    playerCar.targetX = CONFIG.CANVAS_WIDTH / 2;
}

// ============================================
// EVENT LISTENERS
// ============================================

function setupEventListeners() {
    // Keyboard controls
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    
    // Touch controls
    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleTouchEnd, { passive: false });
    
    // UI Buttons
    document.getElementById('startBtn').addEventListener('click', startGame);
    document.getElementById('carSelectBtn').addEventListener('click', showCarSelection);
    document.getElementById('leaderboardBtn').addEventListener('click', showLeaderboard);
    document.getElementById('backToMenuBtn').addEventListener('click', showMenu);
    document.getElementById('backFromLeaderboardBtn').addEventListener('click', showMenu);
    document.getElementById('pauseBtn').addEventListener('click', togglePause);
    document.getElementById('resumeBtn').addEventListener('click', togglePause);
    document.getElementById('quitBtn').addEventListener('click', quitGame);
    document.getElementById('saveScoreBtn').addEventListener('click', saveScore);
    document.getElementById('menuBtn').addEventListener('click', showMenu);
    document.getElementById('nitroBtn').addEventListener('touchstart', activateNitro);
    document.getElementById('nitroBtn').addEventListener('touchend', () => {});
    
    // Prevent context menu on long press
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}

function handleKeyDown(e) {
    switch(e.key) {
        case 'ArrowLeft':
            keys.left = true;
            e.preventDefault();
            break;
        case 'ArrowRight':
            keys.right = true;
            e.preventDefault();
            break;
        case 'ArrowUp':
            keys.up = true;
            e.preventDefault();
            break;
        case 'ArrowDown':
            keys.down = true;
            e.preventDefault();
            break;
        case ' ':
        case 'Space':
            keys.space = true;
            activateNitro();
            e.preventDefault();
            break;
    }
}

function handleKeyUp(e) {
    switch(e.key) {
        case 'ArrowLeft':
            keys.left = false;
            break;
        case 'ArrowRight':
            keys.right = false;
            break;
        case 'ArrowUp':
            keys.up = false;
            break;
        case 'ArrowDown':
            keys.down = false;
            break;
        case ' ':
        case 'Space':
            keys.space = false;
            break;
    }
}

function handleTouchStart(e) {
    if (gameState.currentScreen !== 'game') return;
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    e.preventDefault();
}

function handleTouchMove(e) {
    if (gameState.currentScreen !== 'game') return;
    e.preventDefault();
}

function handleTouchEnd(e) {
    if (gameState.currentScreen !== 'game') return;
    const touch = e.changedTouches[0];
    touchEndX = touch.clientX;
    touchEndY = touch.clientY;
    handleSwipe();
    e.preventDefault();
}

function handleSwipe() {
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchStartY - touchEndY;
    
    // Horizontal swipe for steering
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
        if (deltaX > 0) {
            moveRight();
        } else {
            moveLeft();
        }
    }
    // Vertical swipe for nitro
    else if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > minSwipeDistance) {
        if (deltaY < 0) { // Swipe up
            activateNitro();
        }
    }
    // Tap for nitro
    else if (Math.abs(deltaX) < minSwipeDistance && Math.abs(deltaY) < minSwipeDistance) {
        activateNitro();
    }
}

// ============================================
// UI SCREENS
// ============================================

function setupScreens() {
    showMenu();
}

function showScreen(screenName) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenName + 'Screen').classList.add('active');
    gameState.currentScreen = screenName;
}

function showMenu() {
    showScreen('menu');
    stopGame();
}

function showCarSelection() {
    showScreen('carSelect');
}

function showLeaderboard() {
    showScreen('leaderboard');
    displayLeaderboard();
}

function togglePause() {
    if (gameState.isGameOver) return;
    
    gameState.isPaused = !gameState.isPaused;
    
    if (gameState.isPaused) {
        showScreen('pause');
    } else {
        showScreen('game');
        gameLoop();
    }
}

function quitGame() {
    showMenu();
}

// ============================================
// CAR SELECTION
// ============================================

function initializeCarSelection() {
    const grid = document.getElementById('carSelectionGrid');
    grid.innerHTML = '';
    
    CAR_TYPES.forEach((car, index) => {
        const carOption = document.createElement('div');
        carOption.className = 'car-option';
        carOption.dataset.carId = car.id;
        
        if (gameState.selectedCar === car.id) {
            carOption.classList.add('selected');
        }
        
        carOption.innerHTML = `
            <div class="car-preview" style="background: linear-gradient(135deg, ${car.color}22, ${car.color}44);"></div>
            <div class="car-name">${car.name}</div>
            <div style="font-size: 0.7rem; color: #888; margin-top: 0.3rem;">
                Speed: ${car.speed}x | Handling: ${car.handling}x
            </div>
        `;
        
        carOption.addEventListener('click', () => selectCar(car.id));
        grid.appendChild(carOption);
    });
}

function selectCar(carId) {
    gameState.selectedCar = carId;
    localStorage.setItem('neonRacer_selectedCar', carId);
    
    // Update UI
    document.querySelectorAll('.car-option').forEach(option => {
        option.classList.remove('selected');
        if (parseInt(option.dataset.carId) === carId) {
            option.classList.add('selected');
        }
    });
}

function loadSavedCar() {
    const savedCar = localStorage.getItem('neonRacer_selectedCar');
    if (savedCar) {
        gameState.selectedCar = parseInt(savedCar);
        initializeCarSelection();
    }
}

// ============================================
// GAME LOOP
// ============================================

function startGame() {
    // Reset game state
    gameState.score = 0;
    gameState.distance = 0;
    gameState.multiplier = 1.0;
    gameState.isPaused = false;
    gameState.isGameOver = false;
    gameState.nitroActive = false;
    gameState.nitroLevel = 100;
    gameState.shieldActive = false;
    gameState.shieldTime = 0;
    gameState.driftTime = 0;
    gameState.weatherType = 'clear';
    gameState.weatherIntensity = 0;
    
    // Reset game objects
    obstacles = [];
    collectibles = [];
    particles = [];
    roadLines = [];
    
    // Reset player
    currentLane = 1;
    resetPlayerCar();
    updatePlayerTargetX();
    
    // Start weather changes
    scheduleWeatherChange();
    
    // Show game screen
    showScreen('game');
    
    // Start game loop
    lastTime = performance.now();
    gameLoop();
}

function stopGame() {
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
}

function gameLoop(currentTime = performance.now()) {
    if (gameState.currentScreen !== 'game' || gameState.isPaused || gameState.isGameOver) {
        return;
    }
    
    const deltaTime = currentTime - lastTime;
    lastTime = currentTime;
    
    // Update game
    update(deltaTime);
    
    // Render game
    render();
    
    // Continue loop
    animationId = requestAnimationFrame(gameLoop);
}

// ============================================
// UPDATE LOGIC
// ============================================

function update(deltaTime) {
    // Handle controls
    handleControls();
    
    // Update player car
    updatePlayerCar(deltaTime);
    
    // Update obstacles
    updateObstacles(deltaTime);
    
    // Update collectibles
    updateCollectibles(deltaTime);
    
    // Update particles
    updateParticles(deltaTime);
    
    // Spawn new objects
    spawnObjects();
    
    // Update road
    updateRoad();
    
    // Update drifting and multiplier
    updateDrifting();
    
    // Update nitro
    updateNitro(deltaTime);
    
    // Update shield
    updateShield(deltaTime);
    
    // Update score and distance
    updateScore(deltaTime);
    
    // Check collisions
    checkCollisions();
    
    // Update weather
    updateWeather(deltaTime);
}

function handleControls() {
    if (keys.left) moveLeft();
    if (keys.right) moveRight();
}

function moveLeft() {
    if (currentLane > 0) {
        currentLane--;
        updatePlayerTargetX();
    }
}

function moveRight() {
    if (currentLane < CONFIG.LANE_COUNT - 1) {
        currentLane++;
        updatePlayerTargetX();
    }
}

function updatePlayerTargetX() {
    const centerX = CONFIG.CANVAS_WIDTH / 2;
    const laneOffset = (currentLane - 1) * CONFIG.LANE_WIDTH;
    playerCar.targetX = centerX + laneOffset;
}

function updatePlayerCar(deltaTime) {
    const selectedCar = CAR_TYPES[gameState.selectedCar - 1];
    const moveSpeed = 0.3 * selectedCar.handling;
    
    // Smooth movement towards target
    const diff = playerCar.targetX - playerCar.x;
    playerCar.x += diff * moveSpeed;
    
    // Calculate speed based on nitro
    const baseSpeed = CONFIG.BASE_SPEED * selectedCar.speed;
    const speedMultiplier = gameState.nitroActive ? CONFIG.NITRO_BOOST : 1.0;
    playerCar.speed = baseSpeed * speedMultiplier;
}

function updateObstacles(deltaTime) {
    const speed = playerCar.speed;
    
    for (let i = obstacles.length - 1; i >= 0; i--) {
        const obstacle = obstacles[i];
        obstacle.y += speed;
        
        // Remove off-screen obstacles
        if (obstacle.y > CONFIG.CANVAS_HEIGHT + 100) {
            obstacles.splice(i, 1);
        }
    }
}

function updateCollectibles(deltaTime) {
    const speed = playerCar.speed;
    
    for (let i = collectibles.length - 1; i >= 0; i--) {
        const collectible = collectibles[i];
        collectible.y += speed;
        
        // Remove off-screen collectibles
        if (collectible.y > CONFIG.CANVAS_HEIGHT + 100) {
            collectibles.splice(i, 1);
        }
    }
}

function updateParticles(deltaTime) {
    for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i];
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.life -= deltaTime;
        particle.alpha = Math.max(0, particle.life / particle.maxLife);
        
        if (particle.life <= 0) {
            particles.splice(i, 1);
        }
    }
}

function spawnObjects() {
    // Spawn obstacles
    if (Math.random() < CONFIG.OBSTACLE_SPAWN_RATE) {
        spawnObstacle();
    }
    
    // Spawn collectibles
    if (Math.random() < CONFIG.COLLECTIBLE_SPAWN_RATE) {
        spawnCollectible();
    }
}

function spawnObstacle() {
    const lane = Math.floor(Math.random() * CONFIG.LANE_COUNT);
    const centerX = CONFIG.CANVAS_WIDTH / 2;
    const laneOffset = (lane - 1) * CONFIG.LANE_WIDTH;
    const x = centerX + laneOffset;
    
    obstacles.push({
        x: x,
        y: -100,
        width: 50,
        height: 80,
        lane: lane,
        type: Math.random() < 0.5 ? 'barrier' : 'car',
    });
}

function spawnCollectible() {
    const lane = Math.floor(Math.random() * CONFIG.LANE_COUNT);
    const centerX = CONFIG.CANVAS_WIDTH / 2;
    const laneOffset = (lane - 1) * CONFIG.LANE_WIDTH;
    const x = centerX + laneOffset;
    
    const type = Math.random() < 0.7 ? 'coin' : 'shield';
    
    collectibles.push({
        x: x,
        y: -100,
        width: 30,
        height: 30,
        lane: lane,
        type: type,
        rotation: 0,
    });
}

function updateRoad() {
    roadOffset += playerCar.speed;
    if (roadOffset > 50) {
        roadOffset = 0;
    }
}

function updateDrifting() {
    const selectedCar = CAR_TYPES[gameState.selectedCar - 1];
    const laneX = CONFIG.CANVAS_WIDTH / 2 + (currentLane - 1) * CONFIG.LANE_WIDTH;
    const driftAmount = Math.abs(playerCar.x - laneX);
    
    if (driftAmount > CONFIG.DRIFT_THRESHOLD * 20) {
        gameState.driftTime += 16; // Assuming ~60fps
        const driftBonus = Math.min(gameState.driftTime / 1000, 2.0); // Max 2.0x bonus
        gameState.multiplier = 1.0 + driftBonus;
    } else {
        gameState.driftTime = 0;
        gameState.multiplier = Math.max(1.0, gameState.multiplier - 0.01);
    }
}

function updateNitro(deltaTime) {
    // Recharge nitro
    if (!gameState.nitroActive && gameState.nitroLevel < 100) {
        gameState.nitroLevel = Math.min(100, gameState.nitroLevel + 0.05);
    }
    
    // Update nitro UI
    const nitroBar = document.getElementById('nitroBar');
    if (nitroBar) {
        nitroBar.style.width = gameState.nitroLevel + '%';
    }
}

function updateShield(deltaTime) {
    if (gameState.shieldActive) {
        gameState.shieldTime -= deltaTime;
        if (gameState.shieldTime <= 0) {
            gameState.shieldActive = false;
            document.getElementById('shieldIndicator').classList.remove('active');
        }
    }
}

function updateScore(deltaTime) {
    const baseScoreIncrease = playerCar.speed * 0.1;
    gameState.score += baseScoreIncrease * gameState.multiplier;
    gameState.distance += playerCar.speed * 0.1;
    
    // Update UI
    document.getElementById('scoreValue').textContent = Math.floor(gameState.score);
    document.getElementById('multiplierValue').textContent = gameState.multiplier.toFixed(1) + 'x';
    document.getElementById('distanceValue').textContent = Math.floor(gameState.distance);
}

function checkCollisions() {
    // Check obstacle collisions
    for (let obstacle of obstacles) {
        if (isColliding(playerCar, obstacle)) {
            if (gameState.shieldActive) {
                // Shield protects from one hit
                gameState.shieldActive = false;
                gameState.shieldTime = 0;
                document.getElementById('shieldIndicator').classList.remove('active');
                obstacles.splice(obstacles.indexOf(obstacle), 1);
                createExplosion(obstacle.x, obstacle.y);
            } else {
                // Game over
                gameOver();
                return;
            }
        }
    }
    
    // Check collectible collisions
    for (let i = collectibles.length - 1; i >= 0; i--) {
        const collectible = collectibles[i];
        if (isColliding(playerCar, collectible)) {
            if (collectible.type === 'coin') {
                gameState.score += 100 * gameState.multiplier;
                createParticles(collectible.x, collectible.y, '#ffff00', 5);
            } else if (collectible.type === 'shield') {
                gameState.shieldActive = true;
                gameState.shieldTime = 10000; // 10 seconds
                document.getElementById('shieldIndicator').classList.add('active');
                createParticles(collectible.x, collectible.y, '#00ff00', 10);
            }
            collectibles.splice(i, 1);
        }
    }
}

function isColliding(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

function activateNitro() {
    if (gameState.nitroLevel >= 20 && !gameState.nitroActive) {
        gameState.nitroActive = true;
        gameState.nitroLevel -= 20;
        
        // Create nitro particles
        createNitroParticles();
        
        // Auto-disable after duration
        setTimeout(() => {
            gameState.nitroActive = false;
        }, CONFIG.NITRO_DURATION);
    }
}

function createNitroParticles() {
    for (let i = 0; i < 10; i++) {
        particles.push({
            x: playerCar.x + playerCar.width / 2,
            y: playerCar.y + playerCar.height,
            vx: (Math.random() - 0.5) * 4,
            vy: Math.random() * 5 + 2,
            life: 500,
            maxLife: 500,
            color: '#ffaa00',
            alpha: 1,
            size: Math.random() * 4 + 2,
        });
    }
}

function createParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6,
            life: 800,
            maxLife: 800,
            color: color,
            alpha: 1,
            size: Math.random() * 6 + 3,
        });
    }
}

function createExplosion(x, y) {
    for (let i = 0; i < 20; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,
            life: 1000,
            maxLife: 1000,
            color: '#ff0000',
            alpha: 1,
            size: Math.random() * 8 + 4,
        });
    }
}

function updateWeather(deltaTime) {
    // Weather effects are handled in render
}

function scheduleWeatherChange() {
    setTimeout(() => {
        if (gameState.currentScreen === 'game' && !gameState.isGameOver) {
            const weathers = ['clear', 'rain', 'fog'];
            gameState.weatherType = weathers[Math.floor(Math.random() * weathers.length)];
            gameState.weatherIntensity = Math.random() * 0.5 + 0.3;
            scheduleWeatherChange();
        }
    }, CONFIG.WEATHER_CHANGE_INTERVAL);
}

// ============================================
// RENDERING
// ============================================

function render() {
    // Clear canvas
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
    
    // Draw background with neon grid
    drawBackground();
    
    // Draw road
    drawRoad();
    
    // Draw obstacles
    drawObstacles();
    
    // Draw collectibles
    drawCollectibles();
    
    // Draw particles
    drawParticles();
    
    // Draw player car
    drawPlayerCar();
    
    // Draw weather effects
    drawWeather();
    
    // Draw shield effect
    if (gameState.shieldActive) {
        drawShield();
    }
}

function drawBackground() {
    // Draw neon grid background
    ctx.strokeStyle = '#001122';
    ctx.lineWidth = 1;
    
    const gridSize = 50;
    for (let x = 0; x < CONFIG.CANVAS_WIDTH; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CONFIG.CANVAS_HEIGHT);
        ctx.stroke();
    }
    
    for (let y = 0; y < CONFIG.CANVAS_HEIGHT; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CONFIG.CANVAS_WIDTH, y);
        ctx.stroke();
    }
    
    // Draw horizon gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, CONFIG.CANVAS_HEIGHT);
    gradient.addColorStop(0, '#001122');
    gradient.addColorStop(1, '#0a0a0a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
}

function drawRoad() {
    const centerX = CONFIG.CANVAS_WIDTH / 2;
    const roadWidth = CONFIG.ROAD_WIDTH;
    
    // Draw road
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(centerX - roadWidth / 2, 0, roadWidth, CONFIG.CANVAS_HEIGHT);
    
    // Draw road edges with neon glow
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 3;
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#00ffff';
    
    // Left edge
    ctx.beginPath();
    ctx.moveTo(centerX - roadWidth / 2, 0);
    ctx.lineTo(centerX - roadWidth / 2, CONFIG.CANVAS_HEIGHT);
    ctx.stroke();
    
    // Right edge
    ctx.beginPath();
    ctx.moveTo(centerX + roadWidth / 2, 0);
    ctx.lineTo(centerX + roadWidth / 2, CONFIG.CANVAS_HEIGHT);
    ctx.stroke();
    
    ctx.shadowBlur = 0;
    
    // Draw lane dividers
    ctx.strokeStyle = '#444';
    ctx.lineWidth = 2;
    ctx.setLineDash([20, 20]);
    ctx.lineDashOffset = -roadOffset;
    
    for (let i = 1; i < CONFIG.LANE_COUNT; i++) {
        const laneX = centerX + (i - CONFIG.LANE_COUNT / 2) * CONFIG.LANE_WIDTH;
        ctx.beginPath();
        ctx.moveTo(laneX, 0);
        ctx.lineTo(laneX, CONFIG.CANVAS_HEIGHT);
        ctx.stroke();
    }
    
    ctx.setLineDash([]);
}

function drawObstacles() {
    obstacles.forEach(obstacle => {
        ctx.save();
        ctx.translate(obstacle.x, obstacle.y);
        
        if (obstacle.type === 'barrier') {
            // Draw barrier
            ctx.fillStyle = '#ff4444';
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#ff4444';
            ctx.fillRect(-obstacle.width / 2, -obstacle.height / 2, obstacle.width, obstacle.height);
            
            // Add warning stripes
            ctx.fillStyle = '#ffff00';
            for (let i = 0; i < obstacle.height; i += 10) {
                ctx.fillRect(-obstacle.width / 2, -obstacle.height / 2 + i, obstacle.width, 5);
            }
        } else {
            // Draw enemy car
            const carColor = '#ff0066';
            ctx.fillStyle = carColor;
            ctx.shadowBlur = 15;
            ctx.shadowColor = carColor;
            ctx.fillRect(-obstacle.width / 2, -obstacle.height / 2, obstacle.width, obstacle.height);
            
            // Car details
            ctx.fillStyle = '#000';
            ctx.fillRect(-obstacle.width / 2 + 5, -obstacle.height / 2 + 10, obstacle.width - 10, 20);
            ctx.fillRect(-obstacle.width / 2 + 5, obstacle.height / 2 - 30, obstacle.width - 10, 20);
        }
        
        ctx.restore();
    });
}

function drawCollectibles() {
    collectibles.forEach(collectible => {
        ctx.save();
        ctx.translate(collectible.x, collectible.y);
        ctx.rotate(collectible.rotation);
        collectible.rotation += 0.1;
        
        if (collectible.type === 'coin') {
            // Draw coin
            ctx.fillStyle = '#ffff00';
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#ffff00';
            ctx.beginPath();
            ctx.arc(0, 0, collectible.width / 2, 0, Math.PI * 2);
            ctx.fill();
            
            // Coin symbol
            ctx.fillStyle = '#ffaa00';
            ctx.font = 'bold 20px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('$', 0, 0);
        } else if (collectible.type === 'shield') {
            // Draw shield
            ctx.strokeStyle = '#00ff00';
            ctx.fillStyle = '#00ff00';
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#00ff00';
            ctx.lineWidth = 3;
            
            // Shield shape
            ctx.beginPath();
            ctx.arc(0, 0, collectible.width / 2, 0, Math.PI, true);
            ctx.lineTo(0, collectible.height / 2);
            ctx.closePath();
            ctx.stroke();
            ctx.fill();
        }
        
        ctx.restore();
    });
}

function drawParticles() {
    particles.forEach(particle => {
        ctx.save();
        ctx.globalAlpha = particle.alpha;
        ctx.fillStyle = particle.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });
}

function drawPlayerCar() {
    const selectedCar = CAR_TYPES[gameState.selectedCar - 1];
    
    ctx.save();
    ctx.translate(playerCar.x, playerCar.y);
    
    // Car body
    ctx.fillStyle = selectedCar.color;
    ctx.shadowBlur = 20;
    ctx.shadowColor = selectedCar.color;
    ctx.fillRect(-playerCar.width / 2, -playerCar.height / 2, playerCar.width, playerCar.height);
    
    // Car details
    ctx.fillStyle = '#000';
    ctx.fillRect(-playerCar.width / 2 + 8, -playerCar.height / 2 + 15, playerCar.width - 16, 25);
    ctx.fillRect(-playerCar.width / 2 + 8, playerCar.height / 2 - 40, playerCar.width - 16, 25);
    
    // Neon accents
    ctx.strokeStyle = selectedCar.color;
    ctx.lineWidth = 2;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(-playerCar.width / 2, -playerCar.height / 2);
    ctx.lineTo(playerCar.width / 2, -playerCar.height / 2);
    ctx.lineTo(playerCar.width / 2, playerCar.height / 2);
    ctx.lineTo(-playerCar.width / 2, playerCar.height / 2);
    ctx.closePath();
    ctx.stroke();
    
    // Nitro flame effect
    if (gameState.nitroActive) {
        ctx.fillStyle = '#ffaa00';
        ctx.shadowBlur = 30;
        ctx.shadowColor = '#ffaa00';
        ctx.beginPath();
        ctx.moveTo(-playerCar.width / 4, playerCar.height / 2);
        ctx.lineTo(0, playerCar.height / 2 + 30);
        ctx.lineTo(playerCar.width / 4, playerCar.height / 2);
        ctx.closePath();
        ctx.fill();
    }
    
    ctx.restore();
}

function drawWeather() {
    if (gameState.weatherType === 'rain') {
        ctx.strokeStyle = `rgba(100, 150, 255, ${gameState.weatherIntensity})`;
        ctx.lineWidth = 2;
        
        for (let i = 0; i < 50; i++) {
            const x = (i * 80 + roadOffset) % CONFIG.CANVAS_WIDTH;
            const y = (i * 30 + roadOffset * 2) % CONFIG.CANVAS_HEIGHT;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x - 5, y + 20);
            ctx.stroke();
        }
    } else if (gameState.weatherType === 'fog') {
        const gradient = ctx.createRadialGradient(
            CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2, 0,
            CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2, CONFIG.CANVAS_HEIGHT
        );
        gradient.addColorStop(0, `rgba(200, 200, 255, ${gameState.weatherIntensity * 0.3})`);
        gradient.addColorStop(1, `rgba(200, 200, 255, ${gameState.weatherIntensity * 0.5})`);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
    }
}

function drawShield() {
    ctx.save();
    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 3;
    ctx.shadowBlur = 30;
    ctx.shadowColor = '#00ff00';
    ctx.globalAlpha = 0.5;
    
    const shieldRadius = Math.max(playerCar.width, playerCar.height) / 2 + 10;
    ctx.beginPath();
    ctx.arc(playerCar.x, playerCar.y, shieldRadius, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.restore();
}

// ============================================
// GAME OVER & LEADERBOARD
// ============================================

function gameOver() {
    gameState.isGameOver = true;
    stopGame();
    
    // Update final score display
    document.getElementById('finalScore').textContent = Math.floor(gameState.score);
    document.getElementById('finalDistance').textContent = Math.floor(gameState.distance);
    
    // Clear player name input
    document.getElementById('playerNameInput').value = '';
    
    // Show game over screen
    showScreen('gameOver');
}

function saveScore() {
    const playerName = document.getElementById('playerNameInput').value.trim() || 'Anonymous';
    const score = Math.floor(gameState.score);
    
    // Get existing leaderboard
    let leaderboard = JSON.parse(localStorage.getItem('neonRacer_leaderboard') || '[]');
    
    // Add new score
    leaderboard.push({
        name: playerName,
        score: score,
        distance: Math.floor(gameState.distance),
        date: new Date().toISOString(),
    });
    
    // Sort by score (descending)
    leaderboard.sort((a, b) => b.score - a.score);
    
    // Keep only top 10
    leaderboard = leaderboard.slice(0, 10);
    
    // Save to localStorage
    localStorage.setItem('neonRacer_leaderboard', JSON.stringify(leaderboard));
    
    // Show leaderboard
    showLeaderboard();
}

function displayLeaderboard() {
    const leaderboard = JSON.parse(localStorage.getItem('neonRacer_leaderboard') || '[]');
    const list = document.getElementById('leaderboardList');
    
    if (leaderboard.length === 0) {
        list.innerHTML = '<div style="text-align: center; padding: 2rem; color: #888;">No scores yet. Be the first!</div>';
        return;
    }
    
    list.innerHTML = leaderboard.map((entry, index) => {
        const isTop = index === 0;
        return `
            <div class="leaderboard-item ${isTop ? 'top' : ''}">
                <div class="leaderboard-rank">#${index + 1}</div>
                <div class="leaderboard-name">${entry.name}</div>
                <div class="leaderboard-score">${entry.score.toLocaleString()}</div>
            </div>
        `;
    }).join('');
}

// ============================================
// INITIALIZE GAME
// ============================================

// Start when page loads
window.addEventListener('load', init);

