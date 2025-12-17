// Pong game: Player (left) vs AI (right). First to 7 points wins.
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreLeftEl = document.getElementById('score-left');
const scoreRightEl = document.getElementById('score-right');
const overlay = document.getElementById('overlay');
const winnerText = document.getElementById('winner-text');
const scoreText = document.getElementById('score-text');
const restartBtn = document.getElementById('restart');

// Game constants
const WIN_SCORE = 7;
const PADDLE_WIDTH = 12;
const PADDLE_HEIGHT = 90;
const PADDLE_SPEED = 6; // player's keyboard speed
const AI_MAX_SPEED = 4.5; // AI max speed
const BALL_SIZE = 12;
let gameRunning = true;

// Entities
const player = { x: 12, y: canvas.height/2 - PADDLE_HEIGHT/2, w: PADDLE_WIDTH, h: PADDLE_HEIGHT, dy: 0 };
const ai = { x: canvas.width - 12 - PADDLE_WIDTH, y: canvas.height/2 - PADDLE_HEIGHT/2, w: PADDLE_WIDTH, h: PADDLE_HEIGHT, dy: 0 };
const ball = { x: canvas.width/2, y: canvas.height/2, w: BALL_SIZE, h: BALL_SIZE, vx: 4 * (Math.random() > .5 ? 1 : -1), vy: 2*(Math.random()>.5?1:-1)};
let scoreLeft = 0, scoreRight = 0;

// Input
const keys = { up:false, down:false };
canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  const y = e.clientY - rect.top;
  player.y = y - player.h/2;
  clampPaddles();
});
canvas.addEventListener('touchmove', e => {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const y = e.touches[0].clientY - rect.top;
  player.y = y - player.h/2;
  clampPaddles();
}, {passive:false});

window.addEventListener('keydown', e => {
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = true;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = true;
  if (!gameRunning && e.key === ' ') restartGame();
});
window.addEventListener('keyup', e => {
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = false;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = false;
});

restartBtn.addEventListener('click', restartGame);

function clampPaddles(){
  player.y = Math.max(0, Math.min(canvas.height - player.h, player.y));
  ai.y = Math.max(0, Math.min(canvas.height - ai.h, ai.y));
}

function resetBall(direction=0){
  ball.x = canvas.width/2 - ball.w/2;
  ball.y = canvas.height/2 - ball.h/2;
  const speed = 4 + Math.random()*1.8;
  const dir = direction || (Math.random()>0.5?1:-1);
  ball.vx = speed * dir;
  ball.vy = (Math.random()*3 - 1.5);
}

function pointScored(byLeft){
  if (byLeft) scoreLeft++; else scoreRight++;
  scoreLeftEl.textContent = scoreLeft;
  scoreRightEl.textContent = scoreRight;
  if (scoreLeft >= WIN_SCORE || scoreRight >= WIN_SCORE){
    endGame();
  } else {
    // reset ball towards the side that conceded
    resetBall(byLeft ? 1 : -1);
  }
}

function endGame(){
  gameRunning = false;
  overlay.classList.remove('hidden');
  const winner = scoreLeft > scoreRight ? 'Player' : 'AI';
  winnerText.textContent = `${winner} Wins!`;
  scoreText.textContent = `${scoreLeft} — ${scoreRight}`;
}

function restartGame(){
  scoreLeft = 0; scoreRight = 0;
  scoreLeftEl.textContent = 0; scoreRightEl.textContent = 0;
  player.y = canvas.height/2 - player.h/2;
  ai.y = canvas.height/2 - ai.h/2;
  resetBall((Math.random()>.5?1:-1));
  overlay.classList.add('hidden');
  gameRunning = true;
  lastTime = performance.now();
}

// Game update/draw
function update(dt){
  // Player keyboard
  if (keys.up) player.y -= PADDLE_SPEED * dt;
  if (keys.down) player.y += PADDLE_SPEED * dt;
  clampPaddles();

  // AI: simple chase with max speed and a little reaction offset
  const targetY = ball.y - (ai.h/2) + (ball.vx>0?0: (Math.random()*20-10));
  const dy = targetY - ai.y;
  ai.y += Math.sign(dy) * Math.min(Math.abs(dy), AI_MAX_SPEED * dt);
  clampPaddles();

  // Move ball
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;

  // Collide with top/bottom
  if (ball.y <= 0){ ball.y = 0; ball.vy *= -1; }
  if (ball.y + ball.h >= canvas.height){ ball.y = canvas.height - ball.h; ball.vy *= -1; }

  // Collide with paddles
  if (rectIntersect(ball, player)){
    ball.x = player.x + player.w; // push out
    ball.vx = Math.abs(ball.vx) + 0.4; // speed up
    // adjust vy based on where it hit
    const rel = (ball.y + ball.h/2) - (player.y + player.h/2);
    ball.vy = rel * 0.12;
  }
  if (rectIntersect(ball, ai)){
    ball.x = ai.x - ball.w;
    ball.vx = -Math.abs(ball.vx) - 0.4;
    const rel = (ball.y + ball.h/2) - (ai.y + ai.h/2);
    ball.vy = rel * 0.12;
  }

  // Score
  if (ball.x + ball.w < 0){ pointScored(false); }
  if (ball.x > canvas.width){ pointScored(true); }
}

function rectIntersect(a,b){
  return !(a.x > b.x + b.w || a.x + a.w < b.x || a.y > b.y + b.h || a.y + a.h < b.y);
}

function drawNet(){
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  const step = 16; const w = 3; const x = canvas.width/2 - w/2;
  for (let y=0; y<canvas.height; y+=step){ ctx.fillRect(x, y+4, w, step/2); }
}

function draw(){
  // clear
  ctx.clearRect(0,0,canvas.width,canvas.height);
  // background
  ctx.fillStyle = '#061422';
  ctx.fillRect(0,0,canvas.width,canvas.height);

  // net
  drawNet();

  // paddles
  ctx.fillStyle = '#00d4ff';
  roundRect(ctx, player.x, player.y, player.w, player.h, 4);
  roundRect(ctx, ai.x, ai.y, ai.w, ai.h, 4);

  // ball
  ctx.fillStyle = '#fff';
  ctx.fillRect(ball.x, ball.y, ball.w, ball.h);
}

function roundRect(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r); ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h); ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r); ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y); ctx.fill(); }

// Resize canvas while maintaining internal coordinate system
function fitCanvas(){
  const ratio = 800/500; // base ratio
  const maxW = Math.min(window.innerWidth - 40, 960);
  let w = Math.max(320, maxW);
  let h = Math.round(w / ratio);
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

// Main loop
let lastTime = performance.now();
function loop(now){
  const dt = Math.min(3, (now - lastTime)/16) ; // approximate frames in steps
  if (gameRunning){ update(dt); draw(); }
  lastTime = now;
  requestAnimationFrame(loop);
}

// initialize
resetBall();
requestAnimationFrame(loop);

// Make canvas focusable and accessible
canvas.addEventListener('click', ()=> canvas.focus());
canvas.addEventListener('keydown', e=>{ if(e.key===' ' && !gameRunning) restartGame(); });

// touch-friendly: enable tapping to move paddle
canvas.addEventListener('click', e => { const rect = canvas.getBoundingClientRect(); const y = e.clientY - rect.top; player.y = y - player.h/2; clampPaddles(); });

// small accessibility helpers
canvas.setAttribute('role','application');
canvas.setAttribute('aria-label','Pong game canvas. Use W/S or Up/Down or mouse to control left paddle.');