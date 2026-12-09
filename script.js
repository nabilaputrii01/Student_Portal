// Global state
let currentUser = null;
let userCourses = [];
let userTasks = [];

// API functions
const API_BASE = 'api/';

async function apiCall(endpoint, options = {}) {
  try {
    const fullUrl = `${API_BASE}${endpoint}`;
    
    const response = await fetch(fullUrl, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Error ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API call error:', error);
    alert('Error: ' + error.message);
    throw error;
  }
}

// Auth functions
async function signup() {
  const name = document.getElementById('suName').value.trim();
  const email = document.getElementById('suEmail').value.trim().toLowerCase();
  const password = document.getElementById('suPassword').value;

  if (!name || !email || !password) {
    alert('Semua field harus diisi');
    return;
  }

  try {
    await apiCall('auth.php', {
      method: 'POST',
      body: JSON.stringify({ 
        action: 'signup',
        nama: name,  // ⭐ GUNAKAN 'nama' BUKAN 'name'
        email: email, 
        password: password 
      }),
    });

    alert('Pendaftaran berhasil! Silakan login.');
    showLogin();
  } catch (error) {
    // Error already handled in apiCall
  }
}

async function login() {
  const email = document.getElementById('liEmail').value.trim().toLowerCase();
  const password = document.getElementById('liPassword').value;

  if (!email || !password) {
    alert('Email dan password harus diisi');
    return;
  }

  try {
    const result = await apiCall('auth.php', {
      method: 'POST',
      body: JSON.stringify({ 
        action: 'login',
        email: email, 
        password: password 
      }),
    });

    // ⭐ SIMPAN USER DENGAN BENAR
    currentUser = result.user;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // ⭐ PANGGIL enterApp() UNTUK MENAMPILKAN APP
    enterApp();
  } catch (error) {
    // Error already handled in apiCall
  }
}

function logout() {
  if (!confirm('Yakin ingin logout?')) return;
  
  currentUser = null;
  userCourses = [];
  userTasks = [];
  localStorage.removeItem('currentUser');
  
  document.getElementById('authView').classList.remove('hidden');
  document.getElementById('appView').classList.add('hidden');
  document.getElementById('logoutBtn').classList.add('hidden');
  
  // Reset form fields
  document.getElementById('liEmail').value = '';
  document.getElementById('liPassword').value = '';
  document.getElementById('suName').value = '';
  document.getElementById('suEmail').value = '';
  document.getElementById('suPassword').value = '';
}

// Navigation
function showLogin() {
  document.getElementById('signupBox').classList.add('hidden');
  document.getElementById('loginBox').classList.remove('hidden');
}

function showSignup() {
  document.getElementById('signupBox').classList.remove('hidden');
  document.getElementById('loginBox').classList.add('hidden');
}

function navigate(page) {
  // Hide all pages
  ['home', 'matkul', 'jadwal', 'tugas'].forEach(id => {
    document.getElementById(id).classList.add('hidden');
  });

  // Remove active class from all nav buttons
  ['btnHome', 'btnMatkul', 'btnJadwal', 'btnTugas'].forEach(id => {
    document.getElementById(id).classList.remove('bg-white/10');
  });

  // Show target page and set active nav
  document.getElementById(page).classList.remove('hidden');
  const btnId = `btn${page.charAt(0).toUpperCase() + page.slice(1)}`;
  document.getElementById(btnId).classList.add('bg-white/10');

  // Load data for the page
  if (page === 'home') renderHome();
  if (page === 'matkul') renderCourses();
  if (page === 'jadwal') renderSchedule();
  if (page === 'tugas') renderTasks();
}

// ⭐⭐⭐ PERBAIKAN UTAMA - App initialization ⭐⭐⭐
async function enterApp() {
  console.log('🚀 Memulai aplikasi...');
  
  // Tampilkan app view
  document.getElementById('authView').classList.add('hidden');
  document.getElementById('appView').classList.remove('hidden');
  document.getElementById('logoutBtn').classList.remove('hidden');
  
  // ⭐⭐⭐ YANG INI YANG PENTING - UPDATE NAMA USER ⭐⭐⭐
  updateUserName();
  
  await loadUserData();
  updateToday();
  navigate('home');
}

// ⭐⭐⭐ FUNGSI BARU UNTUK UPDATE NAMA ⭐⭐⭐
function updateUserName() {
  const nameElement = document.getElementById('currentName');
  
  if (!nameElement) {
    console.error('❌ Element #currentName tidak ditemukan!');
    return;
  }
  
  if (currentUser) {
    // Cari field nama (bisa 'nama' atau 'name')
    const userName = currentUser.nama || currentUser.name || 'Pengguna';
    console.log('✅ Menampilkan nama:', userName);
    
    nameElement.textContent = userName;
    nameElement.style.color = '#F1642E'; // strong-orange
    nameElement.style.fontWeight = 'bold';
  } else {
    console.error('❌ currentUser tidak ditemukan!');
    nameElement.textContent = 'Pengguna';
  }
}

async function loadUserData() {
  try {
    if (!currentUser || !currentUser.id) {
      console.error('❌ User ID tidak ditemukan');
      return;
    }
    
    userCourses = await apiCall(`courses.php?user_id=${currentUser.id}`);
    userTasks = await apiCall(`tasks.php?user_id=${currentUser.id}`);
    
    console.log('✅ Data dimuat:', {
      courses: userCourses.length,
      tasks: userTasks.length
    });
  } catch (error) {
    console.error('Error loading user data:', error);
    userCourses = [];
    userTasks = [];
  }
}

// Home functions
function updateToday() {
  const d = new Date();
  document.getElementById('todayDate').textContent = d.toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const pending = userTasks.filter(t => !t.completed).length;
  document.getElementById('pendingCount').textContent = `${pending}`;
}

function renderHome() {
  // ⭐ UPDATE NAMA LAGI SETIAP RENDER HOME ⭐
  updateUserName();
  
  const today = new Date();
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const dayName = days[today.getDay()];
  
  const todayCourses = userCourses.filter(c => c.day === dayName);
  const el = document.getElementById('todaySchedule');
  
  el.innerHTML = todayCourses.length ? 
    todayCourses.map(c => `
      <div class="p-3 border rounded mb-2 bg-light-orange/20">
        <b class="text-dark-purple">${escape(c.name)}</b>
        <div class="text-sm text-gray-600 mt-1">${escape(c.lecturer)} — ${escape(c.room)}</div>
        <div class="text-xs text-gray-500 mt-1">${escape(c.start_time)} - ${escape(c.end_time)}</div>
      </div>
    `).join('') : 
    '<p class="text-gray-500 italic">Tidak ada jadwal hari ini</p>';

  const upcomingTasks = userTasks
    .filter(t => !t.completed)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 5);

  document.getElementById('upcomingTasks').innerHTML = upcomingTasks.length ? 
    upcomingTasks.map(t => `
      <div class="p-3 border rounded mb-2 bg-pastel-purple/20">
        <b class="text-dark-purple">${escape(t.title)}</b>
        <div class="text-sm text-gray-600 mt-1">${escape(t.course_name || 'Tidak ada mata kuliah')}</div>
        <div class="text-xs text-strong-orange font-medium mt-1">
          Deadline: ${new Date(t.deadline).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })}
        </div>
      </div>
    `).join('') : 
    '<p class="text-gray-500 italic">Tidak ada tugas mendatang</p>';
}

