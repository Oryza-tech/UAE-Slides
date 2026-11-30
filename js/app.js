document.addEventListener('DOMContentLoaded', async () => {
  // 1. Fetch Slide Data & Configuration
  const res = await fetch('./data/slides.json');
  const data = await res.json();
  
  const S = data.slides;
  const P = S.map(s => s.pos);
  const WW = data.config.worldWidth || 9600;
  const WH = data.config.worldHeight || 5800;
  const LS = data.config.storagePrefix || 'uae_';
  const N = S.length;
  const TOTAL_STEPS = N + 1;

  const world = document.getElementById('world');
  const refs = document.getElementById('refs');
  const lightbox = document.getElementById('img-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');
  const lbCounter = document.getElementById('lb-counter');
  const lbSource = document.getElementById('lb-source');

  let cur = 0, nodes = [], activeSlideIdx = null;
  let activeGalleryImgs = [], currentLbImgIdx = 0;

  // 2. Generate Smooth Curved Path
  function pathD() {
    let d = `M${P[0][0]},${P[0][1]}`;
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[Math.max(i - 1, 0)],
            b = P[i],
            c = P[i + 1],
            e = P[Math.min(i + 2, P.length - 1)];
      d += ` C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c[0]},${c[1]}`;
    }
    return d;
  }

  // Render Base SVG Image & Curved Line Path
  world.innerHTML = `<svg class="bg" viewBox="0 0 ${WW} ${WH}">
    <image href="./Image/Base.svg" x="0" y="0" width="${WW}" height="${WH}" preserveAspectRatio="none"/>
    <path d="${pathD()}" fill="none" stroke="#D4AF37" stroke-width="38" opacity=".12" stroke-linecap="round"/>
    <path d="${pathD()}" fill="none" stroke="#D4AF37" stroke-width="10" stroke-dasharray="6 38" stroke-linecap="round"/>
  </svg>`;

  // PLACEHOLDER SVG TRANSPARAN
  function ph(i) {
    return `<svg viewBox="0 0 380 420" xmlns="http://www.w3.org/2000/svg">
      <rect width="380" height="420" fill="none"/>
      <circle cx="270" cy="120" r="40" fill="#D4AF37"/>
      <path d="M0,315 Q100,245 200,300 T380,280 V420 H0Z" fill="#00732F"/>
      <path d="M0,365 Q130,315 240,355 T380,340 V420 H0Z" fill="#D4AF37" opacity=".75"/>
      <g fill="#00732F" opacity=".85">
        <rect x="55" y="210" width="22" height="85"/>
        <polygon points="95,300 106,155 117,300"/>
        <rect x="134" y="230" width="25" height="68"/>
      </g>
      <text x="30" y="65" fill="#D4AF37" font-family="Arial" font-size="36" font-weight="bold">${String(i + 1).padStart(2, '0')}</text>
    </svg>`;
  }

  function fmt(b) {
    const i = b.indexOf(': ');
    return i > 0 && i < 34 ? `<b>${b.slice(0, i + 1)}</b>${b.slice(i + 1)}` : b;
  }

// Multi-Image Loader (Dengan Fallback ke slides.json)
  function getSlideImgs(slideIdx) {
    const raw = localStorage.getItem(LS + 'imgs_' + slideIdx);
    if (raw) {
      try { 
        const parsed = JSON.parse(raw);
        if (parsed && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    const oldSrc = localStorage.getItem(LS + 'img' + slideIdx);
    const oldFit = localStorage.getItem(LS + 'fit' + slideIdx) || 'cover';
    if (oldSrc) {
      return [{ url: oldSrc, fit: oldFit }];
    }
    // FALLBACK: Ambil dari slides.json jika localStorage tidak punya data
    return (S[slideIdx] && S[slideIdx].imgs) ? S[slideIdx].imgs : [];
  }// Multi-Image Loader (Dengan Fallback ke slides.json)
  function getSlideImgs(slideIdx) {
    const raw = localStorage.getItem(LS + 'imgs_' + slideIdx);
    if (raw) {
      try { 
        const parsed = JSON.parse(raw);
        if (parsed && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    const oldSrc = localStorage.getItem(LS + 'img' + slideIdx);
    const oldFit = localStorage.getItem(LS + 'fit' + slideIdx) || 'cover';
    if (oldSrc) {
      return [{ url: oldSrc, fit: oldFit }];
    }
    // FALLBACK: Ambil dari slides.json jika localStorage tidak punya data
    return (S[slideIdx] && S[slideIdx].imgs) ? S[slideIdx].imgs : [];
  }

  function saveSlideImgs(slideIdx, imgsArray) {
    localStorage.setItem(LS + 'imgs_' + slideIdx, JSON.stringify(imgsArray));
  }

  function renderGallery(f) {
    const i = f.dataset.i;
    const imgs = getSlideImgs(+i);
    f.innerHTML = '';
    
    if (imgs.length === 0) {
      f.dataset.count = "1";
      const item = document.createElement('div');
      item.className = 'img-item';
      item.innerHTML = ph(+i);
      f.appendChild(item);
      return;
    }

    f.dataset.count = imgs.length > 4 ? "gt4" : String(imgs.length);

    imgs.forEach((imgObj, subIdx) => {
      const item = document.createElement('div');
      item.className = 'img-item';
      
      // DETEKSI KODE EMBED INSTAGRAM (BLOCKQUOTE)
      if (imgObj.url.includes('instagram-media') || imgObj.url.includes('<blockquote')) {
        item.style.overflowY = 'auto';
        item.innerHTML = imgObj.url;
        // Panggil re-parser Instagram agar widget HTML dirender jadi iFrame
        setTimeout(() => {
          if (window.instgrm && window.instgrm.Embeds) {
            window.instgrm.Embeds.process();
          }
        }, 100);
      } else {
        // GAMBAR REGULER
        const im = new Image();
        im.src = imgObj.url;
        im.style.objectFit = imgObj.fit || 'cover';
        im.onerror = () => item.innerHTML = ph(+i);
        item.appendChild(im);

        item.addEventListener('click', ev => {
          if (!document.body.classList.contains('edit')) {
            ev.stopPropagation();
            openLightbox(imgs, subIdx);
          }
        });
      }

      f.appendChild(item);
    });
  }

  function card(i) {
    const s = S[i];
    return `<div class="card">
      <div class="num">${String(i + 1).padStart(2, '0')}</div>
      <div class="txt">
        <h2 class="ed" data-k="t${i}">${s.t}</h2>
        <ul>${s.b.map((b, j) => `<li class="ed${b.startsWith('Takeaway') ? ' take' : ''}" data-k="b${i}_${j}">${fmt(b)}</li>`).join('')}</ul>
      </div>
      <div class="img-gallery" data-i="${i}"></div>
    </div>`;
  }

  // 3. Build Nodes & References
  S.forEach((s, i) => {
    if (i === N - 1) {
      refs.innerHTML = card(i);
      return;
    }
    const n = document.createElement('div');
    n.className = 'node';
    n.innerHTML = card(i);
    n.style.cssText = `left:${P[i][0]}px;top:${P[i][1]}px;transform:translate(-50%,-50%) rotate(${P[i][2]}deg)`;
    n.addEventListener('click', () => {
      if (!document.body.classList.contains('edit')) go(i + 1);
    });
    world.appendChild(n);
    nodes.push(n);
  });

  // 4. Generate Interactive Bloc Bar Elements
  const slideBar = document.getElementById('slide-bar');
  slideBar.innerHTML = '';

  for (let i = 0; i < TOTAL_STEPS; i++) {
    const block = document.createElement('div');
    block.className = 'bar-block';
    
    if (i === 0) {
      block.dataset.type = 'overview';
      block.title = '0. Overview';
    } else if (i === TOTAL_STEPS - 1) {
      block.dataset.type = 'references';
      block.title = `${N}. References`;
    } else {
      block.title = `${i}. ${S[i - 1].t}`;
    }

    block.addEventListener('click', () => go(i));
    slideBar.appendChild(block);
  }

  // Inline Editing Listeners
  document.querySelectorAll('.ed').forEach(e => {
    const v = localStorage.getItem(LS + e.dataset.k);
    if (v !== null) e.innerHTML = v;
    e.addEventListener('input', () => {
      localStorage.setItem(LS + e.dataset.k, e.innerHTML);
      cam();
    });
  });

  // Render & Edit Handler untuk Multi-Gambar
  document.querySelectorAll('.img-gallery').forEach(f => {
    renderGallery(f);
    f.addEventListener('click', ev => {
      if (document.body.classList.contains('edit')) {
        ev.stopPropagation();
        activeSlideIdx = +f.dataset.i;
        openEditDialog();
      }
    });
  });

  // 5. Manage Edit Dialog UI
  const dlg = document.getElementById('dlg');
  const imgListContainer = document.getElementById('img-list-container');

  function openEditDialog() {
    renderEditImgList();
    document.getElementById('url').value = '';
    document.getElementById('file').value = '';
    dlg.classList.add('on');
  }

  function renderEditImgList() {
    imgListContainer.innerHTML = '';
    const imgs = getSlideImgs(activeSlideIdx);
    
    if (imgs.length === 0) {
      imgListContainer.innerHTML = '<span style="font-size:13px; color:#666;">No custom images added yet.</span>';
      return;
    }

    imgs.forEach((imgObj, idx) => {
      const item = document.createElement('div');
      item.className = 'img-manage-item';
      item.innerHTML = `<img src="${imgObj.url}"><span>Image #${idx + 1} (${imgObj.fit})</span>`;
      
      const delBtn = document.createElement('button');
      delBtn.textContent = 'Delete';
      delBtn.onclick = () => {
        imgs.splice(idx, 1);
        saveSlideImgs(activeSlideIdx, imgs);
        renderEditImgList();
        renderGallery(document.querySelector(`.img-gallery[data-i="${activeSlideIdx}"]`));
      };
      
      item.appendChild(delBtn);
      imgListContainer.appendChild(item);
    });
  }

  function addImageToSlide(src) {
    if (activeSlideIdx === null) return;
    const imgs = getSlideImgs(activeSlideIdx);
    const fitVal = document.getElementById('imgFit').value;
    imgs.push({ url: src, fit: fitVal });
    
    try {
      saveSlideImgs(activeSlideIdx, imgs);
    } catch (err) {
      alert('File terlalu besar untuk localStorage. Gunakan URL gambar.');
      return;
    }
    renderEditImgList();
    renderGallery(document.querySelector(`.img-gallery[data-i="${activeSlideIdx}"]`));
  }

  document.getElementById('useUrl').onclick = () => {
    const u = document.getElementById('url').value.trim();
    if (u) addImageToSlide(u);
  };
  document.getElementById('file').onchange = e => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => addImageToSlide(r.result);
    r.readAsDataURL(f);
  };
 document.getElementById('reset').onclick = () => {
    localStorage.removeItem(LS + 'imgs_' + activeSlideIdx);
    localStorage.removeItem(LS + 'img' + activeSlideIdx);
    renderEditImgList();
    renderGallery(document.querySelector(`.img-gallery[data-i="${activeSlideIdx}"]`));
  };
  document.getElementById('close').onclick = () => dlg.classList.remove('on');
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.classList.remove('on'); });

  // 6. Lightbox Multi-Image Zoom & Source Link Detector
  function openLightbox(imgs, startIdx) {
    if (!imgs || imgs.length === 0) return;
    activeGalleryImgs = imgs;
    currentLbImgIdx = startIdx;
    updateLightboxView();
    lightbox.classList.add('show');
  }

  function updateLightboxView() {
    const imgObj = activeGalleryImgs[currentLbImgIdx];
    const url = imgObj.url;
    lightboxImg.src = url;
    lbCounter.textContent = `${currentLbImgIdx + 1} / ${activeGalleryImgs.length}`;
    
    lbPrev.style.display = activeGalleryImgs.length > 1 ? 'block' : 'none';
    lbNext.style.display = activeGalleryImgs.length > 1 ? 'block' : 'none';

    // FILTER SOURCE LINK: Hanya tampil jika berupa URL Web (http:// atau https://)
    if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
      lbSource.href = url;
      try {
        const domain = new URL(url).hostname.replace('www.', '');
        lbSource.textContent = `Source: ${domain} ↗`;
      } catch(e) {
        lbSource.textContent = `Source Link ↗`;
      }
      lbSource.style.display = 'inline-block';
    } else {
      lbSource.style.display = 'none';
    }
  }

  lbPrev.onclick = (e) => {
    e.stopPropagation();
    currentLbImgIdx = (currentLbImgIdx - 1 + activeGalleryImgs.length) % activeGalleryImgs.length;
    updateLightboxView();
  };
  lbNext.onclick = (e) => {
    e.stopPropagation();
    currentLbImgIdx = (currentLbImgIdx + 1) % activeGalleryImgs.length;
    updateLightboxView();
  };

  lightbox.addEventListener('click', e => {
    if (e.target === lightbox || e.target === lightboxImg) {
      lightbox.classList.remove('show');
    }
  });

  // 7. Camera Control Logic
  function cam() {
    const W = innerWidth, H = innerHeight;
    let x, y, s, r, cx = W / 2;

    if (cur === 0) {
      s = Math.min(W / WW, H / WH) * 0.95;
      x = WW / 2; y = WH / 2; r = 0; cx = W / 2;
    } else if (cur === TOTAL_STEPS - 1) {
      const aw = W > 900 ? W - 700 : W;
      s = Math.min(aw / WW, H / WH) * 0.94;
      x = WW / 2; y = WH / 2; r = 0; cx = aw / 2;
    } else {
      const nodeIdx = cur - 1;
      const el = nodes[nodeIdx];
      s = Math.min(W / (el.offsetWidth + 240), H / (el.offsetHeight + 200));
      x = P[nodeIdx][0]; y = P[nodeIdx][1]; r = P[nodeIdx][2];
    }

    world.style.transform = `translate(${cx}px,${H / 2}px) scale(${s}) rotate(${-r}deg) translate(${-x}px,${-y}px)`;
  }

  function go(i) {
    cur = Math.max(0, Math.min(TOTAL_STEPS - 1, i));
    cam();

    refs.classList.toggle('show', cur === TOTAL_STEPS - 1);

    const blocks = slideBar.querySelectorAll('.bar-block');
    blocks.forEach((b, idx) => {
      b.classList.toggle('active', idx === cur);
    });

    const countEl = document.getElementById('count');
    if (cur === 0) {
      countEl.textContent = 'OVERVIEW';
    } else if (cur === TOTAL_STEPS - 1) {
      countEl.textContent = 'REFERENCES';
    } else {
      countEl.textContent = `${cur} / ${N - 1}`;
    }
  }

  // 8. Navigation Controls & Keyboard Shortcuts
  document.getElementById('prev').onclick = () => go(cur - 1);
  document.getElementById('next').onclick = () => go(cur + 1);

  addEventListener('keydown', e => {
    const t = e.target;
    if (t.isContentEditable || t.tagName === 'INPUT') return;
    if (['ArrowRight', ' ', 'PageDown'].includes(e.key)) { e.preventDefault(); go(cur + 1); }
    if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
    if (e.key === 'Escape') lightbox.classList.remove('show');
  });

  addEventListener('resize', cam);

  const editBtn = document.getElementById('edit');
  editBtn.onclick = () => {
    const on = document.body.classList.toggle('edit');
    editBtn.textContent = 'Edit Mode: ' + (on ? 'ON' : 'OFF');
    document.querySelectorAll('.ed').forEach(e => e.contentEditable = on ? 'true' : 'false');
  };

  // Init
  world.style.transition = 'none';
  go(0);
  requestAnimationFrame(() => requestAnimationFrame(() => world.style.transition = ''));
});