const STORAGE_KEY = 'sympolab-cms-draft-v1';
const form = document.querySelector('#editor');
const status = document.querySelector('#status');
let content;

const setPath = (object, path, value) => {
  const keys = path.split('.');
  const leaf = keys.pop();
  const target = keys.reduce((node, key) => node[key] ||= {}, object);
  target[leaf] = value;
};
const getPath = (object, path) => path.split('.').reduce((node, key) => node?.[key], object);
const copy = value => JSON.parse(JSON.stringify(value));
const hasText = value => typeof value === 'string' && value.trim().length > 0;

function validateContent(data) {
  if (!data || typeof data !== 'object') return 'Content must be a JSON object.';
  if (!data.company || !data.hero || !data.intro || !data.about) return 'Company, hero, introduction, and about sections are required.';
  if (!/^\S+@\S+\.\S+$/.test(data.company.email || '')) return 'Enter a valid company email address.';
  if (!Array.isArray(data.services) || !data.services.length) return 'Add at least one service.';
  for (const [index, service] of data.services.entries()) {
    if (!service || !hasText(service.title) || !hasText(service.description)) return `Service ${index + 1} needs a title and description.`;
  }
  if (!Array.isArray(data.projects || [])) return 'Projects must be a list.';
  const numbers = (data.projects || []).map(project => typeof project?.number === 'string' ? project.number.trim() : '');
  if (numbers.some(number => !number)) return 'Every project needs a number.';
  if (new Set(numbers).size !== numbers.length) return 'Project numbers must be unique.';
  for (const [index, project] of (data.projects || []).entries()) {
    if (!project || !hasText(project.name) || !hasText(project.description)) return `Project ${index + 1} needs a name and description.`;
    if (!project.image) return `Add an image to project ${project.number}.`;
    if (typeof project.image !== 'string') return `Project ${project.number} image path must be text.`;
    if (!/^data:image\/(?:jpeg|png|webp);base64,/i.test(project.image)) {
      try { if (!['https:', 'http:'].includes(new URL(project.image, location.href).protocol)) throw new Error(); }
      catch { return `Project ${project.number} image must be an image file or a safe http/https image path.`; }
    }
    if (project.demo && typeof project.demo !== 'string') return `Project ${project.number} URL must be text.`;
    if (project.demo?.trim()) {
      try { if (!['https:', 'http:'].includes(new URL(project.demo).protocol)) throw new Error(); }
      catch { return `Project ${project.number} needs a valid http or https URL, or an empty URL.`; }
    }
  }
  if (!Array.isArray(data.process || [])) return 'Process must be a list.';
  for (const [index, step] of (data.process || []).entries()) {
    if (!step || !hasText(step.title) || !hasText(step.description)) return `Process step ${index + 1} needs a title and description.`;
  }
  return '';
}

