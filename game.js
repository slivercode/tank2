const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const levelDisplay = document.getElementById('level');
const livesDisplay = document.getElementById('lives');
const enemiesDisplay = document.getElementById('enemies');
const gameOverlay = document.getElementById('gameOverlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayMessage = document.getElementById('overlayMessage');

const TILE_SIZE = 20;
const GRID_SIZE = 26;
const TANK_SIZE = 20;
const BULLET_SIZE = 4;
const BULLET_SPEED = 4;
const PLAYER_SPEED = 2;
const ENEMY_SPEED = 1;

const DIRECTIONS = {
    UP: { x: 0, y: -1, angle: 0 },
    DOWN: { x: 0, y: 1, angle: Math.PI },
    LEFT: { x: -1, y: 0, angle: -Math.PI / 2 },
    RIGHT: { x: 1, y: 0, angle: Math.PI / 2 }
};

const TILE_TYPES = {
    EMPTY: 0,
    BRICK: 1,
    STEEL: 2,
    WATER: 3,
    GRASS: 4,
    BASE: 5
};

let currentLevel = 1;
let playerLives = 3;
let gameState = 'playing';
let player = null;
let enemies = [];
let bullets = [];
let map = [];
let keys = {};
let lastShotTime = 0;
const SHOT_COOLDOWN = 300;
let enemySpawnTimer = 0;
const ENEMY_SPAWN_INTERVAL = 3000;
let maxEnemiesOnScreen = 4;
let totalEnemiesToSpawn = 0;
let enemiesSpawned = 0;

const levels = [
    {
        enemies: 8,
        map: [
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
        ]
    },
    {
        enemies: 12,
        map: [
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,2,2,0,0,2,2,0,0,2,2,0,0,0,0,2,2,0,0,2,2,0,0,2,2,0],
            [0,2,2,0,0,2,2,0,0,2,2,0,0,0,0,2,2,0,0,2,2,0,0,2,2,0],
            [0,2,2,0,0,2,2,0,0,2,2,0,0,0,0,2,2,0,0,2,2,0,0,2,2,0],
            [0,2,2,0,0,2,2,0,0,2,2,0,0,0,0,2,2,0,0,2,2,0,0,2,2,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,2,2,0,0,2,2,0,0,2,2,0,0,0,0,2,2,0,0,2,2,0,0,2,2,0],
            [0,2,2,0,0,2,2,0,0,2,2,0,0,0,0,2,2,0,0,2,2,0,0,2,2,0],
            [0,2,2,0,0,2,2,0,0,2,2,0,0,0,0,2,2,0,0,2,2,0,0,2,2,0],
            [0,2,2,0,0,2,2,0,0,2,2,0,0,0,0,2,2,0,0,2,2,0,0,2,2,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
        ]
    },
    {
        enemies: 16,
        map: [
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,2,2,0,0,2,2,0,0,2,2,0,0,0,0,2,2,0,0,2,2,0,0,2,2,0],
            [0,2,2,0,0,2,2,0,0,2,2,0,0,0,0,2,2,0,0,2,2,0,0,2,2,0],
            [0,2,2,0,0,2,2,0,0,2,2,0,0,0,0,2,2,0,0,2,2,0,0,2,2,0],
            [0,2,2,0,0,2,2,0,0,2,2,0,0,0,0,2,2,0,0,2,2,0,0,2,2,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,1,1,0,0,1,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,1,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,2,2,0,0,2,2,0,0,2,2,0,0,0,0,2,2,0,0,2,2,0,0,2,2,0],
            [0,2,2,0,0,2,2,0,0,2,2,0,0,0,0,2,2,0,0,2,2,0,0,2,2,0],
            [0,2,2,0,0,2,2,0,0,2,2,0,0,0,0,2,2,0,0,2,2,0,0,2,2,0],
            [0,2,2,0,0,2,2,0,0,2,2,0,0,0,0,2,2,0,0,2,2,0,0,2,2,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
        ]
    }
];

class Tank {
    constructor(x, y, isPlayer = false) {
        this.x = x;
        this.y = y;
        this.width = TANK_SIZE;
        this.height = TANK_SIZE;
        this.direction = DIRECTIONS.UP;
        this.isPlayer = isPlayer;
        this.speed = isPlayer ? PLAYER_SPEED : ENEMY_SPEED;
        this.lastShotTime = 0;
        this.shotCooldown = isPlayer ? SHOT_COOLDOWN : 1500;
        this.moveTimer = 0;
        this.moveInterval = Math.random() * 2000 + 1000;
        this.targetDirection = DIRECTIONS.UP;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.direction.angle);
        
        const color = this.isPlayer ? '#00ff00' : '#ff0000';
        const darkColor = this.isPlayer ? '#008800' : '#880000';
        
        ctx.fillStyle = color;
        ctx.fillRect(-8, -8, 16, 16);
        
        ctx.fillStyle = darkColor;
        ctx.fillRect(-10, -10, 4, 20);
        ctx.fillRect(6, -10, 4, 20);
        
        ctx.fillStyle = color;
        ctx.fillRect(-4, -4, 8, 8);
        
        ctx.fillStyle = darkColor;
        ctx.fillRect(-2, -12, 4, 8);
        
        ctx.restore();
    }

    move(dx, dy) {
        const newX = this.x + dx * this.speed;
        const newY = this.y + dy * this.speed;
        
        if (this.canMoveTo(newX, this.y)) {
            this.x = newX;
        }
        if (this.canMoveTo(this.x, newY)) {
            this.y = newY;
        }
    }

    canMoveTo(newX, newY) {
        if (newX < 0 || newX + this.width > canvas.width ||
            newY < 0 || newY + this.height > canvas.height) {
            return false;
        }
        
        const corners = [
            { x: newX, y: newY },
            { x: newX + this.width - 1, y: newY },
            { x: newX, y: newY + this.height - 1 },
            { x: newX + this.width - 1, y: newY + this.height - 1 }
        ];
        
        for (const corner of corners) {
            const gridX = Math.floor(corner.x / TILE_SIZE);
            const gridY = Math.floor(corner.y / TILE_SIZE);
            
            if (gridX >= 0 && gridX < GRID_SIZE && gridY >= 0 && gridY < GRID_SIZE) {
                const tile = map[gridY][gridX];
                if (tile === TILE_TYPES.BRICK || tile === TILE_TYPES.STEEL || 
                    tile === TILE_TYPES.WATER || tile === TILE_TYPES.BASE) {
                    return false;
                }
            }
        }
        
        const allTanks = [player, ...enemies].filter(t => t && t !== this);
        for (const tank of allTanks) {
            if (this.rectsOverlap(newX, newY, this.width, this.height,
                                  tank.x, tank.y, tank.width, tank.height)) {
                return false;
            }
        }
        
        return true;
    }

    rectsOverlap(x1, y1, w1, h1, x2, y2, w2, h2) {
        return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2;
    }

    shoot() {
        const now = Date.now();
        if (now - this.lastShotTime < this.shotCooldown) return;
        
        this.lastShotTime = now;
        
        let bulletX = this.x + this.width / 2 - BULLET_SIZE / 2;
        let bulletY = this.y + this.height / 2 - BULLET_SIZE / 2;
        
        if (this.direction === DIRECTIONS.UP) {
            bulletY = this.y - BULLET_SIZE;
        } else if (this.direction === DIRECTIONS.DOWN) {
            bulletY = this.y + this.height;
        } else if (this.direction === DIRECTIONS.LEFT) {
            bulletX = this.x - BULLET_SIZE;
        } else if (this.direction === DIRECTIONS.RIGHT) {
            bulletX = this.x + this.width;
        }
        
        bullets.push(new Bullet(bulletX, bulletY, this.direction, this.isPlayer));
    }

    updateAI(deltaTime) {
        if (this.isPlayer) return;
        
        this.moveTimer += deltaTime;
        
        if (this.moveTimer >= this.moveInterval) {
            this.moveTimer = 0;
            this.moveInterval = Math.random() * 2000 + 1000;
            
            const directions = [DIRECTIONS.UP, DIRECTIONS.DOWN, DIRECTIONS.LEFT, DIRECTIONS.RIGHT];
            this.targetDirection = directions[Math.floor(Math.random() * directions.length)];
        }
        
        this.direction = this.targetDirection;
        const newX = this.x + this.direction.x * this.speed;
        const newY = this.y + this.direction.y * this.speed;
        
        if (this.canMoveTo(newX, newY)) {
            this.x = newX;
            this.y = newY;
        } else {
            const directions = [DIRECTIONS.UP, DIRECTIONS.DOWN, DIRECTIONS.LEFT, DIRECTIONS.RIGHT];
            this.targetDirection = directions[Math.floor(Math.random() * directions.length)];
        }
        
        if (Math.random() < 0.01) {
            this.shoot();
        }
    }
}

