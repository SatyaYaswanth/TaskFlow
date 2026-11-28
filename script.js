const STORAGE_KEY = "taskflow.tasks.v1";

const taskList = document.getElementById("taskList");
const modalBackdrop = document.getElementById("modalBackdrop");
const taskForm = document.getElementById("taskForm");
const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");

let tasks = loadTasks();
let currentView = "all";
let editingTaskId = null;
let toastTimer;

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("Could not read saved tasks:", error);
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createId() {
  return window.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function formatDate(dateString) {
  if (!dateString) return "No due date";
  const date = new Date(`${dateString}T00:00:00`);
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}

function getVisibleTasks() {
  const query = searchInput.value.trim().toLowerCase();
  const priority = priorityFilter.value;

  return tasks.filter(task => {
    const matchesSearch = `${task.title} ${task.description}`.toLowerCase().includes(query);
    const matchesPriority = priority === "all" || task.priority === priority;
    const today = new Date();
    const todayString = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;

    let matchesView = true;
    if (currentView === "today") matchesView = task.dueDate === todayString && task.status !== "completed";
    if (currentView === "upcoming") matchesView = Boolean(task.dueDate) && task.dueDate > todayString && task.status !== "completed";
    if (currentView === "completed") matchesView = task.status === "completed";

    return matchesSearch && matchesPriority && matchesView;
  }).sort((a,b) => {
    const dateA = a.dueDate || "9999-12-31";
    const dateB = b.dueDate || "9999-12-31";
    return dateA.localeCompare(dateB);
  });
}

function renderStats() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.status === "completed").length;
  const inProgress = tasks.filter(task => task.status === "progress").length;
  const rate = total ? Math.round((completed / total) * 100) : 0;

  document.getElementById("totalStat").textContent = total;
  document.getElementById("progressStat").textContent = inProgress;
  document.getElementById("completedStat").textContent = completed;
  document.getElementById("rateStat").textContent = `${rate}%`;
  document.getElementById("allNavCount").textContent = total;
}

function renderTasks() {
  const visibleTasks = getVisibleTasks();
  taskList.innerHTML = "";

  visibleTasks.forEach(task => {
    const row = document.createElement("article");
    row.className = `task-row ${task.status === "completed" ? "is-complete" : ""}`;

    const main = document.createElement("div");
    main.className = "task-main";

    const check = document.createElement("button");
    check.className = `check-btn ${task.status === "completed" ? "checked" : ""}`;
    check.type = "button";
    check.setAttribute("aria-label", task.status === "completed" ? "Mark task incomplete" : "Mark task complete");
    check.textContent = task.status === "completed" ? "✓" : "";
    check.addEventListener("click", () => toggleComplete(task.id));

    const textWrap = document.createElement("div");
    const title = document.createElement("h3");
    title.className = "task-title";
    title.textContent = task.title;
    const description = document.createElement("p");
    description.className = "task-description";
    description.textContent = task.description || "No description added";
    textWrap.append(title, description);
    main.append(check, textWrap);

    const meta = document.createElement("div");
    meta.className = "task-meta";
    const priority = document.createElement("span");
    priority.className = `priority ${task.priority}`;
    priority.textContent = task.priority;
    const status = document.createElement("span");
    status.className = `status-pill ${task.status}`;
    status.textContent = task.status === "todo" ? "To do" : task.status === "progress" ? "In progress" : "Completed";
    meta.append(priority, status);

    const due = document.createElement("span");
    due.className = "due-date";
    due.textContent = formatDate(task.dueDate);

    const actions = document.createElement("div");
    actions.className = "row-actions";
    const edit = document.createElement("button");
    edit.className = "icon-btn";
    edit.type = "button";
    edit.textContent = "✎";
    edit.setAttribute("aria-label", `Edit ${task.title}`);
    edit.addEventListener("click", () => openEditModal(task.id));
    const remove = document.createElement("button");
    remove.className = "icon-btn";
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", `Delete ${task.title}`);
    remove.addEventListener("click", () => deleteTask(task.id));
    actions.append(edit, remove);

    row.append(main, meta, due, actions);
    taskList.append(row);
  });

  document.getElementById("emptyState").classList.toggle("hidden", visibleTasks.length > 0);
  taskList.classList.toggle("hidden", visibleTasks.length === 0);
  renderStats();
}

function refresh() {
  saveTasks();
  renderTasks();
}

function openModal() {
  modalBackdrop.classList.remove("hidden");
  document.getElementById("taskTitle").focus();
}

function closeModal() {
  modalBackdrop.classList.add("hidden");
  taskForm.reset();
  editingTaskId = null;
  document.getElementById("modalTitle").textContent = "Create a task";
  document.getElementById("saveTaskBtn").textContent = "Save task";
}

function openEditModal(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;
  editingTaskId = id;
  document.getElementById("taskTitle").value = task.title;
  document.getElementById("taskDescription").value = task.description;
  document.getElementById("taskDueDate").value = task.dueDate;
  document.getElementById("taskPriority").value = task.priority;
  document.getElementById("taskStatus").value = task.status;
  document.getElementById("modalTitle").textContent = "Edit task";
  document.getElementById("saveTaskBtn").textContent = "Update task";
  openModal();
}

function toggleComplete(id) {
  tasks = tasks.map(task => task.id === id
    ? { ...task, status: task.status === "completed" ? "todo" : "completed" }
    : task);
  refresh();
  showToast("Task status updated");
}

function deleteTask(id) {
  const task = tasks.find(item => item.id === id);
  if (!task || !window.confirm(`Delete "${task.title}"?`)) return;
  tasks = tasks.filter(item => item.id !== id);
  refresh();
  showToast("Task deleted");
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const title = document.getElementById("taskTitle").value.trim();
  if (!title) return;

  const taskData = {
    title,
    description: document.getElementById("taskDescription").value.trim(),
    dueDate: document.getElementById("taskDueDate").value,
    priority: document.getElementById("taskPriority").value,
    status: document.getElementById("taskStatus").value
  };

  if (editingTaskId) {
    tasks = tasks.map(task => task.id === editingTaskId ? { ...task, ...taskData } : task);
    showToast("Task updated successfully");
  } else {
    tasks.unshift({ id: createId(), ...taskData, createdAt: new Date().toISOString() });
    showToast("Task created successfully");
  }
  closeModal();
  refresh();
});

document.getElementById("openAddModal").addEventListener("click", () => { closeModal(); openModal(); });
document.getElementById("emptyAddBtn").addEventListener("click", () => { closeModal(); openModal(); });
document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelModal").addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", event => { if (event.target === modalBackdrop) closeModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape" && !modalBackdrop.classList.contains("hidden")) closeModal(); });
searchInput.addEventListener("input", renderTasks);
priorityFilter.addEventListener("change", renderTasks);

document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => {
    currentView = button.dataset.view;
    document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item === button));
    const labels = { all: "All tasks", today: "Today", upcoming: "Upcoming", completed: "Completed" };
    document.getElementById("pageLabel").textContent = labels[currentView];
    document.getElementById("listHeading").textContent = currentView === "all" ? "My tasks" : labels[currentView];
    document.getElementById("listDescription").textContent = currentView === "all" ? "A clear view of everything on your plate." : `Tasks in your ${labels[currentView].toLowerCase()} view.`;
    renderTasks();
    document.getElementById("sidebar").classList.remove("open");
  });
});

document.getElementById("mobileMenu").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));

const now = new Date();
document.getElementById("currentDate").textContent = new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric" }).format(now);
document.getElementById("year").textContent = now.getFullYear();
renderTasks();
