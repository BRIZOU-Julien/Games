let zTop = 1000;

/* ─────────────── Jeux list ─────────────── */
/* A B C D E F G H I J K L M N O P Q R S T U V W X Y Z */
const gameSlugs = [
  'Abiotic_Factor', 'Art_Of_Rally', 'Bendy_And_The_Dark_Revival', 'Bendy_And_The_Ink_Machine', 'Big_Walk', 'Bionic_Bay', 'Blood_Vial', 'Bombanana', 'Caravan_Sandwitch', 'Fez', 'Firewatch', 'For_The_King', 'Friends_vs_Friends', 'Fumes', 
  'Gamble_With_Your_Friends', 'Gris', 'Gun_Frog', 'How_To_Fish', 'Inscryption', 'Journey', 'Judofuri', 'Kena_Bridges_of_Spirits', 'Lil_Gator_Game', 'Lost_In_Random', 'Lost_In_Random_The_Eternal_Die',
  'Meccha_Chameleon', 'Mika_and_the_Mountain_Witch', 'Murky_Divers', 'No_Rest_For_The_Wicked', 'Outer_Wilds', 'Pit_Of_Goblin', 'Planet_Crafter', 'Poco', 'Prince_of_Persia_The_Forgotten_Sands', 'Prince_of_Persia_The_Sands_of_Time', 'Prince_of_Persia_The_Lost_Crown',
  'Rain_World', 'Reventure', 'RV_There_Yet', 'Selfloss', 'Shady_Part_Of_Me', 'Sheepy_A_Short_Adventure', 'South_Of_Midnight', 'Spilled', 'Storebound', 'The_Last_Campfire', 'Thronefall', 'Viewfinder', 'Voyagers_Of_Nera', 'Wizard_With_A_Gun',
];

/* ──────────────────────────────────────────
   Helpers for broken-overlay & separator
   ────────────────────────────────────────── */
function updateSeparator() {
  const sep  = document.getElementById('separator');
  const wins = [...document.querySelectorAll('.xp-window')];
  const visible = wins.filter(w => getComputedStyle(w).display !== 'none');
  sep.style.display = visible.length > 1 ? 'block' : 'none';
  visible.length === 0 ? showBrokenOverlay() : hideBrokenOverlay();
}
function hideBrokenOverlay() {
  document.getElementById('broken-overlay').classList.remove('visible');
}
function showBrokenOverlay() {
  document.getElementById('broken-overlay').classList.add('visible');
}

