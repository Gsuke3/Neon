// =====================
// 🧩 初期設定
// =====================
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// 画面サイズ
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
// =====================
// 📱 スマホ判定 & スケール
// =====================
const isMobile = /iPhone|Android/.test(navigator.userAgent);
const scale = isMobile ? 1.6 : 1;
// =====================
// 🎮 プレイヤー
// =====================
let player = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  radius: 10 * scale
};

// =====================
// 👾 敵リスト
// =====================
let enemies = [];
// スポーン用タイマー
let spawnTimer = 0;
// =====================
// 💣 敵弾リスト
// =====================
let enemyBullets = [];
// =====================
// 🔫 プレイヤー弾リスト
// =====================
let bullets = [];

// 発射タイマー
let shotTimer = 0;
// =====================
// 💀 ゲーム状態
// =====================
let gameOver = false;
// =====================
// ⏱ スコア（生存時間）
// =====================
let startTime = Date.now(); // ゲーム開始時間
let currentTime = 0;        // 現在の経過時間（秒）
let highScore = 0;         //ハイスコア
// =====================
// 💾 保存データ読み込み
// =====================
const savedScore = localStorage.getItem("neonDodgeHighScore");

if (savedScore !== null) {
  highScore = parseFloat(savedScore);
}
// =====================
// 🔄 リスタート処理
// =====================
function restartGame() {
  player.x = canvas.width / 2;
  player.y = canvas.height / 2;

  enemies = [];
  enemyBullets = [];
  bullets = [];

  spawnTimer = 0;
  shotTimer = 0;

  gameOver = false;
  startTime = Date.now();
}
// =====================
// 📱 タッチ操作用
// =====================
let isTouching = false;
let touchStartX = 0;
let touchStartY = 0;

let playerStartX = 0;
let playerStartY = 0;
// =====================
// 🖐 入力（指の位置）
// =====================
let targetX = player.x;
let targetY = player.y;
//タッチスタート
canvas.addEventListener("touchstart", (e) => {
  const rect = canvas.getBoundingClientRect();

  isTouching = true;

  touchStartX = e.touches[0].clientX - rect.left;
  touchStartY = e.touches[0].clientY - rect.top;

  playerStartX = player.x;
  playerStartY = player.y;

  if (gameOver) {
    restartGame();
  }
});
//タッチムーブ
canvas.addEventListener("touchmove", (e) => {
  if (!e.touches[0]) return;
  const rect = canvas.getBoundingClientRect();

  if (isTouching) {
    const currentX = e.touches[0].clientX - rect.left;
    const currentY = e.touches[0].clientY - rect.top;

    const dx = currentX - touchStartX;
    const dy = currentY - touchStartY;

    targetX = playerStartX + dx;
    targetY = playerStartY + dy;
  }
});
//タッチエンド
canvas.addEventListener("touchend", () => {
  isTouching = false;
  // 👉 今の位置を固定
  targetX = player.x;
  targetY = player.y;
});
//タッチキャンセル
canvas.addEventListener("touchcancel", () => {
  isTouching = false;

  targetX = player.x;
  targetY = player.y;
});
// PC：マウス
canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  targetX = e.clientX - rect.left;
  targetY = e.clientY - rect.top;
});
// =====================
// 🖱 クリックでリスタート
// =====================
canvas.addEventListener("mousedown", () => {
  if (gameOver) {
    restartGame();
  }
});

