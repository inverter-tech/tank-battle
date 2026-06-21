// 游戏主循环与状态管理
class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.gameMap = new GameMap();
    this.player = new PlayerTank(this.gameMap.playerSpawn.x, this.gameMap.playerSpawn.y);
    this.tanks = [this.player];
    this.bullets = [];
    this.particles = [];
    this.score = 0;
    this.state = 'menu'; // menu, playing, gameover, win
    this.maxEnemies = 4;
    this.enemiesKilled = 0;
    this.enemiesToSpawn = 20;
    this.enemySpawnTimer = 0;
    this.enemySpawnInterval = 2500;
    this.lastTime = 0;
    this.playerRespawnTimer = 0;

    this.uiScore = document.getElementById('score');
    this.uiLives = document.getElementById('lives');
    this.uiEnemies = document.getElementById('enemies');
    this.menu = document.getElementById('menu');
    this.gameOver = document.getElementById('game-over');
    this.victory = document.getElementById('victory');

    document.getElementById('start-btn').addEventListener('click', () => this.start());
    document.getElementById('restart-btn').addEventListener('click', () => this.start());
    document.getElementById('win-restart-btn').addEventListener('click', () => this.start());
  }

  start() {
    this.gameMap = new GameMap();
    this.player = new PlayerTank(this.gameMap.playerSpawn.x, this.gameMap.playerSpawn.y);
    this.tanks = [this.player];
    this.bullets = [];
    this.particles = [];
    this.score = 0;
    this.enemiesKilled = 0;
    this.enemiesToSpawn = 20;
    this.enemySpawnTimer = 0;
    this.state = 'playing';
    this.menu.classList.add('hidden');
    this.gameOver.classList.add('hidden');
    this.victory.classList.add('hidden');
    this.updateUI();
  }

  spawnEnemy() {
    const aliveEnemies = this.tanks.filter((t) => t.type === 'enemy' && t.alive).length;
    if (aliveEnemies >= this.maxEnemies || this.enemiesToSpawn <= 0) return;

    const spawn = this.gameMap.enemySpawns[Math.floor(Math.random() * this.gameMap.enemySpawns.length)];
    const level = Math.floor(Math.random() * 3) + 1;
    const enemy = new EnemyTank(spawn.x, spawn.y, level);

    // 避免在玩家附近生成
    if (distance(enemy, this.player) < TILE_SIZE * 4) return;

    this.tanks.push(enemy);
    this.enemiesToSpawn--;
  }

  update(now) {
    if (this.state !== 'playing') return;

    const dt = now - this.lastTime;
    this.lastTime = now;

    this.player.updateInvincibility(now);
    this.handlePlayerInput(now);

    // 更新子弹
    for (const bullet of this.bullets) {
      bullet.update();
    }

    // 更新敌人 AI
    for (const tank of this.tanks) {
      if (tank.type === 'enemy' && tank.alive) {
        ai.update(tank, this.gameMap, this.player, now, dt);
      }
    }

    // 生成敌人
    this.enemySpawnTimer += dt;
    if (this.enemySpawnTimer >= this.enemySpawnInterval) {
      this.enemySpawnTimer = 0;
      this.spawnEnemy();
    }

    // 碰撞检测：子弹 vs 地图、坦克
    this.handleBulletCollisions();

    // 更新粒子
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const p of this.particles) {
      p.update();
    }

    // 清理死亡坦克和无效子弹
    this.tanks = this.tanks.filter((t) => t.alive);
    this.bullets = this.bullets.filter((b) => b.active);

    // 检查游戏结束/胜利
    if (!this.gameMap.baseAlive || (this.player.lives <= 0 && !this.player.alive)) {
      this.state = 'gameover';
      this.gameOver.classList.remove('hidden');
    } else if (this.enemiesToSpawn <= 0 && this.tanks.filter((t) => t.type === 'enemy').length === 0) {
      this.state = 'win';
      this.victory.classList.remove('hidden');
    }

    this.updateUI();
  }

  handlePlayerInput(now) {
    if (!this.player.alive) {
      this.playerRespawnTimer += 16;
      if (this.playerRespawnTimer > 1500 && this.player.lives > 0) {
        this.playerRespawnTimer = 0;
        this.player.respawn(this.gameMap.playerSpawn.x, this.gameMap.playerSpawn.y);
        this.tanks.push(this.player);
      }
      return;
    }

    let moved = false;
    if (input.isDown('ArrowUp') || input.isDown('KeyW')) {
      this.player.move('up', this.gameMap, this.tanks);
      moved = true;
    } else if (input.isDown('ArrowDown') || input.isDown('KeyS')) {
      this.player.move('down', this.gameMap, this.tanks);
      moved = true;
    } else if (input.isDown('ArrowLeft') || input.isDown('KeyA')) {
      this.player.move('left', this.gameMap, this.tanks);
      moved = true;
    } else if (input.isDown('ArrowRight') || input.isDown('KeyD')) {
      this.player.move('right', this.gameMap, this.tanks);
      moved = true;
    }

    if (!moved) this.player.moving = false;

    if (input.isDown('Space') || input.isDown('Enter')) {
      const bullet = this.player.shoot(now);
      if (bullet) this.bullets.push(bullet);
    }
  }

  handleBulletCollisions() {
    for (const bullet of this.bullets) {
      if (!bullet.active) continue;

      const bounds = bullet.getBounds();
      const centerX = bounds.x + bounds.width / 2;
      const centerY = bounds.y + bounds.height / 2;
      const col = Math.floor(centerX / TILE_SIZE);
      const row = Math.floor(centerY / TILE_SIZE);

      // 命中地图
      const tile = this.gameMap.getTile(col, row);
      if (tile === TILES.BRICK || tile === TILES.BASE) {
        this.createExplosion(centerX, centerY, '#b87333');
        this.gameMap.destroyTile(col, row);
        bullet.active = false;
        continue;
      } else if (tile === TILES.STEEL) {
        this.createSparks(centerX, centerY);
        bullet.active = false;
        continue;
      }

      // 命中坦克
      for (const tank of this.tanks) {
        if (!tank.alive) continue;
        if (tank.type === bullet.owner) continue;
        if (rectsIntersect(bounds, tank.getBounds())) {
          bullet.active = false;
          this.createExplosion(tank.x + tank.width / 2, tank.y + tank.height / 2, tank.color);

          if (tank.type === 'enemy') {
            tank.alive = false;
            this.score += 100;
            this.enemiesKilled++;
          } else if (tank.type === 'player') {
            if (!tank.invincible) {
              tank.alive = false;
              tank.lives--;
            }
          }
          break;
        }
      }
    }
  }

  createExplosion(x, y, color) {
    for (let i = 0; i < 12; i++) {
      this.particles.push(new Particle(x, y, color, 3));
    }
  }

  createSparks(x, y) {
    for (let i = 0; i < 6; i++) {
      this.particles.push(new Particle(x, y, '#ffffaa', 2));
    }
  }

  draw() {
    // 清空画布
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // 绘制地图
    this.gameMap.draw(this.ctx);

    // 绘制坦克
    for (const tank of this.tanks) {
      tank.draw(this.ctx);
    }

    // 绘制子弹
    for (const bullet of this.bullets) {
      bullet.draw(this.ctx);
    }

    // 绘制粒子
    for (const p of this.particles) {
      p.draw(this.ctx);
    }
  }

  updateUI() {
    this.uiScore.textContent = this.score;
    this.uiLives.textContent = this.player.lives;
    this.uiEnemies.textContent = this.enemiesToSpawn;
  }

  loop(now) {
    input.update();
    this.update(now);
    this.draw();
    requestAnimationFrame((t) => this.loop(t));
  }
}

// 粒子效果
class Particle {
  constructor(x, y, color, speed = 2) {
    this.x = x;
    this.y = y;
    this.color = color;
    const angle = Math.random() * Math.PI * 2;
    const velocity = Math.random() * speed + 1;
    this.vx = Math.cos(angle) * velocity;
    this.vy = Math.sin(angle) * velocity;
    this.life = 1.0;
    this.decay = 0.03 + Math.random() * 0.03;
    this.size = 2 + Math.random() * 3;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life -= this.decay;
  }

  draw(ctx) {
    ctx.globalAlpha = Math.max(0, this.life);
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.size, this.size);
    ctx.globalAlpha = 1;
  }
}

window.onload = () => {
  const canvas = document.getElementById('game-canvas');
  window.game = new Game(canvas);
  window.game.loop(0);
};
