let users = JSON.parse(localStorage.getItem("siklusku_users")) || {};
let currentUser = localStorage.getItem("siklusku_logged_in_user") || null;
let globalData = { history: [], notes: {}, cycleLength: 28, periodLength: 5 };
let currentViewDate = new Date();

function login() {
  const u = document.getElementById("username").value.trim();
  const p = document.getElementById("password").value.trim();
  if (users[u] && users[u].password === p) {
    currentUser = u;
    localStorage.setItem("siklusku_logged_in_user", u);
    initApp();
  } else { alert("Maaf, Username atau Password salah 🥺"); }
}

function register() {
  const u = document.getElementById("username").value.trim();
  const p = document.getElementById("password").value.trim();
  if (!u || !p) return alert("Lengkapi data dulu ya!");
  if (users[u]) return alert("Username sudah terdaftar!");
  users[u] = { password: p, data: { history: [], notes: {}, cycleLength: 28, periodLength: 5 } };
  localStorage.setItem("siklusku_users", JSON.stringify(users));
  alert("Yayy! Pendaftaran Berhasil ✨");
}

function logout() {
  localStorage.removeItem("siklusku_logged_in_user");
  location.reload();
}

function initApp() {
  if (!currentUser) return;
  document.getElementById("loginPage").style.display = "none";
  document.getElementById("mainApp").style.display = "block";
  globalData = users[currentUser].data;
  document.getElementById("cycleLength").value = globalData.cycleLength;
  document.getElementById("periodLength").value = globalData.periodLength;
  showTab('hari-ini');
}

function showTab(tabName) {
  document.getElementById('tab-hari-ini').style.display = 'none';
  document.getElementById('tab-kalender').style.display = 'none';
  document.getElementById('tab-pengaturan').style.display = 'none';
  document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
  
  const el = document.getElementById('tab-' + tabName);
  el.style.display = 'block';
  const activeIdx = tabName === 'hari-ini' ? 0 : (tabName === 'kalender' ? 1 : 2);
  document.querySelectorAll('.nav-item')[activeIdx].classList.add('active');

  if(tabName === 'hari-ini') renderDashboard();
  if(tabName === 'kalender') renderCalendar();
}

function renderDashboard() {
  document.getElementById("greetingText").innerText = "Hai, " + currentUser + "! ✨";
  const card = document.getElementById("statusCard");
  const today = new Date();
  today.setHours(0,0,0,0);
  const todayStr = today.toISOString().split('T')[0];

  if (globalData.history.includes(todayStr)) {
    const sorted = [...globalData.history].filter(d => new Date(d) <= today).sort();
    let count = 0;
    for(let i = sorted.length-1; i >= 0; i--) {
        count++;
        if(i > 0) {
            let d1 = new Date(sorted[i]);
            let d2 = new Date(sorted[i-1]);
            if((d1-d2) > 86400000) break; 
        }
    }
    card.innerHTML = `
      <span class="status-emoji">🩸</span>
      <div class="status-title">Hari ke-${count} Menstruasi</div>
      <p class="status-desc">Tetap nyaman ya! Jangan lupa ganti pembalut secara teratur dan minum air hangat. ❤️</p>
      <div class="quote-box">"Mendengarkan tubuhmu adalah bentuk cinta diri terbaik."</div>
    `;
  } else if (globalData.history.length > 0) {
    const sorted = [...globalData.history].sort();
    const last = new Date(sorted[sorted.length - 1]);
    const next = new Date(last);
    next.setDate(last.getDate() + globalData.cycleLength);
    const diff = Math.ceil((next - today) / 86400000);
    
    card.innerHTML = `
      <span class="status-emoji">${diff <= 3 ? '☁️' : '🌸'}</span>
      <div class="status-title">${diff <= 0 ? 'Menunggu siklus baru...' : diff + ' Hari Lagi'}</div>
      <p class="status-desc">Prediksi haid berikutnya: <br><strong>${next.toLocaleDateString('id-ID', {day:'numeric', month:'long', year:'numeric'})}</strong></p>
      <div class="quote-box">Siapkan kebutuhanmu lebih awal ya! ✨</div>
    `;
  } else {
    card.innerHTML = `
      <span class="status-emoji">💝</span>
      <div class="status-title">Mulai Mencatat</div>
      <p class="status-desc">Halo! Masukkan data haidmu di kalender agar aku bisa menghitung siklusmu.</p>
    `;
  }
}

