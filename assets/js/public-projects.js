'use strict';

(async () => {
  const grid = document.querySelector('#public-project-grid');
  if (!grid) return;

  const showMessage = (title, message) => {
    grid.replaceChildren();
    const empty = document.createElement('div');
    empty.className = 'projects-empty';

    const mark = document.createElement('span');
    mark.className = 'empty-mark';
    mark.textContent = 'AGS / PROJECT ARCHIVE';

    const heading = document.createElement('h3');
    heading.textContent = title;

    const description = document.createElement('p');
    description.textContent = message;

    empty.append(mark, heading, description);
    grid.append(empty);
  };

  const safeImageUrl = (value) => {
    if (!value) return '';
    try {
      const url = new URL(value, window.location.origin);
      return url.protocol === 'https:' || url.origin === window.location.origin ? url.href : '';
    } catch {
      return '';
    }
  };

  try {
    const configResponse = await fetch('/.netlify/functions/public-config', { cache: 'no-store' });
    if (!configResponse.ok) {
      showMessage('New worlds are being built.', 'Official game projects will appear here when they are ready to be shared.');
      return;
    }

    const config = await configResponse.json();
    if (!window.supabase?.createClient || !config.url || !config.publishableKey) {
      showMessage('New worlds are being built.', 'Official game projects will appear here when they are ready to be shared.');
      return;
    }

    const client = window.supabase.createClient(config.url, config.publishableKey);
    const { data, error } = await client
      .from('games')
      .select('id, slug, title, short_description, description, genre, status, cover_image_url, project_url, is_featured, sort_order')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) throw error;
    if (!data?.length) {
      showMessage('New worlds are being built.', 'The studio has not published a project yet. Check back soon for official game updates.');
      return;
    }

    grid.replaceChildren();
    data.forEach((game, index) => {
      const card = document.createElement('article');
      card.className = 'project-card project-card-live';

      const visual = document.createElement('div');
      visual.className = 'project-visual project-visual-live';

      const number = document.createElement('span');
      number.className = 'project-number';
      number.textContent = 'PROJECT / ' + String(index + 1).padStart(3, '0');

      const status = document.createElement('span');
      status.className = 'project-chip';
      status.textContent = String(game.status || 'in development').replaceAll('_', ' ').toUpperCase();

      const imageUrl = safeImageUrl(game.cover_image_url);
      if (imageUrl) {
        const image = document.createElement('img');
        image.src = imageUrl;
        image.alt = game.title + ' game artwork';
        image.loading = 'lazy';
        image.decoding = 'async';
        visual.append(image);
      } else {
        const art = document.createElement('div');
        art.className = 'project-art-fallback';
        art.textContent = 'AGS';
        visual.append(art);
      }

      visual.append(number, status);

      const details = document.createElement('div');
      details.className = 'project-details';

      const copy = document.createElement('div');
      const genre = document.createElement('p');
      genre.className = 'project-type';
      genre.textContent = game.genre || 'ORIGINAL GAME';

      const title = document.createElement('h3');
      title.textContent = game.title;

      const summary = document.createElement('p');
      summary.textContent = game.short_description || game.description || '';

      copy.append(genre, title, summary);
      details.append(copy);

      if (game.project_url) {
        const link = document.createElement('a');
        link.className = 'project-arrow';
        link.href = game.project_url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.setAttribute('aria-label', 'Open ' + game.title);
        link.textContent = '↗';
        details.append(link);
      }

      card.append(visual, details);
      grid.append(card);
    });
  } catch (error) {
    console.error('Unable to load published studio projects:', error);
    showMessage('Projects are temporarily unavailable.', 'Please visit again shortly.');
  }
})();
