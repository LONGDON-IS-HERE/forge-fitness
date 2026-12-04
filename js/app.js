const WORKOUT_CATALOG = [
  {
    id: "arms",
    name: "ARMS",
    focus: "Biceps · Triceps · Forearms",
    image: "assets/arms.jpeg",
    exercises: ["Close-Grip Push-ups — 4 x 12", "Bicep Curls — 3 x 12", "Overhead Tricep Extension — 3 x 15"]
  },
  {
    id: "chest",
    name: "CHEST",
    focus: "Upper Chest · Mid Chest · Push Power",
    image: "assets/chest.jpeg",
    exercises: ["Push-ups — 4 x 15", "Incline Push-ups — 3 x 12", "Chest Dips — 3 x 12"]
  },
  {
    id: "shoulders-back",
    name: "SHOULDERS & BACK",
    focus: "Delts · Lats · Upper Back · Posture",
    image: "assets/shoulders-back.jpeg",
    exercises: ["Pike Shoulder Press — 4 x 10", "Pull-ups / Inverted Rows — 4 x 8", "Lateral Raises — 3 x 15"]
  },
  {
    id: "legs",
    name: "LEGS",
    focus: "Quads · Hamstrings · Glutes · Calves",
    image: "assets/legs.jpeg",
    exercises: ["Bodyweight Squats — 4 x 20", "Reverse Lunges — 3 x 12 each", "Glute Bridges — 3 x 15"]
  },
  {
    id: "full-body",
    name: "FULL BODY WORKOUT",
    focus: "Total Strength · Conditioning · Core",
    image: "assets/full-body.jpeg",
    exercises: ["Burpees / Squat Thrusts — 3 x 10", "Push-ups — 3 x 15", "Mountain Climbers — 3 x 30 sec"]
  }
];

const workoutsValueEl = document.getElementById("workouts-value");
const distanceValueEl = document.getElementById("distance-value");
const trainingTitleEl = document.getElementById("training-title");
const trainingFocusEl = document.getElementById("training-focus");

const startWorkoutBtn = document.getElementById("start-workout-btn");
const workoutCardsGridEl = document.getElementById("workout-cards-grid");

const activeWorkoutTitleEl = document.getElementById("active-workout-title");
const activeWorkoutFocusEl = document.getElementById("active-workout-focus");
const sessionMovesListEl = document.getElementById("session-moves-list");
const distanceInputEl = document.getElementById("distance-input");
const backToTrainingBtn = document.getElementById("back-to-training-btn");
const completeWorkoutBtn = document.getElementById("complete-workout-btn");

const progressTotalSessionsEl = document.getElementById("progress-total-sessions");
const progressTotalDistanceEl = document.getElementById("progress-total-distance");
const filterChips = document.querySelectorAll(".filter-chip");
const historyListEl = document.getElementById("history-list");

const profileDisplayNameEl = document.getElementById("profile-display-name");
const profileGoalSummaryEl = document.getElementById("profile-goal-summary");
const profileFormEl = document.getElementById("profile-form");
const profileNameInputEl = document.getElementById("profile-name-input");
const profileGoalInputEl = document.getElementById("profile-goal-input");
const resetDataBtn = document.getElementById("reset-data-btn");

const tabViews = document.querySelectorAll(".tab-view");
const navItems = document.querySelectorAll(".nav-item");

let activeHistoryFilter = "all";

let appState = JSON.parse(localStorage.getItem("forge_app_state_v1")) || {
  workouts: 0,
  distanceKm: 0.0,
  selectedWorkoutId: "chest",
  history: [],
  profile: {
    name: "FORGE ATHLETE",
    weeklyGoal: 4
  }
};

if (!appState.profile) {
  appState.profile = { name: "FORGE ATHLETE", weeklyGoal: 4 };
}

function saveState() {
  localStorage.setItem("forge_app_state_v1", JSON.stringify(appState));
}

function setActiveTab(tabName) {
  tabViews.forEach((view) => view.classList.remove("active"));
  const target = document.getElementById(`tab-${tabName}`);
  if (target) {
    target.classList.add("active");
  }

  const navTab = tabName === "session" ? "training" : tabName;
  navItems.forEach((item) => {
    item.classList.toggle("active", item.dataset.tab === navTab);
  });
}

function openWorkoutSession(workoutId) {
  const workout = WORKOUT_CATALOG.find((item) => item.id === workoutId) || WORKOUT_CATALOG[0];
  appState.selectedWorkoutId = workout.id;
  saveState();

  activeWorkoutTitleEl.textContent = workout.name;
  activeWorkoutFocusEl.textContent = workout.focus;
  distanceInputEl.value = "";

  sessionMovesListEl.innerHTML = workout.exercises
    .map(
      (ex) => `
      <li>
        <input type="checkbox" />
        <span>${ex}</span>
      </li>`
    )
    .join("");

  setActiveTab("session");
}

function renderWorkoutCards() {
  workoutCardsGridEl.innerHTML = WORKOUT_CATALOG.map(
    (w) => `
    <button class="workout-pick-card" data-workout-id="${w.id}" type="button">
      <img class="workout-pick-thumb" src="${w.image}" alt="${w.name}" />
      <div class="workout-pick-info">
        <div class="workout-pick-name">${w.name}</div>
        <div class="workout-pick-meta">${w.focus}</div>
      </div>
      <span class="workout-pick-action">SELECT</span>
    </button>`
  ).join("");
}