class Bullet {
    constructor(x, y, direction, isPlayerBullet) {
        this.x = x;
        this.y = y;
        this.width = BULLET_SIZE;
        this.height = BULLET_SIZE;
        this.direction = direction;
        this.isPlayerBullet = isPlayerBullet;
        this.active = true;
    }

    update() {
        this.x += this.direction.x * BULLET_SPEED;
        this.y += this.direction.y * BULLET_SPEED;
        
        if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
            this.active = false;
        }
    }

    draw() {
        ctx.fillStyle = this.isPlayerBullet ? '#ffff00' : '#ffaa00';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}

function initGame() {
    currentLevel = 1;
    playerLives = 3;
    gameState = 'playing';
    loadLevel(currentLevel);
    updateUI();
    hideOverlay();
}

function loadLevel(levelNum) {
    const level = levels[levelNum - 1];
    map = JSON.parse(JSON.stringify(level.map));
    
    const baseX = 12;
    const baseY = 24;
    map[baseY][baseX] = TILE_TYPES.BASE;
    map[baseY][baseX + 1] = TILE_TYPES.BRICK;
    map[baseY - 1][baseX] = TILE_TYPES.BRICK;
    map[baseY - 1][baseX + 1] = TILE_TYPES.BRICK;
    map[baseY - 1][baseX + 2] = TILE_TYPES.BRICK;
    map[baseY][baseX + 2] = TILE_TYPES.BRICK;
    
    player = new Tank(8 * TILE_SIZE, 24 * TILE_SIZE, true);
    enemies = [];
    bullets = [];
    
    totalEnemiesToSpawn = level.enemies;
    enemiesSpawned = 0;
    enemySpawnTimer = 0;
    
    spawnEnemy();
}

