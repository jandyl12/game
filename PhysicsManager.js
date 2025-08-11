// src/PhysicsManager.js (Corrected)

export class PhysicsManager {
    constructor() {
        this.world = new CANNON.World({ gravity: new CANNON.Vec3(0, -38, 0) });

        // Physics materials stored as properties
        this.ballMaterial = new CANNON.Material('ball');
        this.floorMaterial = new CANNON.Material('floor');
        this.hoopMaterial = new CANNON.Material('hoop');

        // Contact properties now reference the class properties
        this.world.addContactMaterial(new CANNON.ContactMaterial(
            this.floorMaterial, 
            this.ballMaterial, 
            { friction: 0.4, restitution: 0.7 }
        ));
        this.world.addContactMaterial(new CANNON.ContactMaterial(
            this.hoopMaterial, 
            this.ballMaterial, 
            { friction: 0.1, restitution: 0.5 }
        ));
    }

    update() {
        this.world.step(1 / 60);
    }
}