// Courses functions
async function renderCourses() {
  const grid = document.getElementById('coursesGrid');
  
  if (!userCourses || userCourses.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full bg-white p-8 rounded-lg shadow-lg text-center">
        <p class="text-gray-500 mb-4">Belum ada mata kuliah</p>
        <button class="bg-strong-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-600 transition" onclick="openAddCourse()">
          + Tambah Mata Kuliah Pertama
        </button>
      </div>
    `;
    return;
  }

  grid.innerHTML = userCourses.map(c => `
    <div class="bg-white p-5 rounded-lg shadow-lg border border-pastel-purple/30">
      <div class="flex justify-between items-start">
        <div class="flex-1">
          <h3 class="font-bold text-lg text-dark-purple">${escape(c.name)}</h3>
          <div class="text-sm text-gray-600 mt-1">
            <span class="font-medium">${escape(c.lecturer)}</span> • ${escape(c.room)}
          </div>
          <div class="flex items-center mt-3">
            <span class="bg-pastel-purple text-dark-purple px-3 py-1 rounded-full text-xs font-medium">
              ${escape(c.day)}
            </span>
            <span class="ml-2 text-sm text-gray-700">
              ${escape(c.start_time)} - ${escape(c.end_time)}
            </span>
          </div>
        </div>
        <div class="flex flex-col gap-2 ml-4">
          <button class="text-sm text-blue-600 hover:text-blue-800" onclick="openEditCourse(${c.id})">Edit</button>
          <button class="text-sm text-red-500 hover:text-red-700" onclick="deleteCourse(${c.id})">Hapus</button>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-gray-100">
        <button class="bg-pastel-purple text-dark-purple px-4 py-2 rounded-lg text-sm font-medium hover:bg-dark-purple hover:text-white transition" onclick="openNotes(${c.id})">
          📝 Catatan
        </button>
      </div>
    </div>
  `).join('');
}

function openAddCourse() {
  showModal(`
    <h3 class="text-lg font-semibold mb-4 text-dark-purple">➕ Tambah Mata Kuliah</h3>
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Nama Mata Kuliah</label>
        <input id="mc_name" class="w-full p-3 border rounded-lg" placeholder="Contoh: Pemrograman Web">
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Dosen Pengampu</label>
        <input id="mc_lect" class="w-full p-3 border rounded-lg" placeholder="Nama dosen">
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Ruangan</label>
        <input id="mc_room" class="w-full p-3 border rounded-lg" placeholder="Contoh: Lab. Komputer 1">
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Hari</label>
        <select id="mc_day" class="w-full p-3 border rounded-lg">
          <option value="Senin">Senin</option>
          <option value="Selasa">Selasa</option>
          <option value="Rabu">Rabu</option>
          <option value="Kamis">Kamis</option>
          <option value="Jumat">Jumat</option>
          <option value="Sabtu">Sabtu</option>
          <option value="Minggu">Minggu</option>
        </select>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Waktu Mulai</label>
          <input id="mc_start" type="time" class="w-full p-3 border rounded-lg">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Waktu Selesai</label>
          <input id="mc_end" type="time" class="w-full p-3 border rounded-lg">
        </div>
      </div>
      <div class="flex gap-3 mt-6">
        <button class="flex-1 bg-strong-orange text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition" onclick="saveNewCourse()">
          Simpan
        </button>
        <button class="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200 transition" onclick="closeModal()">
          Batal
        </button>
      </div>
    </div>
  `);
}

async function saveNewCourse() {
  const name = document.getElementById('mc_name').value.trim();
  const lecturer = document.getElementById('mc_lect').value.trim();
  const room = document.getElementById('mc_room').value.trim();
  const day = document.getElementById('mc_day').value;
  const startTime = document.getElementById('mc_start').value;
  const endTime = document.getElementById('mc_end').value;

  if (!name || !lecturer || !room || !startTime || !endTime) {
    alert('Semua field harus diisi');
    return;
  }

  try {
    await apiCall('courses.php', {
      method: 'POST',
      body: JSON.stringify({
        userId: currentUser.id,
        name,
        lecturer,
        room,
        day,
        startTime,
        endTime
      })
    });

    await loadUserData();
    closeModal();
    renderCourses();
    renderSchedule();
  } catch (error) {
    // Error already handled in apiCall
  }
}

async function openEditCourse(id) {
  const course = userCourses.find(c => c.id === id);
  if (!course) return;

  const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  const dayOptions = days.map(day => 
    `<option value="${day}" ${course.day === day ? 'selected' : ''}>${day}</option>`
  ).join('');

  showModal(`
    <h3 class="text-lg font-semibold mb-4 text-dark-purple">✏️ Edit Mata Kuliah</h3>
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Nama Mata Kuliah</label>
        <input id="mc_name" class="w-full p-3 border rounded-lg" value="${escape(course.name)}">
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Dosen Pengampu</label>
        <input id="mc_lect" class="w-full p-3 border rounded-lg" value="${escape(course.lecturer)}">
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Ruangan</label>
        <input id="mc_room" class="w-full p-3 border rounded-lg" value="${escape(course.room)}">
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Hari</label>
        <select id="mc_day" class="w-full p-3 border rounded-lg">
          ${dayOptions}
        </select>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Waktu Mulai</label>
          <input id="mc_start" type="time" class="w-full p-3 border rounded-lg" value="${course.start_time}">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Waktu Selesai</label>
          <input id="mc_end" type="time" class="w-full p-3 border rounded-lg" value="${course.end_time}">
        </div>
      </div>
      <div class="flex gap-3 mt-6">
        <button class="flex-1 bg-strong-orange text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition" onclick="saveEditedCourse(${course.id})">
          Simpan Perubahan
        </button>
        <button class="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200 transition" onclick="closeModal()">
          Batal
        </button>
      </div>
    </div>
  `);
}

async function saveEditedCourse(id) {
  const name = document.getElementById('mc_name').value.trim();
  const lecturer = document.getElementById('mc_lect').value.trim();
  const room = document.getElementById('mc_room').value.trim();
  const day = document.getElementById('mc_day').value;
  const startTime = document.getElementById('mc_start').value;
  const endTime = document.getElementById('mc_end').value;

  if (!name || !lecturer || !room || !startTime || !endTime) {
    alert('Semua field harus diisi');
    return;
  }

  try {
    await apiCall(`courses.php?id=${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        name,
        lecturer,
        room,
        day,
        startTime,
        endTime
      })
    });

    await loadUserData();
    closeModal();
    renderCourses();
    renderSchedule();
  } catch (error) {
    // Error already handled in apiCall
  }
}

