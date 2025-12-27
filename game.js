import * as THREE from 'three';

// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a0f);
scene.fog = new THREE.Fog(0x0a0a0f, 15, 60);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 5, 12);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// Lighting - cyberpunk style
const ambientLight = new THREE.AmbientLight(0x111122, 0.3);
scene.add(ambientLight);

// Main cyan light
const cyanLight = new THREE.DirectionalLight(0x00ffff, 0.5);
cyanLight.position.set(10, 20, 10);
cyanLight.castShadow = true;
cyanLight.shadow.mapSize.width = 2048;
cyanLight.shadow.mapSize.height = 2048;
cyanLight.shadow.camera.near = 0.5;
cyanLight.shadow.camera.far = 50;
cyanLight.shadow.camera.left = -20;
cyanLight.shadow.camera.right = 20;
cyanLight.shadow.camera.top = 20;
cyanLight.shadow.camera.bottom = -20;
scene.add(cyanLight);

// Pink accent light
const pinkLight = new THREE.DirectionalLight(0xff00ff, 0.3);
pinkLight.position.set(-10, 10, -10);
scene.add(pinkLight);

// Point lights for atmosphere
const pointLight1 = new THREE.PointLight(0x00ffff, 1, 30);
pointLight1.position.set(0, 10, 0);
scene.add(pointLight1);

const pointLight2 = new THREE.PointLight(0xff00ff, 0.8, 25);
pointLight2.position.set(10, 5, 5);
scene.add(pointLight2);

// Grid floor
const gridHelper = new THREE.GridHelper(100, 50, 0x00ffff, 0x004444);
gridHelper.position.y = -1;
scene.add(gridHelper);

// Player - neon cyan
const playerGeometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
const playerMaterial = new THREE.MeshStandardMaterial({
    color: 0x00ffff,
    emissive: 0x00ffff,
    emissiveIntensity: 0.5,
    roughness: 0.2,
    metalness: 0.8
});
const player = new THREE.Mesh(playerGeometry, playerMaterial);
player.castShadow = true;
player.position.set(0, 2, 0);
scene.add(player);

// Player glow
const playerGlowGeometry = new THREE.BoxGeometry(0.9, 0.9, 0.9);
const playerGlowMaterial = new THREE.MeshBasicMaterial({
    color: 0x00ffff,
    transparent: true,
    opacity: 0.2
});
const playerGlow = new THREE.Mesh(playerGlowGeometry, playerGlowMaterial);
player.add(playerGlow);

// Player physics
const physics = {
    velocity: new THREE.Vector3(0, 0, 0),
    gravity: -0.015,
    jumpForce: 0.3,
    moveSpeed: 0.12,
    friction: 0.85,
    isGrounded: false
};

// Platforms with neon edges
const platforms = [];
const neonColors = [0xff00ff, 0x00ffff, 0xffff00, 0xff0066, 0x00ff88];

function createPlatform(x, y, z, width, height, depth, colorIndex = 0) {
    const neonColor = neonColors[colorIndex % neonColors.length];

    // Main platform - dark
    const geometry = new THREE.BoxGeometry(width, height, depth);
    const material = new THREE.MeshStandardMaterial({
        color: 0x111118,
        roughness: 0.8,
        metalness: 0.2
    });
    const platform = new THREE.Mesh(geometry, material);
    platform.position.set(x, y, z);
    platform.receiveShadow = true;
    platform.castShadow = true;
    platform.userData = { width, height, depth };
    scene.add(platform);
    platforms.push(platform);

    // Neon edge - top
    const edgeGeometry = new THREE.BoxGeometry(width + 0.1, 0.05, depth + 0.1);
    const edgeMaterial = new THREE.MeshBasicMaterial({
        color: neonColor,
        transparent: true,
        opacity: 0.9
    });
    const edge = new THREE.Mesh(edgeGeometry, edgeMaterial);
    edge.position.set(x, y + height/2 + 0.025, z);
    scene.add(edge);

    // Glow under edge
    const glowGeometry = new THREE.BoxGeometry(width + 0.2, 0.1, depth + 0.2);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: neonColor,
        transparent: true,
        opacity: 0.3
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.position.set(x, y + height/2 + 0.05, z);
    scene.add(glow);

    return platform;
}

