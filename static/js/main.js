// Main Logic for CampusFlow

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Global Map
    initMap();

    // 2. Load Tasks if on Dashboard or Task Page
    if (document.getElementById('task-list')) loadTasks('task-list');
    if (document.getElementById('all-tasks-list')) loadTasks('all-tasks-list');

    // 3. Handle Task Form
    const taskForm = document.getElementById('task-form');
    if (taskForm) {
        taskForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                title: document.getElementById('title').value,
                credits: document.getElementById('credits').value,
                deadline: document.getElementById('deadline').value
            };
            await fetch('/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            window.location.href = '/';
        });
    }

    // 4. Pomodoro Timer
    initTimer();
});

// --- Map Simulation ---
function initMap() {
    const map = document.getElementById('global-map');
    if (!map) return;

    for (let i = 0; i < 50; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.setProperty('--duration', (Math.random() * 3 + 1) + 's');
        map.appendChild(star);
    }
}

// --- Task Loading ---
async function loadTasks(containerId) {
    const container = document.getElementById(containerId);
    try {
        const resp = await fetch('/api/tasks');
        const tasks = await resp.json();
        
        if (tasks.length === 0) {
            container.innerHTML = '<p style="color: var(--text-dim)">目前沒有待辦事項。</p>';
            return;
        }

        container.innerHTML = tasks.map(t => `
            <div class="task-item">
                <div>
                    <strong>${t.title}</strong><br>
                    <small style="color: var(--text-dim)">截止日: ${t.deadline} | 學分: ${t.credits}</small>
                </div>
                <div class="priority-badge">優先級: ${t.priority}</div>
            </div>
        `).join('');
    } catch (err) {
        console.error('Failed to load tasks', err);
    }
}

// --- Timer Logic ---
function initTimer() {
    const timerDisplay = document.getElementById('timer');
    const startBtn = document.getElementById('start-btn');
    const resetBtn = document.getElementById('reset-btn');
    const avatarBox = document.getElementById('avatar-box');
    const evolveMsg = document.getElementById('evolve-msg');
    
    if (!timerDisplay) return;

    let timeLeft = 25 * 60; // 25 minutes
    let timerId = null;

    function updateDisplay() {
        const mins = Math.floor(timeLeft / 60);
        const secs = timeLeft % 60;
        timerDisplay.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    startBtn.addEventListener('click', () => {
        if (timerId) {
            clearInterval(timerId);
            timerId = null;
            startBtn.textContent = '開始專注';
            avatarBox.classList.remove('glow');
        } else {
            startBtn.textContent = '暫停';
            avatarBox.classList.add('glow');
            timerId = setInterval(() => {
                timeLeft--;
                updateDisplay();
                
                // Show evolution msg if it was a long session simulation
                // For demo, we'll show it after 10 seconds of clicking start
                if (timeLeft < (25 * 60 - 10)) {
                   evolveMsg.style.display = 'block';
                }

                if (timeLeft <= 0) {
                    clearInterval(timerId);
                    showFortune();
                }
            }, 1000);
        }
    });

    resetBtn.addEventListener('click', () => {
        clearInterval(timerId);
        timerId = null;
        timeLeft = 25 * 60;
        updateDisplay();
        startBtn.textContent = '開始專注';
        avatarBox.classList.remove('glow');
        evolveMsg.style.display = 'none';
    });
}

async function showFortune() {
    const resp = await fetch('/api/fortune');
    const data = await resp.json();
    const modal = document.getElementById('omen-modal');
    const result = document.getElementById('omen-result');
    
    result.textContent = data.fortune;
    modal.style.display = 'block';
}
