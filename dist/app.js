const main = document.querySelector('#main');
const storageLabel = document.querySelector('#storage');
const zoom = document.querySelector('#zoom');
const storageKey = 'deutsch-training-v1';
const accents = ['#415dcc','#227965','#8950aa','#bb5652','#3776ab','#99630b','#975682','#187b81','#4868d1','#6960b1'];
const fresh = () => ({version:1, last:null, drafts:{}, results:{}});
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const unique = values => [...new Set(values)];
const normalize = (value, strict) => {
  const clean = value.normalize('NFC').trim().replace(/\s+/g,' ');
  return strict ? clean : clean.toLocaleLowerCase('de-CH').replace(/[.!?]+$/,'').trim();
};

let state = fresh();
let bank, topics, byId;
let filters = {topic:'',sub:'',kind:'',status:''};
let session = null;

function validBackup(data) {
  if (!data || data.version !== 1 || !data.drafts || !data.results ||
      typeof data.drafts !== 'object' || typeof data.results !== 'object') throw Error('Ungültige Sicherung');
  const clean = fresh();
  clean.last = byId.has(data.last) ? data.last : null;
  for (const task of bank) {
    const draft = data.drafts[task.id];
    const result = data.results[task.id];
    if (Array.isArray(draft) && draft.every(value => typeof value === 'string')) {
      clean.drafts[task.id] = task.fields.map((_,i) => (draft[i] ?? '').slice(0,5000));
    }
    if (Array.isArray(result) && result.length === task.fields.length &&
        result.every(value => [null,true,false].includes(value))) clean.results[task.id] = result;
  }
  return clean;
}
function persist() {
  try {
    localStorage.setItem(storageKey,JSON.stringify(state));
    storageLabel.textContent = 'Fortschritt auf diesem Gerät gespeichert';
  } catch {
    storageLabel.textContent = 'Speichern im Browser blockiert. Sichere deinen Fortschritt unter «Fortschritt».';
  }
}
function stats(tasks) {
  const completed = tasks.filter(task => state.results[task.id]);
  const answers = completed.flatMap(task => state.results[task.id]).filter(value => value !== null);
  const correct = answers.filter(Boolean).length;
  return {done:completed.length, correct, total:answers.length, rate:answers.length ? Math.round(correct/answers.length*100) : null};
}
function bar(done,total) {
  return '<div class="progress" role="progressbar" aria-label="Aufgaben bearbeitet" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+done+'"><i style="width:'+done/total*100+'%"></i></div>';
}
function status(task) {
  const result = state.results[task.id];
  if (result?.includes(false)) return 'Zum Wiederholen';
  if (result) return 'Bearbeitet';
  if (state.drafts[task.id]?.some(Boolean)) return 'In Arbeit';
  return 'Offen';
}
function matching() {
  return bank.filter(task => (!filters.topic || task.topic === filters.topic) &&
    (!filters.sub || task.sub === filters.sub) && (!filters.kind || task.kind === filters.kind) &&
    (!filters.status || status(task) === filters.status));
}
function optionMarkup(values, active, placeholder) {
  return '<option value="">'+esc(placeholder)+'</option>'+values.map(value =>
    '<option '+(value===active ? 'selected ' : '')+'value="'+esc(value)+'">'+esc(value)+'</option>').join('');
}
function filterTasks(topic='',sub='',statusFilter='') {
  filters = {topic,sub,kind:'',status:statusFilter};
  if (location.hash === '#lernen') render();
  else location.hash = 'lernen';
  requestAnimationFrame(() => document.querySelector('#catalogue')?.scrollIntoView({block:'start'}));
}
function renderLearn() {
  const overview = stats(bank);
  const resume = byId.get(state.last);
  main.innerHTML = `
    <section class="hero"><div><p class="overline">KANTI-VORBEREITUNG</p><h1>Deutsch Training</h1>
      <p>Wähle ein Thema, löse Originalaufgaben und wiederhole, was noch schwierig ist.</p>
      ${resume ? `<a class="primary" href="#aufgabe/${resume.id}">Weiterüben</a>` : '<a class="primary" href="#themen">Thema wählen</a>'}</div>
      <aside><strong>${overview.done} / ${bank.length}</strong><p>Aufgaben bearbeitet</p>${bar(overview.done,bank.length)}<a href="#fortschritt">Mein Fortschritt</a></aside>
    </section>
    <section class="panel" id="themen"><h2>Themenbereiche</h2><div class="grid">
    ${topics.map((topic,i) => {
      const tasks = bank.filter(task => task.topic === topic);
      const {done} = stats(tasks);
      return `<button class="topic" type="button" style="--accent:${accents[i]}" data-topic="${esc(topic)}"><strong>${esc(topic)}</strong>${bar(done,tasks.length)}<small>${done} von ${tasks.length} bearbeitet</small></button>`;
    }).join('')}</div></section>
    <section class="panel" id="catalogue"><div class="summary"><h2>Aufgaben auswählen</h2><button id="reset" class="secondary">Filter zurücksetzen</button></div>
    <div class="filters">
      <div><label for="topic">Thema</label><select id="topic"></select></div>
      <div><label for="sub">Unterthema</label><select id="sub"></select></div>
      <div><label for="kind">Übungstyp</label><select id="kind"></select></div>
      <div><label for="status">Stand</label><select id="status"></select></div>
    </div></section>
    <section><div class="summary"><h2 id="count"></h2><button class="primary" id="start">Übungsrunde starten</button></div><div class="grid" id="tasks"></div></section>`;
  main.querySelectorAll('[data-topic]').forEach(button => button.onclick = () => filterTasks(button.dataset.topic));
  for (const key of Object.keys(filters)) {
    main.querySelector('#'+key).onchange = event => {
      filters[key] = event.target.value;
      if (key === 'topic') filters.sub = '';
      updateCatalogue();
    };
  }
  main.querySelector('#reset').onclick = () => filterTasks();
  main.querySelector('#start').onclick = () => {
    session = matching().map(task => task.id);
    if (session.length) location.hash = 'aufgabe/'+session[0];
  };
  updateCatalogue();
}
function updateCatalogue() {
  const tasks = matching();
  const inTopic = bank.filter(task => !filters.topic || filters.topic === task.topic);
  const lists = {
    topic:[topics,'Alle Themen'], sub:[unique(inTopic.map(task=>task.sub)),'Alle Unterthemen'],
    kind:[unique(bank.map(task=>task.kind)).sort(),'Alle Typen'], status:[['Offen','In Arbeit','Bearbeitet','Zum Wiederholen'],'Jeder Stand']
  };
  for (const [key,[values,placeholder]] of Object.entries(lists)) {
    main.querySelector('#'+key).innerHTML = optionMarkup(values,filters[key],placeholder);
  }
  main.querySelector('#count').textContent = tasks.length === 1 ? '1 Aufgabe' : tasks.length+' Aufgaben';
  main.querySelector('#start').disabled = !tasks.length;
  main.querySelector('#tasks').innerHTML = tasks.map(task => `<a class="task" href="#aufgabe/${task.id}">
    <small>${esc(task.topic)} · ${task.page}</small><strong>${esc(task.sub)}</strong><small>${esc(task.kind)} · ${task.fields.length} Antwortfelder</small><span class="meta">${status(task)}</span></a>`).join('') || '<p>Für diese Filterkombination gibt es keine Aufgaben.</p>';
}
function inFocus() {
  const title = main.querySelector('h1');
  if (title) {title.tabIndex=-1;title.focus({preventScroll:true});}
}
function fieldMarkup(field,i,value) {
  const id = 'f'+i;
  const props = `id="${id}" name="${id}" autocomplete="off"`;
  const input = field.options
    ? `<select ${props}>${optionMarkup(field.options,value,'Bitte wählen')}</select>`
    : field.review ? `<textarea ${props} maxlength="5000">${esc(value)}</textarea>`
    : `<input ${props} maxlength="5000" value="${esc(value)}" spellcheck="false">`;
  return `<div class="field"><label for="${id}">${esc(field.label)}</label>${input}<div id="feedback${i}"></div></div>`;
}
function renderExercise(task) {
  state.last = task.id;
  persist();
  const queue = session?.includes(task.id) ? session : matching().map(item => item.id);
  const position = queue.indexOf(task.id);
  const next = position >= 0 ? queue[position+1] : null;
  const prev = position >= 0 ? queue[position-1] : null;
  const draft = state.drafts[task.id] ?? [];
  const result = state.results[task.id];
  main.innerHTML = `
    <div class="actions"><a class="secondary" href="#lernen">Aufgabenübersicht</a>
      ${prev ? `<a class="secondary" href="#aufgabe/${prev}">Vorherige Aufgabe</a>` : ''}
      ${next ? `<a class="secondary" href="#aufgabe/${next}">Nächste Aufgabe</a>` : ''}</div>
    <p class="pill" style="margin-top:1rem">${esc(task.topic)} · Aufgabe ${task.page}${session?.includes(task.id) ? ' · Runde '+(position+1)+' / '+queue.length : ''}</p>
    <h1>${esc(task.sub)}</h1>
    <div class="exercise">
      <section class="panel original"><div class="summary"><h2>Originalaufgabe</h2>${task.image ? '<button id="enlarge" class="secondary">Vergrössern</button>' : ''}</div>
      ${task.prompt ? '<p>'+esc(task.prompt)+'</p>' : ''}
      ${task.image ? `<img src="${esc(task.image)}" alt="Originalausschnitt zu ${esc(task.sub)}, Aufgabe ${task.page}">` : ''}
      <small class="muted">${esc(task.source)}</small></section>
      <section class="panel"><h2>Deine Antworten</h2>
      <p class="muted">${esc(task.instruction || (task.fields[0].options?.join() === '1,2,3,4' ? 'Wähle die Nummer der passenden Option. Zähle die vier Antwortspalten von links nach rechts.' : 'Die Felder folgen der Reihenfolge in der Originalaufgabe.'))}</p>
      ${result ? '<p class="muted">Diese Aufgabe wurde bereits ausgewertet. Du kannst sie jederzeit erneut bearbeiten.</p>' : ''}
      <form id="answers">
      ${task.fields.map((field,i) => fieldMarkup(field,i,draft[i])).join('')}
      <p id="grade" class="notice" role="status" tabindex="-1"></p>
      <div class="actions" style="margin-top:.7rem"><button class="primary" type="submit">Antworten prüfen</button>
      ${next ? `<a class="secondary" href="#aufgabe/${next}">Nächste Aufgabe</a>` : '<a class="secondary" href="#fortschritt">Zum Fortschritt</a>'}</div>
      </form></section></div>`;
  const enlarge = main.querySelector('#enlarge');
  if (enlarge) enlarge.onclick = () => {
    zoom.querySelector('img').src = task.image;
    zoom.showModal();
  };
  const form = main.querySelector('#answers');
  const read = () => task.fields.map((_,i) => form.elements['f'+i].value);
  const grade = main.querySelector('#grade');
  form.oninput = event => {
    state.drafts[task.id] = read();
    persist();
    const feedback = form.querySelector('#feedback'+event.target.id.slice(1));
    if (feedback) feedback.textContent = '';
    grade.textContent = '';
  };
  form.onsubmit = event => {
    event.preventDefault();
    const values = read();
    const missing = values.findIndex(value => !value.trim());
    if (missing >= 0) {
      grade.textContent = 'Fülle alle Antwortfelder aus. Das erste leere Feld ist markiert.';
      form.elements['f'+missing].focus();
      return;
    }
    const checked = task.fields.map((field,i) => field.review ? null :
      field.answers.some(answer => normalize(answer,field.strict) === normalize(values[i],field.strict)));
    state.drafts[task.id] = values;
    state.results[task.id] = checked;
    persist();
    checked.forEach((value,i) => {
      const field = task.fields[i];
      const feedback = form.querySelector('#feedback'+i);
      feedback.className = 'feedback '+(value===null?'review':value?'right':'wrong');
      feedback.textContent = value===null ? 'Vergleiche mit der Musterlösung.\n'+field.answers[0]
        : value ? 'Richtig' : 'Prüfe deine Antwort. Lösung: '+field.answers.join(' / ');
    });
    const scored = checked.filter(value => value !== null);
    grade.textContent = scored.length ? scored.filter(Boolean).length+' von '+scored.length+' Antworten richtig.'
      : 'Vergleiche deine Antworten mit den angezeigten Musterlösungen.';
    grade.focus();
  };
}
function statLine(tasks) {
  const {done,rate,total} = stats(tasks);
  return `${done} / ${tasks.length} Aufgaben · ${rate === null ? 'keine automatisch bewerteten Antworten' : rate+' % richtig ('+total+' Antworten)'}`;
}
function renderProgress() {
  const all = stats(bank);
  const retry = bank.filter(task=>status(task)==='Zum Wiederholen');
  main.innerHTML = `<h1>Mein Fortschritt</h1>
    <p class="muted">Die Trefferquote berücksichtigt pro Aufgabe die letzte Auswertung. Offene Antworten mit Musterlösung zählen als bearbeitet und fliessen ohne Bewertung in die Übersicht ein.</p>
    <div class="stats">
      <div class="panel"><strong>${all.done} / ${bank.length}</strong><span>Aufgaben bearbeitet</span></div>
      <div class="panel"><strong>${all.rate === null ? '–' : all.rate+' %'}</strong><span>Trefferquote</span></div>
      <div class="panel"><strong>${retry.length}</strong><span>Aufgaben zum Wiederholen</span></div>
    </div>
    ${retry.length ? '<section class="panel"><div class="summary"><h2>Hier kannst du weiterüben</h2><button class="primary" id="retry">Fehler wiederholen</button></div><p>Zuletzt gab es Fehler in: '+esc(unique(retry.map(task=>task.sub)).join(', '))+'.</p></section>' : ''}
    <section class="panel"><h2>Nach Themen und Unterthemen</h2><div class="grid">
      ${topics.map((topic,i) => {
        const tasks = bank.filter(task=>task.topic===topic);
        const {done} = stats(tasks);
        return `<article class="topic" style="--accent:${accents[i]}"><h3>${esc(topic)}</h3>
          <small>${statLine(tasks)}</small>${bar(done,tasks.length)}
          <details><summary>Unterthemen</summary>${unique(tasks.map(task=>task.sub)).map(sub => {
            const group = tasks.filter(task=>task.sub===sub);
            return `<div class="subrow"><div><strong>${esc(sub)}</strong><br><small>${statLine(group)}</small></div><button class="secondary" data-topic="${esc(topic)}" data-sub="${esc(sub)}" aria-label="${esc(sub)} üben">Üben</button></div>`;
          }).join('')}</details></article>`;
      }).join('')}</div></section>
    <section class="panel"><h2>Fortschritt sichern</h2>
    <p>Dein Fortschritt bleibt in diesem Browser gespeichert. Mit einer Sicherungsdatei kannst du ihn auf ein anderes Gerät übertragen oder wiederherstellen.</p>
    <div class="actions"><button class="secondary" id="export">Sicherung herunterladen</button><button class="secondary" id="import">Sicherung laden</button></div>
    <input hidden type="file" id="backup" accept=".json,application/json"><p id="backup-status" class="notice" role="status"></p></section>`;
  main.querySelector('#retry')?.addEventListener('click', () => filterTasks('','','Zum Wiederholen'));
  main.querySelectorAll('[data-sub]').forEach(button => button.onclick = () => filterTasks(button.dataset.topic,button.dataset.sub));
  main.querySelector('#export').onclick = () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));
    link.download = 'deutsch-training-fortschritt.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href),1000);
  };
  const input = main.querySelector('#backup');
  main.querySelector('#import').onclick = () => input.click();
  input.onchange = async () => {
    const file = input.files[0];
    if (!file) return;
    try {
      if (file.size > 5000000) throw Error('Datei zu gross');
      const imported = validBackup(JSON.parse(await file.text()));
      if (!confirm('Soll die Sicherung den aktuellen Fortschritt in diesem Browser ersetzen?')) return;
      state = imported;
      persist();
      renderProgress();
      main.querySelector('#backup-status').textContent = 'Fortschritt wiederhergestellt.';
    } catch {
      main.querySelector('#backup-status').textContent = 'Diese Datei ist keine gültige Fortschrittssicherung.';
    } finally { input.value=''; }
  };
}

