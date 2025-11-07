// app.js
const main = document.getElementById('main');
const navHome = document.getElementById('nav-home');
const navBooks = document.getElementById('nav-books');
const navF1 = document.getElementById('nav-f1');

navHome.addEventListener('click', renderHome);
navBooks.addEventListener('click', renderBooks);
navF1.addEventListener('click', renderF1);

function renderHome(){
  main.innerHTML = `
  <div class="container card">
    <h2>Главная</h2>
    <p class="small">Два в одном: управление книгами + календарь Формулы-1.</p>
    <p>Используй меню, чтобы переключаться между страницами.</p>
  </div>`;
}

function getBooks(){
  const raw = localStorage.getItem('books_v1');
  return raw ? JSON.parse(raw) : [];
}
function saveBooks(arr){ localStorage.setItem('books_v1', JSON.stringify(arr)); }

function renderBooks(){
  const books = getBooks();
  main.innerHTML = `
  <div class="container">
    <div class="card">
      <h2>Мои книги</h2>
      <form id="book-form">
        <div class="row">
          <input id="b-title" placeholder="Название" required/>
          <input id="b-author" placeholder="Автор" />
        </div>
        <div class="row">
          <input id="b-date" type="date" />
          <input id="b-file" type="file" accept="image/*"/>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <label><input id="b-read" type="checkbox"/> Прочитано</label>
          <button class="primary" type="submit">Добавить книгу</button>
        </div>
      </form>
      <div id="preview" class="small" style="margin-top:8px"></div>
      <div id="book-list" class="book-list"></div>
    </div>
  </div>`;

  const form = document.getElementById('book-form');
  const fileInput = document.getElementById('b-file');
  const preview = document.getElementById('preview');

  // превью изображения
  fileInput.addEventListener('change', (e)=>{
    const f = e.target.files[0];
    if(!f) { preview.textContent=''; return; }
    const reader = new FileReader();
    reader.onload = ()=> preview.innerHTML = `<img src="${reader.result}" style="height:120px;object-fit:cover;border-radius:8px"/>`;
    reader.readAsDataURL(f);
  });

  form.addEventListener('submit', (ev)=>{
    ev.preventDefault();
    const title = document.getElementById('b-title').value.trim();
    const author = document.getElementById('b-author').value.trim();
    const date = document.getElementById('b-date').value;
    const read = document.getElementById('b-read').checked;
    const file = fileInput.files[0];

    if(!title) return alert('Укажите название книги.');

    const newBook = {id:Date.now(), title, author, date, read, cover:null};
    if(file){
      const reader = new FileReader();
      reader.onload = ()=>{
        newBook.cover = reader.result; // dataURL
        const arr = getBooks();
        arr.unshift(newBook);
        saveBooks(arr);
        renderBooks();
      };
      reader.readAsDataURL(file);
    } else {
      const arr = getBooks();
      arr.unshift(newBook);
      saveBooks(arr);
      renderBooks();
    }
  });

  // render list
  const listContainer = document.getElementById('book-list');
  if(books.length===0) listContainer.innerHTML = '<p class="small">Список пуст — добавь первую книгу.</p>';
  else {
    listContainer.innerHTML = books.map(b => `
      <div class="book-item">
        ${b.cover ? `<img src="${b.cover}" alt="cover"/>` : `<div style="height:150px;background:#f0f0f0;display:flex;align-items:center;justify-content:center;color:#999">No cover</div>`}
        <div><strong>${escapeHtml(b.title)}</strong></div>
        <div class="small">${escapeHtml(b.author || '')}</div>
        <div class="small">${b.date ? 'Прочитана: ' + b.date : ''}</div>
        <div class="controls">
          <button onclick="toggleRead(${b.id})">${b.read ? 'Снять галочку' : 'Отметить прочитано'}</button>
          <button onclick="deleteBook(${b.id})">Удалить</button>
        </div>
      </div>
    `).join('');
  }
}

// утилиты
function escapeHtml(s){ return s? s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;') : ''; }

window.toggleRead = function(id){
  const arr = getBooks();
  const idx = arr.findIndex(x => x.id===id);
  if(idx===-1) return;
  arr[idx].read = !arr[idx].read;
  saveBooks(arr);
  renderBooks();
};

window.deleteBook = function(id){
  if(!confirm('Удалить книгу?')) return;
  const arr = getBooks().filter(x=>x.id!==id);
  saveBooks(arr);
  renderBooks();
};

// ---- F1 page ----
function renderF1(){
  main.innerHTML = `
  <div class="container">
    <div class="card">
      <h2>Календарь Формулы-1</h2>
      <p class="small">Обратный отсчёт до ближайшего Гран-При и ссылки на трансляции.</p>
      <div id="next-gp" style="margin:12px 0"></div>
      <div id="f1-list"></div>
    </div>
  </div>`;
  renderF1List();
}

function renderF1List(){
  const list = document.getElementById('f1-list');
  // F1_RACES определён в f1data.js
  const now = new Date();
  const sorted = F1_RACES.slice().sort((a,b)=> new Date(a.date) - new Date(b.date));
  // ближайшая гонка в будущем
  const next = sorted.find(r => new Date(r.date) >= (new Date()).setHours(0,0,0,0));
  const nextNode = document.getElementById('next-gp');
  if(next){
    nextNode.innerHTML = `<div class="card"><strong>Ближайший ГП:</strong> ${next.name} — <span class="countdown" id="cd-next">...</span> — <a class="link" href="${next.link}" target="_blank">страница гонки</a></div>`;
    startCountdown(next.date, document.getElementById('cd-next'));
  } else nextNode.innerHTML = `<div class="small">Ближайший ГП не найден в календаре.</div>`;

  list.innerHTML = sorted.map(r => `
    <div class="f1-item">
      <div>
        <div><strong>${r.name}</strong></div>
        <div class="small">${r.date}</div>
      </div>
      <div style="text-align:right">
        <div id="cd-${r.id}" class="small">...</div>
        <div style="margin-top:6px"><a class="link" href="${r.link}" target="_blank">Трансляция / информация</a></div>
      </div>
    </div>`).join('');

  // инициализируем для всех элементов
  sorted.forEach(r => {
    const el = document.getElementById('cd-'+r.id);
    if(el) startCountdown(r.date, el);
  });
}

function startCountdown(dateISO, el){
  function update(){
    const now = new Date();
    const target = new Date(dateISO + 'T00:00:00'); // начало дня гонки
    const diff = target - now;
    if(diff <= 0){ el.textContent = 'Гонка в процессе или уже прошла'; return; }
    const days = Math.floor(diff / (1000*60*60*24));
    const hours = Math.floor((diff % (1000*60*60*24)) / (1000*60*60));
    const mins = Math.floor((diff % (1000*60*60)) / (1000*60));
    el.textContent = `${days} д ${hours} ч ${mins} мин`;
  }
  update();
  setInterval(update, 60*1000);
}

// начальная загрузка
renderHome();