async function boot() {
  const response = await fetch('./content.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('Could not load content.json');
  const published = await response.json();
  try { content = JSON.parse(localStorage.getItem(STORAGE_KEY)) || published; }
  catch { content = published; }
  content.projects ||= [];
  content.process ||= [];
  content.about ||= { headline: '', highlight: '', items: [] };
  content.about.items ||= [];
  fillForm();
  status.textContent = 'Ready';
}

function fillForm() {
  for (const input of form.querySelectorAll('[name]')) input.value = getPath(content, input.name) ?? '';
  renderServices();
  renderProjects();
  renderProcess();
  renderAbout();
}

function readForm() {
  const result = copy(content);
  for (const input of form.querySelectorAll('[name]')) setPath(result, input.name, input.value.trim());
  result.services = [...document.querySelectorAll('.service-editor:not(.project-editor)')].map(editor => ({
    title: editor.querySelector('[data-field="title"]').value.trim(),
    description: editor.querySelector('[data-field="description"]').value.trim(),
    tags: editor.querySelector('[data-field="tags"]').value.split(',').map(tag => tag.trim()).filter(Boolean).join(', ')
  }));
  result.projects = [...document.querySelectorAll('.project-editor')].map(editor => ({
    number: editor.querySelector('[data-field="number"]').value.trim(),
    name: editor.querySelector('[data-field="name"]').value.trim(),
    category: editor.querySelector('[data-field="category"]').value.trim(),
    description: editor.querySelector('[data-field="description"]').value.trim(),
    features: editor.querySelector('[data-field="features"]').value.split(',').map(item => item.trim()).filter(Boolean),
    stack: editor.querySelector('[data-field="stack"]').value.split(',').map(item => item.trim()).filter(Boolean),
    demo: editor.querySelector('[data-field="demo"]').value.trim(),
    visual: editor.querySelector('[data-field="visual"]').value.trim(),
    image: editor.dataset.image || ''
  }));
  result.process = [...document.querySelectorAll('.process-editor')].map(editor => ({
    title: editor.querySelector('[data-field="title"]').value.trim(),
    subtitle: editor.querySelector('[data-field="subtitle"]').value.trim(),
    description: editor.querySelector('[data-field="description"]').value.trim()
  }));
  result.about ||= {};
  result.about.items = [...document.querySelectorAll('.about-editor')].map(editor => ({
    label: editor.querySelector('[data-field="label"]').value.trim(),
    title: editor.querySelector('[data-field="title"]').value.trim(),
    description: editor.querySelector('[data-field="description"]').value.trim()
  }));
  return result;
}

function renderServices() {
  const root = document.querySelector('#services');
  root.replaceChildren();
  content.services.forEach((service, index) => {
    const card = document.createElement('fieldset');
    card.className = 'service-editor';
    card.innerHTML = `<legend class="sr-only">Service ${index + 1}</legend><h3>Service ${String(index + 1).padStart(2, '0')}</h3><button type="button" class="remove" aria-label="Remove service ${index + 1}">Remove</button><label>Service title<input data-field="title" required></label><label>Tags (comma separated)<input data-field="tags"></label><label class="wide">Description<textarea data-field="description" required rows="2"></textarea></label>`;
    card.querySelector('[data-field="title"]').value = service.title || '';
    card.querySelector('[data-field="description"]').value = service.description || '';
    card.querySelector('[data-field="tags"]').value = service.tags || '';
    card.querySelector('.remove').addEventListener('click', () => {
      content = readForm();
      content.services.splice(index, 1);
      renderServices();
      status.textContent = 'Unsaved changes';
    });
    root.append(card);
  });
}

function renderProjects() {
  const root = document.querySelector('#projects');
  root.replaceChildren();
  content.projects ||= [];
  content.projects.forEach((project, index) => {
    const card = document.createElement('fieldset');
    card.className = 'service-editor project-editor';
    card.innerHTML = `<h3>Project ${String(index + 1).padStart(2, '0')}</h3><button type="button" class="remove">Remove</button>
      <label>Project name<input data-field="name" required></label><label>Number<input data-field="number" required></label>
      <label>Category<input data-field="category"></label><label>Visual style<input data-field="visual" placeholder="tasks, learning, or leave blank"></label>
      <label class="wide">Description<textarea data-field="description" required rows="2"></textarea></label>
      <label>Features (comma separated)<input data-field="features"></label><label>Tools or stack (comma separated)<input data-field="stack"></label>
      <label class="wide">Project image<input data-field="imageFile" type="file" accept="image/png,image/jpeg,image/webp"><small>Required. Image is resized and compressed before export.</small></label>
      <img class="project-preview wide" alt="Project image preview" hidden>
      <label class="wide">Project URL<input data-field="demo" type="url" placeholder="https://..."></label>`;
    for (const key of ['name', 'number', 'category', 'description', 'visual', 'demo']) card.querySelector(`[data-field="${key}"]`).value = project[key] || '';
    card.dataset.image = project.image || '';
    const preview = card.querySelector('.project-preview');
    if (card.dataset.image) { preview.src = card.dataset.image; preview.hidden = false; }
    card.querySelector('[data-field="features"]').value = (project.features || []).join(', ');
    card.querySelector('[data-field="stack"]').value = (project.stack || []).join(', ');
    card.querySelector('[data-field="imageFile"]').addEventListener('change', async event => {
      const imageFile = event.target.files?.[0];
      if (!imageFile) return;
      try {
        if (!imageFile.type.startsWith('image/')) throw new Error('Choose an image file.');
        card.dataset.image = await compressProjectImage(imageFile);
        preview.src = card.dataset.image;
        preview.hidden = false;
        status.textContent = `Image ready: ${imageFile.name}`;
      } catch (error) { status.textContent = error.message || 'Could not read that image'; }
    });
    card.querySelector('.remove').addEventListener('click', () => {
      content = readForm();
      content.projects.splice(index, 1);
      renderProjects();
      status.textContent = 'Unsaved changes';
    });
    root.append(card);
  });
}

function renderProcess() {
  const root = document.querySelector('#process');
  root.replaceChildren();
  (content.process || []).forEach((step, index) => {
    const card = document.createElement('fieldset');
    card.className = 'service-editor process-editor';
    card.innerHTML = `<h3>Step ${String(index + 1).padStart(2, '0')}</h3><button type="button" class="remove">Remove</button><label>Step title<input data-field="title" required></label><label>Subtitle<input data-field="subtitle"></label><label class="wide">Description<textarea data-field="description" rows="2" required></textarea></label>`;
    for (const key of ['title', 'subtitle', 'description']) card.querySelector(`[data-field="${key}"]`).value = step[key] || '';
    card.querySelector('.remove').addEventListener('click', () => { content = readForm(); content.process.splice(index, 1); renderProcess(); status.textContent = 'Unsaved changes'; });
    root.append(card);
  });
}

function renderAbout() {
  const root = document.querySelector('#aboutItems');
  root.replaceChildren();
  (content.about?.items || []).forEach((item, index) => {
    const card = document.createElement('fieldset');
    card.className = 'service-editor about-editor';
    card.innerHTML = `<h3>About card ${String(index + 1).padStart(2, '0')}</h3><button type="button" class="remove">Remove</button><label>Label<input data-field="label" required></label><label>Title<input data-field="title" required></label><label class="wide">Description<textarea data-field="description" rows="2" required></textarea></label>`;
    for (const key of ['label', 'title', 'description']) card.querySelector(`[data-field="${key}"]`).value = item[key] || '';
    card.querySelector('.remove').addEventListener('click', () => { content = readForm(); content.about.items.splice(index, 1); renderAbout(); status.textContent = 'Unsaved changes'; });
    root.append(card);
  });
}

async function compressProjectImage(file) {
  const bitmap = await createImageBitmap(file);
  const maxEdge = 1440;
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Image processing is not available in this browser.');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.82);
}

form.addEventListener('input', () => { status.textContent = 'Unsaved changes'; });
function saveDraft() {
  if (!form.reportValidity()) return false;
  content = readForm();
  const validationError = validateContent(content);
  if (validationError) { status.textContent = validationError; return false; }
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(content)); status.textContent = 'Draft saved in this browser'; }
  catch { status.textContent = 'Draft could not be saved in browser storage. Download content.json instead.'; return false; }
  return true;
}
document.querySelector('#save').addEventListener('click', saveDraft);
document.querySelector('#preview').addEventListener('click', () => {
  if (saveDraft()) window.open('./index.html?preview=draft', '_blank', 'noopener');
});
document.querySelector('#download').addEventListener('click', () => {
  if (!form.reportValidity()) return;
  content = readForm();
  const validationError = validateContent(content);
  if (validationError) { status.textContent = validationError; return; }
  const blob = new Blob([`${JSON.stringify(content, null, 2)}\n`], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'content.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(content)); } catch { /* Download is still available if local storage is full. */ }
  status.textContent = 'Exported content.json';
});
document.querySelector('#addService').addEventListener('click', () => {
  content = readForm();
  content.services.push({ title: '', description: '', tags: '' });
  renderServices();
  status.textContent = 'Unsaved changes';
  document.querySelector('#services .service-editor:last-child input').focus();
});
document.querySelector('#addProject').addEventListener('click', () => {
  content = readForm();
  const usedNumbers = new Set(content.projects.map(project => project.number));
  let nextNumber = 1;
  while (usedNumbers.has(String(nextNumber).padStart(2, '0'))) nextNumber += 1;
  content.projects.push({ number: String(nextNumber).padStart(2, '0'), name: '', category: '', description: '', features: [], stack: [], demo: '', visual: '' });
  renderProjects();
  status.textContent = 'Unsaved changes';
  document.querySelector('#projects .project-editor:last-child input').focus();
});
document.querySelector('#addProcess').addEventListener('click', () => {
  content = readForm();
  content.process.push({ title: '', subtitle: '', description: '' });
  renderProcess();
  status.textContent = 'Unsaved changes';
  document.querySelector('#process .process-editor:last-child input').focus();
});
document.querySelector('#addAbout').addEventListener('click', () => {
  content = readForm();
  content.about.items.push({ label: '', title: '', description: '' });
  renderAbout();
  status.textContent = 'Unsaved changes';
  document.querySelector('#aboutItems .about-editor:last-child input').focus();
});
document.querySelector('#reset').addEventListener('click', async () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    const response = await fetch('./content.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Could not reload content.json');
    content = await response.json();
    content.projects ||= [];
    content.process ||= [];
    content.about ||= { headline: '', highlight: '', items: [] };
    content.about.items ||= [];
    fillForm();
    status.textContent = 'Draft discarded; loaded published content';
  } catch (error) { status.textContent = error.message || 'Could not reset the draft'; }
});
document.querySelector('#importFile').addEventListener('change', async event => {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const imported = JSON.parse(await file.text());
    const validationError = validateContent(imported);
    if (validationError) throw new Error(validationError);
    imported.projects ||= [];
    imported.process ||= [];
    imported.about ||= { headline: '', highlight: '', items: [] };
    imported.about.items ||= [];
    content = imported;
    fillForm();
    status.textContent = `Imported ${file.name}`;
  } catch (error) { status.textContent = error.message || 'Could not read that JSON file'; }
  event.target.value = '';
});
boot().catch(error => { status.textContent = error.message; });
