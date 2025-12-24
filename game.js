import * as THREE from 'https://unpkg.com/three@0.161.0/build/three.module.js';
import { GLTFLoader } from 'https://unpkg.com/three@0.161.0/examples/jsm/loaders/GLTFLoader.js';
import { PointerLockControls } from 'https://unpkg.com/three@0.161.0/examples/jsm/controls/PointerLockControls.js';

const MODEL_PATH = encodeURI('./Assets/FPS Animations/source/CZ_Scorpion_Evo3_A1_Anim/CZ_Scorpion_Evo3_A1_Anim.glb');
const PLAYER_HEIGHT = 1.65;
const GRAVITY = 24;

class Game {
  constructor() {
    this.container = document.getElementById('game');
    this.healthFill = document.getElementById('health-fill');
    this.ammoCountEl = document.getElementById('ammo-count');
    this.ammoTotalEl = document.getElementById('ammo-total');
    this.reloadWarningEl = document.getElementById('reload-warning');
    this.killFeed = document.getElementById('kill-feed');
    this.startOverlay = document.getElementById('start-overlay');
    this.startBtn = document.getElementById('start-btn');

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f1115);
    this.clock = new THREE.Clock();

    this.renderer = null;
    this.camera = null;
    this.controls = null;

    this.weapon = null;
    this.mixer = null;
    this.actions = {};

    this.keys = {};
    this.velocity = new THREE.Vector3();
    this.direction = new THREE.Vector3();
    this.player = {
      speed: 8,
      jumpForce: 8.5,
      health: 100,
      maxHealth: 100,
      ammo: 30,
      magSize: 30,
      reserve: 120,
      reloading: false,
      alive: true,
    };

