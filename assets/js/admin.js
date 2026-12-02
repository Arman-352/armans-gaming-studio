'use strict';

(() => {
  const $ = (selector) => document.querySelector(selector);
  const loginPanel = $('#login-panel');
  const dashboardPanel = $('#dashboard-panel');
  const loginMessage = $('#login-message');
  const emailForm = $('#email-form');
  const otpForm = $('#otp-form');
  const projectForm = $('#project-form');
  const formMessage = $('#form-message');
  const projectsList = $('#projects-list');
  const logoutButton = $('#logout-button');

  let client = null;
  let currentUser = null;
  let currentProjects = [];
  let configReady = false;

  const setLoginMessage = (message, isError = true) => {
    loginMessage.textContent = message || '';
    loginMessage.style.color = isError ? 'var(--orange)' : 'var(--lime)';
  };

  const setFormMessage = (message, type = '') => {
    formMessage.textContent = message || '';
    formMessage.className = 'form-message' + (type ? ' ' + type : '');
  };

  const setBusy = (button, busy, busyText, originalText) => {
    button.disabled = busy;
    button.textContent = busy ? busyText : originalText;
  };

  const slugify = (value) => value.toLowerCase().trim()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const escapeUrl = (value) => {
    if (!value) return '';
    try {
      const url = new URL(value, window.location.origin);
      return url.protocol === 'https:' || url.origin === window.location.origin ? url.href : '';
    } catch {
      return '';
    }
  };

  const showDashboard = () => {
    loginPanel.hidden = true;
    dashboardPanel.hidden = false;
    logoutButton.hidden = false;
  };

  const showLogin = () => {
    loginPanel.hidden = false;
    dashboardPanel.hidden = true;
    logoutButton.hidden = true;
  };

  async function loadConfig() {
    const response = await fetch('/.netlify/functions/public-config', { cache: 'no-store' });
    const config = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(config.error || 'Supabase configuration is missing.');
    if (!window.supabase?.createClient) throw new Error('Supabase client library did not load. Refresh the page and try again.');
    client = window.supabase.createClient(config.url, config.publishableKey);
    configReady = true;
  }

  async function isAdmin(user) {
    const { data, error } = await client
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) {
      if (error.code === '42P01' || error.code === 'PGRST205') {
        throw new Error('Admin database is not installed yet. Run supabase/SETUP.sql in the Supabase SQL Editor.');
      }
      throw new Error(error.message);
    }
    return Boolean(data?.user_id);
  }

  async function openAdmin(user) {
    try {
      const permitted = await isAdmin(user);
      if (!permitted) {
        await client.auth.signOut();
        showLogin();
        setLoginMessage('This email is not on the studio admin allowlist. Ask the database owner to authorize it.');
        return;
      }

      currentUser = user;
      showDashboard();
      await loadProjects();
    } catch (error) {
      await client.auth.signOut();
      showLogin();
      setLoginMessage(error.message);
    }
  }

  emailForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!configReady) return;
    const email = $('#admin-email').value.trim().toLowerCase();
    const button = $('#send-code-button');
    setBusy(button, true, 'Sending code…', 'Send secure code ↗');
    setLoginMessage('');

    try {
      const { error } = await client.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: false }
      });
      if (error) throw error;

      emailForm.hidden = true;
      otpForm.hidden = false;
      $('#admin-otp').focus();
      setLoginMessage('A one-time code has been sent to ' + email + '. Check your inbox and spam folder.', false);
    } catch (error) {
      setLoginMessage(error.message || 'Could not send a code. Please try again.');
    } finally {
      setBusy(button, false, '', 'Send secure code ↗');
    }
  });

  otpForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = $('#admin-email').value.trim().toLowerCase();
    const token = $('#admin-otp').value.trim();
    const button = $('#verify-code-button');
    setBusy(button, true, 'Verifying…', 'Verify & open admin ↗');
    setLoginMessage('');

    try {
      const { data, error } = await client.auth.verifyOtp({ email, token, type: 'email' });
      if (error) throw error;
      if (!data.user) throw new Error('The verification did not return a user. Request a new code.');
      await openAdmin(data.user);
    } catch (error) {
      setLoginMessage(error.message || 'Code verification failed. Please request a new one.');
    } finally {
      setBusy(button, false, '', 'Verify & open admin ↗');
    }
  });

  $('#change-email-button').addEventListener('click', () => {
    otpForm.hidden = true;
    emailForm.hidden = false;
    $('#admin-otp').value = '';
    setLoginMessage('');
  });

  logoutButton.addEventListener('click', async () => {
    if (client) await client.auth.signOut();
    currentUser = null;
    showLogin();
    emailForm.hidden = false;
    otpForm.hidden = true;
    $('#admin-otp').value = '';
    setLoginMessage('You are signed out.', false);
  });

  $('#game-title').addEventListener('input', () => {
    if (!$('#project-id').value) $('#game-slug').value = slugify($('#game-title').value);
  });

  $('#new-project-top').addEventListener('click', () => {
    resetForm();
    $('#editor').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $('#cancel-edit-button').addEventListener('click', resetForm);

  $('#game-image').addEventListener('change', () => {
    const file = $('#game-image').files[0];
    const preview = $('#image-preview');
    preview.replaceChildren();
    if (!file) {
      preview.hidden = true;
      return;
    }
    if (!file.type.startsWith('image/')) {
      setFormMessage('Choose a PNG, JPG or WebP image.', 'error');
      $('#game-image').value = '';
      preview.hidden = true;
      return;
    }
    const image = document.createElement('img');
    image.alt = 'Selected cover preview';
    image.src = URL.createObjectURL(file);
    preview.append(image);
    preview.hidden = false;
  });

  async function loadProjects() {
    projectsList.innerHTML = '<div class="loading-row">Loading project library…</div>';
    const { data, error } = await client
      .from('games')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      projectsList.innerHTML = '';
      const message = document.createElement('div');
      message.className = 'empty-library';
      message.textContent = error.message;
      projectsList.append(message);
      return;
    }

    currentProjects = data || [];
    $('#stat-total').textContent = String(currentProjects.length);
    $('#stat-published').textContent = String(currentProjects.filter((item) => item.is_published).length);
    $('#stat-drafts').textContent = String(currentProjects.filter((item) => !item.is_published).length);
    $('#project-count').textContent = currentProjects.length + (currentProjects.length === 1 ? ' item' : ' items');

    projectsList.replaceChildren();
    if (!currentProjects.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-library';
      empty.textContent = 'Your library is empty. Add your first official game below.';
      projectsList.append(empty);
      return;
    }

    currentProjects.forEach((project) => {
      const row = document.createElement('article');
      row.className = 'project-row';

      const cover = document.createElement('div');
      cover.className = 'row-cover';
      const imageUrl = escapeUrl(project.cover_image_url);
      if (imageUrl) {
        const img = document.createElement('img');
        img.src = imageUrl;
        img.alt = '';
        img.loading = 'lazy';
        cover.append(img);
      } else {
        cover.textContent = 'AGS';
      }

      const info = document.createElement('div');
      info.className = 'row-info';
      const name = document.createElement('strong');
      name.textContent = project.title;
      const meta = document.createElement('span');
      meta.textContent = (project.genre || 'Game project') + ' · /' + project.slug;
      const status = document.createElement('span');
      status.className = 'row-status';
      status.textContent = project.is_published ? 'Published' : 'Draft';
      info.append(name, meta, status);

      const actions = document.createElement('div');
      actions.className = 'row-actions';
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.textContent = 'Edit';
      edit.addEventListener('click', () => editProject(project.id));

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'delete-button';
      remove.textContent = 'Delete';
      remove.addEventListener('click', () => deleteProject(project.id));

      actions.append(edit, remove);
      row.append(cover, info, actions);
      projectsList.append(row);
    });
  }

  async function uploadCover(file) {
    if (!file) return '';
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) throw new Error('Cover must be PNG, JPG or WebP.');
    if (file.size > 8 * 1024 * 1024) throw new Error('Cover image must be 8 MB or smaller.');

    const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    const path = currentUser.id + '/' + crypto.randomUUID() + '.' + extension;
    const { error } = await client.storage.from('game-media').upload(path, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false
    });
    if (error) throw error;

    const { data } = client.storage.from('game-media').getPublicUrl(path);
    return data.publicUrl;
  }

  function formPayload(imageUrl) {
    const title = $('#game-title').value.trim();
    const slug = slugify($('#game-slug').value || title);
    if (!slug) throw new Error('A valid project slug is required.');

    const projectUrl = $('#game-url').value.trim();
    const safeProjectUrl = projectUrl ? escapeUrl(projectUrl) : null;
    if (projectUrl && !safeProjectUrl) throw new Error('Project URL must use HTTPS.');

    const manualImageUrl = $('#game-image-url').value.trim();
    const safeManualImageUrl = manualImageUrl ? escapeUrl(manualImageUrl) : null;
    if (manualImageUrl && !safeManualImageUrl) throw new Error('Image URL must use HTTPS.');

    return {
      slug,
      title,
      short_description: $('#game-short').value.trim(),
      description: $('#game-description').value.trim(),
      genre: $('#game-genre').value.trim(),
      platforms: $('#game-platforms').value.split(',').map((value) => value.trim()).filter(Boolean),
      status: $('#game-status').value,
      project_url: safeProjectUrl,
      cover_image_url: imageUrl || safeManualImageUrl || null,
      is_featured: $('#game-featured').checked,
      is_published: $('#game-published').checked,
      sort_order: Number($('#game-order').value) || 0
    };
  }

  projectForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = $('#save-project-button');
    setBusy(button, true, 'Saving…', 'Save project ↗');
    setFormMessage('');

    try {
      const file = $('#game-image').files[0];
      const existingImageUrl = $('#game-image-url').value.trim();
      let imageUrl = existingImageUrl ? escapeUrl(existingImageUrl) : '';

      if (file) imageUrl = await uploadCover(file);

      const payload = formPayload(imageUrl);
      const id = $('#project-id').value;

      const result = id
        ? await client.from('games').update(payload).eq('id', id)
        : await client.from('games').insert(payload);

      if (result.error) throw result.error;
      setFormMessage(id ? 'Project updated successfully.' : 'Project added successfully.', 'success');
      resetForm();
      await loadProjects();
    } catch (error) {
      setFormMessage(error.message || 'Could not save project.', 'error');
    } finally {
      setBusy(button, false, '', 'Save project ↗');
    }
  });

  function editProject(id) {
    const project = currentProjects.find((item) => item.id === id);
    if (!project) return;

    $('#project-id').value = project.id;
    $('#game-title').value = project.title || '';
    $('#game-slug').value = project.slug || '';
    $('#game-short').value = project.short_description || '';
    $('#game-description').value = project.description || '';
    $('#game-genre').value = project.genre || '';
    $('#game-status').value = project.status || 'in_development';
    $('#game-platforms').value = Array.isArray(project.platforms) ? project.platforms.join(', ') : '';
    $('#game-url').value = project.project_url || '';
    $('#game-image-url').value = project.cover_image_url || '';
    $('#game-order').value = project.sort_order ?? 0;
    $('#game-featured').checked = Boolean(project.is_featured);
    $('#game-published').checked = Boolean(project.is_published);
    $('#game-image').value = '';
    $('#image-preview').hidden = true;
    $('#editor-title').textContent = 'Edit project';
    $('#save-project-button').textContent = 'Update project ↗';
    $('#cancel-edit-button').hidden = false;
    setFormMessage('Editing ' + project.title, 'success');
    $('#editor').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function deleteProject(id) {
    const project = currentProjects.find((item) => item.id === id);
    if (!project || !window.confirm('Delete "' + project.title + '" permanently?')) return;

    const { error } = await client.from('games').delete().eq('id', id);
    if (error) {
      setFormMessage(error.message, 'error');
      return;
    }
    await loadProjects();
    setFormMessage('Project deleted.', 'success');
  }

  function resetForm() {
    projectForm.reset();
    $('#project-id').value = '';
    $('#game-order').value = '0';
    $('#editor-title').textContent = 'Add a project';
    $('#save-project-button').textContent = 'Save project ↗';
    $('#cancel-edit-button').hidden = true;
    $('#image-preview').replaceChildren();
    $('#image-preview').hidden = true;
    setFormMessage('');
  }

  async function start() {
    try {
      await loadConfig();
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      if (data.session?.user) {
        await openAdmin(data.session.user);
      }
    } catch (error) {
      setLoginMessage(error.message || 'Could not initialize Supabase.');
    }
  }

  start();
})();
