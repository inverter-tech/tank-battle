// 坦克基类与玩家/敌人坦克
class Tank {
  constructor(x, y, type, speed = 2) {
    this.x = x;
    this.y = y;
    this.width = 28;
    this.height = 28;
    this.type = type; // 'player' 或 'enemy'
    this.speed = speed;
    this.direction = 'up';
    this.alive = true;
    this.color = type === 'player' ? '#ffcc00' : '#cc3333';
    this.lastShotTime = 0;
    this.shootCooldown = 500;
    this.moving = false;
  }

  getBounds() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
    };
  }

  canMove(newX, newY, gameMap, otherTanks) {
    const bounds = {
      x: newX,
      y: newY,
      width: this.width,
      height: this.height,
    };

    // 边界检测
    if (
      newX < 0 ||
      newY < 0 ||
      newX + this.width > MAP_WIDTH * TILE_SIZE ||
      newY + this.height > MAP_HEIGHT * TILE_SIZE
    ) {
      return false;
    }

    // 地图墙体检测
    const leftCol = Math.floor(newX / TILE_SIZE);
    const rightCol = Math.floor((newX + this.width - 1) / TILE_SIZE);
    const topRow = Math.floor(newY / TILE_SIZE);
    const bottomRow = Math.floor((newY + this.height - 1) / TILE_SIZE);

    for (let row = topRow; row <= bottomRow; row++) {
      for (let col = leftCol; col <= rightCol; col++) {
        if (gameMap.isWall(col, row)) {
          return false;
        }
      }
    }

    // 与其他坦克碰撞检测
    for (const tank of otherTanks) {
      if (tank !== this && tank.alive && rectsIntersect(bounds, tank.getBounds())) {
        return false;
      }
    }

    return true;
  }

  move(direction, gameMap, otherTanks) {
    this.direction = direction;
    this.moving = true;
    const vec = directionVector(direction);
    const newX = this.x + vec.x * this.speed;
    const newY = this.y + vec.y * this.speed;

    if (this.canMove(newX, newY, gameMap, otherTanks)) {
      this.x = newX;
      this.y = newY;
    }
  }

  canShoot(now) {
    return now - this.lastShotTime > this.shootCooldown;
  }

  shoot(now) {
    if (!this.canShoot(now)) return null;
    this.lastShotTime = now;
    const barrel = this.getBarrelPosition();
    return new Bullet(barrel.x, barrel.y, this.direction, this.type);
  }

  getBarrelPosition() {
    return {
      x: this.x,
      y: this.y,
    };
  }

  draw(ctx) {
    if (!this.alive) return;

    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2;

    ctx.save();
    ctx.translate(cx, cy);
    let angle = 0;
    switch (this.direction) {
      case 'up': angle = 0; break;
      case 'right': angle = Math.PI / 2; break;
      case 'down': angle = Math.PI; break;
      case 'left': angle = -Math.PI / 2; break;
    }
    ctx.rotate(angle);

    // 坦克身体
    ctx.fillStyle = this.color;
    ctx.fillRect(-12, -12, 24, 24);

    // 履带
    ctx.fillStyle = '#333';
    ctx.fillRect(-14, -12, 4, 24);
    ctx.fillRect(10, -12, 4, 24);

    // 炮塔
    ctx.fillStyle = '#555';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    // 炮管
    ctx.fillStyle = '#333';
    ctx.fillRect(-2, -18, 4, 14);

    ctx.restore();
  }
}

class PlayerTank extends Tank {
  constructor(x, y) {
    super(x, y, 'player', 2.5);
    this.shootCooldown = 300;
    this.lives = 3;
    this.invincible = false;
    this.invincibleUntil = 0;
  }

  respawn(x, y) {
    this.x = x;
    this.y = y;
    this.direction = 'up';
    this.alive = true;
    this.invincible = true;
    this.invincibleUntil = performance.now() + 2000;
  }

  updateInvincibility(now) {
    if (this.invincible && now > this.invincibleUntil) {
      this.invincible = false;
    }
  }

  draw(ctx) {
    if (!this.alive) return;
    super.draw(ctx);
    if (this.invincible) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 + Math.sin(performance.now() / 100) * 0.3})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(this.x - 2, this.y - 2, this.width + 4, this.height + 4);
    }
  }
}

class EnemyTank extends Tank {
  constructor(x, y, level = 1) {
    super(x, y, 'enemy', 1.5 + level * 0.2);
    this.shootCooldown = 1200 - level * 100;
    this.aiTimer = 0;
    this.aiChangeInterval = 1500;
    this.color = level === 1 ? '#cc3333' : (level === 2 ? '#aa55aa' : '#ff8800');
  }
}
