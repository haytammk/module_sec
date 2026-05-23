const body = document.body;
const themeToggle = document.getElementById("themeToggle");
const resetProgress = document.getElementById("resetProgress");
const searchInput = document.getElementById("searchInput");
const searchCount = document.getElementById("searchCount");
const searchable = Array.from(document.querySelectorAll("[data-search]"));
const progressInputs = Array.from(document.querySelectorAll("[data-progress]"));
const navLinks = Array.from(document.querySelectorAll(".nav-list a"));

const savedTheme = localStorage.getItem("si-theme");
if (savedTheme === "light") {
  body.classList.add("light");
  themeToggle.textContent = "Mode sombre";
}

themeToggle.addEventListener("click", () => {
  body.classList.toggle("light");
  const isLight = body.classList.contains("light");
  themeToggle.textContent = isLight ? "Mode sombre" : "Mode clair";
  localStorage.setItem("si-theme", isLight ? "light" : "dark");
});

progressInputs.forEach((input) => {
  const key = `si-progress-${input.dataset.progress}`;
  input.checked = localStorage.getItem(key) === "done";
  input.addEventListener("change", () => {
    localStorage.setItem(key, input.checked ? "done" : "todo");
  });
});

resetProgress.addEventListener("click", () => {
  progressInputs.forEach((input) => {
    input.checked = false;
    localStorage.removeItem(`si-progress-${input.dataset.progress}`);
  });
});

function normalize(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function runSearch() {
  const query = normalize(searchInput.value.trim());
  let visibleCount = 0;

  searchable.forEach((element) => {
    const text = normalize(element.textContent);
    const match = !query || text.includes(query);
    element.classList.toggle("hidden-by-search", !match);
    if (match) visibleCount += 1;
  });

  searchCount.textContent = query ? `${visibleCount} blocs trouvés` : "Tout le cours";
}

searchInput.addEventListener("input", runSearch);

document.querySelectorAll(".flashcard").forEach((card) => {
  const front = card.textContent;
  const back = card.dataset.answer;

  card.addEventListener("click", () => {
    const flipped = card.classList.toggle("is-flipped");
    card.textContent = flipped ? back : front;
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visible) return;

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${visible.target.id}`);
    });
  },
  {
    rootMargin: "-25% 0px -60% 0px",
    threshold: [0.08, 0.2, 0.4]
  }
);

document.querySelectorAll("section[id], header[id]").forEach((section) => observer.observe(section));

document.querySelectorAll("details.concept-block").forEach((block) => {
  block.addEventListener("toggle", () => {
    if (block.open && searchInput.value.trim()) {
      block.scrollIntoView({ block: "nearest" });
    }
  });
});
