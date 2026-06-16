// ============================================
// HIGHWAY RIDER — Bike Race Game
// ============================================

(function() {
  'use strict';

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  
  const leftBtn = document.getElementById('left-btn');
  const rightBtn = document.getElementById('right-btn');

  let gameState = 'start';
  let score = 0, coinsCollected = 0, speed = 0, maxSpeed = 0;
  let bestScore = 0;
  try { bestScore = parseInt(localStorage.getItem('bikeRace_best') || '0', 10); } catch(e) {}

  const roadWidth = 320;
  const roadX = (W - roadWidth) / 2;
  const laneCount = 4;
  const laneWidth = roadWidth / laneCount;

  const player = {
    x: W / 2 - 22,
    y: H - 130,
    width: 44,
    height: 80,
    lane: 1,
    targetX: 0,
    color: '#ff5722'
  };

  function updatePlayerTarget() {
    player.targetX = roadX + (player.lane + 0.5) * laneWidth - player.width / 2;
  }
  updatePlayerTarget();
  player.x = player.targetX;

  let enemies = [];
  let coins = [];
  let particles = [];
  let roadLines = [];

  for (let i = 0; i < 8; i++) {
    roadLines.push({ y: i * 100 });
  }

  let gameSpeed = 5;
  let spawnTimer = 0;
  let coinSpawnTimer = 0;
  let frameCount = 0;

  function moveLeft() {
    if (gameState !== 'playing') return;
    if (player.lane > 0) {
      player.lane--;
      updatePlayerTarget();
      addLaneChangeParticles();
    }
  }

  function moveRight() {
    if (gameState !== 'playing') return;
    if (player.lane < laneCount - 1) {
      player.lane++;
      updatePlayerTarget();
      addLaneChangeParticles();
    }
  }

  document.addEventListener('keydown', (e) => {
    if (gameState !== 'playing') return;
    if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
      e.preventDefault();
      moveLeft();
    } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
      e.preventDefault();
      moveRight();
    } else if (e.key === ' ' || e.key.toLowerCase() === 'p') {
      e.preventDefault();
      togglePause();
    }
  });

  // On-screen button controls (mouse + touch unified)
  function setupControlButton(btn, action) {
    let isPressed = false;

    function press(e) {
      if (e) e.preventDefault();
      if (gameState !== 'playing' || isPressed) return;
      isPressed = true;
      btn.classList.add('pressed');
      action();
    }

    function release(e) {
      if (e) e.preventDefault();
      isPressed = false;
      btn.classList.remove('pressed');
    }

    btn.addEventListener('mousedown', press);
    btn.addEventListener('mouseup', release);
    btn.addEventListener('mouseleave', release);
    btn.addEventListener('touchstart', press, { passive: false });
    btn.addEventListener('touchend', release, { passive: false });
    btn.addEventListener('touchcancel', release, { passive: false });
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  setupControlButton(leftBtn, moveLeft);
  setupControlButton(rightBtn, moveRight);

  // Tap on canvas as fallback
  canvas.addEventListener('click', (e) => {
    if (gameState !== 'playing') return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (x < rect.width / 2) moveLeft();
    else moveRight();
  });

  function spawnEnemy() {
    const lane = Math.floor(Math.random() * laneCount);
    const isTruck = Math.random() < 0.25;
    const width = isTruck ? 50 : 44;
    const height = isTruck ? 110 : 80;
    const colors = isTruck 
      ? ['#34495e', '#2c3e50', '#7f8c8d']
      : ['#3498db', '#e74c3c', '#f39c12', '#9b59b6', '#1abc9c', '#16a085'];

    enemies.push({
      x: roadX + (lane + 0.5) * laneWidth - width / 2,
      y: -height,
      width: width,
      height: height,
      color: colors[Math.floor(Math.random() * colors.length)],
      type: isTruck ? 'truck' : 'car'
    });
  }

  function spawnCoin() {
    const lane = Math.floor(Math.random() * laneCount);
    coins.push({
      x: roadX + (lane + 0.5) * laneWidth,
      y: -30,
      width: 30,
      height: 30,
      angle: 0
    });
  }

  function rectCollide(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
  }

  function circleRectCollide(circle, rect) {
    const dx = Math.abs(circle.x - (rect.x + rect.width / 2));
    const dy = Math.abs(circle.y - (rect.y + rect.height / 2));
    if (dx > rect.width / 2 + 15) return false;
    if (dy > rect.height / 2 + 15) return false;
    return true;
  }

  function addCoinParticles(x, y) {
    for (let i = 0; i < 8; i++) {
      particles.push({
        x: x, y: y,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4 - 2,
        life: 30,
        size: 4 + Math.random() * 4,
        color: '#ffeb3b'
      });
    }
  }

  function addLaneChangeParticles() {
    for (let i = 0; i < 6; i++) {
      particles.push({
        x: player.x + player.width / 2,
        y: player.y + player.height,
        vx: (Math.random() - 0.5) * 2,
        vy: Math.random() * 3 + 2,
        life: 20,
        size: 3 + Math.random() * 3,
        color: '#aaa'
      });
    }
  }

  function addCrashParticles() {
    for (let i = 0; i < 30; i++) {
      particles.push({
        x: player.x + player.width / 2,
        y: player.y + player.height / 2,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 40,
        size: 5 + Math.random() * 6,
        color: Math.random() < 0.5 ? '#ff5722' : '#ffeb3b'
      });
    }
  }

  function crash() {
    addCrashParticles();
    gameState = 'gameover';
    leftBtn.classList.add('hidden');
    rightBtn.classList.add('hidden');
    document.getElementById('pause-btn').classList.add('hidden');

    if (Math.floor(score) > bestScore) {
      bestScore = Math.floor(score);
      try { localStorage.setItem('bikeRace_best', bestScore); } catch(e) {}
    }

    setTimeout(() => {
      document.getElementById('final-score').textContent = Math.floor(score);
      document.getElementById('final-coins').textContent = coinsCollected;
      document.getElementById('final-speed').textContent = maxSpeed;
      document.getElementById('final-best').textContent = bestScore;
      document.getElementById('game-over-screen').classList.remove('hidden');
    }, 500);
  }

  function update(dt) {
    frameCount++;
    gameSpeed = Math.min(15, 5 + score / 500);
    speed = Math.round(gameSpeed * 18);
    if (speed > maxSpeed) maxSpeed = speed;

    player.x += (player.targetX - player.x) * 0.25;

    roadLines.forEach(line => {
      line.y += gameSpeed * dt;
      if (line.y > H) line.y = -100;
    });

    spawnTimer += dt;
    const spawnDelay = Math.max(30, 80 - score / 100);
    if (spawnTimer > spawnDelay) {
      spawnTimer = 0;
      spawnEnemy();
    }

    coinSpawnTimer += dt;
    if (coinSpawnTimer > 90) {
      coinSpawnTimer = 0;
      if (Math.random() < 0.7) spawnCoin();
    }

    enemies.forEach(e => { e.y += gameSpeed * dt; });
    enemies = enemies.filter(e => {
      if (e.y > H + 100) {
        score += 10;
        return false;
      }
      return true;
    });

    coins.forEach(c => {
      c.y += gameSpeed * dt;
      c.angle += 0.1 * dt;
    });
    coins = coins.filter(c => c.y < H + 50);

    particles.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      p.size *= 0.95;
    });
    particles = particles.filter(p => p.life > 0);

    enemies.forEach(e => {
      if (rectCollide(player, e)) crash();
    });

    coins = coins.filter(c => {
      if (circleRectCollide(c, player)) {
        coinsCollected++;
        score += 50;
        addCoinParticles(c.x, c.y);
        return false;
      }
      return true;
    });

    score += 0.5 * dt;

    document.getElementById('score').textContent = Math.floor(score);
    document.getElementById('speed').textContent = speed;
    document.getElementById('coins').textContent = coinsCollected;
    document.getElementById('best').textContent = bestScore;
  }

  function shadeColor(color, percent) {
    const f = parseInt(color.slice(1), 16);
    const t = percent < 0 ? 0 : 255;
    const p = percent < 0 ? percent * -1 : percent;
    const R = f >> 16;
    const G = (f >> 8) & 0x00FF;
    const B = f & 0x0000FF;
    return '#' + (0x1000000 + (Math.round((t - R) * p / 100) + R) * 0x10000 +
                  (Math.round((t - G) * p / 100) + G) * 0x100 +
                  (Math.round((t - B) * p / 100) + B)).toString(16).slice(1);
  }

  function drawBike(bike) {
    const x = bike.x, y = bike.y, w = bike.width, h = bike.height;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h + 4, w / 2, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#000';
    ctx.fillRect(x + 6, y + h - 18, w - 12, 14);
    ctx.fillStyle = '#444';
    ctx.fillRect(x + 8, y + h - 16, w - 16, 10);

    ctx.fillStyle = bike.color;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 5);
    ctx.lineTo(x + w - 4, y + h - 20);
    ctx.lineTo(x + 4, y + h - 20);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ff8a50';
    ctx.fillRect(x + w / 2 - 3, y + 10, 6, h - 35);

    ctx.fillStyle = '#000';
    ctx.fillRect(x + 8, y + 5, w - 16, 12);
    ctx.fillStyle = '#444';
    ctx.fillRect(x + 10, y + 7, w - 20, 8);

    ctx.fillStyle = '#1a1a2e';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, 10, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2 - 14, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0d47a1';
    ctx.fillRect(x + w / 2 - 7, y + h / 2 - 16, 14, 5);

    if (gameState === 'playing') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const offset = (frameCount * 4 + i * 20) % 30;
        ctx.beginPath();
        ctx.moveTo(x - 8, y + h + 8 + offset);
        ctx.lineTo(x - 4, y + h + 18 + offset);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + w + 4, y + h + 8 + offset);
        ctx.lineTo(x + w + 8, y + h + 18 + offset);
        ctx.stroke();
      }
    }
  }

  function drawVehicle(v) {
    const x = v.x, y = v.y, w = v.width, h = v.height;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(x + 2, y + 4, w, h);

    ctx.fillStyle = v.color;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = shadeColor(v.color, -30);
    ctx.fillRect(x + 4, y + (v.type === 'truck' ? 30 : 18), w - 8, h - (v.type === 'truck' ? 50 : 36));

    ctx.fillStyle = '#90caf9';
    ctx.fillRect(x + 6, y + 4, w - 12, 12);
    ctx.fillRect(x + 6, y + h - 16, w - 12, 12);

    ctx.fillStyle = '#f44336';
    ctx.fillRect(x + 2, y + h - 4, 8, 3);
    ctx.fillRect(x + w - 10, y + h - 4, 8, 3);

    ctx.fillStyle = '#fff59d';
    ctx.fillRect(x + 2, y + 1, 8, 3);
    ctx.fillRect(x + w - 10, y + 1, 8, 3);

    ctx.fillStyle = shadeColor(v.color, -40);
    ctx.fillRect(x - 2, y + h / 2 - 5, 4, 10);
    ctx.fillRect(x + w - 2, y + h / 2 - 5, 4, 10);
  }

  function drawCoin(c) {
    ctx.save();
    ctx.translate(c.x, c.y);
    const scaleX = Math.abs(Math.cos(c.angle));
    ctx.scale(scaleX, 1);

    ctx.fillStyle = '#fbc02d';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffeb3b';
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f57f17';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', 0, 1);

    ctx.restore();
  }

  function render() {
    ctx.fillStyle = '#1b5e20';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#2e7d32';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(10, ((i * 120 + frameCount * gameSpeed) % H) - 50, 8, 30);
      ctx.fillRect(W - 18, ((i * 120 + 60 + frameCount * gameSpeed) % H) - 50, 8, 30);
    }

    ctx.fillStyle = '#37474f';
    ctx.fillRect(roadX, 0, roadWidth, H);

    ctx.fillStyle = '#fff';
    ctx.fillRect(roadX - 2, 0, 4, H);
    ctx.fillRect(roadX + roadWidth - 2, 0, 4, H);

    ctx.fillStyle = '#fff59d';
    roadLines.forEach(line => {
      for (let lane = 1; lane < laneCount; lane++) {
        ctx.fillRect(roadX + lane * laneWidth - 2, line.y, 4, 40);
      }
    });

    coins.forEach(c => drawCoin(c));
    enemies.forEach(e => drawVehicle(e));

    if (gameState === 'playing' || gameState === 'paused') {
      drawBike(player);
    }

    particles.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.min(1, p.life / 30);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  let lastTime = 0;
  function gameLoop(currentTime) {
    const dt = Math.min(2, (currentTime - lastTime) / 16.67);
    lastTime = currentTime;

    if (gameState === 'playing') {
      update(dt || 1);
    }
    render();

    requestAnimationFrame(gameLoop);
  }

  function startGame() {
    gameState = 'playing';
    score = 0;
    coinsCollected = 0;
    maxSpeed = 0;
    enemies = [];
    coins = [];
    particles = [];
    gameSpeed = 5;
    spawnTimer = 0;
    coinSpawnTimer = 0;
    player.lane = 1;
    updatePlayerTarget();
    player.x = player.targetX;

    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('game-over-screen').classList.add('hidden');
    document.getElementById('pause-screen').classList.add('hidden');
    document.getElementById('pause-btn').classList.remove('hidden');
    leftBtn.classList.remove('hidden');
    rightBtn.classList.remove('hidden');
  }

  function togglePause() {
    if (gameState === 'playing') {
      gameState = 'paused';
      document.getElementById('pause-screen').classList.remove('hidden');
    } else if (gameState === 'paused') {
      gameState = 'playing';
      document.getElementById('pause-screen').classList.add('hidden');
    }
  }

  document.getElementById('start-btn').addEventListener('click', startGame);
  document.getElementById('restart-btn').addEventListener('click', startGame);
  document.getElementById('pause-btn').addEventListener('click', togglePause);
  document.getElementById('resume-btn').addEventListener('click', togglePause);

  document.getElementById('best').textContent = bestScore;

  requestAnimationFrame(gameLoop);

  document.addEventListener('contextmenu', (e) => e.preventDefault());

})();