function spawnEnemy() {
    if (enemiesSpawned >= totalEnemiesToSpawn) return;
    if (enemies.length >= maxEnemiesOnScreen) return;
    
    const spawnPoints = [
        { x: 0, y: 0 },
        { x: 12 * TILE_SIZE, y: 0 },
        { x: 24 * TILE_SIZE, y: 0 }
    ];
    
    const spawnPoint = spawnPoints[Math.floor(Math.random() * spawnPoints.length)];
    
    const enemy = new Tank(spawnPoint.x, spawnPoint.y, false);
    enemy.direction = DIRECTIONS.DOWN;
    
    enemies.push(enemy);
    enemiesSpawned++;
}

function updateUI() {
    levelDisplay.textContent = currentLevel;
    livesDisplay.textContent = playerLives;
    enemiesDisplay.textContent = totalEnemiesToSpawn - enemiesSpawned + enemies.length;
}

function showOverlay(title, message) {
    overlayTitle.textContent = title;
    overlayMessage.textContent = message;
    gameOverlay.classList.remove('hidden');
}

function hideOverlay() {
    gameOverlay.classList.add('hidden');
}

function drawMap() {
    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            const tile = map[y][x];
            const px = x * TILE_SIZE;
            const py = y * TILE_SIZE;
            
            switch (tile) {
                case TILE_TYPES.BRICK:
                    ctx.fillStyle = '#8B4513';
                    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
                    ctx.fillStyle = '#A0522D';
                    ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
                    ctx.fillStyle = '#654321';
                    ctx.fillRect(px + TILE_SIZE/2 - 1, py, 2, TILE_SIZE);
                    ctx.fillRect(px, py + TILE_SIZE/2 - 1, TILE_SIZE, 2);
                    break;
                    
                case TILE_TYPES.STEEL:
                    ctx.fillStyle = '#808080';
                    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
                    ctx.fillStyle = '#A0A0A0';
                    ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
                    ctx.fillStyle = '#C0C0C0';
                    ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
                    break;
                    
                case TILE_TYPES.WATER:
                    ctx.fillStyle = '#0000FF';
                    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
                    ctx.fillStyle = '#0066FF';
                    ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
                    break;
                    
                case TILE_TYPES.GRASS:
                    ctx.fillStyle = '#006400';
                    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
                    ctx.fillStyle = '#228B22';
                    for (let i = 0; i < 5; i++) {
                        const gx = px + Math.random() * (TILE_SIZE - 4);
                        const gy = py + Math.random() * (TILE_SIZE - 4);
                        ctx.fillRect(gx, gy, 4, 4);
                    }
                    break;
                    
                case TILE_TYPES.BASE:
                    ctx.fillStyle = '#FFD700';
                    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
                    ctx.fillStyle = '#FFA500';
                    ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
                    ctx.fillStyle = '#FF4500';
                    ctx.fillRect(px + 8, py + 8, TILE_SIZE - 16, TILE_SIZE - 16);
                    break;
            }
        }
    }
}

