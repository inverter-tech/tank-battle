// 子弹逻辑
class Bullet {
  constructor(x, y, direction, owner, speed = 8) {
    this.x = x;
    this.y = y;
    this.direction = direction;
    this.owner = owner; // 'player' 或 'enemy'
    this.speed = speed;
    this.width = 6;
    this.height = 6;
    this.active = true;
    this.outOfBounds = false;

    const vec = directionVector(direction);
    this.vx = vec.x * this.speed;
    this.vy = vec.y * this.speed;

    // 根据方向调整子弹位置到炮管中心
    if (direction === 'up' || direction === 'down') {
      this.x += 13;
      this.y += direction === 'up' ? -4 : 28;
    } else {
      this.x += direction === 'left' ? -4 : 28;
      this.y += 13;
    }
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;

    if (
      this.x < 0 ||
      this.y < 0 ||
      this.x > MAP_WIDTH * TILE_SIZE ||
      this.y > MAP_HEIGHT * TILE_SIZE
    ) {
      this.active = false;
      this.outOfBounds = true;
    }
  }

  draw(ctx) {
    ctx.fillStyle = this.owner === 'player' ? '#ffcc00' : '#ff5555';
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }

  getBounds() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
    };
  }
}