    this.enemies = [];
    this.projectiles = [];
    this.raycaster = new THREE.Raycaster();
  }

  init() {
    this.setupRenderer();
    this.setupCamera();
    this.addLights();
    this.addEnvironment();
    this.registerEvents();
    this.spawnEnemies(6);
    this.loadWeapon();
    this.animate();
  }

  setupRenderer() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.container.appendChild(this.renderer.domElement);
  }

  setupCamera() {
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 500);
    this.camera.position.set(0, PLAYER_HEIGHT, 6);
    this.controls = new PointerLockControls(this.camera, this.renderer.domElement);

    this.startBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (this.controls) {
        this.controls.lock();
      }
    });

    this.controls.addEventListener('lock', () => {
      this.startOverlay.classList.add('hidden');
    });
    this.controls.addEventListener('unlock', () => {
      this.startOverlay.classList.remove('hidden');
      this.startBtn.textContent = 'Click to start';
    });

    // Fallback if Pointer Lock is denied
    this.controls.addEventListener('error', () => {
      this.startBtn.textContent = 'Click to start (enable pointer lock)';
    });

  }

  addLights() {
    const hemi = new THREE.HemisphereLight(0xb6d5ff, 0x0f0f0f, 0.9);
    this.scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xffffff, 0.7);
    dir.position.set(5, 10, 2);
    dir.castShadow = true;
    this.scene.add(dir);
  }

  addEnvironment() {
    const groundGeo = new THREE.PlaneGeometry(200, 200);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x1b1f2b, roughness: 0.9, metalness: 0.05 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Simple obstacles for cover
    const obstacleGeo = new THREE.BoxGeometry(4, 2.5, 1);
    const obstacleMat = new THREE.MeshStandardMaterial({ color: 0x3c465f });
    const placements = [
      [4, 1.25, -4],
      [-6, 1.25, -2],
      [0, 1.25, 8],
      [7, 1.25, 6],
    ];
    placements.forEach(([x, y, z]) => {
      const box = new THREE.Mesh(obstacleGeo, obstacleMat);
      box.position.set(x, y, z);
      box.castShadow = true;
      box.receiveShadow = true;
      this.scene.add(box);
    });
  }

  registerEvents() {
    window.addEventListener('resize', () => this.onResize());
    document.addEventListener('keydown', (e) => this.onKeyDown(e));
    document.addEventListener('keyup', (e) => this.onKeyUp(e));
    document.addEventListener('mousedown', (e) => {
      if (e.button === 0) this.shoot();
    });
    document.addEventListener('keypress', (e) => {
      if (e.code === 'KeyR') this.reload();
    });
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  onKeyDown(e) {
    this.keys[e.code] = true;
    if (e.code === 'Space') this.jump();
  }

  onKeyUp(e) {
    this.keys[e.code] = false;
  }

  loadWeapon() {
    const loader = new GLTFLoader();
    loader.load(
      MODEL_PATH,
      (gltf) => {
        this.weapon = gltf.scene;
        this.weapon.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        // Position weapon relative to camera for an FPS view
        this.weapon.position.set(0.35, -0.65, -1.1);
        this.weapon.rotation.set(0, Math.PI, 0);
        this.camera.add(this.weapon);
        this.scene.add(this.camera);

        this.mixer = new THREE.AnimationMixer(this.weapon);
        this.setupAnimations(gltf.animations || []);
      },
      undefined,
      (err) => {
        console.error('Error loading weapon model', err);
      },
    );
  }

  setupAnimations(clips) {
    const findClip = (names) => clips.find((c) => names.some((n) => c.name.toLowerCase().includes(n)));

    this.actions.idle = this.mixer.clipAction(findClip(['idle', 'stand']) || clips[0]);
    this.actions.shoot = this.mixer.clipAction(findClip(['shoot', 'fire', 'shot']) || clips[0]);
    this.actions.reload = this.mixer.clipAction(findClip(['reload']) || clips[0]);

    Object.values(this.actions).forEach((act) => {
      if (!act) return;
      act.clampWhenFinished = true;
      act.loop = THREE.LoopRepeat;
    });

    if (this.actions.idle) this.actions.idle.play();
  }

  jump() {
    if (!this.controls.isLocked) return;
    if (this.player.alive && Math.abs(this.velocity.y) < 0.05) {
      this.velocity.y = this.player.jumpForce;
    }
  }

  shoot() {
    if (!this.controls.isLocked || this.player.reloading || !this.player.alive) return;
    if (this.player.ammo <= 0) {
      this.showReloadWarning(true);
      return;
    }

    this.player.ammo -= 1;
    if (this.actions.shoot) {
      this.actions.shoot.reset();
      this.actions.shoot.play();
    }

    // Raycast from the camera
    this.raycaster.setFromCamera({ x: 0, y: 0 }, this.camera);
    const intersects = this.raycaster.intersectObjects(this.enemies.map((e) => e.mesh), false);
    if (intersects.length > 0) {
      const target = intersects[0].object;
      const enemy = this.enemies.find((e) => e.mesh === target || target.parent === e.mesh);
      if (enemy) this.damageEnemy(enemy, 35);
    }
    this.updateHUD();
  }

  reload() {
    if (this.player.reloading || this.player.ammo === this.player.magSize || this.player.reserve <= 0) return;
    this.player.reloading = true;
    this.showReloadWarning(false);
    if (this.actions.reload) {
      this.actions.reload.reset();
      this.actions.reload.loop = THREE.LoopOnce;
      this.actions.reload.clampWhenFinished = true;
      this.actions.reload.play();
    }
    const reloadTime = this.actions.reload ? this.actions.reload.getClip().duration : 1.6;
    setTimeout(() => {
      const needed = this.player.magSize - this.player.ammo;
      const toLoad = Math.min(needed, this.player.reserve);
      this.player.ammo += toLoad;
      this.player.reserve -= toLoad;
      this.player.reloading = false;
      if (this.actions.idle) this.actions.idle.play();
      this.updateHUD();
    }, reloadTime * 1000);
  }

  showReloadWarning(show) {
    this.reloadWarningEl.style.opacity = show ? '1' : '0';
  }

  spawnEnemies(count) {
    const enemyGeo = new THREE.BoxGeometry(0.9, 1.8, 0.9);
    for (let i = 0; i < count; i += 1) {
      const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(Math.random(), 0.6, 0.55) });
      const mesh = new THREE.Mesh(enemyGeo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.position.set(
        (Math.random() - 0.5) * 40,
        0.9,
        (Math.random() - 0.5) * 40,
      );
      this.scene.add(mesh);
      this.enemies.push({
        mesh,
        health: 70,
        speed: 2,
        lastShot: 0,
        fireRate: 1.8 + Math.random() * 1.5,
      });
    }
  }

  damageEnemy(enemy, amount) {
    enemy.health -= amount;
    if (enemy.health <= 0) {
      this.scene.remove(enemy.mesh);
      this.enemies = this.enemies.filter((e) => e !== enemy);
      this.pushKillFeed('You', 'Enemy');
    }
  }

  damagePlayer(amount) {
    this.player.health = Math.max(0, this.player.health - amount);
    this.updateHUD();
    if (this.player.health <= 0) {
      this.player.alive = false;
      this.controls.unlock();
      this.startOverlay.classList.remove('hidden');
      this.startBtn.textContent = 'Respawn';
    }
  }

  pushKillFeed(killer, victim) {
    const item = document.createElement('div');
    item.className = 'feed-item';
    item.textContent = `${killer} eliminated ${victim}`;
    this.killFeed.prepend(item);
    setTimeout(() => item.remove(), 4000);
  }

  addProjectile(position, direction, speed, from) {
    const geo = new THREE.SphereGeometry(0.08, 8, 8);
    const mat = new THREE.MeshStandardMaterial({ color: from === 'enemy' ? 0xff5555 : 0x56c8ff, emissive: 0x111111 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(position);
    this.scene.add(mesh);
    this.projectiles.push({
      mesh,
      velocity: direction.clone().normalize().multiplyScalar(speed),
      from,
    });
  }

  updateHUD() {
    const healthPct = (this.player.health / this.player.maxHealth) * 100;
    this.healthFill.style.width = `${healthPct}%`;
    this.ammoCountEl.textContent = this.player.ammo;
    this.ammoTotalEl.textContent = `/ ${this.player.reserve}`;
    const shouldWarn = this.player.ammo <= 0 && !this.player.reloading;
    this.showReloadWarning(shouldWarn);
  }

  updateMovement(delta) {
    if (!this.controls.isLocked) return;

    this.direction.set(0, 0, 0);
    if (this.keys.KeyW) this.direction.z -= 1;
    if (this.keys.KeyS) this.direction.z += 1;
    if (this.keys.KeyA) this.direction.x -= 1;
    if (this.keys.KeyD) this.direction.x += 1;
    this.direction.normalize();

    const accel = this.player.speed;
    const forward = this.controls.getDirection(new THREE.Vector3());
    forward.y = 0;
    forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).negate();

    const move = new THREE.Vector3();
    move.addScaledVector(forward, this.direction.z);
    move.addScaledVector(right, this.direction.x);
    move.normalize().multiplyScalar(accel * delta);

    this.velocity.x -= this.velocity.x * 8 * delta;
    this.velocity.z -= this.velocity.z * 8 * delta;
    this.velocity.x += move.x;
    this.velocity.z += move.z;
    this.velocity.y -= GRAVITY * delta;

    this.controls.getObject().position.addScaledVector(this.velocity, delta);

    // Ground clamp
    if (this.controls.getObject().position.y < PLAYER_HEIGHT) {
      this.velocity.y = 0;
      this.controls.getObject().position.y = PLAYER_HEIGHT;
    }
  }

  updateEnemies(delta) {
    const playerPos = this.controls.getObject().position;
    this.enemies.forEach((enemy) => {
      const toPlayer = new THREE.Vector3().subVectors(playerPos, enemy.mesh.position);
      toPlayer.y = 0;
      const dist = toPlayer.length();
      if (dist > 0.5) {
        toPlayer.normalize();
        enemy.mesh.position.addScaledVector(toPlayer, enemy.speed * delta);
      }

      enemy.mesh.lookAt(playerPos.x, enemy.mesh.position.y, playerPos.z);

      enemy.lastShot += delta;
      if (enemy.lastShot >= enemy.fireRate && dist < 25) {
        enemy.lastShot = 0;
        const dir = new THREE.Vector3().subVectors(playerPos, enemy.mesh.position).normalize();
        const spawnPos = enemy.mesh.position.clone();
        spawnPos.y = 1.2;
        this.addProjectile(spawnPos, dir, 18, 'enemy');
      }
    });
  }

  updateProjectiles(delta) {
    const playerPos = this.controls.getObject().position;
    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      const p = this.projectiles[i];
      p.mesh.position.addScaledVector(p.velocity, delta);

      // Remove far projectiles
      if (p.mesh.position.length() > 400) {
        this.scene.remove(p.mesh);
        this.projectiles.splice(i, 1);
        continue;
      }

      if (p.from === 'enemy') {
        const dist = p.mesh.position.distanceTo(playerPos);
        if (dist < 0.8) {
          this.damagePlayer(15);
          this.scene.remove(p.mesh);
          this.projectiles.splice(i, 1);
        }
      } else if (p.from === 'player') {
        const hit = this.enemies.find((e) => p.mesh.position.distanceTo(e.mesh.position) < 1);
        if (hit) {
          this.damageEnemy(hit, 35);
          this.scene.remove(p.mesh);
          this.projectiles.splice(i, 1);
        }
      }
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    const delta = this.clock.getDelta();
    if (this.mixer) this.mixer.update(delta);
    this.updateMovement(delta);
    this.updateEnemies(delta);
    this.updateProjectiles(delta);
    this.renderer.render(this.scene, this.camera);
  }
}

const game = new Game();
game.init();
game.updateHUD();

