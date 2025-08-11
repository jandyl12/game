export class InputManager {
    constructor() {
        this.isMouseDown = false;
        this.startPos = { x: 0, y: 0 };
        this.endPos = { x: 0, y: 0 };
        this.shotCallback = null;

        window.addEventListener('mousedown', (e) => this.onMouseDown(e));
        window.addEventListener('mouseup', (e) => this.onMouseUp(e));
    }

    onMouseDown(e) {
        this.isMouseDown = true;
        this.startPos.x = e.clientX;
        this.startPos.y = e.clientY;
    }

    onMouseUp(e) {
        if (!this.isMouseDown) return;
        this.isMouseDown = false;
        this.endPos.x = e.clientX;
        this.endPos.y = e.clientY;

        const deltaX = this.endPos.x - this.startPos.x;
        const deltaY = this.endPos.y - this.startPos.y;
        
        if (this.shotCallback) {
            this.shotCallback({ x: deltaX, y: deltaY });
        }
    }

    onShot(callback) {
        this.shotCallback = callback;
    }
}