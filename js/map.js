// 地图数据与渲染
const TILES = {
  EMPTY: 0,
  BRICK: 1,
  STEEL: 2,
  BASE: 3,
  PLAYER_SPAWN: 4,
  ENEMY_SPAWN: 5,
};

const LEVEL = [
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0],
  [0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0],
  [0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0],
  [0,0,1,1,0,0,1,1,0,0,1,1,2,2,1,1,0,0,1,1,0,0,1,1,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0],
  [0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,1,1,0,0,1,1,0,0,1,1,2,2,1,1,0,0,1,1,0,0,1,1,0,0],
  [0,0,1,1,0,0,1,1,0,0,1,1,2,2,1,1,0,0,1,1,0,0,1,1,0,0],
  [0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0],
  [0,0,1,1,0,0,1,1,0,0,0,0,0,0,0,0,0,0,1,1,0,0,1,1,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,1,3,3,1,0,0,0,0,0,0,0,0,0,0,0],
  [4,0,0,0,0,0,0,0,0,0,0,1,3,3,1,0,0,0,0,0,0,0,0,0,0,0],
];

class GameMap {
  constructor() {
    this.tiles = LEVEL.map((row) => [...row]);
    this.baseAlive = true;
    this.playerSpawn = { x: 0, y: 0 };
    this.enemySpawns = [];

    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        const tile = this.tiles[y][x];
        if (tile === TILES.PLAYER_SPAWN) {
          this.playerSpawn = { x: x * TILE_SIZE, y: y * TILE_SIZE };
          this.tiles[y][x] = TILES.EMPTY;
        } else if (tile === TILES.ENEMY_SPAWN) {
          this.enemySpawns.push({ x: x * TILE_SIZE, y: y * TILE_SIZE });
          this.tiles[y][x] = TILES.EMPTY;
        }
      }
    }
  }

  getTile(col, row) {
    if (col < 0 || col >= MAP_WIDTH || row < 0 || row >= MAP_HEIGHT) {
      return TILES.STEEL;
    }
    return this.tiles[row][col];
  }

  setTile(col, row, value) {
    if (col >= 0 && col < MAP_WIDTH && row >= 0 && row < MAP_HEIGHT) {
      this.tiles[row][col] = value;
    }
  }

  isWall(col, row) {
    const tile = this.getTile(col, row);
    return tile === TILES.BRICK || tile === TILES.STEEL || tile === TILES.BASE;
  }

  destroyTile(col, row) {
    const tile = this.getTile(col, row);
    if (tile === TILES.BRICK) {
      this.setTile(col, row, TILES.EMPTY);
    } else if (tile === TILES.BASE) {
      this.setTile(col, row, TILES.EMPTY);
      this.baseAlive = false;
    }
  }

  draw(ctx) {
    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        const tile = this.tiles[y][x];
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;

        if (tile === TILES.BRICK) {
          ctx.fillStyle = '#b87333';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = '#8b5a2b';
          ctx.lineWidth = 2;
          ctx.strokeRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.beginPath();
          ctx.moveTo(px + 2, py + TILE_SIZE / 2);
          ctx.lineTo(px + TILE_SIZE - 2, py + TILE_SIZE / 2);
          ctx.moveTo(px + TILE_SIZE / 2, py + 2);
          ctx.lineTo(px + TILE_SIZE / 2, py + TILE_SIZE - 2);
          ctx.stroke();
        } else if (tile === TILES.STEEL) {
          ctx.fillStyle = '#777';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = '#999';
          ctx.lineWidth = 2;
          ctx.strokeRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
        } else if (tile === TILES.BASE) {
          ctx.fillStyle = '#e0e0e0';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = '#ff0000';
          ctx.beginPath();
          ctx.moveTo(px + TILE_SIZE / 2, py + 4);
          ctx.lineTo(px + TILE_SIZE - 4, py + TILE_SIZE - 4);
          ctx.lineTo(px + 4, py + TILE_SIZE - 4);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  }
}