// =====================
// 🔄 更新処理
// =====================
function update() {
  // ⏱ 時間更新
  currentTime = (Date.now() - startTime) / 1000;
  // 🔥 難易度（時間で上昇）
  let difficulty = currentTime * 0.0005; // ←微増（大事）
  // 👉 X・Y両方追従（なめらか）
  player.x += (targetX - player.x) * 0.2;
  player.y += (targetY - player.y) * 0.2;

  // 👉 画面外制限
  if (player.x < player.radius) player.x = player.radius;
  if (player.x > canvas.width - player.radius) player.x = canvas.width - player.radius;
  if (player.y < player.radius) player.y = player.radius;
  if (player.y > canvas.height - player.radius) player.y = canvas.height - player.radius;
  // =====================
  // 👾 敵スポーン
  // =====================
  spawnTimer++;

  if (spawnTimer > 30) { // 約0.5秒ごと
    spawnTimer = 0;

   let type = Math.random();

let enemy;

if (type < 0.6) {
  // =====================
  // 通常敵
  // =====================
  enemy = {
    x: Math.random() * canvas.width,
    y: -20,
    size: 20 * scale,
    speed: 2 + Math.random() * 2,
    color: "rgba(255,50,150,1)",
    glow: "rgba(255,50,150,0.8)",
    type: "normal"
  };

  } else if (type < 0.85) {
    // =====================
    // 小さい速い敵
    // =====================
    enemy = {
      x: Math.random() * canvas.width,
      y: -20,
      size: 12 * scale,
      speed: 4 + Math.random() * 2,
      color: "rgba(255,100,200,1)",
      glow: "rgba(255,100,200,0.8)",
      type: "fast"
    };

  } else {
    // =====================
    // デカい遅い敵
    // =====================
    enemy = {
      x: Math.random() * canvas.width,
      y: -20,
      size: 35 * scale,
      speed: 1 + Math.random(),
      color: "rgba(180,50,255,1)",
      glow: "rgba(180,50,255,0.8)",
      type: "big"
    };
  }

  enemies.push(enemy);
  }

  // =====================
  // 👾 敵更新
  // =====================
  for (let i = enemies.length - 1; i >= 0; i--) {
    let e = enemies[i];

    e.y += e.speed;
    // =====================
    // 💥 弾幕発射（たまに）
    // =====================
    if (Math.random() < 0.003 + difficulty) {
      
      let count = 6; // 弾の数（増やすと弾幕感UP）

      for (let k = 0; k < count; k++) {

      // 真下 = Math.PI / 2
      // 敵の進行方向（下方向）
      let baseAngle = Math.atan2(e.speed, 0); // 実質 下方向

      let spread = Math.PI * (70 / 180);

      let angle = (baseAngle - spread / 2)
                + (spread / (count - 1)) * k;

      enemyBullets.push({
        x: e.x,
        y: e.y,
        size: 8 * scale,
        speed: 2.5,
        vx: Math.cos(angle) * 2 * scale,
        vy: Math.sin(angle) * 2 * scale,
        color: e.color
      });
    }
    }
    // 画面外で削除
    if (e.y > canvas.height + 50) {
      enemies.splice(i, 1);
    }
  }
  // =====================
  // 🔫 弾発射（ゆっくり）
  // =====================
  shotTimer++;

  if (shotTimer > 25) { // ←ここでスピード調整（大きいほど遅い）
    shotTimer = 0;

    bullets.push({
      x: player.x,
      y: player.y - 10,
      radius: 4 * scale,
      speed: 5 * scale
    });
  }

  // =====================
  // 🔫 弾更新
  // =====================
  for (let i = bullets.length - 1; i >= 0; i--) {
    let b = bullets[i];

    b.y -= b.speed;

    // 画面外削除
    if (b.y < -20) {
      bullets.splice(i, 1);
    }
  }
  // =====================
  // 💥 弾と敵の当たり判定
  // =====================
  for (let i = enemies.length - 1; i >= 0; i--) {
    let e = enemies[i];

    for (let j = bullets.length - 1; j >= 0; j--) {
      let b = bullets[j];

      let dx = e.x - b.x;
      let dy = e.y - b.y;
      let dist = Math.sqrt(dx * dx + dy * dy);

      // 当たったら
      if (dist < e.size / 2 + b.radius) {
        // 敵削除
        enemies.splice(i, 1);

        // 弾削除
        bullets.splice(j, 1);

        break; // この敵はもう消えたので次へ
      }
    }
  }
  // =====================
  // 💣 敵弾更新
  // =====================
  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    let b = enemyBullets[i];

    b.x += b.vx;
    b.y += b.vy;

    // 画面外削除
    if (
      b.x < -20 || b.x > canvas.width + 20 ||
      b.y < -20 || b.y > canvas.height + 20
    ) {
      enemyBullets.splice(i, 1);
    }
  }
  // =====================
  // 💥 当たり判定
  // =====================
  for (let e of enemies) {
    let dx = player.x - e.x;
    let dy = player.y - e.y;

    let dist = Math.sqrt(dx * dx + dy * dy);

    // 👉 円 vs 四角（ざっくり円でOK）
    if (dist < player.radius + e.size / 2) {
      // 🏆 ハイスコア更新
      if (currentTime > highScore) {
        highScore = currentTime;
        // 💾 ハイスコア保存
        localStorage.setItem("neonDodgeHighScore", highScore);
      }
      gameOver = true;
    }
  }
  // =====================
  // 💥 敵弾との当たり判定
  // =====================
  for (let b of enemyBullets) {
    let dx = player.x - b.x;
    let dy = player.y - b.y;

    let dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < player.radius + b.size / 2) {
      // 🏆 ハイスコア更新
     if (currentTime > highScore) {
      highScore = currentTime;
      // 💾 ハイスコア保存
      localStorage.setItem("neonDodgeHighScore", highScore);
    }
      gameOver = true;
    }
  }
}

