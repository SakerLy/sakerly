const USER = "SakerLy";
const I18N = {
  en: {
    navAbout: "About", navStack: "Tech stack", navProjects: "Projects", navContact: "Contact",
    hi: "Hello, I’m", role: "Full-stack Developer",
    lead: "I build web apps from frontend to backend and write developer tools in Python and Rust.",
    ctaProjects: "View projects", aboutTitle: "Behind the code",
    sRepos: "Public repos", sStars: "Total stars", sFollowers: "Followers", sTech: "Technologies",
    stackTitle: "Tools I use every day", projectsTitle: "Recent work", allRepos: "See all on GitHub",
    contactTitle: "Let's build something together",
    contactLead: "Have an idea or a project in mind? Reach out on GitHub - I'm always happy to talk code.",
    footer: "Built with HTML, CSS & JavaScript",
    groups: ["Languages", "Frontend", "Backend", "Database", "Tools"],
    about: ["I study <b>Software Engineering</b> and work across the web stack, from React interfaces to APIs in Node.js, Laravel and Java.", "I like keeping code easy to change and turning repetitive tasks into small tools."],
    noRepos: "No public repositories yet.", error: "Couldn't load repositories right now.",
    updated: d => "Updated " + d.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" }),
    noDesc: "No description"
  },
  vi: {
    navAbout: "Giới thiệu", navStack: "Công nghệ", navProjects: "Dự án", navContact: "Liên hệ",
    hi: "Xin chào, mình là", role: "Lập trình viên Full-stack",
    lead: "Mình xây dựng ứng dụng web từ frontend đến backend và viết công cụ lập trình bằng Python và Rust.",
    ctaProjects: "Xem dự án", aboutTitle: "Đôi nét về mình",
    sRepos: "Repo công khai", sStars: "Tổng số sao", sFollowers: "Người theo dõi", sTech: "Công nghệ",
    stackTitle: "Công cụ tôi dùng hằng ngày", projectsTitle: "Dự án gần đây", allRepos: "Xem tất cả trên GitHub",
    contactTitle: "Cùng nhau xây dựng điều gì đó",
    contactLead: "Bạn có ý tưởng hay dự án? Liên hệ qua GitHub - tôi luôn sẵn lòng trao đổi về code.",
    footer: "Xây dựng bằng HTML, CSS & JavaScript",
    groups: ["Ngôn ngữ", "Frontend", "Backend", "Cơ sở dữ liệu", "Công cụ"],
    about: ["Mình học <b>Kỹ thuật phần mềm</b> và làm web từ giao diện React đến API với Node.js, Laravel và Java.", "Mình thích viết mã dễ bảo trì và tạo công cụ nhỏ để tự động hóa những việc lặp lại."],
    noRepos: "Chưa có repository công khai.", error: "Hiện chưa tải được danh sách repository.",
    updated: d => "Cập nhật " + d.toLocaleDateString("vi"),
    noDesc: "Chưa có mô tả"
  }
};
const STACK = [
  ["HTML", "CSS", "JavaScript", "Java", "Python", "PHP", "Rust"],
  ["React", "Tailwind CSS", "Bootstrap"],
  ["Node.js", "Laravel"],
  ["MySQL", "Redis"],
  ["Git", "VS Code"]
];
const LANG_COLORS = { JavaScript: "#f1e05a", TypeScript: "#3178c6", Python: "#3572A5", Java: "#b07219", PHP: "#4F5D95",
                      Rust: "#dea584", HTML: "#e34c26", CSS: "#563d7c", Shell: "#89e051" };
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } },
                set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

let lang = store.get("lang") === "vi" ? "vi" : "en";

function renderText() {
  const t = I18N[lang];
  document.documentElement.lang = lang;
  updateThemeLabel();
  document.querySelectorAll("[data-i18n]").forEach(el => el.textContent = t[el.dataset.i18n]);
  $("about-list").innerHTML = t.about.map(s => `<li><span>${s}</span></li>`).join("");
  $("lang").textContent = lang === "en" ? "VI" : "EN";
  $("stack-groups").innerHTML = STACK.map((g, i) => `
    <div class="stack-row"><h3>${t.groups[i]}</h3><div class="chips">
      ${g.map((name) => `<span class="chip">${name}</span>`).join("")}
    </div></div>`).join("");
  renderRepos();
}

