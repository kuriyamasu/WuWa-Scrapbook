const grid = document.getElementById("grid");
const empty = document.getElementById("empty");
const searchInput = document.getElementById("search");
const filterAttribute = document.getElementById("filter-attribute");
const filterRarity = document.getElementById("filter-rarity");

let resonators = [];

async function loadResonators() {
  try {
    const res = await fetch("data/resonators.json");
    if (!res.ok) throw new Error("HTTP " + res.status);
    resonators = await res.json();
    populateAttributeFilter();
    render();
  } catch (err) {
    console.error(err);
    grid.innerHTML = `<p class="empty">Failed to load data.</p>`;
  }
}

function populateAttributeFilter() {
  const attributes = [...new Set(resonators.map(c => c.attribute))].sort();
  attributes.forEach(att => {
    const opt = document.createElement("option");
    opt.value = att;
    opt.textContent = att;
    filterAttribute.appendChild(opt);
  });
}

function makePlaceholder() {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="300" height="400">
      <rect width="100%" height="100%" fill="#222"/>
      <text x="50%" y="50%" fill="#888" font-size="16"
            text-anchor="middle" dominant-baseline="middle">No Image</text>
    </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function render() {
  const q = searchInput.value.trim().toLowerCase();
  const att = filterAttribute.value;
  const rar = filterRarity.value;

  const filtered = resonators.filter(c => {
    const matchName = c.name.toLowerCase().includes(q);
    const matchAtt = !att || c.attribute === att;
    const matchRar = !rar || String(c.rarity) === rar;
    return matchName && matchAtt && matchRar;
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

    const img = document.createElement("img");
    img.src = c.image;
    img.alt = c.name;
    img.loading = "lazy";
    img.onerror = () => {
      img.onerror = null;
      img.src = makePlaceholder();
    };

    const body = document.createElement("div");
    body.className = "card-body";

    const name = document.createElement("h3");
    name.className = "card-name";
    name.textContent = c.name;

    const meta = document.createElement("div");
    meta.className = "card-meta";

    const bRarity = document.createElement("span");
    bRarity.className = `badge rarity-${c.rarity}`;
    bRarity.textContent = `${c.rarity} Stars`;

    const bAttr = document.createElement("span");
    bAttr.className = "badge";
    bAttr.textContent = c.attribute;

    const bWeapon = document.createElement("span");
    bWeapon.className = "badge";
    bWeapon.textContent = c.weapon;

    meta.appendChild(bRarity);
    meta.appendChild(bAttr);
    meta.appendChild(bWeapon);

    body.appendChild(name);
    body.appendChild(meta);

    card.appendChild(img);
    card.appendChild(body);
    grid.appendChild(card);
  });
}

searchInput.addEventListener("input", render);
filterAttribute.addEventListener("change", render);
filterRarity.addEventListener("change", render);

loadResonators();
