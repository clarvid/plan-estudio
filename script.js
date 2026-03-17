document.addEventListener('DOMContentLoaded', function () {
  const cards = document.querySelectorAll('.card');
  const modal = document.getElementById('modal');
  const closeBtn = document.getElementById('modal-close');
  const backdrop = document.getElementById('backdrop');
  const checklistEl = document.getElementById('checklist');
  const progressBar = document.getElementById('progress-bar');

  cards.forEach(card => {
    card.addEventListener('click', () => openModal(card));
    ensureMiniProgress(card);
  });

  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  function openModal(card) {
    const day = card.dataset.day || '0';
    const title = card.querySelector('h2').textContent;
    document.getElementById('modal-title').textContent = title;

    // get items from card details
    const items = Array.from(card.querySelectorAll('.details li')).map(li => li.textContent.trim());
    renderChecklist(day, items);

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function renderChecklist(day, items) {
    const key = 'plan14-day-' + day;
    let saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (!Array.isArray(saved) || saved.length !== items.length) {
      saved = items.map(() => false);
      localStorage.setItem(key, JSON.stringify(saved));
    }

    checklistEl.innerHTML = '';

    items.forEach((text, i) => {
      const li = document.createElement('li');
      li.className = saved[i] ? 'done' : '';

      const id = `chk-${day}-${i}`;
      li.innerHTML = `<label for="${id}"><input id="${id}" type="checkbox" data-index="${i}" ${saved[i] ? 'checked' : ''}><span class="txt">${text}</span></label>`;

      checklistEl.appendChild(li);

      const cb = li.querySelector('input[type="checkbox"]');
      cb.addEventListener('change', () => {
        saved[cb.dataset.index] = cb.checked;
        localStorage.setItem(key, JSON.stringify(saved));
        li.classList.toggle('done', cb.checked);
        updateProgressBar(saved);
        updateMiniProgress(day, saved);
      });
    });

    updateProgressBar(saved);
    // update mini progress inside the card
    updateMiniProgress(day, saved);
  }

  function updateProgressBar(arr) {
    const total = arr.length || 1;
    const done = arr.filter(Boolean).length;
    const pct = Math.round((done / total) * 100);
    progressBar.style.width = pct + '%';
  }

  function ensureMiniProgress(card){
    const day = card.dataset.day;
    if (!day) return;
    if (card.querySelector('.mini-progress')) return;
    const wrap = document.createElement('div');
    wrap.className = 'mini-progress';
    wrap.innerHTML = '<div class="mini-progress-bar" style="width:0%"></div>';
    // insert after h2
    const h2 = card.querySelector('h2');
    if (h2 && h2.nextSibling) h2.parentNode.insertBefore(wrap, h2.nextSibling);
    else card.appendChild(wrap);

    // initialise from storage if present
    const key = 'plan14-day-' + day;
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (Array.isArray(saved)) updateMiniProgress(day, saved);
  }

  function updateMiniProgress(day, savedArray){
    const pct = Math.round((savedArray.filter(Boolean).length / (savedArray.length || 1)) * 100);
    const card = document.querySelector(`.card[data-day="${day}"]`);
    if (!card) return;
    const bar = card.querySelector('.mini-progress-bar');
    if (bar) bar.style.width = pct + '%';
    // toggle completed state when fully checked
    if (pct === 100) {
      card.classList.add('completed');
    } else {
      card.classList.remove('completed');
    }
  }
  
});
