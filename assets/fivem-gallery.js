/* MIDNIGHTCLUB — FiveM photo album
   Uses the same proven ImageKit folder, filenames and JPG/PNG checks
   as the working "Recent FiveM Meets" gallery. */
(() => {
  const grid = document.getElementById('fivem-album-grid');
  const status = document.getElementById('fivem-gallery-status');
  const count = document.getElementById('fivem-photo-count');
  const dialog = document.getElementById('gallery-lightbox');
  if (!grid || !dialog || !window.MCLightbox) return;

  // Keep this URL and filename pattern identical to the working reference gallery.
  const ROOT = 'https://ik.imagekit.io/bassanistudio/BOVARY%20WEBSITE/';
  const MAX_INDEX = 334;
  const VARIANTS = ['jpg', 'png'];
  const photos = [];

  // Deliberately retain literal parentheses, matching the working gallery's URL format.
  const urlFor = (number, ext) => `${ROOT}homebound%20(${number}).${ext}`;

  function updateCount(done = false) {
    if (count) count.textContent = done
      ? `${photos.length} PHOTOS`
      : `${photos.length} PHOTOS FOUND`;
  }

  function renderPhoto(photo, index) {
    const card = document.createElement('div');
    card.className = 'gallery-item fivem-photo-card';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'lightbox-trigger fivem-photo-trigger';
    trigger.setAttribute('aria-label', `Open FiveM meet photo ${photo.number} (${photo.ext.toUpperCase()})`);

    const img = document.createElement('img');
    img.src = `${photo.url}?tr=w-900,q-80`;
    img.alt = `FiveM meet photo ${photo.number} (${photo.ext.toUpperCase()})`;
    img.loading = 'lazy';
    img.decoding = 'async';

    const zoom = document.createElement('span');
    zoom.className = 'gallery-zoom';
    zoom.setAttribute('aria-hidden', 'true');
    zoom.textContent = '＋';

    trigger.append(img, zoom);
    trigger.addEventListener('click', () => openViewer(index, trigger));
    card.appendChild(trigger);
    grid.appendChild(card);
  }

  function probe(number, ext) {
    return new Promise(resolve => {
      const image = new Image();
      let settled = false;
      const finish = ok => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(ok && image.naturalWidth > 0
          ? { number, ext, url: urlFor(number, ext) }
          : null);
      };
      const timer = setTimeout(() => finish(false), 15000);
      image.onload = () => finish(true);
      image.onerror = () => finish(false);
      image.src = urlFor(number, ext);
    });
  }

  async function discover() {
    if (status) {
      status.classList.remove('is-complete');
      status.innerHTML = '<span class="album-spinner" aria-hidden="true"></span><span>Loading the FiveM photo album…</span>';
    }

    // Match the working reference: check both JPG and PNG for every numbered file.
    const checks = [];
    for (let number = 1; number <= MAX_INDEX; number++) {
      for (const ext of VARIANTS) checks.push([number, ext]);
    }

    const BATCH_SIZE = 24;
    for (let offset = 0; offset < checks.length; offset += BATCH_SIZE) {
      const batch = checks.slice(offset, offset + BATCH_SIZE);
      const found = await Promise.all(batch.map(([number, ext]) => probe(number, ext)));
      found.filter(Boolean).forEach(photo => {
        const index = photos.push(photo) - 1;
        renderPhoto(photo, index);
      });
      updateCount();
      if (status) {
        const checked = Math.min(offset + batch.length, checks.length);
        status.innerHTML = `<span class="album-spinner" aria-hidden="true"></span><span>Finding photos… ${checked} of ${checks.length} image files checked</span>`;
      }
    }

    updateCount(true);
    if (status) {
      status.classList.add('is-complete');
      status.innerHTML = photos.length
        ? `<span class="album-check" aria-hidden="true">✓</span><span>Album ready · ${photos.length} photos available</span>`
        : '<span>No photos could be loaded. Please check the ImageKit folder access and file names.</span>';
    }
  }

  function openViewer(index, trigger) {
    const list = photos.map(photo => ({
      full: photo.url,
      alt: `FiveM meet photo ${photo.number}`,
      caption: `FIVEM MEETS · PHOTO ${photo.number}`
    }));
    window.MCLightbox.open(list, index, trigger);
  }

  if (window.location.hash.toLowerCase() === '#fivem') {
    const fivemTab = document.getElementById('tab-fivem');
    if (fivemTab) fivemTab.click();
  }

  discover().catch(error => {
    console.error('FiveM album discovery failed:', error);
    if (status) status.textContent = 'Unable to load the photo album. Please try again later.';
  });
})();