async function deleteCourse(id) {
  if (!confirm('Yakin ingin menghapus mata kuliah ini?')) return;

  try {
    await apiCall(`courses.php?id=${id}`, { method: 'DELETE' });
    await loadUserData();
    renderCourses();
    renderSchedule();
  } catch (error) {
    // Error already handled in apiCall
  }
}

function openNotes(courseId) {
  const course = userCourses.find(c => c.id === courseId);
  if (!course) return;

  const weekOptions = Array.from({ length: 16 }, (_, i) => 
    `<option value="${i + 1}">Minggu ${i + 1}</option>`
  ).join('');

  let notes = course.notes || {};

  showModal(`
    <h3 class="text-lg font-semibold mb-4 text-dark-purple">📝 Catatan - ${escape(course.name)}</h3>
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Pilih Minggu</label>
        <select id="noteWeek" class="w-full p-3 border rounded-lg">
          ${weekOptions}
        </select>
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Catatan</label>
        <textarea id="noteText" rows="8" class="w-full p-3 border rounded-lg">${escape(notes['1'] || '')}</textarea>
      </div>
      <div class="flex gap-3 mt-4">
        <button class="flex-1 bg-strong-orange text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition" onclick="saveNotes(${courseId})">
          💾 Simpan Catatan
        </button>
        <button class="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200 transition" onclick="closeModal()">
          Tutup
        </button>
      </div>
    </div>
  `);

  document.getElementById('noteWeek').addEventListener('change', function() {
    const week = this.value;
    const currentNotes = notes[week] || '';
    document.getElementById('noteText').value = currentNotes;
  });
}

