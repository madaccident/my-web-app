/* -------------------------
   Helper: parse Moscow time string "YYYY-MM-DD HH:mm" -> Date in Astana (Moscow+3)
   ------------------------- */
function moscowToAstanaDate(str){
  const s = str.replace('T',' ').trim();
  const [d, t] = s.split(' ');
  const [y,mo,da] = d.split('-').map(Number);
  const [hh,mm] = (t||'00:00').split(':').map(Number);
  return new Date(y, mo-1, da, hh + 3, mm, 0);
}

/* -------------------------
   BOOKS (localStorage)
   ------------------------- */
const booksKey = 'rr_books_v1';
let books = JSON.parse(localStorage.getItem(booksKey) || '[]');

const booksRow = document.getElementById('booksRow');
const bookForm = document.getElementById('bookForm');
bookForm.addEventListener('submit', (e)=>{
  e.preventDefault();
  const title = document.getElementById('bookTitle').value.trim();
  const author = document.getElementById('bookAuthor').value.trim();
  const date = document.getElementById('bookDate').value || '';
  const cover = document.getElementById('bookCover').value.trim();
  if(!title) return alert('Укажите название');
  const item = { id: Date.now(), title, author, date, cover, read: false };
  books.unshift(item);
  saveAndRenderBooks();
  bookForm.reset();
});

function saveAndRenderBooks(){
  localStorage.setItem(booksKey, JSON.stringify(books));
  renderBooks();
}

function renderBooks(){
  booksRow.innerHTML = '';
  if(books.length===0){
    const empty = document.createElement('div');
    empty.className='card';
    empty.style.padding='18px';
    empty.textContent = 'Список книг пуст — добавь первую книгу.';
    booksRow.appendChild(empty);
    return;
  }
  books.forEach((b,idx)=>{
    const c = document.createElement('div');
    c.className = 'book-card';
    const coverHtml = b.cover ? `<div class="book-cover"><img src="${b.cover}" alt="cover" onerror="this.style.display=\'none\'"></div>` : `<div class="book-cover">обложка</div>`;
    c.innerHTML = `
      ${coverHtml}
      <div class="book-info">
        <h3>${escapeHtml(b.title)}</h3>
        <p>${escapeHtml(b.author || '')}${b.date ? ' • ' + b.date : ''}</p>
        <div style="margin-top:8px;display:flex;gap:8px;align-items:center">
          <label style="color:var(--muted);font-size:13px"><input type="checkbox" ${b.read? 'checked':''} onchange="toggleRead(${b.id})"> Прочитано</label>
        </div>
      </div>
      <div class="card-actions">
        <button class="icon-btn" onclick="editBook(${b.id})" title="Редактировать">✏</button>
        <button class="icon-btn" onclick="deleteBook(${b.id})" title="Удалить">🗑</button>
      </div>
    `;
    booksRow.appendChild(c);
  });
}

function toggleRead(id){
  const i = books.findIndex(x=>x.id===id);
  if(i>=0){ books[i].read = !books[i].read; saveAndRenderBooks(); }
}
function editBook(id){
  const i = books.findIndex(x=>x.id===id);
  if(i<0) return;
  const b = books[i];
  const title = prompt('Новое название', b.title) || b.title;
  const author = prompt('Новый автор', b.author) || b.author;
  const date = prompt('Дата прочтения (YYYY-MM-DD)', b.date) || b.date;
  const cover = prompt('Ссылка на обложку (URL)', b.cover) || b.cover;
  books[i] = {...b, title, author, date, cover};
  saveAndRenderBooks();
}
function deleteBook(id){
  if(!confirm('Удалить книгу?')) return;
  books = books.filter(x=>x.id!==id);
  saveAndRenderBooks();
}

function escapeHtml(s){ return (s||'').toString().replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;') }
renderBooks();

/* -------------------------
   Tabs
   ------------------------- */
document.querySelectorAll('.tab-btn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});
document.querySelectorAll('.subbtn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.subbtn').forEach(b=>b.classList.remove('active'));
    document.querySelectorAll('.sub').forEach(s=>s.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.sub).classList.add('active');
  });
});

