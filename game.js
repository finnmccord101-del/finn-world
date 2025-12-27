import * as THREE from 'three';

// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf5f5f5);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 5, 12);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(10, 20, 10);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
directionalLight.shadow.camera.near = 0.5;
directionalLight.shadow.camera.far = 50;
directionalLight.shadow.camera.left = -20;
directionalLight.shadow.camera.right = 20;
directionalLight.shadow.camera.top = 20;
directionalLight.shadow.camera.bottom = -20;
scene.add(directionalLight);

// Player
const playerGeometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
const playerMaterial = new THREE.MeshStandardMaterial({
    color: 0x333333,
    roughness: 0.5,
    metalness: 0.1
});
const player = new THREE.Mesh(playerGeometry, playerMaterial);
player.castShadow = true;
player.position.set(0, 2, 0);
scene.add(player);

// Player physics
const physics = {
    velocity: new THREE.Vector3(0, 0, 0),
    gravity: -0.015,
    jumpForce: 0.3,
    moveSpeed: 0.12,
    friction: 0.85,
    isGrounded: false
};

// Platforms
const platforms = [];
const platformMaterial = new THREE.MeshStandardMaterial({
    color: 0xeeeeee,
    roughness: 0.8,
    metalness: 0
});

function createPlatform(x, y, z, width, height, depth) {
    const geometry = new THREE.BoxGeometry(width, height, depth);
    const platform = new THREE.Mesh(geometry, platformMaterial);
    platform.position.set(x, y, z);
    platform.receiveShadow = true;
    platform.castShadow = true;
    platform.userData = { width, height, depth };
    scene.add(platform);
    platforms.push(platform);
    return platform;
}

// Create level
createPlatform(0, -0.5, 0, 8, 1, 4);      // Starting platform
createPlatform(5, 0.5, 0, 3, 0.5, 3);     // Step up
createPlatform(9, 1.5, 0, 3, 0.5, 3);     // Higher step
createPlatform(13, 2.5, -1, 4, 0.5, 3);   // Side platform
createPlatform(13, 4, 2, 3, 0.5, 3);      // Upper platform
createPlatform(8, 5, 2, 3, 0.5, 3);       // Jump across
createPlatform(3, 6, 2, 4, 0.5, 3);       // Another jump
createPlatform(-2, 7, 0, 5, 0.5, 4);      // Big platform
createPlatform(-7, 8.5, 0, 3, 0.5, 3);    // High left
createPlatform(-3, 10, -2, 4, 0.5, 3);    // Top platform
createPlatform(2, 11.5, -2, 3, 0.5, 3);   // Victory platform

// Accent cube on final platform
const accentGeometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
const accentMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a9eff,
    roughness: 0.3,
    metalness: 0.2
});
const accentCube = new THREE.Mesh(accentGeometry, accentMaterial);
accentCube.position.set(2, 12.5, -2);
accentCube.castShadow = true;
scene.add(accentCube);

// Input handling
const keys = {
    left: false,
    right: false,
    up: false,
    down: false
};

document.addEventListener('keydown', (e) => {
    switch(e.key) {
        case 'ArrowLeft': keys.left = true; break;
        case 'ArrowRight': keys.right = true; break;
        case 'ArrowUp': keys.up = true; break;
        case 'ArrowDown': keys.down = true; break;
    }
});

document.addEventListener('keyup', (e) => {
    switch(e.key) {
        case 'ArrowLeft': keys.left = false; break;
        case 'ArrowRight': keys.right = false; break;
        case 'ArrowUp': keys.up = false; break;
        case 'ArrowDown': keys.down = false; break;
    }
});

// Collision detection
function checkPlatformCollision() {
    physics.isGrounded = false;
    const playerBottom = player.position.y - 0.4;
    const playerTop = player.position.y + 0.4;
    const playerLeft = player.position.x - 0.4;
    const playerRight = player.position.x + 0.4;
    const playerFront = player.position.z + 0.4;
    const playerBack = player.position.z - 0.4;

    for (const platform of platforms) {
        const p = platform.position;
        const d = platform.userData;

        const platTop = p.y + d.height / 2;
        const platBottom = p.y - d.height / 2;
        const platLeft = p.x - d.width / 2;
        const platRight = p.x + d.width / 2;
        const platFront = p.z + d.depth / 2;
        const platBack = p.z - d.depth / 2;

        // Check if within horizontal bounds
        const withinX = playerRight > platLeft && playerLeft < platRight;
        const withinZ = playerFront > platBack && playerBack < platFront;

        if (withinX && withinZ) {
            // Landing on top
            if (physics.velocity.y <= 0 &&
                playerBottom <= platTop &&
                playerBottom >= platTop - 0.3) {
                player.position.y = platTop + 0.4;
                physics.velocity.y = 0;
                physics.isGrounded = true;
            }
            // Hitting bottom
            else if (physics.velocity.y > 0 &&
                     playerTop >= platBottom &&
                     playerTop <= platBottom + 0.3) {
                physics.velocity.y = 0;
            }
        }
    }
}

// Respawn
function respawn() {
    player.position.set(0, 2, 0);
    physics.velocity.set(0, 0, 0);
}

// Camera target
const cameraTarget = new THREE.Vector3();

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    // Movement
    if (keys.left) physics.velocity.x -= physics.moveSpeed;
    if (keys.right) physics.velocity.x += physics.moveSpeed;
    if (keys.down) physics.velocity.z += physics.moveSpeed * 0.5;
    if (keys.up && physics.isGrounded) {
        physics.velocity.y = physics.jumpForce;
        physics.isGrounded = false;
    }

    // Forward/back movement with up/down when in air
    if (!physics.isGrounded) {
        if (keys.down) physics.velocity.z += physics.moveSpeed * 0.3;
    }

    // Apply gravity
    physics.velocity.y += physics.gravity;

    // Apply friction
    physics.velocity.x *= physics.friction;
    physics.velocity.z *= physics.friction;

    // Update position
    player.position.add(physics.velocity);

    // Collision detection
    checkPlatformCollision();

    // Respawn if fallen
    if (player.position.y < -10) {
        respawn();
    }

    // Rotate player slightly based on movement
    player.rotation.y += physics.velocity.x * 0.5;

    // Rotate accent cube
    accentCube.rotation.x += 0.01;
    accentCube.rotation.y += 0.015;

    // Smooth camera follow
    cameraTarget.set(
        player.position.x,
        player.position.y + 3,
        player.position.z + 10
    );
    camera.position.lerp(cameraTarget, 0.05);
    camera.lookAt(player.position.x, player.position.y, player.position.z);

    renderer.render(scene, camera);
}

// Handle resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
