// --- ESTADO ---
let tasks = JSON.parse(localStorage.getItem('pro_tasks_v3')) || {};
let currentDate = new Date();

// Inicializar Modales de Bootstrap
const taskModal = new bootstrap.Modal(document.getElementById('taskModal'));
const notifModal = new bootstrap.Modal(document.getElementById('notifModal'));
const settingsModal = new bootstrap.Modal(document.getElementById('settingsModal'));

document.addEventListener('DOMContentLoaded', () => {
    renderCalendar();
    updateDashboard();
    initWeather();
    renderTodaySummary();
});

// --- RENDERIZAR CALENDARIO ---
function renderCalendar() {
    const grid = document.getElementById('calendarGrid');
    const monthLabel = document.getElementById('monthName');
    if(!grid || !monthLabel) return; 

    grid.innerHTML = '';
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    monthLabel.innerText = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(currentDate);

    // Ajuste para que Lunes sea el primer día (0) y Domingo el último (6)
    let firstDayIndex = new Date(year, month, 1).getDay(); 
    let startingPoint = (firstDayIndex === 0) ? 6 : firstDayIndex - 1;

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // 1. Celdas vacías (Gris claro)
    for (let i = 0; i < startingPoint; i++) {
        const emptyCell = document.createElement('div');
        emptyCell.style.cssText = "min-height:100px; background:#f8f9fa; border-right:1px solid #eee; border-bottom:1px solid #eee;";
        grid.appendChild(emptyCell);
    }

    // 2. Celdas con días
    const todayStr = new Date().toISOString().split('T')[0];
    for (let d = 1; d <= daysInMonth; d++) {
        const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const isToday = dateKey === todayStr;
        
        const dayCell = document.createElement('div');
        dayCell.className = `day-cell ${isToday ? 'today' : ''}`;
        dayCell.style.cssText = "min-height:100px; border-right:1px solid #eee; border-bottom:1px solid #eee; padding:5px; transition: 0.2s; cursor: pointer;";
        dayCell.onclick = () => openAddModal(dateKey);

        const dayTasks = tasks[dateKey] || [];
        const taskHtml = dayTasks.map(t => `
            <div class="task-badge" style="background:var(--priority-${t.priority}); margin-bottom:2px; padding:2px 4px; border-radius:3px; color:white; font-size:10px;">
                ${t.texto}
            </div>
        `).join('');

        dayCell.innerHTML = `<span style="font-size:12px;">${d}</span><div class="mt-1">${taskHtml}</div>`;
        grid.appendChild(dayCell);
    }
}

// --- FUNCIONES DE TAREAS ---
function openAddModal(date = "") {
    document.getElementById('taskModalTitle').innerText = "Añadir Tarea";
    document.getElementById('editTaskId').value = "";
    document.getElementById('taskText').value = "";
    document.getElementById('taskDate').value = date || new Date().toISOString().split('T')[0];
    taskModal.show();
}

function handleTaskSave() {
    const id = document.getElementById('editTaskId').value;
    const texto = document.getElementById('taskText').value;
    const fecha = document.getElementById('taskDate').value;
    const priority = document.getElementById('taskPriority').value;
    const desc = document.getElementById('taskDesc').value;

    if (!texto || !fecha) return alert("Falta título o fecha");

    // Si es edición, primero borramos la vieja
    if (id) {
        deleteTaskById(id);
    }

    if (!tasks[fecha]) tasks[fecha] = [];
    tasks[fecha].push({ id: Date.now().toString(), texto, priority, desc, done: false });
    
    saveAndRefresh();
    taskModal.hide();
}

function deleteTaskById(id) {
    Object.keys(tasks).forEach(date => {
        tasks[date] = tasks[date].filter(t => t.id !== id);
    });
}

function saveAndRefresh() {
    localStorage.setItem('pro_tasks_v3', JSON.stringify(tasks));
    renderCalendar();
    renderTodaySummary();
    updateDashboard();
}

// --- BOTONES LATERALES ---
function openGlobalEdit() {
    alert("Haz click en una tarea del resumen para editarla (Simulado para JS Puro)");
}

function openGlobalDelete() {
    if(confirm("¿Quieres borrar todas las tareas de hoy?")) {
        const today = new Date().toISOString().split('T')[0];
        tasks[today] = [];
        saveAndRefresh();
    }
}

// --- MODALES NAVBAR ---
function openNotifications() {
    const list = document.getElementById('notifList');
    list.innerHTML = "";
    let count = 0;
    Object.keys(tasks).forEach(date => {
        tasks[date].forEach(t => {
            if(!t.done && t.priority == "3") {
                list.innerHTML += `<div class="p-2 border-bottom small">🔥 <b>URGENTE:</b> ${t.texto}</div>`;
                count++;
            }
        });
    });
    if(count === 0) list.innerHTML = "<p class='p-3 mb-0 small'>No hay tareas críticas.</p>";
    notifModal.show();
}

function openSettings() {
    settingsModal.show();
}

function updateTheme(color) {
    document.documentElement.style.setProperty('--primary-color', color);
    document.body.style.backgroundColor = color + "10"; // Color muy suave de fondo
}

// --- CLIMA Y ANIME.JS ---
function initWeather() {
    const icon = document.getElementById('weatherIcon');
    const hour = new Date().getHours();
    
    if (hour > 6 && hour < 18) {
        icon.innerHTML = '<i class="fas fa-sun text-warning"></i>';
    } else {
        icon.innerHTML = '<i class="fas fa-moon text-primary"></i>';
    }

    // Animación con Anime.js
    anime({
        targets: '#weatherIcon',
        translateY: [-5, 5],
        direction: 'alternate',
        loop: true,
        duration: 2000,
        easing: 'easeInOutQuad'
    });
}

// --- UTILIDADES ---
function changeMonth(step) {
    currentDate.setMonth(currentDate.getMonth() + step);
    renderCalendar();
}

function renderTodaySummary() {
    const list = document.getElementById('todaySummaryList');
    const today = new Date().toISOString().split('T')[0];
    const todayTasks = tasks[today] || [];
    list.innerHTML = todayTasks.length ? "" : "<small class='text-muted'>Sin tareas</small>";

    todayTasks.forEach((t) => {
        list.innerHTML += `
            <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="${t.done ? 'text-decoration-line-through' : ''}">${t.texto}</span>
                <button class="btn btn-sm btn-light" onclick="toggleDone('${t.id}')">ok</button>
            </div>`;
    });
}

function toggleDone(id) {
    Object.keys(tasks).forEach(date => {
        tasks[date].forEach(t => { if(t.id === id) t.done = !t.done });
    });
    saveAndRefresh();
}

function updateDashboard() {
    const today = new Date().toISOString().split('T')[0];
    const t = tasks[today] || [];
    const done = t.filter(x => x.done).length;
    const pct = t.length ? Math.round((done / t.length) * 100) : 0;
    document.getElementById('statsToday').innerText = done;
    document.getElementById('progressBar').style.width = pct + "%";
    document.getElementById('productivityStatus').innerText = pct > 50 ? "¡Vas bien!" : "A darle...";
}