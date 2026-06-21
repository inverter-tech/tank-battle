// 键盘输入处理
class Input {
  constructor() {
    this.keys = {};
    this.lastKeys = {};
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
  }

  isDown(code) {
    return !!this.keys[code];
  }

  isPressed(code) {
    const pressed = this.keys[code] && !this.lastKeys[code];
    this.lastKeys[code] = this.keys[code];
    return pressed;
  }

  update() {
    this.lastKeys = { ...this.keys };
  }
}

const input = new Input();
