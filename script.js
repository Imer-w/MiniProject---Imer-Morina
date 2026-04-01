const STORAGE_KEY = "taskflow-tasks";

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskCategory = document.getElementById("task-category");
const taskPriority = document.getElementById("task-priority");
const taskList = document.getElementById("task-list");
const taskTemplate = document.getElementById("task-template");
const emptyState = document.getElementById("empty-state");
const totalTasks = document.getElementById("total-tasks");
const completedTasks = document.getElementById("completed-tasks");
const pendingTasks = document.getElementById("pending-tasks");
const clearCompletedButton = document.getElementById("clear-completed");
const filterContainer = document.getElementById("filters");
const currentDate = document.getElementById("current-date");

let activeFilter = "all";
let tasks = loadTasks();

renderDate();
renderTasks();
updateStats();

taskForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = taskInput.value.trim();
    if (!title) {
        return;
    }

    const task = {
        id: crypto.randomUUID(),
        title,
        category: taskCategory.value,
        priority: taskPriority.value,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(task);
    persistTasks();
    renderTasks();
    updateStats();
    taskForm.reset();
    taskPriority.value = "Medium";
    taskInput.focus();
});

filterContainer.addEventListener("click", (event) => {
    const button = event.target.closest(".filter-btn");
    if (!button) {
        return;
    }

    activeFilter = button.dataset.filter;

    document.querySelectorAll(".filter-btn").forEach((item) => {
        item.classList.toggle("is-active", item === button);
    });

    renderTasks();
});

clearCompletedButton.addEventListener("click", () => {
    tasks = tasks.filter((task) => !task.completed);
    persistTasks();
    renderTasks();
    updateStats();
});

taskList.addEventListener("click", (event) => {
    const item = event.target.closest(".task-item");
    if (!item) {
        return;
    }

    const taskId = item.dataset.id;

    if (event.target.closest(".task-toggle")) {
        toggleTask(taskId);
    }

    if (event.target.closest(".delete-btn")) {
        deleteTask(taskId);
    }
});

function loadTasks() {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
        return [
            {
                id: crypto.randomUUID(),
                title: "Prepare presentation slides",
                category: "Work",
                priority: "High",
                completed: false,
                createdAt: new Date().toISOString()
            },
            {
                id: crypto.randomUUID(),
                title: "Review JavaScript practice tasks",
                category: "Study",
                priority: "Medium",
                completed: true,
                createdAt: new Date(Date.now() - 86400000).toISOString()
            }
        ];
    }

    try {
        return JSON.parse(saved);
    } catch (error) {
        console.error("Could not parse saved tasks", error);
        return [];
    }
}

function persistTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function renderTasks() {
    taskList.innerHTML = "";

    const filteredTasks = tasks.filter((task) => {
        if (activeFilter === "active") {
            return !task.completed;
        }

        if (activeFilter === "completed") {
            return task.completed;
        }

        return true;
    });

    emptyState.classList.toggle("is-visible", filteredTasks.length === 0);

    filteredTasks.forEach((task) => {
        const fragment = taskTemplate.content.cloneNode(true);
        const taskItem = fragment.querySelector(".task-item");
        const taskTitle = fragment.querySelector(".task-title");
        const priorityPill = fragment.querySelector(".priority-pill");
        const category = fragment.querySelector(".task-category");
        const date = fragment.querySelector(".task-date");

        taskItem.dataset.id = task.id;
        taskItem.classList.toggle("is-completed", task.completed);
        taskTitle.textContent = task.title;
        priorityPill.textContent = task.priority;
        priorityPill.dataset.priority = task.priority;
        category.textContent = task.category;
        date.textContent = formatDate(task.createdAt);

        taskList.appendChild(fragment);
    });
}

function updateStats() {
    const completed = tasks.filter((task) => task.completed).length;
    const pending = tasks.length - completed;

    totalTasks.textContent = tasks.length;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;
}

function toggleTask(taskId) {
    tasks = tasks.map((task) => {
        if (task.id === taskId) {
            return { ...task, completed: !task.completed };
        }

        return task;
    });

    persistTasks();
    renderTasks();
    updateStats();
}

function deleteTask(taskId) {
    tasks = tasks.filter((task) => task.id !== taskId);
    persistTasks();
    renderTasks();
    updateStats();
}

function formatDate(dateValue) {
    return new Date(dateValue).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function renderDate() {
    currentDate.textContent = new Date().toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long"
    });
}