function renderCalendar() {
  const cal = document.getElementById("calendar");
  cal.innerHTML = "";
  const y = currentViewDate.getFullYear(), m = currentViewDate.getMonth();
  const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  document.getElementById("monthYearDisplay").innerText = `${monthNames[m]} ${y}`;

  const firstDay = new Date(y, m, 1).getDay();
  const totalDays = new Date(y, m + 1, 0).getDate();

  for (let i = 0; i < firstDay; i++) {
    cal.appendChild(Object.assign(document.createElement("div"), {className: "day empty"}));
  }

  for (let d = 1; d <= totalDays; d++) {
    const dateObj = new Date(y, m, d);
    dateObj.setHours(0,0,0,0);
    const dStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const cell = document.createElement("div");
    cell.className = "day";
    cell.innerHTML = `<span>${d}</span>`;
    
    if (globalData.history.includes(dStr)) {
      cell.classList.add("period-day");
    } else if (globalData.history.length > 0) {
      const sorted = [...globalData.history].sort();
      const lastInputDay = new Date(sorted[sorted.length - 1]); 
      const diff = Math.round((dateObj - lastInputDay) / 86400000);
      
      if (diff > 0) {
        const mod = diff % globalData.cycleLength;
        if (diff >= globalData.cycleLength) {
           if (mod >= 0 && mod < globalData.periodLength) cell.classList.add("prediction-day");
           else if (mod >= globalData.cycleLength - 16 && mod <= globalData.cycleLength - 12) cell.classList.add("fertile-day");
        }
      }
    }
    if (globalData.notes[dStr]) cell.appendChild(Object.assign(document.createElement("div"), {className: "note-dot"}));
    cell.onclick = () => openDateActions(dStr, globalData.history.includes(dStr));
    cal.appendChild(cell);
  }
}

function openDateActions(dateStr, isPeriod) {
  const modal = document.getElementById("actionModal");
  const parts = dateStr.split('-');
  document.getElementById("modalDateTitle").innerText = new Date(parts[0], parts[1]-1, parts[2]).toLocaleDateString('id-ID', { day:'numeric', month:'long' });
  const actions = document.getElementById("modalActions");
  actions.innerHTML = "";
  modal.style.display = "flex";

  const btnHaid = document.createElement("button");
  btnHaid.innerText = isPeriod ? "⚪ Hapus dari Riwayat" : "🩸 Tandai Sedang Haid";
  btnHaid.style.backgroundColor = isPeriod ? "#f5f5f5" : "#ff6fa3";
  btnHaid.style.color = isPeriod ? "#666" : "#fff";
  btnHaid.onclick = () => {
    if(isPeriod) globalData.history = globalData.history.filter(d => d !== dateStr);
    else globalData.history.push(dateStr);
    saveAndRefresh();
  };
  actions.appendChild(btnHaid);

  const btnNote = document.createElement("button");
  btnNote.innerText = "📝 " + (globalData.notes[dateStr] ? "Ubah Catatan" : "Tambah Catatan");
  btnNote.className = "btn-secondary";
  btnNote.onclick = () => {
    const n = prompt("Tulis perasaanmu atau gejala hari ini:", globalData.notes[dateStr] || "");
    if (n !== null) { globalData.notes[dateStr] = n; saveAndRefresh(); }
  };
  actions.appendChild(btnNote);
}

function updateSettings() {
    globalData.cycleLength = parseInt(document.getElementById("cycleLength").value) || 28;
    globalData.periodLength = parseInt(document.getElementById("periodLength").value) || 5;
    saveData();
    renderDashboard();
}

function saveData() {
  if (currentUser) {
    users[currentUser].data = globalData;
    localStorage.setItem("siklusku_users", JSON.stringify(users));
  }
}

function saveAndRefresh() { saveData(); renderCalendar(); renderDashboard(); closeModal(); }
function changeMonth(s) { currentViewDate.setMonth(currentViewDate.getMonth() + s); renderCalendar(); }
function closeModal() { document.getElementById("actionModal").style.display = "none"; }
function resetHistory() { if(confirm("Hapus semua riwayat? Data tidak bisa kembali.")) { globalData.history = []; globalData.notes = {}; saveData(); location.reload(); } }

if (currentUser) initApp();