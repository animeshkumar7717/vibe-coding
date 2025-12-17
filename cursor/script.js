const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const playerScoreEl = document.getElementById("playerScore");
const aiScoreEl = document.getElementById("aiScore");
const overlay = document.getElementById("overlay");
const overlayMessage = document.getElementById("overlayMessage");
const restartBtn = document.getElementById("restartBtn");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const WIN_SCORE = 7;

const paddle = {
  width: 14,
  height: 110,
  gap: 30,
  speed: 8,
};

const ballStartSpeed = 6;

const player = { x: paddle.gap, y: HEIGHT / 2 - paddle.height / 2, vy: 0, score: 0 };
const ai = { x: WIDTH - paddle.gap - paddle.width, y: HEIGHT / 2 - paddle.height / 2, vy: 0, score: 0 };
const ball = { x: WIDTH / 2, y: HEIGHT / 2, r: 9, vx: ballStartSpeed, vy: 0 };

let running = false;
let gameOver = false;
const keys = new Set();

function resetBall(direction = 1) {
  ball.x = WIDTH / 2;
  ball.y = HEIGHT / 2;
  ball.vx = ballStartSpeed * direction;
  // small random vertical speed to vary trajectories
  ball.vy = (Math.random() * 2 - 1) * 2;
}

function resetMatch() {
  player.score = 0;
  ai.score = 0;
  updateScoreUI();
  resetPositions();
  gameOver = false;
  overlayMessage.textContent = "Press Space to Start";
  showOverlay();
}

function resetPositions() {
  player.y = HEIGHT / 2 - paddle.height / 2;
  ai.y = HEIGHT / 2 - paddle.height / 2;
  resetBall(Math.random() > 0.5 ? 1 : -1);
}

function updateScoreUI() {
  playerScoreEl.textContent = player.score;
  aiScoreEl.textContent = ai.score;
}

function handleInput() {
  let dir = 0;
  if (keys.has("ArrowUp") || keys.has("w")) dir -= 1;
  if (keys.has("ArrowDown") || keys.has("s")) dir += 1;
  player.y += dir * paddle.speed;
  player.y = Math.max(0, Math.min(HEIGHT - paddle.height, player.y));
}

function updateAI() {
  const centerAI = ai.y + paddle.height / 2;
  const target = ball.y;
  const isBallMovingToAI = ball.vx > 0;
  const trackingSpeed = isBallMovingToAI ? 6.5 : 4;
  // Add mild delay to make beatable
  if (Math.abs(target - centerAI) > 8) {
    ai.y += Math.sign(target - centerAI) * trackingSpeed;
  }
  ai.y = Math.max(0, Math.min(HEIGHT - paddle.height, ai.y));
}

function collidePaddle(p) {
  return (
    ball.x - ball.r < p.x + paddle.width &&
    ball.x + ball.r > p.x &&
    ball.y + ball.r > p.y &&
    ball.y - ball.r < p.y + paddle.height
  );
}

function handleCollisions() {
  // top / bottom
  if (ball.y - ball.r <= 0 && ball.vy < 0) {
    ball.vy *= -1;
    ball.y = ball.r;
  } else if (ball.y + ball.r >= HEIGHT && ball.vy > 0) {
    ball.vy *= -1;
    ball.y = HEIGHT - ball.r;
  }

  // paddles
  if (collidePaddle(player) && ball.vx < 0) {
    const offset = ball.y - (player.y + paddle.height / 2);
    const normalized = offset / (paddle.height / 2);
    ball.vx = Math.abs(ball.vx) * 1.03;
    ball.vy = normalized * 6;
    ball.x = player.x + paddle.width + ball.r;
  } else if (collidePaddle(ai) && ball.vx > 0) {
    const offset = ball.y - (ai.y + paddle.height / 2);
    const normalized = offset / (paddle.height / 2);
    ball.vx = -Math.abs(ball.vx) * 1.03;
    ball.vy = normalized * 6;
    ball.x = ai.x - ball.r;
  }
}

function drawNet() {
  const segment = 18;
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  for (let y = 0; y < HEIGHT; y += segment * 2) {
    ctx.fillRect(WIDTH / 2 - 2, y, 4, segment);
  }
}

function draw() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  // background gradient
  const gradient = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  gradient.addColorStop(0, "rgba(106, 240, 198, 0.05)");
  gradient.addColorStop(1, "rgba(90, 173, 226, 0.1)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  drawNet();

  ctx.fillStyle = "#e9f1ff";
  ctx.fillRect(player.x, player.y, paddle.width, paddle.height);
  ctx.fillRect(ai.x, ai.y, paddle.width, paddle.height);

  ctx.beginPath();
  ctx.fillStyle = "#6af0c6";
  ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
  ctx.fill();
}

function checkScore() {
  if (ball.x + ball.r < 0) {
    ai.score += 1;
    updateScoreUI();
    pointOver(-1);
  } else if (ball.x - ball.r > WIDTH) {
    player.score += 1;
    updateScoreUI();
    pointOver(1);
  }
}

function pointOver(direction) {
  if (player.score >= WIN_SCORE || ai.score >= WIN_SCORE) {
    endGame();
    return;
  }
  resetPositions();
  // serve to last scorer
  ball.vx = Math.abs(ball.vx) * direction;
  running = false;
  overlayMessage.textContent = "Press Space to Serve";
  showOverlay();
}

function endGame() {
  gameOver = true;
  running = false;
  overlayMessage.textContent = player.score > ai.score ? "You Win!" : "AI Wins!";
  showOverlay();
}

function loop() {
  if (running && !gameOver) {
    handleInput();
    updateAI();

    ball.x += ball.vx;
    ball.y += ball.vy;

    handleCollisions();
    checkScore();
  }

  draw();
  requestAnimationFrame(loop);
}

function showOverlay() {
  overlay.classList.remove("hidden");
}

function hideOverlay() {
  overlay.classList.add("hidden");
}

function startPlay() {
  if (gameOver) {
    resetMatch();
  }
  running = true;
  hideOverlay();
}

// Input events
window.addEventListener("keydown", (e) => {
  if (["ArrowUp", "ArrowDown", "w", "s"].includes(e.key)) {
    keys.add(e.key);
  }
  if (e.code === "Space") {
    startPlay();
  }
});

window.addEventListener("keyup", (e) => {
  keys.delete(e.key);
});

restartBtn.addEventListener("click", () => {
  resetMatch();
});

// Start
resetMatch();
requestAnimationFrame(loop);

