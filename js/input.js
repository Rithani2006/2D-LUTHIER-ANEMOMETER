export class InputManager {
  constructor(canvas, logicalWidth, logicalHeight) {
    this.canvas = canvas;
    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;

    this.keys = new Set();
    this.justPressed = new Set();

    this.mouse = {
      x: logicalWidth / 2,
      y: logicalHeight / 2,
      down: false,
      clicked: false,
    };

    this.bindEvents();
  }

  bindEvents() {
    window.addEventListener("keydown", (event) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) {
        event.preventDefault();
      }
      if (!this.keys.has(event.code)) {
        this.justPressed.add(event.code);
      }
      this.keys.add(event.code);
    });

    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.code);
    });

    this.canvas.addEventListener("mousemove", (event) => {
      this.updateMousePosition(event);
    });

    this.canvas.addEventListener("mousedown", (event) => {
      if (event.button !== 0) return;
      this.updateMousePosition(event);
      this.mouse.down = true;
      this.mouse.clicked = true;
    });

    window.addEventListener("mouseup", (event) => {
      if (event.button !== 0) return;
      this.mouse.down = false;
    });
  }

  updateMousePosition(event) {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * this.logicalWidth;
    this.mouse.y = ((event.clientY - rect.top) / rect.height) * this.logicalHeight;
  }

  isDown(code) {
    return this.keys.has(code);
  }

  wasPressed(code) {
    return this.justPressed.has(code);
  }

  clear() {
    this.keys.clear();
    this.justPressed.clear();
    this.mouse.down = false;
    this.mouse.clicked = false;
  }

  endFrame() {
    this.justPressed.clear();
    this.mouse.clicked = false;
  }
}
