const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const TASKS_FILE = path.join(__dirname, "src", "tasks.json");
const CLIENT_DIR = path.join(__dirname, "client");
const VALID_STATUSES = ["todo", "in-progress", "done"];
const MAX_BODY_BYTES = 64 * 1024;

// Only these client files are served. A whitelist keeps the static
// file handling simple and prevents directory traversal.
const STATIC_FILES = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/index.html": ["index.html", "text/html; charset=utf-8"],
  "/style.css": ["style.css", "text/css; charset=utf-8"],
  "/app.js": ["app.js", "text/javascript; charset=utf-8"],
};

function readTasks() {
  if (!fs.existsSync(TASKS_FILE)) return [];
  const file = fs.readFileSync(TASKS_FILE, "utf8");
  if (!file.trim()) return [];
  const tasks = JSON.parse(file);
  if (!Array.isArray(tasks)) throw new Error("tasks.json must contain an array.");
  return tasks;
}

function writeTasks(tasks) {
  fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2) + "\n");
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error("Request body is too large."), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      const text = Buffer.concat(chunks).toString("utf8").trim();
      if (!text) return resolve({});
      try {
        resolve(JSON.parse(text));
      } catch {
        reject(Object.assign(new Error("Request body must be valid JSON."), { statusCode: 400 }));
      }
    });
    req.on("error", reject);
  });
}

function validateName(name) {
  return typeof name === "string" && name.trim().length > 0 && name.trim().length <= 200;
}

async function handleApi(req, res, pathname) {
  const taskMatch = pathname.match(/^\/api\/tasks\/(\d+)$/);

  if (pathname === "/api/tasks" && req.method === "GET") {
    return sendJson(res, 200, readTasks());
  }

  if (pathname === "/api/tasks" && req.method === "POST") {
    const body = await readJsonBody(req);
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const status = body.status === undefined ? "todo" : body.status;

    if (!validateName(name)) {
      return sendJson(res, 400, { error: "Task name is required (1-200 characters)." });
    }
    if (!VALID_STATUSES.includes(status)) {
      return sendJson(res, 400, {
        error: `Status must be one of: ${VALID_STATUSES.join(", ")}.`,
      });
    }

    const tasks = readTasks();
    const now = new Date().toISOString();
    const task = {
      id: tasks.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1,
      name,
      status,
      created_at: now,
      updated_at: now,
    };
    tasks.push(task);
    writeTasks(tasks);
    return sendJson(res, 201, task);
  }

  if (taskMatch && (req.method === "PATCH" || req.method === "PUT")) {
    const id = Number(taskMatch[1]);
    const body = await readJsonBody(req);
    const hasName = body.name !== undefined;
    const hasStatus = body.status !== undefined;

    if (!hasName && !hasStatus) {
      return sendJson(res, 400, { error: "Provide a new name, a new status, or both." });
    }
    if (hasName && !validateName(body.name)) {
      return sendJson(res, 400, { error: "Task name must be 1-200 characters." });
    }
    if (hasStatus && !VALID_STATUSES.includes(body.status)) {
      return sendJson(res, 400, {
        error: `Status must be one of: ${VALID_STATUSES.join(", ")}.`,
      });
    }

    const tasks = readTasks();
    const task = tasks.find((item) => item.id === id);
    if (!task) return sendJson(res, 404, { error: `Task #${id} was not found.` });

    if (hasName) task.name = body.name.trim();
    if (hasStatus) task.status = body.status;
    task.updated_at = new Date().toISOString();
    writeTasks(tasks);
    return sendJson(res, 200, task);
  }

  if (taskMatch && req.method === "DELETE") {
    const id = Number(taskMatch[1]);
    const tasks = readTasks();
    const index = tasks.findIndex((item) => item.id === id);
    if (index === -1) {
      return sendJson(res, 404, { error: `Task #${id} was not found.` });
    }
    const [deleted] = tasks.splice(index, 1);
    writeTasks(tasks);
    return sendJson(res, 200, { message: `Task #${id} deleted.`, task: deleted });
  }

  if (pathname === "/api/tasks" || taskMatch) {
    return sendJson(res, 405, { error: "Method not allowed." });
  }
  return sendJson(res, 404, { error: "API route not found." });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    const pathname = decodeURIComponent(url.pathname);

    if (req.method === "OPTIONS") {
      res.writeHead(204, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PATCH, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      });
      return res.end();
    }

    if (pathname.startsWith("/api/")) {
      return await handleApi(req, res, pathname);
    }

    const staticFile = STATIC_FILES[pathname];
    if (staticFile && req.method === "GET") {
      const [fileName, contentType] = staticFile;
      const content = fs.readFileSync(path.join(CLIENT_DIR, fileName));
      res.writeHead(200, { "Content-Type": contentType });
      return res.end(content);
    }

    return sendJson(res, 404, { error: "Not found." });
  } catch (error) {
    console.error(error);
    if (!res.headersSent) {
      return sendJson(res, error.statusCode || 500, {
        error: error.statusCode ? error.message : "Internal server error.",
      });
    }
    return res.end();
  }
});

server.listen(PORT, () => {
  console.log(`Server is listening on http://localhost:${PORT}`);
});
