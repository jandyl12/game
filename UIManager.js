export class UIManager {
    constructor() {
        this.scoreEl = document.getElementById('score');
        this.timerEl = document.getElementById('timer');
        this.finalScoreEl = document.getElementById('final-score');
        this.gameOverEl = document.getElementById('game-over');
        this.instructionsEl = document.getElementById('instructions');
        this.restartButton = document.getElementById('restart-button');
    }

    updateScore(score) {
        this.scoreEl.textContent = `Score: ${score}`;
    }

    updateTimer(time) {
        this.timerEl.textContent = `Time: ${time}`;
    }

    showGameOver(score) {
        this.finalScoreEl.textContent = score;
        this.gameOverEl.classList.remove('hidden');
        this.instructionsEl.classList.add('hidden');
    }

    hideGameOver() {
        this.gameOverEl.classList.add('hidden');
        this.instructionsEl.classList.remove('hidden');
    }
}