/* ─────────────── Window bootstrapping ─────────────── */
function setupWindow(win) {
  const title    = win.dataset.title || 'Fenêtre';
  const btnMin   = win.querySelector('.minimize');
  const btnMax   = win.querySelector('.maximize');
  const btnClose = win.querySelector('.close');
  const titlebar = win.querySelector('.titlebar');

  // bring-to-front
  function bringToFront() { win.style.zIndex = ++zTop; }
  win.addEventListener('mousedown', bringToFront);
  win.bringToFront = bringToFront;

  /* DRAG on #win-pc and #win-insta */
  if (win.id === 'win-pc' || win.id === 'win-insta' || win.id === 'win-mail') {
    let isDragging = false, offsetX = 0, offsetY = 0;
    titlebar.addEventListener('mousedown', e => {
      if (e.button !== 0 || win.classList.contains('maximized')) return;
      isDragging = true; bringToFront();
      const rect = win.getBoundingClientRect();
      win.style.position = 'absolute';
      win.style.margin   = '0';
      win.style.left     = rect.left + 'px';
      win.style.top      = rect.top  + 'px';
      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;
      document.addEventListener('mousemove', onDrag);
      document.addEventListener('mouseup',   stopDrag);
      e.preventDefault();
    });
    function onDrag(e) {
      if (!isDragging) return;
      win.style.left = `${e.clientX - offsetX}px`;
      win.style.top  = `${e.clientY - offsetY}px`;
    }
    function stopDrag() {
      isDragging = false;
      document.removeEventListener('mousemove', onDrag);
      document.removeEventListener('mouseup',   stopDrag);
    }
  }


  /* Resize handle */
  let isResizing = false, startW = 0, startH = 0, startX = 0, startY = 0;
  const minW = 200, minH = 100;
  const handle = document.createElement('div');
  handle.className = 'resize-handle br';
  win.appendChild(handle);
  handle.addEventListener('mousedown', e => {
    if (e.button !== 0) return;
    isResizing = true; bringToFront();
    const rect = win.getBoundingClientRect();
    startW = rect.width; startH = rect.height;
    startX = e.clientX;  startY = e.clientY;
    document.addEventListener('mousemove', onResize);
    document.addEventListener('mouseup',   stopResize);
    e.stopPropagation(); e.preventDefault();
  });
  function onResize(e) {
    if (!isResizing) return;
    win.style.width  = `${Math.max(minW, startW + e.clientX - startX)}px`;
    win.style.height = `${Math.max(minH, startH + e.clientY - startY)}px`;
  }
  function stopResize() {
    isResizing = false;
    document.removeEventListener('mousemove', onResize);
    document.removeEventListener('mouseup',   stopResize);
  }

  /* Window controls */
  btnMax.addEventListener('click', e => {
    e.stopPropagation();
    const maximized = win.classList.toggle('maximized');
    btnMax.textContent = maximized ? '❐' : '☐';
    bringToFront();
  });

  btnMin.addEventListener('click', e => {
    e.stopPropagation();
    win.style.display = 'none';
    const tb      = document.getElementById('taskbar');
    const taskBtn = document.createElement('button');
    taskBtn.className = 'taskbar-btn';
    taskBtn.textContent = title;
    taskBtn.addEventListener('click', () => {
      win.style.display = '';
      bringToFront();
      taskBtn.remove();
      updateSeparator();
    });
    tb.appendChild(taskBtn);
    updateSeparator();
  });

  // **Updated**: hide—not remove—PC or Insta windows so they can re-open infinitely
  btnClose.addEventListener('click', e => {
    e.stopPropagation();
    if (win.id === 'win-pc' || win.id === 'win-insta' || win.id === 'win-mail') {
      win.style.display = 'none';
    } else {
      win.remove();
    }
    updateSeparator();
  });
}

/* ───────── Twitch status ───────── */
const clientId    = 'YOUR_CLIENT_ID';
const accessToken = 'YOUR_OAUTH_TOKEN';
const userLogin   = 'julienbrizou';
const profileEl   = document.querySelector('.profile');
const statusText  = document.getElementById('stream-text');
async function checkStream() {
  try {
    const res  = await fetch(`https://api.twitch.tv/helix/streams?user_login=${userLogin}`, {
      headers: { 'Client-ID': clientId, 'Authorization': `Bearer ${accessToken}` }
    });
    const json = await res.json();
    if (json.data?.length) {
      profileEl.classList.replace('offline','online');
      statusText.textContent = 'Online';
    } else {
      profileEl.classList.replace('online','offline');
      statusText.textContent = 'Offline';
    }
  } catch {}
}
checkStream();
setInterval(checkStream, 60_000);

/* ───────── Primary link cards ───────── */
const primaryCards = document.querySelectorAll('.links.primary .link-card');
primaryCards.forEach(c => {
  c.addEventListener('click', goToLink);
  c.querySelector('.menu').addEventListener('click', e => e.stopPropagation());
});

