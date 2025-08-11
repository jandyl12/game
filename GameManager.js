// src/GameManager.js (Corrected Version)

export class GameManager {
    constructor(sceneManager, physicsManager, uiManager, inputManager) {
        this.sceneManager = sceneManager;
        this.physicsManager = physicsManager;
        this.uiManager = uiManager;
        this.inputManager = inputManager;
        
        this.objectsToUpdate = [];
        this.score = 0;
        this.timeLeft = 60;
        this.ballInHand = true;
        this.timerInterval = null;

        this.setupWorld();
        this.createBall();
        this.setupInput();
        this.setupScoring();
    }

    setupWorld() {
        const textureLoader = new THREE.TextureLoader();
        const courtMaterial = new THREE.MeshStandardMaterial({ map: textureLoader.load('assets/textures/wood_court.jpg') });
        const courtMesh = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), courtMaterial);
        courtMesh.rotation.x = -Math.PI / 2;
        courtMesh.receiveShadow = true;
        this.sceneManager.scene.add(courtMesh);

        // --- CORRECTED --- Accessing the material directly from PhysicsManager
        const courtBody = new CANNON.Body({ mass: 0, shape: new CANNON.Plane(), material: this.physicsManager.floorMaterial });
        courtBody.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
        this.physicsManager.world.addBody(courtBody);
        
        this.createHoop();
    }

    createHoop() {
        const textureLoader = new THREE.TextureLoader();
        const backboardMaterial = new THREE.MeshStandardMaterial({ map: textureLoader.load('assets/textures/backboard_texture.png'), transparent: true });
        const backboardMesh = new THREE.Mesh(new THREE.BoxGeometry(6, 4, 0.2), backboardMaterial);
        backboardMesh.position.set(0, 12, -2);
        backboardMesh.castShadow = true;
        this.sceneManager.scene.add(backboardMesh);

        const backboardBody = new CANNON.Body({ mass: 0, shape: new CANNON.Box(new CANNON.Vec3(3, 2, 0.1)) });
        backboardBody.position.copy(backboardMesh.position);
        this.physicsManager.world.addBody(backboardBody);

        const rimMaterial = new THREE.MeshStandardMaterial({ map: textureLoader.load('assets/textures/metal_rim.jpg') });
        const hoopRadius = 1.5;
        const hoopMesh = new THREE.Mesh(new THREE.TorusGeometry(hoopRadius, 0.15, 16, 100), rimMaterial);
        hoopMesh.position.set(0, 10, -0.5); // Adjusted Z to match backboard better
        hoopMesh.rotation.x = Math.PI / 2;
        this.sceneManager.scene.add(hoopMesh);
        
        for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2;
            const hoopPartBody = new CANNON.Body({ 
                mass: 0, 
                shape: new CANNON.Sphere(0.15), 
                position: new CANNON.Vec3(Math.cos(angle) * hoopRadius, 10, (Math.sin(angle) * hoopRadius) - 0.5), 
                // --- CORRECTED --- Accessing the material directly from PhysicsManager
                material: this.physicsManager.hoopMaterial
            });
            this.physicsManager.world.addBody(hoopPartBody);
        }
    }

    createBall() {
        const ballRadius = 0.5;
        const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(ballRadius, 32, 32), new THREE.MeshStandardMaterial({ color: 0xff8c00 }));
        ballMesh.castShadow = true;
        ballMesh.position.set(0, 3, 15);
        this.sceneManager.scene.add(ballMesh);

        const ballBody = new CANNON.Body({ 
            mass: 1, 
            shape: new CANNON.Sphere(ballRadius), 
            position: new CANNON.Vec3(0, 3, 15), 
            // --- CORRECTED --- Accessing the material directly from PhysicsManager
            material: this.physicsManager.ballMaterial
        });
        this.physicsManager.world.addBody(ballBody);
        
        this.ball = { mesh: ballMesh, body: ballBody };
        this.objectsToUpdate.push(this.ball);
        this.ballInHand = true;
    }

    setupInput() {
        this.inputManager.onShot(force => {
            if (this.ballInHand) {
                this.ballInHand = false;
                const impulse = new CANNON.Vec3(force.x * -0.05, force.y * -0.08, -25);
                this.ball.body.applyImpulse(impulse, this.ball.body.position);
            }
        });
    }
    
    setupScoring() {
        // Adjusted Z to match hoop
        const scoreZoneBody = new CANNON.Body({ isTrigger: true, mass: 0, shape: new CANNON.Cylinder(1.3, 1.3, 0.5, 12), position: new CANNON.Vec3(0, 9.8, -0.5) });
        this.physicsManager.world.addBody(scoreZoneBody);
        
        let ballWasAbove = false;
        scoreZoneBody.addEventListener("collide", (event) => {
            if (event.body === this.ball.body && ballWasAbove) {
                this.score++;
                this.uiManager.updateScore(this.score);
                ballWasAbove = false;
            }
        });

        this.physicsManager.world.addEventListener('postStep', () => {
             if (this.ball.body.position.y > 11) {
                ballWasAbove = true;
            }
        });
    }

    update() {
        if (this.timeLeft <= 0) return;
        
        if (!this.ballInHand && this.ball.body.position.y < -10) {
            this.resetBall();
        }
    }
    
    resetBall() {
        this.ball.body.position.set(0, 3, 15);
        this.ball.body.velocity.set(0, 0, 0);
        this.ball.body.angularVelocity.set(0, 0, 0);
        this.ballInHand = true;
    }

    startGame() {
        this.score = 0;
        this.timeLeft = 60;
        this.uiManager.updateScore(this.score);
        this.uiManager.updateTimer(this.timeLeft);
        this.uiManager.hideGameOver();
        this.resetBall();

        this.timerInterval = setInterval(() => {
            this.timeLeft--;
            this.uiManager.updateTimer(this.timeLeft);
            if (this.timeLeft <= 0) {
                this.endGame();
            }
        }, 1000);
    }

    endGame() {
        clearInterval(this.timerInterval);
        this.uiManager.showGameOver(this.score);
        this.ballInHand = true; // Prevent shooting after game over
    }
}