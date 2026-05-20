/* ==========================================================================
   PedalPro JavaScript - Progress Tracking & Navigation
   Les 2 - Vervolgles
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const navButtons = document.querySelectorAll('.nav-btn');
    const stepContents = document.querySelectorAll('.step-content');
    const checkboxes = document.querySelectorAll('.checklist-body input[type="checkbox"]');
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    const resetBtn = document.getElementById('resetBtn');
    const celebrationOverlay = document.getElementById('celebrationOverlay');
    const closeCelebBtn = document.getElementById('closeCelebBtn');
    const inlineLinks = document.querySelectorAll('a.inline-link[data-goto]');

    // Storage key (different from ByteBite so progress is separate)
    const STORAGE_PREFIX = 'pedalpro_';
    const CELEBRATION_KEY = 'pedalpro_celebrated';

    // Group tasks by their step number
    const taskGroups = {};
    checkboxes.forEach(cb => {
        const groupId = cb.closest('.checklist-group').dataset.step;
        if (!taskGroups[groupId]) taskGroups[groupId] = [];
        taskGroups[groupId].push(cb);
    });

    // Navigate to a specific step
    function goToStep(stepNum) {
        navButtons.forEach(b => b.classList.remove('active'));
        stepContents.forEach(c => c.classList.remove('active'));

        const btn = document.querySelector(`.nav-btn[data-step="${stepNum}"]`);
        const content = document.getElementById(`content-${stepNum}`);
        if (btn) btn.classList.add('active');
        if (content) {
            content.classList.add('active');
            if (window.innerWidth <= 1024) {
                content.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    }

    // 1. Navigation Logic
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            goToStep(btn.dataset.step);
        });
    });

    // Inline links inside instructions (e.g., "see theoriekaart")
    inlineLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            goToStep(link.dataset.goto);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });

    // 2. Progress Calculation & LocalStorage
    function updateProgress() {
        const total = checkboxes.length;
        let checkedCount = 0;

        checkboxes.forEach(cb => {
            if (cb.checked) checkedCount++;
            localStorage.setItem(STORAGE_PREFIX + cb.id, cb.checked ? 'true' : 'false');
        });

        const percentage = total > 0 ? Math.round((checkedCount / total) * 100) : 0;
        progressBar.style.width = `${percentage}%`;
        progressText.textContent = `${percentage}% voltooid`;

        // Update sidebar step states
        Object.keys(taskGroups).forEach(stepId => {
            const groupCbs = taskGroups[stepId];
            const allChecked = groupCbs.every(cb => cb.checked);
            const navBtn = document.querySelector(`.nav-btn[data-step="${stepId}"]`);
            const stepNumEl = navBtn ? navBtn.querySelector('.step-num') : null;
            const group = document.querySelector(`.checklist-group[data-step="${stepId}"]`);

            if (navBtn && stepNumEl) {
                if (allChecked) {
                    navBtn.classList.add('completed');
                    stepNumEl.innerHTML = '<i class="fa-solid fa-check"></i>';
                    if (group) group.classList.add('completed');
                } else {
                    navBtn.classList.remove('completed');
                    // Restore original step indicator
                    if (stepId === '1') {
                        stepNumEl.innerHTML = '<i class="fa-solid fa-book-open"></i>';
                    } else {
                        stepNumEl.textContent = stepId;
                    }
                    if (group) group.classList.remove('completed');
                }
            }
        });

        // Trigger celebration at 100%
        if (percentage === 100) {
            const hasCelebrated = localStorage.getItem(CELEBRATION_KEY) === 'true';
            if (!hasCelebrated) showCelebration();
        } else {
            localStorage.setItem(CELEBRATION_KEY, 'false');
        }
    }

    // 3. Celebration & Confetti (orange/blue PedalPro colors)
    function showCelebration() {
        celebrationOverlay.classList.add('active');
        localStorage.setItem(CELEBRATION_KEY, 'true');

        if (typeof confetti === 'function') {
            const pedalColors = ['#1e3a8a', '#3b82f6', '#60a5fa', '#f97316', '#fbbf24', '#ffffff'];
            confetti({
                particleCount: 110,
                spread: 75,
                origin: { x: 0.1, y: 0.6 },
                colors: pedalColors
            });
            confetti({
                particleCount: 110,
                spread: 75,
                origin: { x: 0.9, y: 0.6 },
                colors: pedalColors
            });

            let duration = 3 * 1000;
            let end = Date.now() + duration;
            (function frame() {
                confetti({
                    particleCount: 3,
                    angle: 60,
                    spread: 55,
                    origin: { x: 0 },
                    colors: pedalColors
                });
                confetti({
                    particleCount: 3,
                    angle: 120,
                    spread: 55,
                    origin: { x: 1 },
                    colors: pedalColors
                });
                if (Date.now() < end) requestAnimationFrame(frame);
            }());
        }
    }

    // 4. Close Celebration
    closeCelebBtn.addEventListener('click', () => {
        celebrationOverlay.classList.remove('active');
    });

    celebrationOverlay.addEventListener('click', (e) => {
        if (e.target === celebrationOverlay) {
            celebrationOverlay.classList.remove('active');
        }
    });

    // 5. Checkbox Listeners
    checkboxes.forEach(cb => cb.addEventListener('change', updateProgress));

    // 6. Reset Logic
    resetBtn.addEventListener('click', () => {
        if (confirm('Weet je zeker dat je alle voortgang wilt wissen?')) {
            checkboxes.forEach(cb => {
                cb.checked = false;
                localStorage.removeItem(STORAGE_PREFIX + cb.id);
            });
            localStorage.setItem(CELEBRATION_KEY, 'false');
            updateProgress();
            goToStep('1');
        }
    });

    // 7. Load Initial State
    function loadInitialState() {
        checkboxes.forEach(cb => {
            const savedState = localStorage.getItem(STORAGE_PREFIX + cb.id);
            cb.checked = savedState === 'true';
        });
        updateProgress();
    }

    loadInitialState();
});