/* -------------------------
   F1 data — using your provided banner images
   Sessions times are in Moscow in your list; we convert to Astana (+3h)
   Each session has its own per-second countdown and banner background
   ------------------------- */

const F1_GPS = [
  {
    stage:21, name:"Сан-Паулу, Бразилия",
    banner:"https://www.sports.ru/dynamic_images/news/111/650/070/1/share/e3d9b8_no_logo_no_text.jpg",
     link: "https://vkvideo.ru/video-212096379_456239810", 
    sessions:[
      { time:"2025-11-07 17:30", title:"Свободная практика 1" },
      { time:"2025-11-07 21:30", title:"Спринт-квалификация" },
      { time:"2025-11-08 17:00", title:"Спринт" },
      { time:"2025-11-08 21:00", title:"Квалификация" },
      { time:"2025-11-09 20:00", title:"Гонка (71 круг, 305.879 км)" }
    ]
  },
  {
    stage:22, name:"Лас-Вегас, США",
    banner:"https://i.ytimg.com/vi/rt9b1XOPI0Y/maxresdefault.jpg",
    sessions:[
      { time:"2025-11-21 03:30", title:"Свободная практика 1" },
      { time:"2025-11-21 07:00", title:"Свободная практика 2" },
      { time:"2025-11-22 03:30", title:"Свободная практика 3" },
      { time:"2025-11-22 07:00", title:"Квалификация" },
      { time:"2025-11-23 07:00", title:"Гонка (50 кругов, 309.958 км)" }
    ]
  },
  {
    stage:23, name:"Доха, Катар",
    banner:"https://www.racefans.net/wp-content/uploads/2024/11/racefansdotnet-24-12-01-16-45-53-8-XPB_1322010_HiRes.jpg",
    sessions:[
      { time:"2025-11-28 16:30", title:"Свободная практика 1" },
      { time:"2025-11-28 20:30", title:"Спринт-квалификация" },
      { time:"2025-11-29 17:00", title:"Спринт" },
      { time:"2025-11-29 21:00", title:"Квалификация" },
      { time:"2025-11-30 19:00", title:"Гонка (57 кругов, 308.611 км)" }
    ]
  },
  
];

const gpList = document.getElementById('gpList');
const countdownIntervals = [];

function renderGPs(){
  gpList.innerHTML = '';
  F1_GPS.forEach(gp => {
    const card = document.createElement('div'); card.className='gp-card';
    card.innerHTML = `
      <div class="gp-banner" style="background-image:url('${gp.banner}')"></div>
      <div class="gp-body">
        <h3>Этап ${gp.stage} · 
  <a href="${gp.link}" target="_blank" style="color:inherit;text-decoration:none;">
    ${gp.name}
  </a>
</h3>
        <div class="session-list" id="sessions-${gp.stage}"></div>
      </div>
    `;
    gpList.appendChild(card);

    const sessionsDiv = card.querySelector(`#sessions-${gp.stage}`);
    gp.sessions.forEach((s,si)=>{
      const sdiv = document.createElement('div');
      sdiv.className='session';
      const astDate = moscowToAstanaDate(s.time);
      const display = formatLocal(astDate);
      const id = `cd-${gp.stage}-${si}`;
      sdiv.innerHTML = `<div>
                          <div class="title">${escapeHtml(s.title)}</div>
                          <div class="meta">${display} (Астана)</div>
                        </div>
                        <div class="countdown-small" id="${id}">--:--:--</div>`;
      sessionsDiv.appendChild(sdiv);
      startSessionCountdown(astDate, id);
    });
  });
}

