// 敌方坦克 AI
class AI {
  constructor() {
    this.directions = ['up', 'down', 'left', 'right'];
  }

  update(tank, gameMap, player, now, dt) {
    if (!tank.alive) return;

    tank.aiTimer += dt;

    // 随机改变方向
    if (tank.aiTimer >= tank.aiChangeInterval) {
      tank.aiTimer = 0;
      const possible = this.getPossibleDirections(tank, gameMap);
      if (possible.length > 0) {
        // 优先选择与玩家同轴且面向玩家的方向
        const preferred = this.preferDirectionTowardPlayer(tank, player, possible);
        if (preferred && Math.random() < 0.6) {
          tank.direction = preferred;
        } else {
          tank.direction = possible[Math.floor(Math.random() * possible.length)];
        }
      }
    }

    // 尝试继续朝当前方向移动，若受阻则换向
    const vec = directionVector(tank.direction);
    const nextX = tank.x + vec.x * tank.speed;
    const nextY = tank.y + vec.y * tank.speed;
    const otherTanks = game.tanks.filter((t) => t !== tank);

    if (!tank.canMove(nextX, nextY, gameMap, otherTanks)) {
      const possible = this.getPossibleDirections(tank, gameMap).filter(
        (d) => d !== tank.direction && !isOppositeDirection(d, tank.direction)
      );
      if (possible.length === 0) {
        const all = this.getPossibleDirections(tank, gameMap);
        if (all.length > 0) {
          tank.direction = all[Math.floor(Math.random() * all.length)];
        }
      } else {
        const preferred = this.preferDirectionTowardPlayer(tank, player, possible);
        tank.direction = preferred || possible[Math.floor(Math.random() * possible.length)];
      }
    }

    tank.move(tank.direction, gameMap, otherTanks);

    // 射击：如果与玩家大致对齐则开火
    if (tank.canShoot(now) && this.shouldShoot(tank, player, gameMap)) {
      const bullet = tank.shoot(now);
      if (bullet) game.bullets.push(bullet);
    }
  }

  getPossibleDirections(tank, gameMap) {
    return this.directions.filter((dir) => {
      const vec = directionVector(dir);
      const nextX = tank.x + vec.x * tank.speed;
      const nextY = tank.y + vec.y * tank.speed;
      return tank.canMove(nextX, nextY, gameMap, []);
    });
  }

  preferDirectionTowardPlayer(tank, player, directions) {
    if (!player.alive) return null;
    const dx = player.x - tank.x;
    const dy = player.y - tank.y;
    let best = null;
    let bestScore = -Infinity;

    for (const dir of directions) {
      let score = 0;
      const vec = directionVector(dir);
      if (dir === 'up' && dy < 0) score += 10;
      if (dir === 'down' && dy > 0) score += 10;
      if (dir === 'left' && dx < 0) score += 10;
      if (dir === 'right' && dx > 0) score += 10;
      score += (vec.x * dx + vec.y * dy) / 100;
      if (score > bestScore) {
        bestScore = score;
        best = dir;
      }
    }
    return best;
  }

  shouldShoot(tank, player, gameMap) {
    if (!player.alive) return false;

    // 如果方向朝向玩家且大致对齐
    const aligned = this.isAligned(tank, player);
    if (!aligned) return false;

    // 简单视线检测：若中间有钢墙则不开火
    if (this.hasObstacleBetween(tank, player, gameMap)) return false;

    return Math.random() < 0.7;
  }

  isAligned(tank, player) {
    const threshold = TILE_SIZE;
    switch (tank.direction) {
      case 'up':
        return tank.y > player.y && Math.abs(tank.x - player.x) < threshold;
      case 'down':
        return tank.y < player.y && Math.abs(tank.x - player.x) < threshold;
      case 'left':
        return tank.x > player.x && Math.abs(tank.y - player.y) < threshold;
      case 'right':
        return tank.x < player.x && Math.abs(tank.y - player.y) < threshold;
      default:
        return false;
    }
  }

  hasObstacleBetween(tank, player, gameMap) {
    const cx = tank.x + tank.width / 2;
    const cy = tank.y + tank.height / 2;
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;

    const steps = Math.max(Math.abs(px - cx), Math.abs(py - cy)) / TILE_SIZE;
    const dx = (px - cx) / steps;
    const dy = (py - cy) / steps;

    for (let i = 1; i < steps; i++) {
      const x = cx + dx * i;
      const y = cy + dy * i;
      const col = Math.floor(x / TILE_SIZE);
      const row = Math.floor(y / TILE_SIZE);
      if (gameMap.getTile(col, row) === TILES.STEEL) return true;
    }
    return false;
  }
}

const ai = new AI();