// =====================
// 🎨 描画処理
// =====================
function draw() {
  // =====================
  // 🖱 カーソル非表示
  // =====================
  canvas.style.cursor = "none";
  // 背景
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // =====================
  // 🔵 ネオンプレイヤー（シュッと版）
  // =====================
  ctx.save();

  // 👉 外側グロー（弱め）
  ctx.shadowColor = "rgba(0,255,255,0.6)";
  ctx.shadowBlur = 8;

  ctx.fillStyle = "rgba(0,200,255,1)";
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fill();

  // 👉 グロー切って“芯”を描く
  ctx.shadowBlur = 0;

  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius * 0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  // =====================
  // 👾 敵描画（中抜きネオン四角・線だけ光る）
  // =====================
  for (let e of enemies) {
    ctx.save();

    ctx.strokeStyle = e.color;
    ctx.lineWidth = 3;

    // 👉 パスで四角を作る
    ctx.beginPath();
    ctx.rect(
      e.x - e.size / 2,
      e.y - e.size / 2,
      e.size,
      e.size
    );

    // 👉 ここで影を設定（線にだけ効く）
    ctx.shadowColor = e.glow;
    ctx.shadowBlur = 15;

    ctx.stroke();

    ctx.restore();
  }
  // =====================
  // 💣 敵弾描画（塗りつぶし□）
  // =====================
  for (let b of enemyBullets) {
    ctx.fillStyle = b.color;

    ctx.fillRect(
      b.x - b.size / 2,
      b.y - b.size / 2,
      b.size,
      b.size
    );
  }
  // =====================
  // 🔫 弾描画（ネオン丸）
  // =====================
  for (let b of bullets) {
    ctx.save();

    // 外側グロー
    ctx.shadowColor = "rgba(0,255,255,0.8)";
    ctx.shadowBlur = 10;

    ctx.fillStyle = "rgba(0,200,255,1)";
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
  // =====================
  // ⏱ スコア表示（ネオン）
  // =====================
  ctx.save();

  ctx.font = (26 * scale) + "px monospace";
  ctx.textAlign = "left";

  // ネオン風グロー
  ctx.shadowColor = "rgba(0,255,255,0.8)";
  ctx.shadowBlur = 10;

  ctx.fillStyle = "rgba(0,255,255,1)";
  ctx.fillText(currentTime.toFixed(1) + "s", 20, 45);

  ctx.restore();
  // =====================
  // 💀 ゲームオーバー表示
  // =====================
  if (gameOver) {
    ctx.save();

    ctx.textAlign = "center";

    // =====================
    // 💀 GAME OVER（ネオン）
    // =====================
    ctx.font = (50 * scale) + "px monospace";
    ctx.shadowColor = "rgba(255,50,150,0.8)";
    ctx.shadowBlur = 15;
    ctx.fillStyle = "rgba(255,50,150,1)";
    ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 40);

    // =====================
    // ⏱ スコア
    // =====================
    ctx.font = (24 * scale) + "px monospace";
    ctx.shadowColor = "rgba(0,255,255,0.8)";
    ctx.shadowBlur = 10;
    ctx.fillStyle = "rgba(0,255,255,1)";
    ctx.fillText("SCORE : " + currentTime.toFixed(1) + "s", canvas.width / 2, canvas.height / 2 + 20);

    // =====================
    // 🏆 ハイスコア
    // =====================
    ctx.fillText("BEST : " + highScore.toFixed(1) + "s", canvas.width / 2, canvas.height / 2 + 70);

    // =====================
    // 👉 リスタート案内（ネオン）
    // =====================
    ctx.font = (24 * scale) + "px monospace";

    // ネオン風（少し控えめな青）
    ctx.shadowColor = "rgba(0,200,255,0.8)";
    ctx.shadowBlur = 10;

    ctx.fillStyle = "rgba(0,200,255,1)";
    ctx.fillText("TAP TO RESTART", canvas.width / 2, canvas.height / 2 + 220);

    ctx.restore();
  }
  }

// =====================
// 🔁 ループ
// =====================
function loop() {
  if (!gameOver) {
    update();
  }

  draw();

  requestAnimationFrame(loop);
}
 loop();