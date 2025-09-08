// 音效管理模块
const SoundManager = {
    // 音效列表
    sounds: {
        eat: new Audio('https://assets.codepen.io/21542/pop2.mp3'), // 吃食物音效
        gameOver: new Audio('https://assets.codepen.io/21542/retro-game-over.mp3'), // 游戏结束音效
        start: new Audio('https://assets.codepen.io/21542/start-game.mp3'), // 游戏开始音效
        move: new Audio('https://assets.codepen.io/21542/move.mp3'), // 移动音效
        menu: new Audio('https://assets.codepen.io/21542/menu-select.mp3') // 菜单选择音效
    },
    
    // 音效开关
    muted: false,
    
    // 播放音效
    play: function(soundName) {
        if (this.muted) return;
        
        const sound = this.sounds[soundName];
        if (sound) {
            // 重置音频以便重复播放
            sound.currentTime = 0;
            sound.play().catch(e => console.log('音频播放失败:', e));
        }
    },
    
    // 切换静音状态
    toggleMute: function() {
        this.muted = !this.muted;
        return this.muted;
    },
    
    // 预加载所有音效
    preload: function() {
        for (const key in this.sounds) {
            this.sounds[key].load();
        }
    }
};

// 预加载音效
document.addEventListener('DOMContentLoaded', function() {
    SoundManager.preload();
});