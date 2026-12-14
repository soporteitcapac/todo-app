(() => {
  "use strict";

  const STORAGE_KEY = "todo-app.tasks.v1";
  const THEME_KEY = "todo-app.theme.v1";

  const list = document.getElementById("task-list");
  const emptyState = document.getElementById("empty-state");
  const footer = document.getElementById("app-footer");
  const countLabel = document.getElementById("task-count");
  const form = document.getElementById("task-form");
  const input = document.getElementById("task-input");
  const clearBtn = document.getElementById("clear-completed");
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const themeToggle = document.getElementById("theme-toggle");
  const dateLabel = document.getElementById("date-label");

  let tasks = loadTasks();
  let filter = "all";

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((t) => t && typeof t.text === "string")
        .map((t) => ({
          id: String(t.id ?? crypto.randomUUID()),
          text: t.text,
          completed: Boolean(t.completed),
        }));
    } catch {
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      /* almacenamiento no disponible: la app sigue funcionando en memoria */
    }
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* noop */
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch {
      /* noop */
    }
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));
  }

  function updateDateLabel() {
    const today = new Date();
    dateLabel.textContent = today.toLocaleDateString("es-ES", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  }

  function visibleTasks() {
    if (filter === "active") return tasks.filter((t) => !t.completed);
    if (filter === "completed") return tasks.filter((t) => t.completed);
    return tasks;
  }

  function render() {
    list.innerHTML = "";
    const items = visibleTasks();

    for (const task of items) {
      list.appendChild(createTaskItem(task));
    }

    const pending = tasks.filter((t) => !t.completed).length;
    emptyState.hidden = tasks.length > 0;
    footer.hidden = tasks.length === 0;
    countLabel.textContent =
      pending === 1 ? "1 tarea pendiente" : `${pending} tareas pendientes`;
    clearBtn.hidden = tasks.every((t) => !t.completed);
  }

  function createTaskItem(task) {
    const li = document.createElement("li");
    li.className = "task-item" + (task.completed ? " is-completed" : "");
    li.dataset.id = task.id;

    const check = document.createElement("button");
    check.type = "button";
    check.className = "task-check";
    check.setAttribute("role", "checkbox");
    check.setAttribute("aria-checked", String(task.completed));
    check.setAttribute("aria-label", task.completed ? "Marcar como pendiente" : "Marcar como completada");
    check.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
    check.addEventListener("click", () => toggleTask(task.id));

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;
    text.title = "Doble clic para editar";
    text.addEventListener("dblclick", () => startEdit(text, task.id));

    const del = document.createElement("button");
    del.type = "button";
    del.className = "delete-btn";
    del.setAttribute("aria-label", "Eliminar tarea");
    del.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14"/></svg>';
    del.addEventListener("click", () => removeTask(task.id));

    li.append(check, text, del);
    return li;
  }

  function addTask(text) {
    const clean = text.trim();
    if (!clean) return;
    tasks.unshift({ id: crypto.randomUUID(), text: clean, completed: false });
    saveTasks();
    render();
    input.value = "";
    input.focus();
  }

  function toggleTask(id) {
    tasks = tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
    saveTasks();
    render();
  }

  function removeTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    render();
  }

  function clearCompleted() {
    tasks = tasks.filter((t) => !t.completed);
    saveTasks();
    render();
  }

  function startEdit(textEl, id) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    textEl.contentEditable = "true";
    textEl.focus();
    document.execCommand("selectAll", false, null);

    const finish = () => {
      textEl.removeEventListener("blur", finish);
      textEl.removeEventListener("keydown", onKey);
      textEl.contentEditable = "false";

      const updated = textEl.textContent.trim();
      if (updated && updated !== task.text) {
        tasks = tasks.map((t) => (t.id === id ? { ...t, text: updated } : t));
        saveTasks();
      }
      render();
    };

    const onKey = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        textEl.blur();
      } else if (e.key === "Escape") {
        e.preventDefault();
        textEl.textContent = task.text;
        textEl.blur();
      }
    };

    textEl.addEventListener("blur", finish);
    textEl.addEventListener("keydown", onKey);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    addTask(input.value);
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      render();
    });
  });

  clearBtn.addEventListener("click", clearCompleted);

  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
  });

  initTheme();
  updateDateLabel();
  render();
})();
