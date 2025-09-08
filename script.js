// 游戏常量
const GRID_SIZE = 20; // 网格大小
const GAME_SPEED = 150; // 游戏速度（毫秒）
const FOOD_COLORS = ['#FF5E5B', '#D8D8D8', '#FFFFEA', '#00CECB', '#FFED66']; // 食物颜色
const SNAKE_HEAD_COLOR = '#e94560'; // 蛇头颜色
const SNAKE_BODY_COLOR = '#e94560'; // 蛇身颜色
const SNAKE_BORDER_COLOR = '#0f3460'; // 蛇边框颜色
const GRID_COLOR = '#1e2a4a'; // 网格颜色

// 游戏变量
let canvas, ctx;
let snake, food;
let score, highScore;
let direction, newDirection;
let gameInterval;
let isPaused = false;
let gameStarted = false;

// DOM 元素
const menuScreen = document.getElementById('menu-screen');
const gameScreen = document.getElementById('game-screen');
const instructionsScreen = document.getElementById('instructions-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const finalScoreElement = document.getElementById('final-score');
const muteButton = document.getElementById('mute-button');

// 按钮事件监听
document.getElementById('start-game').addEventListener('click', function() {
    SoundManager.play('menu');
    startGame();
});
document.getElementById('show-instructions').addEventListener('click', function() {
    SoundManager.play('menu');
    showInstructions();
});
document.getElementById('back-to-menu').addEventListener('click', function() {
    SoundManager.play('menu');
    backToMenu();
});
document.getElementById('restart-game').addEventListener('click', function() {
    SoundManager.play('menu');
    startGame();
});
document.getElementById('back-to-menu-from-game-over').addEventListener('click', function() {
    SoundManager.play('menu');
    backToMenu();
});
document.getElementById('pause-game').addEventListener('click', togglePause);
muteButton.addEventListener('click', toggleMute);

// 键盘事件监听
document.addEventListener('keydown', handleKeyPress);

// 初始化游戏
function init() {
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');
    resizeCanvas();
    highScore = localStorage.getItem('snakeHighScore') || 0;
    highScoreElement.textContent = highScore;
    window.addEventListener('resize', resizeCanvas);
}

// 调整画布大小
function resizeCanvas() {
    const container = document.querySelector('.game-screen');
    const header = document.querySelector('.game-header');
    const headerHeight = header.offsetHeight;
    const containerWidth = container.offsetWidth;
    const containerHeight = container.offsetHeight;
    
    // 计算可用空间
    const availableWidth = containerWidth - 32; // 减去左右边距
    const availableHeight = containerHeight - headerHeight - 32; // 减去头部高度和上下边距
    
    // 确定画布大小（取较小值，保持正方形）
    const size = Math.min(availableWidth, availableHeight);
    
    // 设置画布大小
    canvas.width = size;
    canvas.height = size;
    
    // 如果游戏已经开始，重新绘制
    if (gameStarted && !isPaused) {
        drawGame();
    }
}

// 开始游戏
function startGame() {
    // 隐藏菜单和游戏结束屏幕
    menuScreen.style.display = 'none';
    gameOverScreen.style.display = 'none';
    gameScreen.style.display = 'flex';
    
    // 播放开始游戏音效
    SoundManager.play('start');
    
    // 初始化游戏变量
    score = 0;
    scoreElement.textContent = score;
    direction = 'right';
    newDirection = 'right';
    isPaused = false;
    gameStarted = true;
    
    // 初始化蛇和食物
    const gridCount = Math.floor(canvas.width / GRID_SIZE);
    const center = Math.floor(gridCount / 2);
    
    snake = [
        {x: center, y: center},
        {x: center - 1, y: center},
        {x: center - 2, y: center}
    ];
    
    createFood();
    
    // 清除之前的游戏循环
    if (gameInterval) clearInterval(gameInterval);
    
    // 开始游戏循环
    gameInterval = setInterval(gameLoop, GAME_SPEED);
    
    // 绘制游戏
    drawGame();
}

// 游戏循环
function gameLoop() {
    if (isPaused) return;
    
    // 更新方向
    direction = newDirection;
    
    // 移动蛇
    moveSnake();
    
    // 检查碰撞
    if (checkCollision()) {
        gameOver();
        return;
    }
    
    // 检查是否吃到食物
    if (snake[0].x === food.x && snake[0].y === food.y) {
        // 播放吃食物音效
        SoundManager.play('eat');
        
        // 增加分数
        score += 10;
        scoreElement.textContent = score;
        
        // 更新最高分
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
        
        // 不移除蛇尾（让蛇变长）
        createFood();
    } else {
        // 移除蛇尾
        snake.pop();
    }
    
    // 绘制游戏
    drawGame();
}

// 移动蛇
function moveSnake() {
    const head = {x: snake[0].x, y: snake[0].y};
    
    // 根据方向移动蛇头
    switch(direction) {
        case 'up':
            head.y -= 1;
            break;
        case 'down':
            head.y += 1;
            break;
        case 'left':
            head.x -= 1;
            break;
        case 'right':
            head.x += 1;
            break;
    }
    
    // 添加新的蛇头
    snake.unshift(head);
}

// 创建食物
function createFood() {
    const gridCount = Math.floor(canvas.width / GRID_SIZE);
    
    // 随机位置
    let newFood;
    let foodOnSnake;
    
    do {
        foodOnSnake = false;
        newFood = {
            x: Math.floor(Math.random() * gridCount),
            y: Math.floor(Math.random() * gridCount),
            color: FOOD_COLORS[Math.floor(Math.random() * FOOD_COLORS.length)]
        };
        
        // 检查食物是否在蛇身上
        for (let segment of snake) {
            if (segment.x === newFood.x && segment.y === newFood.y) {
                foodOnSnake = true;
                break;
            }
        }
    } while (foodOnSnake);
    
    food = newFood;
}

// 检查碰撞
function checkCollision() {
    const head = snake[0];
    const gridCount = Math.floor(canvas.width / GRID_SIZE);
    
    // 检查墙壁碰撞
    if (head.x < 0 || head.x >= gridCount || head.y < 0 || head.y >= gridCount) {
        return true;
    }
    
    // 检查自身碰撞（从第二个身体部分开始检查）
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }
    
    return false;
}

