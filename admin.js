const STORAGE_KEY = "zahidPortfolioProjects";
const TOKEN_KEY = "zahidPortfolioAdminToken";
const LOCAL_ADMIN = {
  email: "zahidali151272@gmail.com",
  password: "Niha.786"
};
const LOCAL_TOKEN = "local-preview-admin";

const starterProjects = [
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

const loginPanel = document.querySelector("#loginPanel");
const dashboard = document.querySelector("#dashboard");
const loginForm = document.querySelector("#loginForm");
const resetForm = document.querySelector("#resetForm");
const projectForm = document.querySelector("#projectForm");
const adminList = document.querySelector("#adminList");
const imageFile = document.querySelector("#imageFile");
const statusMessage = document.querySelector("#statusMessage");

let uploadedImage = "";
let currentProjects = [];

function token() {
  return sessionStorage.getItem(TOKEN_KEY) || "";
}

function setStatus(message, type = "info") {
  statusMessage.textContent = message;
  statusMessage.dataset.type = type;
}

function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function getLocalProjects() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return starterProjects;

  try {
    const projects = JSON.parse(saved);
    return Array.isArray(projects) ? projects : starterProjects;
  } catch {
    return starterProjects;
  }
}

function saveLocalProjects(projects) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

function isNetworkLoginError(error) {
  return error instanceof TypeError
    || /Failed to fetch|NetworkError|Load failed|Request failed/i.test(error.message || "");
}

function isLocalPreview() {
  return location.protocol === "file:"
    || location.hostname === "localhost"
    || location.hostname === "127.0.0.1";
}

function apiPaths(path) {
  if (!path.startsWith("api/")) return [path];
  return [path, `${path}.php`];
}

async function api(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...options.headers };
  if (token()) headers.Authorization = `Bearer ${token()}`;

  let lastError;

  for (const candidate of apiPaths(path)) {
    try {
      const response = await fetch(candidate, { ...options, headers });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Request failed");
      return data;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Request failed");
}

async function loadProjects() {
  try {
    const projects = await api("api/projects", { method: "GET" });
    currentProjects = Array.isArray(projects) ? projects : starterProjects;
  } catch {
    currentProjects = getLocalProjects();
  }

  renderAdminList();
}

async function saveProjects(projects) {
  currentProjects = projects;

  if (token() === LOCAL_TOKEN) {
    saveLocalProjects(projects);
    return "local";
  }

  const data = await api("api/projects", {
    method: "POST",
    body: JSON.stringify({ projects })
  });
  currentProjects = data.projects || projects;
  saveLocalProjects(currentProjects);
  return "server";
}

function showDashboard() {
  loginPanel.classList.add("hidden");
  dashboard.classList.remove("hidden");
  loadProjects();
}

function showLogin() {
  dashboard.classList.add("hidden");
  loginPanel.classList.remove("hidden");
}

function clearForm() {
  projectForm.reset();
  document.querySelector("#projectId").value = "";
  uploadedImage = "";
}

function renderAdminList() {
  adminList.innerHTML = currentProjects
    .map((project) => `
      <article class="admin-item">
        <img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.title)}">
        <small>${escapeHtml(project.category)}</small>
        <h3>${escapeHtml(project.title)}</h3>
        <p>${escapeHtml(project.description)}</p>
        <div class="admin-item-actions">
          <button class="button small" type="button" data-edit="${escapeHtml(project.id)}">Edit</button>
          <button class="button small danger" type="button" data-delete="${escapeHtml(project.id)}">Delete</button>
        </div>
      </article>
    `)
    .join("");
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = document.querySelector("#emailInput").value.trim();
  const password = document.querySelector("#passwordInput").value;

  try {
    const data = await api("api/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    sessionStorage.setItem(TOKEN_KEY, data.token);
    setStatus("Admin panel open ho gaya.", "success");
    showDashboard();
  } catch (error) {
    if (
      isNetworkLoginError(error)
      && isLocalPreview()
      && email.toLowerCase() === LOCAL_ADMIN.email.toLowerCase()
      && password === LOCAL_ADMIN.password
    ) {
      sessionStorage.setItem(TOKEN_KEY, LOCAL_TOKEN);
      setStatus("Admin panel open ho gaya. Local preview mode active hai.", "success");
      showDashboard();
      return;
    }

    setStatus(error.message || "Email ya password galat hai.", "error");
  }
});

resetForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = document.querySelector("#resetEmail").value.trim();
  const password = document.querySelector("#newPassword").value;

  try {
    await api("api/reset-password", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    sessionStorage.removeItem(TOKEN_KEY);
    setStatus("Password reset ho gaya. Ab new password se login karein.", "success");
    resetForm.reset();
    showLogin();
  } catch (error) {
    setStatus(error.message || "Password reset nahi hua.", "error");
  }
});

