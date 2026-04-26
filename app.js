const clockEl = document.getElementById('clock');
const alarmInput = document.getElementById('alarm-time');
const setBtn = document.getElementById('set-btn');
const alarmList = document.getElementById('alarm-list');
const ringingEl = document.getElementById('ringing');
const stopBtn = document.getElementById('stop-btn');

let alarms = [];
let audioCtx = null;
let ringingNodes = [];

function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  clockEl.textContent = `${h}:${m}:${s}`;
  checkAlarms(`${h}:${m}`);
}

function checkAlarms(currentHM) {
  alarms.forEach(alarm => {
    if (!alarm.triggered && alarm.time === currentHM) {
      alarm.triggered = true;
      triggerAlarm();
    }
  });
}

function triggerAlarm() {
  ringingEl.style.display = 'flex';
  playBeep();
}

function playBeep() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  function beep() {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.5);
    ringingNodes.push(osc);
  }
  beep();
  const interval = setInterval(() => {
    if (ringingEl.style.display === 'none') {
      clearInterval(interval);
      return;
    }
    beep();
  }, 800);
  ringingNodes.push({ stop: () => clearInterval(interval) });
}

function stopAlarm() {
  ringingEl.style.display = 'none';
  if (audioCtx) {
    audioCtx.close();
    audioCtx = null;
  }
  ringingNodes = [];
  alarms = alarms.filter(a => !a.triggered);
  renderAlarms();
}

function addAlarm() {
  const time = alarmInput.value;
  if (!time) return;
  if (alarms.find(a => a.time === time)) return;
  alarms.push({ time, triggered: false });
  alarmInput.value = '';
  renderAlarms();
}

function removeAlarm(time) {
  alarms = alarms.filter(a => a.time !== time);
  renderAlarms();
}

function renderAlarms() {
  alarmList.innerHTML = '';
  alarms.forEach(alarm => {
    const item = document.createElement('div');
    item.className = 'alarm-item';
    item.innerHTML = `
      <span>${alarm.time}</span>
      <button class="delete-btn" data-time="${alarm.time}">✕</button>
    `;
    alarmList.appendChild(item);
  });
}

setBtn.addEventListener('click', addAlarm);
alarmInput.addEventListener('keydown', e => { if (e.key === 'Enter') addAlarm(); });
alarmList.addEventListener('click', e => {
  if (e.target.classList.contains('delete-btn')) {
    removeAlarm(e.target.dataset.time);
  }
});
stopBtn.addEventListener('click', stopAlarm);

setInterval(updateClock, 1000);
updateClock();