function render() {
  const hash = location.hash;
  const task = hash.startsWith('#aufgabe/') && byId.get(hash.slice(9));
  document.querySelectorAll('nav a').forEach(link => {
    const active = hash === '#fortschritt' ? link.hash === hash : link.hash === '#lernen';
    if (active) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  if (task) renderExercise(task);
  else if (hash === '#fortschritt') { session=null;renderProgress(); }
  else { session=null;renderLearn(); }
  if (hash === '#themen') document.querySelector('#themen').scrollIntoView();
  else {window.scrollTo(0,0);inFocus();}
}
try {
  const response = await fetch('./aufgaben.json');
  if (!response.ok) throw Error('Aufgabenkatalog fehlt');
  bank = await response.json();
  topics = unique(bank.map(task => task.topic));
  byId = new Map(bank.map(task => [task.id,task]));
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored) state = validBackup(JSON.parse(stored));
    storageLabel.textContent = 'Fortschritt wird in diesem Browser gespeichert';
  } catch {
    storageLabel.textContent = 'Gespeicherter Fortschritt ist in diesem Browser nicht verfügbar.';
  }
  window.addEventListener('hashchange',render);
  render();
} catch {
  main.innerHTML = '<h1>Aufgaben konnten nicht geladen werden</h1><p>Lade die Seite erneut. Öffne bei einer lokalen Kopie die Plattform über einen Webserver.</p>';
}