function checkCollisions() {
    for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i];
        if (!bullet.active) continue;
        
        const gridX = Math.floor(bullet.x / TILE_SIZE);
        const gridY = Math.floor(bullet.y / TILE_SIZE);
        
        if (gridX >= 0 && gridX < GRID_SIZE && gridY >= 0 && gridY < GRID_SIZE) {
            const tile = map[gridY][gridX];
            
            if (tile === TILE_TYPES.BRICK) {
                map[gridY][gridX] = TILE_TYPES.EMPTY;
                bullet.active = false;
            } else if (tile === TILE_TYPES.STEEL) {
                bullet.active = false;
            } else if (tile === TILE_TYPES.BASE) {
                gameState = 'gameover';
                showOverlay('游戏结束', '基地被摧毁！按空格键重新开始');
                bullet.active = false;
            }
        }
        
        if (bullet.isPlayerBullet) {
            for (let j = enemies.length - 1; j >= 0; j--) {
                const enemy = enemies[j];
                if (bullet.x < enemy.x + enemy.width &&
                    bullet.x + bullet.width > enemy.x &&
                    bullet.y < enemy.y + enemy.height &&
                    bullet.y + bullet.height > enemy.y) {
                    enemies.splice(j, 1);
                    bullet.active = false;
                    updateUI();
                    
                    if (enemies.length === 0 && enemiesSpawned >= totalEnemiesToSpawn) {
                        if (currentLevel < 3) {
                            currentLevel++;
                            loadLevel(currentLevel);
                            updateUI();
                        } else {
                            gameState = 'victory';
                            showOverlay('恭喜通关！', '你赢了！按空格键重新开始');
                        }
                    }
                }
            }
        } else {
            if (player &&
                bullet.x < player.x + player.width &&
                bullet.x + bullet.width > player.x &&
                bullet.y < player.y + player.height &&
                bullet.y + bullet.height > player.y) {
                bullet.active = false;
                playerLives--;
                updateUI();
                
                if (playerLives <= 0) {
                    gameState = 'gameover';
                    showOverlay('游戏结束', '按空格键重新开始');
                } else {
                    player = new Tank(8 * TILE_SIZE, 24 * TILE_SIZE, true);
                }
            }
        }
    }
    
    bullets = bullets.filter(b => b.active);
}

let lastTime = 0;

function gameLoop(timestamp) {
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;
    
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    if (gameState === 'playing') {
        if (keys['w'] || keys['W']) {
            player.direction = DIRECTIONS.UP;
            player.move(0, -1);
        }
        if (keys['s'] || keys['S']) {
            player.direction = DIRECTIONS.DOWN;
            player.move(0, 1);
        }
        if (keys['a'] || keys['A']) {
            player.direction = DIRECTIONS.LEFT;
            player.move(-1, 0);
        }
        if (keys['d'] || keys['D']) {
            player.direction = DIRECTIONS.RIGHT;
            player.move(1, 0);
        }
        if (keys['j'] || keys['J']) {
            player.shoot();
        }
        
        enemySpawnTimer += deltaTime;
        if (enemySpawnTimer >= ENEMY_SPAWN_INTERVAL) {
            enemySpawnTimer = 0;
            spawnEnemy();
            updateUI();
        }
        
        for (const enemy of enemies) {
            enemy.updateAI(deltaTime);
        }
        
        for (const bullet of bullets) {
            bullet.update();
        }
        
        checkCollisions();
    }
    
    drawMap();
    
    if (player) {
        player.draw();
    }
    
    for (const enemy of enemies) {
        enemy.draw();
    }
    
    for (const bullet of bullets) {
        bullet.draw();
    }
    
    requestAnimationFrame(gameLoop);
}

document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    
    if (e.key === ' ' && gameState !== 'playing') {
        initGame();
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

initGame();
requestAnimationFrame(gameLoop);
