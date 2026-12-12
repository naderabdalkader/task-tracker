const start_button = document.getElementById("start-btn");
const list = document.getElementById("list");
const nav = document.getElementById("bottom-nav");
const tbody = document.getElementById("task-body");
const hideh1 = document.getElementById("hidden");
const main = document.getElementById("main");
const message = document.getElementById("message");
const addForm = document.getElementById("add-form");
const updateForm = document.getElementById("update-form");
const deleteForm = document.getElementById("delete-form");
const views = [list, addForm, updateForm, deleteForm];

// When the page is served by server.js the API is on the same origin.
// If index.html is opened directly as a file, talk to localhost:3000.
const API_BASE =
  window.location.protocol === "file:"
    ? "http://localhost:3000/api/tasks"
    : "/api/tasks";

function showMessage(text, type = "success") {
  message.textContent = text;
  message.className = `message ${type}`;
}

function hideMessage() {
  message.textContent = "";
  message.className = "message hidden";
}

function showView(view) {
  views.forEach((item) => item.classList.toggle("hidden", item !== view));
  nav.querySelectorAll("button[data-target]").forEach((button) => {
    button.classList.toggle("active", button.dataset.target === view.id);
  });
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || "-";
  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

async function apiRequest(path = "", options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error(
      "Could not reach the server. Make sure it is running with: npm start"
    );
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || `Request failed (${response.status}).`);
  }
  return data;
}

async function loadData() {
  const tasks = await apiRequest();

  // Clear old rows first so reloading never duplicates tasks.
  tbody.replaceChildren();

  if (!Array.isArray(tasks) || tasks.length === 0) {
    const tr = document.createElement("tr");
    tr.className = "empty-row";
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = "No tasks yet. Use Add Task below to create your first one.";
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  tasks.forEach((task) => {
    const tr = document.createElement("tr");
    const idCell = document.createElement("td");
    const nameCell = document.createElement("td");
    const statusCell = document.createElement("td");
    const createdCell = document.createElement("td");
    const updatedCell = document.createElement("td");

    idCell.textContent = task.id;
    nameCell.textContent = task.name;

    const statusBadge = document.createElement("span");
    statusBadge.className = "status";
    statusBadge.textContent = task.status;
    statusCell.appendChild(statusBadge);

    createdCell.textContent = formatDate(task.created_at);
    updatedCell.textContent = formatDate(task.updated_at);

    tr.appendChild(idCell);
    tr.appendChild(nameCell);
    tr.appendChild(statusCell);
    tr.appendChild(createdCell);
    tr.appendChild(updatedCell);
    tbody.appendChild(tr);
  });
}

async function refreshAndShowList(successText) {
  await loadData();
  showView(list);
  if (successText) showMessage(successText, "success");
}

start_button.addEventListener("click", async () => {
  start_button.classList.add("hidden");
  nav.classList.remove("hidden");
  hideh1.classList.add("hidden");
  main.classList.add("change-display");
  showView(list);

  try {
    hideMessage();
    await loadData();
  } catch (error) {
    showMessage(error.message, "error");
  }
});

nav.querySelectorAll("button[data-target]").forEach((button) => {
  button.addEventListener("click", async () => {
    const view = document.getElementById(button.dataset.target);
    if (!view) return;
    hideMessage();
    showView(view);

    if (view === list) {
      try {
        await loadData();
      } catch (error) {
        showMessage(error.message, "error");
      }
    }
  });
});

document.querySelectorAll("[data-cancel]").forEach((button) => {
  button.addEventListener("click", () => {
    hideMessage();
    showView(list);
  });
});

addForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(addForm);
  const name = String(formData.get("name") || "").trim();
  const status = String(formData.get("status") || "todo");

  if (!name) {
    showMessage("Please enter a task name.", "error");
    return;
  }

  try {
    const task = await apiRequest("", {
      method: "POST",
      body: JSON.stringify({ name, status }),
    });
    addForm.reset();
    await refreshAndShowList(`Task #${task.id} added successfully.`);
  } catch (error) {
    showMessage(error.message, "error");
  }
});

updateForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(updateForm);
  const id = Number(formData.get("id"));
  const name = String(formData.get("name") || "").trim();
  const status = String(formData.get("status") || "");

  if (!Number.isInteger(id) || id < 1) {
    showMessage("Please enter a valid task id.", "error");
    return;
  }
  if (!name && !status) {
    showMessage("Enter a new name, choose a new status, or both.", "error");
    return;
  }

  const changes = {};
  if (name) changes.name = name;
  if (status) changes.status = status;

  try {
    const task = await apiRequest(`/${id}`, {
      method: "PATCH",
      body: JSON.stringify(changes),
    });
    updateForm.reset();
    await refreshAndShowList(`Task #${task.id} updated successfully.`);
  } catch (error) {
    showMessage(error.message, "error");
  }
});

deleteForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(deleteForm);
  const id = Number(formData.get("id"));

  if (!Number.isInteger(id) || id < 1) {
    showMessage("Please enter a valid task id.", "error");
    return;
  }
  if (!window.confirm(`Delete task #${id}? This cannot be undone.`)) return;

  try {
    await apiRequest(`/${id}`, { method: "DELETE" });
    deleteForm.reset();
    await refreshAndShowList(`Task #${id} deleted successfully.`);
  } catch (error) {
    showMessage(error.message, "error");
  }
});