// 绘制游戏
function drawGame() {
    const gridCount = Math.floor(canvas.width / GRID_SIZE);
    
    // 清除画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制网格
    drawGrid(gridCount);
    
    // 绘制食物
    drawFood();
    
    // 绘制蛇
    drawSnake();
}

// 绘制网格
function drawGrid(gridCount) {
    ctx.strokeStyle = GRID_COLOR;
    ctx.lineWidth = 0.5;
    
    for (let i = 0; i <= gridCount; i++) {
        // 垂直线
        ctx.beginPath();
        ctx.moveTo(i * GRID_SIZE, 0);
        ctx.lineTo(i * GRID_SIZE, canvas.height);
        ctx.stroke();
        
        // 水平线
        ctx.beginPath();
        ctx.moveTo(0, i * GRID_SIZE);
        ctx.lineTo(canvas.width, i * GRID_SIZE);
        ctx.stroke();
    }
}

// 绘制食物
function drawFood() {
    const x = food.x * GRID_SIZE;
    const y = food.y * GRID_SIZE;
    
    // 绘制圆形食物
    ctx.fillStyle = food.color;
    ctx.beginPath();
    ctx.arc(x + GRID_SIZE/2, y + GRID_SIZE/2, GRID_SIZE/2 - 2, 0, Math.PI * 2);
    ctx.fill();
    
    // 添加光晕效果
    ctx.shadowColor = food.color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(x + GRID_SIZE/2, y + GRID_SIZE/2, GRID_SIZE/2 - 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
}

// 绘制蛇
function drawSnake() {
    // 绘制蛇身
    for (let i = 1; i < snake.length; i++) {
        const segment = snake[i];
        const x = segment.x * GRID_SIZE;
        const y = segment.y * GRID_SIZE;
        
        // 计算颜色渐变（从头到尾逐渐变淡）
        const alpha = 1 - (i / snake.length) * 0.6;
        
        // 绘制圆角矩形
        ctx.fillStyle = SNAKE_BODY_COLOR;
        ctx.globalAlpha = alpha;
        roundRect(ctx, x + 1, y + 1, GRID_SIZE - 2, GRID_SIZE - 2, 5);
        ctx.fill();
        
        // 绘制边框
        ctx.strokeStyle = SNAKE_BORDER_COLOR;
        ctx.lineWidth = 1;
        ctx.globalAlpha = alpha;
        roundRect(ctx, x + 1, y + 1, GRID_SIZE - 2, GRID_SIZE - 2, 5);
        ctx.stroke();
    }
    
    // 重置透明度
    ctx.globalAlpha = 1;
    
    // 绘制蛇头
    const head = snake[0];
    const x = head.x * GRID_SIZE;
    const y = head.y * GRID_SIZE;
    
    // 绘制圆角矩形
    ctx.fillStyle = SNAKE_HEAD_COLOR;
    roundRect(ctx, x + 1, y + 1, GRID_SIZE - 2, GRID_SIZE - 2, 5);
    ctx.fill();
    
    // 绘制边框
    ctx.strokeStyle = SNAKE_BORDER_COLOR;
    ctx.lineWidth = 1;
    roundRect(ctx, x + 1, y + 1, GRID_SIZE - 2, GRID_SIZE - 2, 5);
    ctx.stroke();
    
    // 绘制眼睛
    drawEyes(x, y);
}

// 绘制眼睛
function drawEyes(x, y) {
    const eyeSize = GRID_SIZE / 6;
    const eyeOffset = GRID_SIZE / 4;
    
    ctx.fillStyle = 'white';
    
    // 根据方向调整眼睛位置
    switch(direction) {
        case 'up':
            // 左眼
            ctx.beginPath();
            ctx.arc(x + eyeOffset, y + eyeOffset, eyeSize, 0, Math.PI * 2);
            ctx.fill();
            
            // 右眼
            ctx.beginPath();
            ctx.arc(x + GRID_SIZE - eyeOffset, y + eyeOffset, eyeSize, 0, Math.PI * 2);
            ctx.fill();
            break;
            
        case 'down':
            // 左眼
            ctx.beginPath();
            ctx.arc(x + eyeOffset, y + GRID_SIZE - eyeOffset, eyeSize, 0, Math.PI * 2);
            ctx.fill();
            
            // 右眼
            ctx.beginPath();
            ctx.arc(x + GRID_SIZE - eyeOffset, y + GRID_SIZE - eyeOffset, eyeSize, 0, Math.PI * 2);
            ctx.fill();
            break;
            
        case 'left':
            // 上眼
            ctx.beginPath();
            ctx.arc(x + eyeOffset, y + eyeOffset, eyeSize, 0, Math.PI * 2);
            ctx.fill();
            
            // 下眼
            ctx.beginPath();
            ctx.arc(x + eyeOffset, y + GRID_SIZE - eyeOffset, eyeSize, 0, Math.PI * 2);
            ctx.fill();
            break;
            
        case 'right':
            // 上眼
            ctx.beginPath();
            ctx.arc(x + GRID_SIZE - eyeOffset, y + eyeOffset, eyeSize, 0, Math.PI * 2);
            ctx.fill();
            
            // 下眼
            ctx.beginPath();
            ctx.arc(x + GRID_SIZE - eyeOffset, y + GRID_SIZE - eyeOffset, eyeSize, 0, Math.PI * 2);
            ctx.fill();
            break;
    }
    
    // 绘制瞳孔
    ctx.fillStyle = '#0f3460';
    
    switch(direction) {
        case 'up':
            // 左瞳孔
            ctx.beginPath();
            ctx.arc(x + eyeOffset, y + eyeOffset - eyeSize/3, eyeSize/2, 0, Math.PI * 2);
            ctx.fill();
            
            // 右瞳孔
            ctx.beginPath();
            ctx.arc(x + GRID_SIZE - eyeOffset, y + eyeOffset - eyeSize/3, eyeSize/2, 0, Math.PI * 2);
            ctx.fill();
            break;
            
        case 'down':
            // 左瞳孔
            ctx.beginPath();
            ctx.arc(x + eyeOffset, y + GRID_SIZE - eyeOffset + eyeSize/3, eyeSize/2, 0, Math.PI * 2);
            ctx.fill();
            
            // 右瞳孔
            ctx.beginPath();
            ctx.arc(x + GRID_SIZE - eyeOffset, y + GRID_SIZE - eyeOffset + eyeSize/3, eyeSize/2, 0, Math.PI * 2);
            ctx.fill();
            break;
            
        case 'left':
            // 上瞳孔
            ctx.beginPath();
            ctx.arc(x + eyeOffset - eyeSize/3, y + eyeOffset, eyeSize/2, 0, Math.PI * 2);
            ctx.fill();
            
            // 下瞳孔
            ctx.beginPath();
            ctx.arc(x + eyeOffset - eyeSize/3, y + GRID_SIZE - eyeOffset, eyeSize/2, 0, Math.PI * 2);
            ctx.fill();
            break;
            
        case 'right':
            // 上瞳孔
            ctx.beginPath();
            ctx.arc(x + GRID_SIZE - eyeOffset + eyeSize/3, y + eyeOffset, eyeSize/2, 0, Math.PI * 2);
            ctx.fill();
            
            // 下瞳孔
            ctx.beginPath();
            ctx.arc(x + GRID_SIZE - eyeOffset + eyeSize/3, y + GRID_SIZE - eyeOffset, eyeSize/2, 0, Math.PI * 2);
            ctx.fill();
            break;
    }
}

// 绘制圆角矩形
function roundRect(ctx, x, y, width, height, radius) {
    if (width < 2 * radius) radius = width / 2;
    if (height < 2 * radius) radius = height / 2;
    
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
}

// 游戏结束
function gameOver() {
    clearInterval(gameInterval);
    gameStarted = false;
    
    // 播放游戏结束音效
    SoundManager.play('gameOver');
    
    // 显示游戏结束屏幕
    finalScoreElement.textContent = score;
    gameOverScreen.style.display = 'flex';
    gameOverScreen.classList.add('fade-in');
}

// 处理键盘按键
function handleKeyPress(e) {
    if (!gameStarted) return;
    
    // 暂停/继续游戏
    if (e.key === 'p' || e.key === 'P' || e.key === ' ') {
        togglePause();
        return;
    }
    
    if (isPaused) return;
    
    // 防止反向移动
    switch(e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (direction !== 'down') newDirection = 'up';
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (direction !== 'up') newDirection = 'down';
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (direction !== 'right') newDirection = 'left';
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (direction !== 'left') newDirection = 'right';
            break;
    }
}

// 切换暂停状态
function togglePause() {
    isPaused = !isPaused;
    document.getElementById('pause-game').textContent = isPaused ? '继续' : '暂停';
    SoundManager.play('menu');
}

// 切换静音状态
function toggleMute() {
    const isMuted = SoundManager.toggleMute();
    muteButton.textContent = isMuted ? '🔇' : '🔊';
}

// 显示游戏说明
function showInstructions() {
    menuScreen.style.display = 'none';
    instructionsScreen.style.display = 'flex';
    instructionsScreen.classList.add('fade-in');
}

// 返回菜单
function backToMenu() {
    gameScreen.style.display = 'none';
    gameOverScreen.style.display = 'none';
    instructionsScreen.style.display = 'none';
    menuScreen.style.display = 'flex';
    menuScreen.classList.add('fade-in');
    
    // 如果游戏正在运行，停止它
    if (gameInterval) {
        clearInterval(gameInterval);
        gameStarted = false;
    }
}

// 添加触摸控制（适用于移动设备）
let touchStartX = 0;
let touchStartY = 0;

document.addEventListener('touchstart', function(e) {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
});

document.addEventListener('touchmove', function(e) {
    if (!gameStarted || isPaused) return;
    
    e.preventDefault();
    
    const touchEndX = e.touches[0].clientX;
    const touchEndY = e.touches[0].clientY;
    
    const dx = touchEndX - touchStartX;
    const dy = touchEndY - touchStartY;
    
    // 确定滑动方向（需要一定的滑动距离）
    const minSwipeDistance = 30;
    
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > minSwipeDistance) {
        // 水平滑动
        if (dx > 0 && direction !== 'left') {
            newDirection = 'right';
        } else if (dx < 0 && direction !== 'right') {
            newDirection = 'left';
        }
    } else if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > minSwipeDistance) {
        // 垂直滑动
        if (dy > 0 && direction !== 'up') {
            newDirection = 'down';
        } else if (dy < 0 && direction !== 'down') {
            newDirection = 'up';
        }
    }
    
    // 更新起始位置
    touchStartX = touchEndX;
    touchStartY = touchEndY;
}, { passive: false });

// 初始化游戏
window.onload = init;