function renderApp() {
  const featured =
    WORKOUT_CATALOG.find((item) => item.id === appState.selectedWorkoutId) || WORKOUT_CATALOG[1];

  workoutsValueEl.textContent = String(appState.workouts).padStart(2, "0");
  distanceValueEl.textContent = `${appState.distanceKm.toFixed(1)} km`;
  trainingTitleEl.textContent = featured.name;
  trainingFocusEl.textContent = featured.focus;

  progressTotalSessionsEl.textContent = String(appState.workouts).padStart(2, "0");
  progressTotalDistanceEl.textContent = `${appState.distanceKm.toFixed(1)} km`;

  profileDisplayNameEl.textContent = (appState.profile.name || "FORGE ATHLETE").toUpperCase();
  const goalCount = Number(appState.profile.weeklyGoal) || 4;
  profileGoalSummaryEl.textContent = `Weekly Target: ${goalCount} ${goalCount === 1 ? "workout" : "workouts"} · ${appState.distanceKm.toFixed(1)} km logged`;

  if (document.activeElement !== profileNameInputEl) {
    profileNameInputEl.value = appState.profile.name || "";
  }
  if (document.activeElement !== profileGoalInputEl) {
    profileGoalInputEl.value = goalCount;
  }

  const filteredHistory = appState.history.filter((entry) => {
    if (activeHistoryFilter === "cardio") return entry.distance > 0;
    if (activeHistoryFilter === "strength") return entry.distance === 0;
    return true;
  });

  if (filteredHistory.length === 0) {
    historyListEl.innerHTML = `<li class="empty-msg">No workouts match this view yet.</li>`;
  } else {
    historyListEl.innerHTML = filteredHistory
      .map((entry) => {
        const originalIdx = appState.history.indexOf(entry);
        return `
          <li class="history-item">
            <div>
              <div class="history-title">${entry.name}</div>
              <div class="history-meta">${entry.date}</div>
            </div>
            <div class="history-right">
              ${entry.distance > 0 ? `<span class="km-tag">${entry.distance.toFixed(1)} km</span>` : ""}
              <button
                class="delete-history-btn"
                data-history-idx="${originalIdx}"
                title="Remove entry"
                type="button"
              >&times;</button>
            </div>
          </li>
        `;
      })
      .join("");
  }

  renderWorkoutCards();
}

startWorkoutBtn.addEventListener("click", () => {
  setActiveTab("training");
});

workoutCardsGridEl.addEventListener("click", (e) => {
  const card = e.target.closest("[data-workout-id]");
  if (!card) return;
  openWorkoutSession(card.dataset.workoutId);
});

backToTrainingBtn.addEventListener("click", () => {
  setActiveTab("training");
});

completeWorkoutBtn.addEventListener("click", () => {
  const workout =
    WORKOUT_CATALOG.find((item) => item.id === appState.selectedWorkoutId) || WORKOUT_CATALOG[0];
  const loggedKm = parseFloat(distanceInputEl.value) || 0;

  appState.workouts += 1;
  appState.distanceKm += loggedKm;
  appState.history.unshift({
    name: workout.name,
    distance: loggedKm,
    date: new Date().toLocaleDateString()
  });

  saveState();
  renderApp();
  setActiveTab("home");
});

filterChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    activeHistoryFilter = chip.dataset.filter;
    filterChips.forEach((c) => c.classList.toggle("active", c === chip));
    renderApp();
  });
});

historyListEl.addEventListener("click", (e) => {
  const delBtn = e.target.closest("[data-history-idx]");
  if (!delBtn) return;
  const idx = Number(delBtn.dataset.historyIdx);
  const removed = appState.history[idx];
  if (!removed) return;

  appState.history.splice(idx, 1);
  appState.workouts = Math.max(0, appState.workouts - 1);
  appState.distanceKm = Math.max(0, Number((appState.distanceKm - (removed.distance || 0)).toFixed(1)));

  saveState();
  renderApp();
});

profileFormEl.addEventListener("submit", (e) => {
  e.preventDefault();
  const cleanName = profileNameInputEl.value.trim() || "FORGE ATHLETE";
  const parsedGoal = parseInt(profileGoalInputEl.value, 10);
  const cleanGoal = Number.isFinite(parsedGoal) && parsedGoal > 0 ? Math.min(parsedGoal, 14) : 4;

  appState.profile = {
    name: cleanName,
    weeklyGoal: cleanGoal
  };

  saveState();
  renderApp();
});

navItems.forEach((btn) => {
  btn.addEventListener("click", () => {
    setActiveTab(btn.dataset.tab);
  });
});

resetDataBtn.addEventListener("click", () => {
  appState = {
    workouts: 0,
    distanceKm: 0.0,
    selectedWorkoutId: "chest",
    history: [],
    profile: appState.profile || { name: "FORGE ATHLETE", weeklyGoal: 4 }
  };
  saveState();
  renderApp();
});
function toggleThemeMenu() {
  const dropdown = document.getElementById('themeDropdown');
  if (dropdown) dropdown.classList.toggle('open');
}
window.toggleThemeMenu = toggleThemeMenu;

function setTheme(theme) {
  if (theme === 'lime') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.setAttribute('data-theme', theme);
  }
  localStorage.setItem('forge-theme', theme);

  const dropdown = document.getElementById('themeDropdown');
  if (dropdown) dropdown.classList.remove('open');
}
window.setTheme = setTheme;

document.addEventListener('click', (e) => {
  const menu = document.querySelector('.theme-menu');
  const dropdown = document.getElementById('themeDropdown');
  if (menu && dropdown && !menu.contains(e.target)) {
    dropdown.classList.remove('open');
  }
});

// Load saved theme when the app opens
const savedTheme = localStorage.getItem('forge-theme');
if (savedTheme) {
  setTheme(savedTheme);
}

renderApp();
renderApp();