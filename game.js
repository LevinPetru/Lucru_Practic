const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let score = 0, time = 0, fps = 0;
let lastFrameTime = performance.now();
let lives = 100;
let enemies = [], projectiles = [];
let gameRunning = false;

// 🔹 Clase OOP
class Entity {
  constructor(x, y, size, color) {
    this.x = x; this.y = y;
    this.size = size; this.color = color;
  }
  draw() {
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

class Player extends Entity {
  constructor(x, y) {
    super(x, y, 20, "cyan");
    this.speed = 5;
  }
  update(keys) {
    if (keys["w"] || keys["ArrowUp"]) this.y -= this.speed;
    if (keys["s"] || keys["ArrowDown"]) this.y += this.speed;
    if (keys["a"] || keys["ArrowLeft"]) this.x -= this.speed;
    if (keys["d"] || keys["ArrowRight"]) this.x += this.speed;
    this.draw();
  }
}

class Enemy extends Entity {
  constructor(x, y) {
    super(x, y, 15, "red");
    this.speed = 2;
    this.hp = 1; // roșii = 1 hit
    this.emoji = "🧟"; // zombi simplu
  }
  update(player) {
    let dx = player.x - this.x;
    let dy = player.y - this.y;
    let dist = Math.sqrt(dx*dx + dy*dy);
    this.x += (dx/dist) * this.speed;
    this.y += (dy/dist) * this.speed;
    this.draw();
  }
  draw() {
    ctx.font = `${this.size*2}px Arial`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(this.emoji, this.x, this.y);
  }
}

class EnemyBoss extends Enemy {
  constructor(x, y) {
    super(x, y);
    this.size = 40;
    this.color = "purple";
    this.speed = 1.5;
    this.hp = 2; // movi = 2 hit-uri
    this.emoji = "🧟‍♂️"; // boss zombi
  }
}

class Projectile extends Entity {
  constructor(x, y, dx, dy) {
    super(x, y, 5, "yellow");
    this.dx = dx; this.dy = dy;
  }
  update() {
    this.x += this.dx;
    this.y += this.dy;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(performance.now()/200);
    ctx.fillStyle = this.color;
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
  }
}

// 🔹 Game Manager
class GameManager {
  constructor() {
    this.player = new Player(canvas.width/2, canvas.height/2);
    this.keys = {};
    this.spawnEnemies();
    this.loop();
  }

  spawnEnemies() {
    setInterval(() => {
      let x = Math.random() * canvas.width;
      let y = Math.random() * canvas.height;
      enemies.push(new Enemy(x, y));
    }, 2000);

    setInterval(() => {
      enemies.push(new EnemyBoss(Math.random()*canvas.width, Math.random()*canvas.height));
    }, 7000);
  }

  loop() {
    if (!gameRunning) return;
    ctx.clearRect(0,0,canvas.width,canvas.height);

    // FPS calc
    let now = performance.now();
    fps = Math.round(1000 / (now - lastFrameTime));
    lastFrameTime = now;

    // Update player
    this.player.update(this.keys);

    // Update enemies
    enemies.forEach((enemy, i) => {
      enemy.update(this.player);
      let dx = enemy.x - this.player.x;
      let dy = enemy.y - this.player.y;
      if (Math.sqrt(dx*dx + dy*dy) < enemy.size + this.player.size) {
        lives -= 1;
        document.getElementById("hpFill").style.width = lives + "%";
        if (lives <= 0) {
          alert("Game Over!");
          gameRunning = false;
        }
      }
    });

    // Update projectiles + coliziuni
    projectiles.forEach((proj, pi) => {
      proj.update();
      enemies.forEach((enemy, ei) => {
        let dx = proj.x - enemy.x;
        let dy = proj.y - enemy.y;
        if (Math.sqrt(dx*dx + dy*dy) < proj.size + enemy.size) {
          enemy.hp--;
          projectiles.splice(pi, 1);
          if (enemy.hp <= 0) {
            enemies.splice(ei, 1);
            score += 10;
          }
        }
      });
    });

    // HUD
    document.getElementById("score").innerText = "Scor: " + score;
    document.getElementById("timer").innerText = "Timp: " + Math.floor(time/60) + "s";
    document.getElementById("fps").innerText = "FPS: " + fps;

    time++;
    requestAnimationFrame(this.loop.bind(this));
  }
}

// 🔹 Controls
let gm;
document.getElementById("startBtn").onclick = () => {
  gameRunning = true;
  gm = new GameManager();
};
document.getElementById("restartBtn").onclick = () => location.reload();

window.addEventListener("keydown", e => {
  gm.keys[e.key] = true;
  if (e.key === " ") shootProjectile();
});
window.addEventListener("keyup", e => gm.keys[e.key] = false);

canvas.addEventListener("click", e => {
  let dx = e.clientX - gm.player.x;
  let dy = e.clientY - gm.player.y;
  let dist = Math.sqrt(dx*dx + dy*dy);
  projectiles.push(new Projectile(gm.player.x, gm.player.y, dx/dist*7, dy/dist*7));
});

function shootProjectile() {
  projectiles.push(new Projectile(gm.player.x, gm.player.y, 0, -7));
}