$("lang").onclick = () => { lang = lang === "en" ? "vi" : "en"; store.set("lang", lang); renderText(); };
const root = document.documentElement;
const themeButton = $("theme");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

// Cache the other landscape before the first switch.
const landscape = new Image();
landscape.fetchPriority = "low";
landscape.src = root.dataset.theme === "light" ? "assets/dusk.jpg" : "assets/dawn.jpg";

function updateThemeLabel() {
  const light = root.dataset.theme === "light";
  themeButton.setAttribute("aria-label", lang === "vi"
    ? (light ? "Chuyển sang chế độ tối" : "Chuyển sang chế độ sáng")
    : (light ? "Switch to dark mode" : "Switch to light mode"));
}

function switchTheme() {
  root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
  store.set("theme", root.dataset.theme);
  updateThemeLabel();
}

themeButton.onclick = () => {
  if (!document.startViewTransition || reducedMotion.matches) {
    switchTheme();
    return;
  }
  const rect = themeButton.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.style.setProperty("--origin", x + "px " + y + "px");
  root.style.setProperty("--radius", Math.ceil(radius) + "px");
  document.startViewTransition(switchTheme);
};

// GitHub data
let repos = null;
const repoIcon = '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.71 1.71.75.75 0 0 1-1.07 1.05A2.5 2.5 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.71A2.5 2.5 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.09a.25.25 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z"/></svg>';
function renderRepos() {
  const box = $("repos"), t = I18N[lang];
  if (repos === null) {
    box.innerHTML = Array(3).fill(`<div class="card repo"><div class="skeleton" style="height:18px;width:60%"></div>
      <div class="skeleton" style="height:14px;width:90%"></div><div class="skeleton" style="height:14px;width:40%"></div></div>`).join("");
    return;
  }
  if (repos instanceof Error) { box.innerHTML = `<p class="note">${t.error}</p>`; return; }
  if (!repos.length) { box.innerHTML = `<p class="note">${t.noRepos}</p>`; return; }
  box.innerHTML = repos.map(x => `
    <article class="card repo">
      <div class="repo-head">${repoIcon}<h3><a href="${esc(x.html_url)}" target="_blank" rel="noopener">${esc(x.name)}</a></h3></div>
      <p>${esc(x.description) || t.noDesc}</p>
      <div class="meta">
        ${x.language ? `<span><i style="background:${LANG_COLORS[x.language] || "var(--muted)"}"></i>${esc(x.language)}</span>` : ""}
        <span>★ ${x.stargazers_count}</span>
        <span>${t.updated(new Date(x.pushed_at))}</span>
      </div>
    </article>`).join("");
}
// Daily snapshot written by the profile-cards workflow. The live API is only a fallback:
// without a token it allows 60 requests per hour per visitor IP, then answers 403.
const SNAPSHOT = `https://raw.githubusercontent.com/${USER}/sakerly/main/data/github.json`;
const getJSON = url => fetch(url, { signal: AbortSignal.timeout(8000) }).then(r => r.ok ? r.json() : Promise.reject(new Error(r.status)));
const api = path => getJSON("https://api.github.com" + path);
getJSON(SNAPSHOT)
  .catch(() => Promise.all([api(`/users/${USER}`), api(`/users/${USER}/repos?sort=pushed&per_page=100`)])
    .then(([user, repos]) => ({ user, repos })))
  .then(({ user, repos: list }) => {
    const own = list.filter(x => !x.fork);
    $("s-repos").textContent = user.public_repos;
    $("s-followers").textContent = user.followers;
    $("s-stars").textContent = own.reduce((s, x) => s + x.stargazers_count, 0);
    repos = own.filter(x => x.name.toLowerCase() !== USER.toLowerCase()).slice(0, 6);
  })
  .catch(e => { repos = e; })
  .finally(renderRepos);


$("year").textContent = new Date().getFullYear();
$("s-tech").textContent = STACK.flat().length;
function setMenu(open) {
  $("links").classList.toggle("open", open);
  $("menu").setAttribute("aria-expanded", String(open));
}
$("menu").onclick = () => setMenu(!$("links").classList.contains("open"));
document.addEventListener("click", e => { if (!e.target.closest("#menu")) setMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
renderText();