async function saveNotes(courseId) {
  const week = document.getElementById('noteWeek').value;
  const text = document.getElementById('noteText').value;

  try {
    const course = userCourses.find(c => c.id === courseId);
    let notes = course.notes || {};
    
    notes[week] = text;
    
    await apiCall(`courses.php?id=${courseId}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: course.name,
        lecturer: course.lecturer,
        room: course.room,
        day: course.day,
        startTime: course.start_time,
        endTime: course.end_time,
        notes: notes
      })
    });

    await loadUserData();
    alert('✅ Catatan berhasil disimpan');
    closeModal();
  } catch (error) {
    // Error already handled in apiCall
  }
}

// Schedule functions - Versi simple dengan warna tetap
function renderSchedule() {
  const container = document.getElementById('scheduleGrid');
  const courses = userCourses || [];
  
  // Warna tetap untuk tiap hari
  const dayColors = {
    'Senin': { bg: '#FFEBEE', border: '#F44336', header: '#F44336' },
    'Selasa': { bg: '#E3F2FD', border: '#2196F3', header: '#2196F3' },
    'Rabu': { bg: '#F1F8E9', border: '#8BC34A', header: '#8BC34A' },
    'Kamis': { bg: '#F3E5F5', border: '#9C27B0', header: '#9C27B0' },
    'Jumat': { bg: '#FFF8E1', border: '#FFC107', header: '#FFC107' },
    'Sabtu': { bg: '#E0F2F1', border: '#009688', header: '#009688' }
  };
  
  const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  
  let html = `<div class="grid grid-cols-6 gap-4">`;
  
  days.forEach(day => {
    const colors = dayColors[day] || { bg: '#F5F5F5', border: '#9E9E9E', header: '#616161' };
    const dayCourses = courses.filter(c => c.day === day);
    dayCourses.sort((a, b) => a.start_time.localeCompare(b.start_time));
    
    html += `
      <div class="rounded-lg overflow-hidden shadow-lg">
        <div class="text-white p-3 text-center font-bold" style="background-color: ${colors.header}">
          ${day}
        </div>
        <div class="p-3 min-h-[400px]" style="background-color: ${colors.bg}">
    `;
    
    if (dayCourses.length > 0) {
      dayCourses.forEach(course => {
        html += `
          <div class="bg-white p-3 rounded-lg mb-3 border" style="border-color: ${colors.border}">
            <div class="font-bold text-dark-purple text-sm">${escape(course.name)}</div>
            <div class="text-xs text-gray-600 mt-1">${escape(course.room)}</div>
            <div class="text-xs font-semibold text-strong-orange mt-2">
              ${course.start_time} - ${course.end_time}
            </div>
          </div>
        `;
      });
    } else {
      html += `
        <div class="text-center text-gray-500 py-10">
          <div class="text-3xl mb-2">📚</div>
          <div class="text-sm">Tidak ada jadwal</div>
        </div>
      `;
    }
    
    html += `
        </div>
      </div>
    `;
  });
  
  html += `</div>`;
  container.innerHTML = html;
}

// Tasks functions
async function renderTasks() {
  const container = document.getElementById('tasksContainer');
  
  if (!userTasks || userTasks.length === 0) {
    container.innerHTML = `
      <div class="bg-white p-8 rounded-lg shadow-lg text-center">
        <p class="text-gray-500 mb-4">Belum ada tugas yang ditambahkan</p>
        <button class="bg-strong-orange text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-600 transition" onclick="openAddTask()">
          + Tambah Tugas Pertama
        </button>
      </div>
    `;
    return;
  }

  const incomplete = userTasks.filter(t => !t.completed)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  const complete = userTasks.filter(t => t.completed)
    .sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at));

  const allTasks = [...incomplete, ...complete];

  container.innerHTML = allTasks.map(t => `
    <div class="bg-white p-5 rounded-lg shadow-lg border-l-4 ${t.completed ? 'border-l-green-500' : 'border-l-strong-orange'}">
      <div class="flex items-start justify-between">
        <div class="flex gap-4 items-start flex-1">
          <input type="checkbox" ${t.completed ? 'checked' : ''} 
                 onchange="toggleTask(${t.id})" 
                 class="mt-1 w-5 h-5 text-strong-orange rounded focus:ring-strong-orange">
          <div class="flex-1">
            <h4 class="font-bold text-lg ${t.completed ? 'line-through text-gray-400' : 'text-dark-purple'}">
              ${escape(t.title)}
            </h4>
            <div class="flex items-center gap-3 mt-2">
              ${t.course_name ? `
                <span class="bg-pastel-purple text-dark-purple px-3 py-1 rounded-full text-xs">
                  ${escape(t.course_name)}
                </span>
              ` : ''}
              <span class="text-sm text-gray-600">
                📅 ${new Date(t.deadline).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}
              </span>
            </div>
            ${t.description ? `
              <p class="text-gray-700 mt-3 bg-gray-50 p-3 rounded">${escape(t.description)}</p>
            ` : ''}
          </div>
        </div>
        <div class="flex flex-col gap-2 ml-4">
          <button class="text-sm text-red-500 hover:text-red-700" onclick="deleteTask(${t.id})">
            Hapus
          </button>
        </div>
      </div>
      ${t.completed ? `
        <div class="mt-3 pt-3 border-t border-gray-100 text-xs text-green-600">
          ✅ Selesai pada ${new Date(t.completed_at).toLocaleDateString('id-ID')}
        </div>
      ` : ''}
    </div>
  `).join('');
}

function openAddTask() {
  const options = userCourses.map(c => 
    `<option value="${c.id}">${escape(c.name)}</option>`
  ).join('');

  showModal(`
    <h3 class="text-lg font-semibold mb-4 text-dark-purple">➕ Tambah Tugas Baru</h3>
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Judul Tugas</label>
        <input id="task_title" class="w-full p-3 border rounded-lg" placeholder="Contoh: Laporan Praktikum">
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Mata Kuliah (Opsional)</label>
        <select id="task_course" class="w-full p-3 border rounded-lg">
          <option value="">-- Pilih Mata Kuliah --</option>
          ${options}
        </select>
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
        <input id="task_deadline" type="date" class="w-full p-3 border rounded-lg">
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Deskripsi (Opsional)</label>
        <textarea id="task_desc" rows="4" class="w-full p-3 border rounded-lg" 
                  placeholder="Detail tugas, instruksi, atau catatan..."></textarea>
      </div>
      <div class="flex gap-3 mt-6">
        <button class="flex-1 bg-strong-orange text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition" onclick="saveNewTask()">
          Simpan Tugas
        </button>
        <button class="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200 transition" onclick="closeModal()">
          Batal
        </button>
      </div>
    </div>
  `);
}

async function saveNewTask() {
  const title = document.getElementById('task_title').value.trim();
  const courseId = document.getElementById('task_course').value;
  const deadline = document.getElementById('task_deadline').value;
  const description = document.getElementById('task_desc').value.trim();

  if (!title || !deadline) {
    alert('Judul dan deadline wajib diisi');
    return;
  }

  const course = userCourses.find(c => c.id == courseId);
  const courseName = course ? course.name : '';

  try {
    await apiCall('tasks.php', {
      method: 'POST',
      body: JSON.stringify({
        userId: currentUser.id,
        title,
        courseId: courseId || null,
        courseName,
        deadline,
        description
      })
    });

    await loadUserData();
    closeModal();
    renderTasks();
    updateToday();
  } catch (error) {
    // Error already handled in apiCall
  }
}

async function toggleTask(id) {
  try {
    await apiCall(`tasks.php?id=${id}&action=toggle`, { method: 'PUT' });
    await loadUserData();
    renderTasks();
    updateToday();
  } catch (error) {
    // Error already handled in apiCall
  }
}

async function deleteTask(id) {
  if (!confirm('Yakin ingin menghapus tugas ini?')) return;

  try {
    await apiCall(`tasks.php?id=${id}`, { method: 'DELETE' });
    await loadUserData();
    renderTasks();
    updateToday();
  } catch (error) {
    // Error already handled in apiCall
  }
}

// Modal functions
function showModal(html) {
  document.getElementById('modalBox').innerHTML = html;
  const backdrop = document.getElementById('modalBackdrop');
  backdrop.classList.remove('hidden');
  backdrop.classList.add('flex');
}

function closeModal() {
  const backdrop = document.getElementById('modalBackdrop');
  backdrop.classList.add('hidden');
  backdrop.classList.remove('flex');
  document.getElementById('modalBox').innerHTML = '';
}

// Utility functions
function escape(html) {
  if (html == null) return '';
  return String(html)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
  // Check if user is logged in
  const savedUser = localStorage.getItem('currentUser');
  if (savedUser) {
    try {
      currentUser = JSON.parse(savedUser);
      console.log('🔄 User ditemukan di localStorage:', currentUser);
      enterApp();
    } catch (e) {
      console.error('Error parsing saved user:', e);
      localStorage.removeItem('currentUser');
    }
  }
  
  // Close modal when clicking backdrop
  document.getElementById('modalBackdrop').addEventListener('click', function(e) {
    if (e.target === this) {
      closeModal();
    }
  });
  
  // ⭐ TEST: Coba update manual setelah 2 detik
  setTimeout(() => {
    const testEl = document.getElementById('currentName');
    if (testEl) {
      console.log('🧪 Test: Element ditemukan');
      // Jika belum ada user login, set default
      if (!currentUser) {
        testEl.textContent = 'Silakan Login';
        testEl.style.color = 'gray';
      }
    }
  }, 2000);
});