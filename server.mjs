import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, extname, join, normalize } from "node:path";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 8087);
const dataDir = join(root, "data");
const projectsFile = join(dataDir, "projects.json");
const authFile = join(dataDir, "admin-auth.json");

const defaultAdmin = {
  email: process.env.ADMIN_EMAIL || "zahidali151272@gmail.com",
  password: process.env.ADMIN_PASSWORD || "Niha.786"
};

const defaultProjects = [
  {
    id: "starter-1",
    title: "Mobile Banking App UI",
    category: "UI/UX Design",
    description: "Clean app screens with simple navigation, modern cards and user-friendly transaction flow.",
    image: "assets/project-ui.svg",
    link: ""
  },
  {
    id: "starter-2",
    title: "Brand Identity Design",
    category: "Graphic Design",
    description: "Logo, colors and social media visuals designed for a professional digital brand presence.",
    image: "assets/project-brand.svg",
    link: ""
  },
  {
    id: "starter-3",
    title: "Modern Portfolio Website",
    category: "Frontend Development",
    description: "Responsive website layout with a fast, polished interface and strong contact flow.",
    image: "assets/project-web.svg",
    link: ""
  }
];

const sessions = new Set();

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".json": "application/json; charset=utf-8"
};

async function ensureData() {
  await mkdir(dataDir, { recursive: true });

  try {
    await readFile(projectsFile, "utf8");
  } catch {
    await writeFile(projectsFile, JSON.stringify(defaultProjects, null, 2));
  }

  try {
    await readFile(authFile, "utf8");
  } catch {
    await writeFile(authFile, JSON.stringify(defaultAdmin, null, 2));
  }
}

async function readJson(file, fallback) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch {
    return fallback;
  }
}

async function readBody(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 8_000_000) throw new Error("Body too large");
  }
  return body ? JSON.parse(body) : {};
}

function sendJson(response, status, data) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(data));
}

function getToken(request) {
  const header = request.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : "";
}

function isAuthed(request) {
  return sessions.has(getToken(request));
}

function cleanProject(project) {
  return {
    id: String(project.id || `project-${Date.now()}`),
    title: String(project.title || "").trim(),
    category: String(project.category || "").trim(),
    description: String(project.description || "").trim(),
    link: String(project.link || "").trim(),
    image: String(project.image || "").trim()
  };
}

async function handleApi(request, response, url) {
  const apiPath = url.pathname.replace(/\.php$/, "");

  if (apiPath === "/api/projects" && request.method === "GET") {
    const projects = await readJson(projectsFile, defaultProjects);
    sendJson(response, 200, Array.isArray(projects) ? projects : defaultProjects);
    return true;
  }

  if (apiPath === "/api/health" && request.method === "GET") {
    sendJson(response, 200, { ok: true, runtime: "node" });
    return true;
  }

  if (apiPath === "/api/login" && request.method === "POST") {
    const body = await readBody(request);
    const admin = await readJson(authFile, defaultAdmin);
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (email === admin.email.toLowerCase() && password === admin.password) {
      const token = randomBytes(24).toString("hex");
      sessions.add(token);
      sendJson(response, 200, { token, email: admin.email });
      return true;
    }

    sendJson(response, 401, { error: "Email ya password galat hai." });
    return true;
  }

  if (apiPath === "/api/logout" && request.method === "POST") {
    sessions.delete(getToken(request));
    sendJson(response, 200, { ok: true });
    return true;
  }

  if (apiPath === "/api/projects" && request.method === "POST") {
    if (!isAuthed(request)) {
      sendJson(response, 401, { error: "Login required." });
      return true;
    }

    const body = await readBody(request);
    if (!Array.isArray(body.projects)) {
      sendJson(response, 400, { error: "Projects list required." });
      return true;
    }

    const projects = body.projects.map(cleanProject).filter((project) => (
      project.title && project.category && project.description
    ));
    await writeFile(projectsFile, JSON.stringify(projects, null, 2));
    sendJson(response, 200, { projects });
    return true;
  }

  if (apiPath === "/api/reset-password" && request.method === "POST") {
    const body = await readBody(request);
    const admin = await readJson(authFile, defaultAdmin);
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (email !== admin.email.toLowerCase()) {
      sendJson(response, 403, { error: "Admin email match nahi hui." });
      return true;
    }

    if (password.length < 8) {
      sendJson(response, 400, { error: "Password kam az kam 8 characters ka hona chahiye." });
      return true;
    }

    await writeFile(authFile, JSON.stringify({ email: admin.email, password }, null, 2));
    sessions.clear();
    sendJson(response, 200, { ok: true });
    return true;
  }

  return false;
}

await ensureData();

createServer(async (request, response) => {
  const url = new URL(request.url || "/", `http://${request.headers.host}`);

  try {
    if (url.pathname.startsWith("/api/") && await handleApi(request, response, url)) {
      return;
    }

    if (url.pathname.startsWith("/api/")) {
      sendJson(response, 404, { error: "API route not found." });
      return;
    }

    const requested = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
    const filePath = normalize(join(root, requested));

    if (!filePath.startsWith(normalize(root))) {
      response.writeHead(403);
      response.end("Forbidden");
      return;
    }

    const body = await readFile(filePath);
    response.writeHead(200, { "Content-Type": types[extname(filePath)] || "application/octet-stream" });
    response.end(body);
  } catch (error) {
    if (url.pathname.startsWith("/api/")) {
      sendJson(response, 500, { error: error.message || "Server error" });
      return;
    }

    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
}).listen(port, "0.0.0.0", () => {
  console.log(`Portfolio running at http://127.0.0.1:${port}`);
});
