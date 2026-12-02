const API_BASE = 'http://localhost:3000';
const ICONS_PATH = './media/icons';
const DEFAULT_ICON = `${ICONS_PATH}/stethoscope.svg`;
const ARROW_ICON = `${ICONS_PATH}/chevron-down.svg`;

const statusEl = document.getElementById('status');
const gridEl = document.getElementById('specialties-grid');

const SPECIALTY_ICONS = {
  'clinica geral': `${ICONS_PATH}/stethoscope.svg`,
  cardiologia: `${ICONS_PATH}/heart.svg`,
  neurologia: `${ICONS_PATH}/brain.svg`,
  ortopedia: `${ICONS_PATH}/pulse.svg`,
  pediatria: `${ICONS_PATH}/baby.svg`,
};

function normalizeKey(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function createIconImage(src) {
  const img = document.createElement('img');
  img.src = src;
  img.alt = '';
  img.setAttribute('aria-hidden', 'true');

  return img;
}

function createSpecialtyIcon(specialtyName) {
  const wrapper = document.createElement('span');
  wrapper.className = 'specialty-icon';
  wrapper.setAttribute('aria-hidden', 'true');

  const iconSrc = SPECIALTY_ICONS[normalizeKey(specialtyName)] || DEFAULT_ICON;
  wrapper.appendChild(createIconImage(iconSrc));
  return wrapper;
}

function createDoctorCard(doctor) {
  const card = document.createElement('div');
  card.className = 'doctor-card';

  const info = document.createElement('div');

  const nameEl = document.createElement('h3');
  nameEl.textContent = doctor.user.name;

  const licenseEl = document.createElement('p');
  licenseEl.textContent = `License: ${doctor.licenseId}`;

  const emailEl = document.createElement('p');
  emailEl.textContent = `Email: ${doctor.user.email}`;

  info.append(nameEl, licenseEl, emailEl);

  const bookLink = document.createElement('a');
  bookLink.className = 'btn-book';
  bookLink.textContent = 'Book';

  bookLink.href = `./app.html#/login?doctorId=${doctor.id}`;

  card.append(info, bookLink);

  return card;
}

function createSpecialtyHeader(specialty, doctorsCount, listId) {
  const header = document.createElement('div');
  header.className = 'specialty-header';

  const left = document.createElement('div');
  left.className = 'specialty-left';

  const textGroup = document.createElement('div');

  const titleEl = document.createElement('span');
  titleEl.className = 'specialty-title';
  titleEl.textContent = specialty.name;

  const metaEl = document.createElement('small');
  metaEl.className = 'specialty-meta';
  metaEl.textContent = `${doctorsCount} doctor(s)`;

  textGroup.append(titleEl, metaEl);
  left.append(createSpecialtyIcon(specialty.name), textGroup);

  const arrowBtn = document.createElement('button');
  arrowBtn.type = 'button';
  arrowBtn.className = 'toggle-arrow-btn';
  arrowBtn.setAttribute('aria-expanded', 'false');
  arrowBtn.setAttribute('aria-controls', listId);
  arrowBtn.setAttribute('aria-label', `Toggle ${specialty.name} doctors`);
  arrowBtn.appendChild(createIconImage(ARROW_ICON));

  header.append(left, arrowBtn);
  return { header, arrowBtn };
}

function createDoctorsList(doctors, listId) {
  const list = document.createElement('div');
  list.id = listId;
  list.className = 'doctors-list';

  const listInner = document.createElement('div');
  listInner.className = 'doctors-list-inner';

  if (doctors.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'No doctors available in this specialty.';
    listInner.appendChild(empty);
  } else {
    doctors.forEach((doctor) => {
      listInner.appendChild(createDoctorCard(doctor));
    });
  }

  list.appendChild(listInner);
  return list;
}

function createSpecialtyCard(specialty, doctors, index) {
  const card = document.createElement('article');
  card.className = 'specialty-card';
  console.log(specialty.name);
  const listId = `doctors-list-${index}`;
  const { header, arrowBtn } = createSpecialtyHeader(specialty, doctors.length, listId);
  const list = createDoctorsList(doctors, listId);

  arrowBtn.addEventListener('click', () => {
    const nextExpanded = arrowBtn.getAttribute('aria-expanded') !== 'true';
    arrowBtn.setAttribute('aria-expanded', String(nextExpanded));
    list.classList.toggle('is-open', nextExpanded);
  });

  card.append(header, list);
  return card;
}

function getDoctorsForSpecialty(specialty, doctors) {
  return doctors.filter((doctor) => doctor.speciality.id === specialty.id);
}

function renderAll(specialties, doctors) {
  gridEl.replaceChildren();

  if (!Array.isArray(specialties) || specialties.length === 0) {
    statusEl.textContent = 'No specialties found.';
    return;
  }

  specialties.forEach((specialty, index) => {
    const matchingDoctors = getDoctorsForSpecialty(specialty, doctors);
    gridEl.appendChild(createSpecialtyCard(specialty, matchingDoctors, index));
  });

  statusEl.hidden = true;
}

async function loadHome() {
  try {
    const [specRes, docRes] = await Promise.all([
      fetch(`${API_BASE}/specialties`),
      fetch(`${API_BASE}/doctors`),
    ]);

    if (!specRes.ok || !docRes.ok) {
      throw new Error('Error loading data');
    }

    const [specData, docData] = await Promise.all([specRes.json(), docRes.json()]);

    specData.specialities.forEach((specialty) => {
      console.log("Specialty: " + specialty.name);
    });
    const specialties = specData.specialities || [];
    const doctors = docData.doctors || docData.data || [];

    renderAll(specialties, doctors);
  } catch (error) {
    statusEl.textContent = error.message;
    statusEl.hidden = false;
  }
}

loadHome();