document.querySelector("#logoutBtn").addEventListener("click", async () => {
  try {
    await api("api/logout", { method: "POST", body: "{}" });
  } catch {
    // Local preview mode may not have the API running.
  }
  sessionStorage.removeItem(TOKEN_KEY);
  showLogin();
});

imageFile.addEventListener("change", () => {
  const file = imageFile.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    uploadedImage = reader.result;
  };
  reader.readAsDataURL(file);
});

projectForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = document.querySelector("#projectId").value || `project-${Date.now()}`;
  const existing = currentProjects.find((project) => project.id === id);
  const imageUrl = document.querySelector("#imageUrl").value.trim();

  const project = {
    id,
    title: document.querySelector("#title").value.trim(),
    category: document.querySelector("#category").value.trim(),
    description: document.querySelector("#description").value.trim(),
    link: document.querySelector("#link").value.trim(),
    image: uploadedImage || imageUrl || existing?.image || "assets/project-web.svg"
  };

  const nextProjects = existing
    ? currentProjects.map((item) => (item.id === id ? project : item))
    : [project, ...currentProjects];

  try {
    const saveMode = await saveProjects(nextProjects);
    clearForm();
    renderAdminList();
    setStatus(
      saveMode === "local"
        ? "Project local preview mein save ho gaya. Live website ke liye hosting par PHP ya Node server zaroori hai."
        : "Project live website par add ho gaya.",
      "success"
    );
  } catch (error) {
    setStatus(error.message || "Project save nahi hua.", "error");
  }
});

adminList.addEventListener("click", async (event) => {
  const editId = event.target.dataset.edit;
  const deleteId = event.target.dataset.delete;

  if (editId) {
    const project = currentProjects.find((item) => item.id === editId);
    if (!project) return;

    document.querySelector("#projectId").value = project.id;
    document.querySelector("#title").value = project.title;
    document.querySelector("#category").value = project.category;
    document.querySelector("#description").value = project.description;
    document.querySelector("#link").value = project.link || "";
    document.querySelector("#imageUrl").value = project.image.startsWith("data:") ? "" : project.image;
    uploadedImage = project.image.startsWith("data:") ? project.image : "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (deleteId && confirm("Is project ko delete karna hai?")) {
    try {
      const saveMode = await saveProjects(currentProjects.filter((project) => project.id !== deleteId));
      renderAdminList();
      setStatus(
        saveMode === "local"
          ? "Project local preview se delete ho gaya."
          : "Project live website se delete ho gaya.",
        "success"
      );
    } catch (error) {
      setStatus(error.message || "Project delete nahi hua.", "error");
    }
  }
});

document.querySelector("#clearBtn").addEventListener("click", clearForm);

document.querySelector("#resetBtn").addEventListener("click", async () => {
  if (confirm("Demo work wapas set karna hai?")) {
    try {
      const saveMode = await saveProjects(starterProjects);
      clearForm();
      renderAdminList();
      setStatus(
        saveMode === "local"
          ? "Demo work local preview mein reset ho gaya."
          : "Demo work live website ke liye reset ho gaya.",
        "success"
      );
    } catch (error) {
      setStatus(error.message || "Reset nahi hua.", "error");
    }
  }
});

if (token()) {
  showDashboard();
} else {
  showLogin();
}
