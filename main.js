import { SceneManager } from './SceneManager.js';
import { PhysicsManager } from './PhysicsManager.js';
import { InputManager } from './InputManager.js';
import { GameManager } from './GameManager.js';
import { UIManager } from './UIManager.js';

class Main {
    constructor() {
        const sceneManager = new SceneManager();
        const physicsManager = new PhysicsManager();
        const uiManager = new UIManager();
        const inputManager = new InputManager();
        this.gameManager = new GameManager(sceneManager, physicsManager, uiManager, inputManager);
        
        uiManager.restartButton.addEventListener('click', () => this.gameManager.startGame());
        this.gameManager.startGame();
        
        this.animate();
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        this.gameManager.physicsManager.update();
        this.gameManager.update();
        this.gameManager.sceneManager.update(this.gameManager.objectsToUpdate);
    }
}

new Main();