function formatLocal(d){
  const dd = String(d.getDate()).padStart(2,'0');
  const mm = String(d.getMonth()+1).padStart(2,'0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2,'0');
  const min = String(d.getMinutes()).padStart(2,'0');
  return `${dd}.${mm}.${yyyy} ${hh}:${min}`;
}

function startSessionCountdown(targetDate, elId){
  function update(){
    const now = new Date();
    const diff = targetDate - now;
    const el = document.getElementById(elId);
    if(!el) return;
    if(diff <= 0){
      el.textContent = 'Идет / завершено';
      return;
    }
    const sec = Math.floor(diff/1000)%60;
    const min = Math.floor(diff/60000)%60;
    const hrs = Math.floor(diff/3600000)%24;
    const days = Math.floor(diff/86400000);
    el.textContent = `${days}д ${String(hrs).padStart(2,'0')}:${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
  }
  update();
  const id = setInterval(update, 1000);
  countdownIntervals.push(id);
}

/* -------------------------
   Drivers standings (with mini photos)
   ------------------------- */
const drivers = [
  { pos:1, name:"Ландо Норрис", link: "https://ru.wikipedia.org/wiki/Норрис,_Ландо", country:"Великобритания", pts:357, img:"https://avatars.mds.yandex.net/get-entity_search/5321059/1196451549/S600xU_2x" },
  { pos:2, name:"Оскар Пиастри", link: "https://ru.wikipedia.org/wiki/Пиастри,_Оскар",country:"Австралия", pts:356, img:"https://cdn-9.motorsport.com/images/mgl/YBe5yNn2/s300/oscar-piastri-mclaren.webp" },
  { pos:3, name:"Макс Ферстаппен", country:"Нидерланды", pts:321, img:"https://cdn-6.motorsport.com/images/mgl/6D1XbeV0/s300/max-verstappen-red-bull-racing.webp" },
  { pos:4, name:"Джордж Расселл", country:"Великобритания", pts:258, img:"https://cdn-1.motorsport.com/images/mgl/Y998Zb7Y/s300/george-russell-mercedes.webp" },
  { pos:5, name:"Шарль Леклер", country:"Монако", pts:210, img:"https://cdn-9.motorsport.com/images/mgl/YMdm7R32/s300/charles-leclerc-ferrari.webp" },
  { pos:6, name:"Льюис Хэмилтон", country:"Великобритания", pts:146, img:"https://cdn-6.motorsport.com/images/mgl/2y3j5bg6/s300/lewis-hamilton-ferrari.webp" },
  { pos:7, name:"Андреа Кими Антонелли", country:"Италия", pts:97, img:"https://cdn-9.motorsport.com/images/mgl/27vkbNO0/s300/andrea-kimi-antonelli-mercedes.webp" },
  { pos:8, name:"Алекс Албон", country:"Таиланд", pts:73, img:"https://cdn-5.motorsport.com/images/mgl/0rG38zm2/s300/alex-albon-williams.webp" },
  { pos:9, name:"Нико Хюлькенберг", country:"Германия", pts:41, img:"https://cdn-7.motorsport.com/images/mgl/0RrX8LO0/s300/nico-hulkenberg-stake-f1-team.webp" },
  { pos:10, name:"Исак Хаджар", country:"Франция", pts:39, img:"https://cdn-5.motorsport.com/images/mgl/Yv8yaEv0/s300/isack-hadjar.webp" }
];

function renderDrivers(){
  const tbody = document.querySelector('#driversTable tbody');
  tbody.innerHTML = drivers.map(d => `
    <tr>
      <td style="width:40px">${d.pos}</td>
      <td>
        <div class="driver-cell">
          <span class="driver-avatar"><img src="${d.img}" alt="${d.name}" onerror="this.style.display='none'"></span>
          <div>
           <div style="font-weight:700">
  <a href="${d.link}" target="_blank" style="color:inherit;text-decoration:none;">${d.name}</a>
</div>
            <div style="font-size:12px;color:var(--muted)">${d.country}</div>
          </div>
        </div>
      </td>
      <td>${d.country}</td>
      <td style="font-weight:700">${d.pts}</td>
    </tr>
  `).join('');
}

/* Initialize */
renderGPs();
renderDrivers();

/* Clean up intervals when page unloads */
window.addEventListener('beforeunload', ()=>countdownIntervals.forEach(id=>clearInterval(id)));