// Create level with different neon colors
createPlatform(0, -0.5, 0, 8, 1, 4, 0);       // Starting - magenta
createPlatform(5, 0.5, 0, 3, 0.5, 3, 1);      // Cyan
createPlatform(9, 1.5, 0, 3, 0.5, 3, 2);      // Yellow
createPlatform(13, 2.5, -1, 4, 0.5, 3, 3);    // Pink
createPlatform(13, 4, 2, 3, 0.5, 3, 4);       // Green
createPlatform(8, 5, 2, 3, 0.5, 3, 1);        // Cyan
createPlatform(3, 6, 2, 4, 0.5, 3, 0);        // Magenta
createPlatform(-2, 7, 0, 5, 0.5, 4, 2);       // Yellow
createPlatform(-7, 8.5, 0, 3, 0.5, 3, 3);     // Pink
createPlatform(-3, 10, -2, 4, 0.5, 3, 4);     // Green
createPlatform(2, 11.5, -2, 3, 0.5, 3, 1);    // Victory - cyan

// Accent cube - pulsing neon
const accentGeometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
const accentMaterial = new THREE.MeshStandardMaterial({
    color: 0xff00ff,
    emissive: 0xff00ff,
    emissiveIntensity: 1,
    roughness: 0.1,
    metalness: 0.9
});
const accentCube = new THREE.Mesh(accentGeometry, accentMaterial);
accentCube.position.set(2, 12.5, -2);
accentCube.castShadow = true;
scene.add(accentCube);

// Accent glow
const accentGlowGeometry = new THREE.BoxGeometry(0.7, 0.7, 0.7);
const accentGlowMaterial = new THREE.MeshBasicMaterial({
    color: 0xff00ff,
    transparent: true,
    opacity: 0.3
});
const accentGlow = new THREE.Mesh(accentGlowGeometry, accentGlowMaterial);
accentCube.add(accentGlow);

// Floating particles
const particleCount = 100;
const particleGeometry = new THREE.BufferGeometry();
const particlePositions = new Float32Array(particleCount * 3);

for (let i = 0; i < particleCount; i++) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 50;
    particlePositions[i * 3 + 1] = Math.random() * 20;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 50;
}

particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
const particleMaterial = new THREE.PointsMaterial({
    color: 0x00ffff,
    size: 0.1,
    transparent: true,
    opacity: 0.6
});
const particles = new THREE.Points(particleGeometry, particleMaterial);
scene.add(particles);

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

        const withinX = playerRight > platLeft && playerLeft < platRight;
        const withinZ = playerFront > platBack && playerBack < platFront;

        if (withinX && withinZ) {
            if (physics.velocity.y <= 0 &&
                playerBottom <= platTop &&
                playerBottom >= platTop - 0.3) {
                player.position.y = platTop + 0.4;
                physics.velocity.y = 0;
                physics.isGrounded = true;
            }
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

// Time for animations
let time = 0;

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    time += 0.016;

    // Movement
    if (keys.left) physics.velocity.x -= physics.moveSpeed;
    if (keys.right) physics.velocity.x += physics.moveSpeed;
    if (keys.down) physics.velocity.z += physics.moveSpeed * 0.5;
    if (keys.up && physics.isGrounded) {
        physics.velocity.y = physics.jumpForce;
        physics.isGrounded = false;
    }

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

    // Pulsing player glow
    playerGlowMaterial.opacity = 0.2 + Math.sin(time * 4) * 0.1;
    playerMaterial.emissiveIntensity = 0.5 + Math.sin(time * 3) * 0.2;

    // Rotate and pulse accent cube
    accentCube.rotation.x += 0.02;
    accentCube.rotation.y += 0.03;
    accentMaterial.emissiveIntensity = 1 + Math.sin(time * 5) * 0.5;
    accentGlowMaterial.opacity = 0.3 + Math.sin(time * 5) * 0.15;

    // Animate point lights
    pointLight1.position.x = Math.sin(time * 0.5) * 10;
    pointLight2.position.z = Math.cos(time * 0.3) * 10;

    // Animate particles
    const positions = particles.geometry.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
        positions[i * 3 + 1] += 0.02;
        if (positions[i * 3 + 1] > 20) {
            positions[i * 3 + 1] = 0;
        }
    }
    particles.geometry.attributes.position.needsUpdate = true;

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
