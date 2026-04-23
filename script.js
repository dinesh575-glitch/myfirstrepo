/* ── STARS ── */
const canvas = document.getElementById('space-canvas');
const ctx = canvas.getContext('2d');
let stars = [];

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  initStars();
}

function initStars() {
  stars = [];
  const count = Math.floor((canvas.width * canvas.height) / 3500);
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.2,
      alpha: Math.random(),
      delta: (Math.random() * 0.006 + 0.002) * (Math.random() < 0.5 ? 1 : -1),
      color: ['#ffffff','#b4d4ff','#ffd6a5','#c8b8ff'][Math.floor(Math.random()*4)]
    });
  }
}

function drawStars() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let s of stars) {
    s.alpha += s.delta;
    if (s.alpha > 1 || s.alpha < 0) s.delta *= -1;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = s.color;
    ctx.globalAlpha = Math.max(0, Math.min(1, s.alpha));
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (Math.random() < 0.004) shootStar();
}

let shootingStars = [];
function shootStar() {
  shootingStars.push({
    x: Math.random() * canvas.width * 0.7,
    y: Math.random() * canvas.height * 0.4,
    len: Math.random() * 120 + 60,
    speed: Math.random() * 6 + 4,
    alpha: 1,
    angle: Math.PI / 5
  });
}

function drawShootingStars() {
  shootingStars = shootingStars.filter(s => s.alpha > 0);
  for (let s of shootingStars) {
    const ex = s.x + Math.cos(s.angle) * s.len;
    const ey = s.y + Math.sin(s.angle) * s.len;
    const grad = ctx.createLinearGradient(s.x, s.y, ex, ey);
    grad.addColorStop(0, `rgba(255,255,255,0)`);
    grad.addColorStop(1, `rgba(200,220,255,${s.alpha})`);
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(ex, ey);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    s.x += Math.cos(s.angle) * s.speed;
    s.y += Math.sin(s.angle) * s.speed;
    s.alpha -= 0.03;
  }
}

function animate() {
  drawStars();
  drawShootingStars();
  requestAnimationFrame(animate);
}

resizeCanvas();
animate();
window.addEventListener('resize', resizeCanvas);

/* ── FLOATING EMOJIS ── */
const ICONS = ['📚','✏️','🔬','📐','🧮','🖊️','🏫','📝','🎒','🔭','💡','📊'];
const floatContainer = document.getElementById('floaties');

function spawnFloaty() {
  const el = document.createElement('div');
  el.className = 'floaty';
  el.textContent = ICONS[Math.floor(Math.random() * ICONS.length)];
  el.style.left = Math.random() * 100 + 'vw';
  el.style.bottom = '-2rem';
  const dur = Math.random() * 14 + 10;
  el.style.animationDuration = dur + 's';
  el.style.fontSize = (Math.random() * 1.2 + 0.8) + 'rem';
  floatContainer.appendChild(el);
  setTimeout(() => el.remove(), dur * 1000);
}

setInterval(spawnFloaty, 1800);
for (let i = 0; i < 6; i++) setTimeout(spawnFloaty, i * 400);

/* ── CHAT LOGIC ── */
const chatBox = document.getElementById('chat-box');
const input   = document.getElementById('user-input');

const responses = {
  timetable: "📅 Here's a sample timetable:\nMon–Fri: Math 9AM, Science 10AM, English 11AM, Social 1PM, CS 2PM.",
  homework:  "📝 Please share the subject and topic! I'll help explain concepts & give hints.",
  maths:     "🧮 Maths got you? Tell me the topic — Algebra, Geometry, Trigonometry — I'll break it down!",
  science:   "⚗️ Science questions are my favourite! Physics, Chemistry, or Biology?",
  study:     "📖 Top study tips:\n1️⃣ Pomodoro 25min sessions\n2️⃣ Teach it back\n3️⃣ Mind maps\n4️⃣ Past papers!",
  exam:      "🎯 For exams: revise syllabus, do previous year papers, sleep well the night before!",
  default:   "🤔 Interesting question! I'm still learning. For detailed answers, ask your teacher too 😊"
};

function getReply(text) {
  const t = text.toLowerCase();
  if (t.includes('timetable') || t.includes('schedule')) return responses.timetable;
  if (t.includes('homework') || t.includes('assignment')) return responses.homework;
  if (t.includes('math') || t.includes('maths') || t.includes('algebra')) return responses.maths;
  if (t.includes('science') || t.includes('physics') || t.includes('chemistry') || t.includes('biology')) return responses.science;
  if (t.includes('study') || t.includes('tips')) return responses.study;
  if (t.includes('exam') || t.includes('test') || t.includes('marks')) return responses.exam;
  return responses.default;
}

function addMsg(text, type) {
  const div = document.createElement('div');
  div.className = `msg ${type}-msg`;
  if (type === 'bot') div.innerHTML = `<div class="msg-label">🤖 Bot</div>${text.replace(/\n/g,'<br>')}`;
  else                div.innerHTML = `<div class="msg-label">👤 You</div>${text}`;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function showTyping() {
  const div = document.createElement('div');
  div.className = 'msg bot-msg';
  div.id = 'typing';
  div.innerHTML = `<div class="msg-label">🤖 Bot</div><span class="typing-dots"><span></span><span></span><span></span></span>`;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function removeTyping() {
  const t = document.getElementById('typing');
  if (t) t.remove();
}

function sendMessage() {
  const text = input.value.trim();
  if (!text) return;
  addMsg(text, 'user');
  input.value = '';
  showTyping();
  setTimeout(() => {
    removeTyping();
    addMsg(getReply(text), 'bot');
  }, 900 + Math.random() * 500);
}

function quickAsk(chip) {
  input.value = chip.textContent.replace(/^[\S]+\s/, '');
  sendMessage();
}

input.addEventListener('keydown', e => { if (e.key === 'Enter') sendMessage(); });