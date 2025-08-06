const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const categorySelect = document.getElementById('category-select');
const container = document.getElementById('todo-container');
const searchInput = document.getElementById('search-input');
const newCategoryInput = document.getElementById('new-category');
const addCategoryBtn = document.getElementById('add-category-btn');
const exportBtn = document.getElementById('export-btn');
const importBtn = document.getElementById('import-btn');
const importInput = document.getElementById('import-input');
let todos = JSON.parse(localStorage.getItem('todos')) || {
  Отдых: [],
  Спорт: [],
  Учёба: [],
  Работа: []
};
function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}
function updateCategorySelect() {
  categorySelect.innerHTML = '';
  Object.keys(todos).forEach(cat => {
    const option = document.createElement('option');
    option.value = cat;
    option.textContent = cat;
    categorySelect.appendChild(option);
  });
}

function renderTodos(filter = '') {
  container.innerHTML = '';
  const lowerFilter = filter.toLowerCase();

  for (const category in todos) {
    const filtered = todos[category].filter(todo =>
      todo.text.toLowerCase().includes(lowerFilter)
    );

    if (filtered.length === 0) continue;

    const groupDiv = document.createElement('div');
    groupDiv.className = 'group';

    const title = document.createElement('h2');
    title.textContent = category;
    groupDiv.appendChild(title);

    const ul = document.createElement('ul');
    ul.dataset.category = category;

    filtered.forEach((todo, index) => {
      const li = document.createElement('li');
      li.draggable = true;
      li.dataset.index = index;
      li.classList.toggle('done', todo.done);

      const taskSpan = document.createElement('span');
      taskSpan.textContent = todo.text;
      taskSpan.style.cursor = 'pointer';
      taskSpan.addEventListener('click', () => {
        todo.done = !todo.done;
        saveTodos();
        renderTodos(searchInput.value);
      });

      li.appendChild(taskSpan);

      const actions = document.createElement('div');
      actions.className = 'actions';

      const editBtn = document.createElement('button');
      editBtn.className = 'edit-btn';
      editBtn.innerHTML = '✏️';
      editBtn.title = 'Редактировать';
      editBtn.addEventListener('click', () => {
        const newText = prompt('Изменить задачу:', todo.text);
        if (newText !== null && newText.trim() !== '') {
          todo.text = newText.trim();
          saveTodos();
          renderTodos(searchInput.value);
        }
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.innerHTML = '🗑️';
      deleteBtn.title = 'Удалить';
      deleteBtn.addEventListener('click', () => {
        todos[category].splice(index, 1);
        saveTodos();
        renderTodos(searchInput.value);
      });

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);
      li.appendChild(actions);

      li.addEventListener('dragstart', e => {
        li.classList.add('dragging');
        e.dataTransfer.setData('text/plain', JSON.stringify({ category, index }));
      });

      li.addEventListener('dragend', () => {
        li.classList.remove('dragging');
      });

      ul.appendChild(li);
    });

    ul.addEventListener('dragover', e => e.preventDefault());

    ul.addEventListener('drop', e => {
      e.preventDefault();
      const data = JSON.parse(e.dataTransfer.getData('text/plain'));
      if (data.category !== ul.dataset.category) return;
      const dragged = todos[data.category][data.index];
      todos[data.category].splice(data.index, 1);
      const targetIndex = parseInt(
        e.target.closest('li')?.dataset.index ?? todos[category].length
      );
      todos[category].splice(targetIndex, 0, dragged);
      saveTodos();
      renderTodos(searchInput.value);
    });

    groupDiv.appendChild(ul);
    container.appendChild(groupDiv);
  }
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const text = input.value.trim();
  const category = categorySelect.value;
  if (!text) return;
  todos[category].push({ text, done: false });
  input.value = '';
  saveTodos();
  renderTodos(searchInput.value);
});

addCategoryBtn.addEventListener('click', () => {
  const newCat = newCategoryInput.value.trim();
  if (newCat && !todos[newCat]) {
    todos[newCat] = [];
    newCategoryInput.value = '';
    updateCategorySelect();
    saveTodos();
    renderTodos(searchInput.value);
  }
});

searchInput.addEventListener('input', () => {
  renderTodos(searchInput.value);
});
exportBtn.addEventListener('click', () => {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(todos, null, 2));
  const dl = document.createElement('a');
  dl.setAttribute('href', dataStr);
  dl.setAttribute('download', 'todos.json');
  dl.click();
});

importBtn.addEventListener('click', () => importInput.click());

importInput.addEventListener('change', () => {
  const file = importInput.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = e => {
    try {
      const imported = JSON.parse(e.target.result);
      todos = imported;
      saveTodos();
      updateCategorySelect();
      renderTodos(searchInput.value);
    } catch {
      alert('Ошибка при импорте файла.');
    }
  };
  reader.readAsText(file);
});

updateCategorySelect();
renderTodos();

