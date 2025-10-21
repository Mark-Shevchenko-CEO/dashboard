// Файл даних читаємо через fetch
const CARDS = document.getElementById("cards");
const RANGE_INPUTS = [...document.querySelectorAll('input[name="range"]')];

let store = { items: [], range: "daily" };

// Рендер картки
function renderCard(item, range) {
  const tpl = document.getElementById("card-tpl");
  const node = tpl.content.firstElementChild.cloneNode(true);

  // Кольорова шапка (м'який фон)
  node.style.setProperty(
    "background",
    `linear-gradient(180deg, ${item.color}33, #ffffff08)`
  );

  node.querySelector(".card-title").textContent = item.title;

  const { current, previous } = item.timeframes[range];
  node.querySelector(".current").textContent = `${current} год`;
  node.querySelector(".previous").textContent =
    range === "daily" ? `Вчора — ${previous} год`
    : `Минулого тижня — ${previous} год`;

  return node;
}

// Повний рендер
function render() {
  CARDS.innerHTML = "";
  const frag = document.createDocumentFragment();
  store.items.forEach(it => frag.appendChild(renderCard(it, store.range)));
  CARDS.appendChild(frag);
}

// Перемикач періоду
RANGE_INPUTS.forEach(r =>
  r.addEventListener("change", e => {
    store.range = e.target.value;
    render();
  })
);

// Додавання активності з форми
function addTask(title, hours) {
  const rounded = Number(hours);
  if (!title || isNaN(rounded) || rounded < 0) return;

  // Додаємо новий елемент у пам'яті (без запису у файл)
  store.items.unshift({
    title,
    color: "#6c8cff",
    timeframes: {
      daily: { current: store.range === "daily" ? rounded : 0, previous: 0 },
      weekly: { current: store.range === "weekly" ? rounded : 0, previous: 0 }
    }
  });
  render();
}

// Обробник форми
document.getElementById("addForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("taskTitle").value.trim();
  const hours = document.getElementById("taskHours").value.trim();
  addTask(title, hours);
  e.target.reset();
});

// Старт: завантажити дані і відрендерити
fetch("data.json")
  .then(r => r.json())
  .then(data => {
    store.items = data;
    render();
  })
  .catch(err => {
    console.error("Помилка читання data.json:", err);
    // Фолбек, якщо файл недоступний
    store.items = [];
    render();
  });
