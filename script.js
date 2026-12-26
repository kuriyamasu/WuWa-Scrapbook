const grid = document.getElementById("grid");
const empty = document.getElementById("empty");
const searchInput = document.getElementById("search");
const filterElement = document.getElementById("filter-element");
const filterRarity = document.getElementById("filter-rarity");

let characters = [];

async function loadCharacters() {
  try {
    const res = await fetch("data/characters.json");
    if (!res.ok) throw new Error("Gagal memuat data");
    characters = await res.json();
    populateElementFilter();
    render();
  } catch (err) {
    console.error(err);
    grid.innerHTML = `<p class="empty">Gagal memuat data karakter.</p>`;
  }
}

function populateElementFilter() {
  const elements = [...new Set(characters.map(c => c.element))].sort();
  elements.forEach(el => {
    const opt = document.createElement("option");
    opt.value = el;
    opt.textContent = el;
    filterElement.appendChild(opt);
  });
}

function render() {
  const q = searchInput.value.trim().toLowerCase();
  const el = filterElement.value;
  const rar = filterRarity.value;

  const filtered = characters.filter(c => {
    const matchName = c.name.toLowerCase().includes(q);
    const matchEl = !el || c.element === el;
    const matchRar = !rar || String(c.rarity) === rar;
    return matchName && matchEl && matchRar;
  });

  grid.innerHTML = "";

  if (filtered.length === 0) {
    empty.hidden = false;
    return;
  }
  empty.hidden = true;

  filtered.forEach(c => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <img src="${c.image}" alt="${c.name}" loading="lazy"
           onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22400%22><rect width=%22100%25%22 height=%22100%25%22 fill=%22%23222%22/><text x=%2250%25%22 y=%2250%25%22 fill=%22%23888%22%22 font-size=%2216%22 text-anchor=%22middle%22>No Image</text></svg>'">
      <div class="card-body">
        <h3 class="card-name">${c.name}</h3>
        <div class="card-meta">
          <span class="badge rarity-${c.rarity}">${c.rarity}★</span>
          <span class="badge">${c.element}</span>
          <span class="badge">${c.weapon}</span>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

searchInput.addEventListener("input", render);
filterElement.addEventListener("change", render);
filterRarity.addEventListener("change", render);

loadCharacters();