function goToLink() {
  const dest = this.dataset.link;

  // Mon PC
  if (dest === 'mon-pc') {
    const pcWin = document.getElementById('win-pc');
    if (!pcWin) return;
    pcWin.style.display = '';
    pcWin.bringToFront();
    pcWin.style.position = 'fixed';
    pcWin.style.transition = 'none';
    requestAnimationFrame(() => {
      const { width: w, height: h } = pcWin.getBoundingClientRect();
      pcWin.style.left = `${(window.innerWidth - w)/2}px`;
      pcWin.style.top  = `${(window.innerHeight - h)/2}px`;
    });
    return;
  }

  // Mon Email
  if (dest === 'mail') {
    const mailWin = document.getElementById('win-mail');
    if (!mailWin) return;
    mailWin.style.display = '';
    mailWin.bringToFront();
    mailWin.style.position = 'fixed';
    mailWin.style.transition = 'none';
    // Size Window Mail
    mailWin.style.width = '600px';
    mailWin.style.height = '120px';
    requestAnimationFrame(() => {
      const { width: w, height: h } = mailWin.getBoundingClientRect();
      mailWin.style.left = `${(window.innerWidth - w)/2}px`;
      mailWin.style.top  = `${(window.innerHeight - h)/2}px`;
    });
    return;
  }

  // Instagram
  /*if (dest === 'insta') {
    const instaWin = document.getElementById('win-insta');
    if (!instaWin) return;
    instaWin.style.display = '';
    instaWin.bringToFront();
    instaWin.style.position = 'fixed';
    instaWin.style.transition = 'none';
    requestAnimationFrame(() => {
      const { width: w, height: h } = instaWin.getBoundingClientRect();
      instaWin.style.left = `${(window.innerWidth - w)/2}px`;
      instaWin.style.top  = `${(window.innerHeight - h)/2}px`;
    });
    return;
  }*/

    // Mail
  /*if (dest === 'mail') {
    const instaWin = document.getElementById('win-mail');
    if (!instaWin) return;
    instaWin.style.display = '';
    instaWin.bringToFront();
    instaWin.style.position = 'fixed';
    instaWin.style.transition = 'none';
    requestAnimationFrame(() => {
      const { width: w, height: h } = instaWin.getBoundingClientRect();
      instaWin.style.left = `${(window.innerWidth - w)/2}px`;
      instaWin.style.top  = `${(window.innerHeight - h)/2}px`;
    });
    return;
  }*/

  // Other externals
  const urlMap = {
    artstation:   'https://www.artstation.com/julienbrizou',
    insta:        'https://www.instagram.com/julienbrizou/',
    twitter:      'https://x.com/brizou_julien',
    //'chaine-vod': 'https://www.youtube.com/@mnkway/featured',
    //letterboxd:   'https://letterboxd.com/mnkway/',
  };
  if (urlMap[dest]) {
    window.open(urlMap[dest], '_blank');
    return;
  }

  // Jeux entries
  if (dest.startsWith('jeux/')) {
    window.location.href = `${dest}/game.html`;
    return;
  }

  // Fallback
  window.location.href = `dest}`;
}

/* ───────── Auto-load jeux ───────── */
function autoLoadJeux() {
  const container = document.getElementById('jeux-list');
  gameSlugs.forEach(slug => {
    const label = slug.replace(/_/g, ' ');
    const card  = document.createElement('div');
    card.className       = 'link-card';
    card.dataset.link    = `jeux/${slug}`;
    /*card.innerHTML       = `<span class="text">${label}</span><span class="menu">⋮</span>`;*/
    card.innerHTML = `
  <img
    class="game-icon"
    src="images/game-icons/${slug}.png"
    alt="${label}"
  >

  <span class="text">${label}</span>

  <span class="menu">⋮</span>
  `;

    card.addEventListener('click', goToLink);
    card.querySelector('.menu').addEventListener('click', e => e.stopPropagation());
    container.appendChild(card);
  });
}

/* ───────── Live search ───────── */
function setupJeuxSearch() {
  const input = document.getElementById('game-search');
  if (!input) return;
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    document.querySelectorAll('#jeux-list .link-card').forEach(card => {
      const title = card.querySelector('.text').textContent.toLowerCase();
      card.style.display = title.includes(q) ? '' : 'none';
    });
  });
}

/* ───────── Boot ───────── */
document.querySelectorAll('.xp-window').forEach(setupWindow);
document.getElementById('reset-link')?.addEventListener('click', e => {
  e.preventDefault();
  window.location.reload();
});
autoLoadJeux();
setupJeuxSearch();
updateSeparator();
