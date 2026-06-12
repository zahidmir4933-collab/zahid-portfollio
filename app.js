const STORAGE_KEY = "zahidPortfolioProjects";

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
    return Array.isArray(projects) && projects.length ? projects : starterProjects;
  } catch {
    return starterProjects;
  }
}

function isLocalPreview() {
  return location.protocol === "file:"
    || location.hostname === "localhost"
    || location.hostname === "127.0.0.1";
}

async function fetchJson(paths, options = {}) {
  let lastError;

  for (const path of paths) {
    try {
      const response = await fetch(path, { cache: "no-store", ...options });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Projects API unavailable");
      return data;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Projects API unavailable");
}

async function getProjects() {
  try {
    const projects = await fetchJson(["api/projects", "api/projects.php"]);
    return Array.isArray(projects) && projects.length ? projects : starterProjects;
  } catch {
    return isLocalPreview() ? getLocalProjects() : starterProjects;
  }
}

async function renderProjects() {
  const grid = document.querySelector("#projectGrid");
  if (!grid) return;

  const projects = await getProjects();
  grid.innerHTML = projects
    .map((project) => {
      const link = project.link
        ? `<a class="button small" href="${escapeHtml(project.link)}" target="_blank" rel="noreferrer">Open Project</a>`
        : "";

      return `
        <article class="project-card">
          <img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.title)}" loading="lazy">
          <div>
            <small>${escapeHtml(project.category)}</small>
            <h3>${escapeHtml(project.title)}</h3>
            <p>${escapeHtml(project.description)}</p>
            ${link}
          </div>
        </article>
      `;
    })
    .join("");
}

document.querySelector("#year").textContent = new Date().getFullYear();
renderProjects();
