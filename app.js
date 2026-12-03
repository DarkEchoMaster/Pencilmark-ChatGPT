const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const splitNames = (value) => value.split(/[\n,]+/).map((x) => x.trim()).filter(Boolean);
const shuffle = (items) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
const result = (html) => '<div class="result">' + html + '</div>';
const field = (label, id, placeholder, type='text') => '<div class="field"><label for="'+id+'">'+label+'</label><input id="'+id+'" type="'+type+'" placeholder="'+placeholder+'"></div>';

$('#year').textContent = new Date().getFullYear();
const search = $('#toolSearch');
const cards = $$('.tool-card');
const filters = $$('.filter');
let category = 'all';
function filterTools() {
  const q = search.value.trim().toLowerCase();
  let visible = 0;
  cards.forEach((card) => {
    const match = (category === 'all' || card.dataset.category === category) && card.innerText.toLowerCase().includes(q);
    card.hidden = !match;
    if (match) visible++;
  });
  $('.no-results').hidden = visible > 0;
}
search.addEventListener('input', filterTools);
filters.forEach((button) => button.addEventListener('click', () => {
  filters.forEach((item) => item.classList.toggle('active', item === button));
  category = button.dataset.filter;
  filterTools();
}));

const nav = $('.nav');
const menu = $('.menu-toggle');
menu.addEventListener('click', () => {
  nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(nav.classList.contains('open')));
});
nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}));

const modal = $('#modal');
const content = $('#modalContent');
let activeCleanup = null;
function closeModal() {
  if (activeCleanup) activeCleanup();
  activeCleanup = null;
  modal.hidden = true;
  document.body.style.overflow = '';
}
$('.close-modal').addEventListener('click', closeModal);
modal.addEventListener('click', (event) => { if (event.target === modal) closeModal(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !modal.hidden) closeModal(); });

const toolTitles = {
  groups:'Group Maker', picker:'Random Picker', seating:'Seating Chart', grades:'Grade Calculator',
  timer:'Lesson Timer', rubric:'Rubric Builder', noise:'Noise Meter', exit:'Exit Tickets', reading:'Reading Time Estimator', objective:'Learning Objective Builder', subplan:'Substitute Plan Builder', lessonplan:'Lesson Plan Builder', worksheet:'Worksheet Maker', quiz:'Quiz Builder', flashcards:'Flashcard Creator', parent:'Parent Message Builder', behavior:'Behavior Notes', progress:'Progress Snapshot', vocab:'Vocabulary Builder',
  attendance:'Attendance Tracker', roster:'Class List', schedule:'Daily Planner'
};
const tools = {
  groups: () => '<p class="muted">Add names and choose the number of groups. Pencilmark spreads students as evenly as possible.</p><div class="field"><label for="names">STUDENT NAMES · ONE PER LINE</label><textarea id="names" placeholder="Avery&#10;Jordan&#10;Taylor&#10;Morgan"></textarea></div><div class="field"><label for="groupCount">NUMBER OF GROUPS</label><input id="groupCount" type="number" min="1" max="30" value="4"></div><button class="tool-action" id="makeGroups">Make groups</button><div id="groupResult" aria-live="polite"></div>',
  picker: () => '<p class="muted">Give everyone a fair chance to share. Add your class list and pick a name.</p><div class="field"><label for="names">STUDENT NAMES · ONE PER LINE</label><textarea id="names" placeholder="Avery&#10;Jordan&#10;Taylor&#10;Morgan"></textarea></div><button class="tool-action" id="pick">Pick someone</button><div id="pickResult" aria-live="polite"></div>',
  seating: () => '<p class="muted">Create a quick seating layout. Names are shuffled into a simple classroom grid.</p><div class="field"><label for="names">STUDENT NAMES</label><textarea id="names" placeholder="Avery, Jordan, Taylor, Morgan, Casey, Riley"></textarea></div><div class="field"><label for="seatColumns">SEATS PER ROW</label><select id="seatColumns"><option>3</option><option selected>4</option><option>5</option><option>6</option></select></div><button class="tool-action" id="arrange">Arrange seats</button><div id="seatResult" aria-live="polite"></div>',
  grades: () => '<p class="muted">Calculate a percentage and letter grade from points earned and points possible.</p>'+field('POINTS EARNED','earned','18','number')+field('POINTS POSSIBLE','possible','20','number')+'<button class="tool-action" id="calcGrade">Calculate grade</button><div id="gradeResult" aria-live="polite"></div><p class="muted">Uses a standard scale: A 90%, B 80%, C 70%, D 60%, F below 60%.</p>',
  timer: () => '<p class="muted">Set a time for your activity. The countdown continues while this window is open.</p>'+field('MINUTES','minutes','10','number')+'<div class="timer-display" id="timerDisplay">10:00</div><div style="text-align:center"><button class="tool-action" id="startTimer">Start timer</button> <button class="tool-action secondary" id="resetTimer">Reset</button></div><p class="muted" id="timerStatus" style="text-align:center" aria-live="polite">Ready when you are.</p>',
  rubric: () => '<p class="muted">Create a simple four-level rubric that you can copy or print.</p>'+field('ASSIGNMENT','assignment','Research project')+field('CRITERION','criterion','Use of evidence')+'<div class="field"><label for="success">WHAT DOES SUCCESS LOOK LIKE?</label><textarea id="success" placeholder="Uses relevant evidence to support ideas..."></textarea></div><button class="tool-action" id="buildRubric">Build rubric</button><div id="rubricResult" aria-live="polite"></div>',
  noise: () => '<p class="muted">A visual guide for classroom voice levels. Microphone access is optional; audio is analyzed locally and never recorded.</p><div class="field"><label for="noiseLevel">CLASSROOM VOICE LEVEL</label><select id="noiseLevel"><option value="0">Silent / independent work</option><option value="1">Whisper voices</option><option value="2" selected>Partner voices</option><option value="3">Group discussion</option><option value="4">Presentation / outside</option></select></div><div class="result" id="noiseLabel">Partner voices — just right for collaboration.</div><div class="meter"><div class="meter-fill" id="noiseFill"></div></div><button class="tool-action" id="listenNoise">Use microphone</button><p class="muted" id="noiseStatus" aria-live="polite">Microphone readings are processed locally and are not saved.</p>',
  exit: () => '<p class="muted">Create a quick end-of-lesson reflection or understanding check.</p>'+field('LESSON TOPIC','topic','Fractions and equivalent values')+'<div class="field"><label for="exitStyle">QUESTION STYLE</label><select id="exitStyle"><option value="reflect">Reflection</option><option value="check">Check for understanding</option><option value="confidence">Confidence check</option></select></div><button class="tool-action" id="makeExit">Create exit ticket</button><div id="exitResult" aria-live="polite"></div>',
  attendance: () => '<p class="muted">Mark attendance and copy a quick class summary. This list stays in this browser session only.</p><div class="field"><label for="attendanceNames">CLASS LIST · ONE NAME PER LINE</label><textarea id="attendanceNames" placeholder="Avery&#10;Jordan&#10;Taylor&#10;Morgan"></textarea></div><button class="tool-action" id="loadAttendance">Load class list</button><div id="attendanceList"></div><div id="attendanceSummary" aria-live="polite"></div>',
  roster: () => '<p class="muted">Keep a handy class list in this browser. You can add names, remove them, and copy the roster.</p><div class="field"><label for="rosterInput">ADD STUDENTS · ONE NAME PER LINE</label><textarea id="rosterInput" placeholder="Avery&#10;Jordan&#10;Taylor"></textarea></div><button class="tool-action" id="saveRoster">Save class list on this device</button><div id="rosterResult" aria-live="polite"></div>',
  schedule: () => '<p class="muted">Sketch out a classroom day with time blocks and activities. Copy the finished plan when you are done.</p><div class="field"><label for="scheduleDate">DATE</label><input id="scheduleDate" type="date"></div><div class="field"><label for="scheduleItems">ACTIVITIES · ONE PER LINE (TIME — ACTIVITY)</label><textarea id="scheduleItems" placeholder="8:30 — Morning meeting&#10;9:00 — Reading groups&#10;10:15 — Math workshop&#10;11:30 — Lunch"></textarea></div><button class="tool-action" id="buildSchedule">Format daily plan</button><div id="scheduleResult" aria-live="polite"></div>'
  ,reading: () => '<p class="muted">Estimate silent reading time using a passage word count and an approximate reading pace.</p>'+field('WORD COUNT','readingWords','500','number')+field('READING PACE · WORDS PER MINUTE','readingPace','150','number')+'<button class="tool-action" id="estimateReading">Estimate time</button><div id="readingResult" aria-live="polite"></div>',
  objective: () => '<p class="muted">Build a measurable objective with a clear action and evidence of learning.</p>'+field('GRADE OR COURSE','objectiveGrade','Grade 5')+field('TOPIC','objectiveTopic','Equivalent fractions')+'<div class="field"><label for="objectiveVerb">ACTION</label><select id="objectiveVerb"><option>identify</option><option>explain</option><option>compare</option><option>solve</option><option>create</option><option>analyze</option></select></div>'+field('SUCCESS CRITERION','objectiveMeasure','with at least 4 out of 5 correct')+'<button class="tool-action" id="buildObjective">Build objective</button><div id="objectiveResult" aria-live="polite"></div>',
  subplan: () => '<p class="muted">Create a clear substitute handoff with the essentials for the day.</p>'+field('TEACHER NAME','subTeacher','')+field('DATE','subDate','')+field('CLASS / ROOM','subClass','')+'<div class="field"><label for="subSchedule">SCHEDULE AND ACTIVITIES</label><textarea id="subSchedule" placeholder="8:30 — Arrival and morning work&#10;9:00 — Reading lesson"></textarea></div><div class="field"><label for="subNotes">IMPORTANT NOTES</label><textarea id="subNotes" placeholder="Attendance, routines, student support, dismissal…"></textarea></div><button class="tool-action" id="buildSubplan">Create substitute plan</button><div id="subplanResult" aria-live="polite"></div>'
  ,lessonplan: () => '<p class="tool-intro">Build a practical lesson outline you can adjust to your classroom. This planner creates a starting draft from the details you enter.</p>'+field('LESSON TOPIC','lpTopic','e.g. ecosystems')+field('GRADE / COURSE','lpGrade','e.g. Grade 5')+field('LEARNING GOAL','lpGoal','What should students understand or be able to do?')+'<div class="field"><label for="lpMinutes">LESSON LENGTH</label><select id="lpMinutes"><option>30</option><option selected>45</option><option>60</option><option>90</option></select></div><div class="field"><label for="lpMaterials">MATERIALS</label><textarea id="lpMaterials" placeholder="Textbook, slides, manipulatives..."></textarea></div><button class="tool-action" id="generateLesson">Build lesson plan</button><div id="lessonResult" aria-live="polite"></div>',
  worksheet: () => '<p class="tool-intro">Create a printable practice sheet with a mix of question prompts. Review and edit the generated questions before sharing.</p>'+field('SUBJECT / TOPIC','wsTopic','e.g. multiplication')+field('GRADE LEVEL','wsGrade','e.g. Grade 4')+'<div class="field"><label for="wsCount">NUMBER OF QUESTIONS</label><select id="wsCount"><option>5</option><option selected>8</option><option>10</option><option>12</option></select></div><div class="field"><label for="wsType">QUESTION STYLE</label><select id="wsType"><option value="mixed">Mixed practice</option><option value="short">Short response</option><option value="reflection">Explain your thinking</option></select></div><button class="tool-action" id="generateWorksheet">Create worksheet</button><div id="worksheetResult" aria-live="polite"></div>',
  quiz: () => '<p class="tool-intro">Draft a short quiz outline and answer-key template. Add or revise correct answers before using it for assessment.</p>'+field('TOPIC','quizTopic','e.g. the water cycle')+'<div class="field"><label for="quizCount">NUMBER OF QUESTIONS</label><select id="quizCount"><option>5</option><option selected>8</option><option>10</option></select></div><div class="field"><label for="quizLevel">QUESTION LEVEL</label><select id="quizLevel"><option>Recall</option><option selected>Understanding</option><option>Application</option></select></div><button class="tool-action" id="generateQuiz">Create quiz outline</button><div id="quizResult" aria-live="polite"></div>',
  flashcards: () => '<p class="tool-intro">Enter one term and definition per line, separated by a dash. Pencilmark will format them into a printable study set.</p><div class="field"><label for="flashItems">TERMS AND DEFINITIONS</label><textarea id="flashItems" placeholder="Photosynthesis — How plants use light to make food&#10;Erosion — The movement of rock and soil"></textarea></div><button class="tool-action" id="generateFlashcards">Create flashcards</button><div id="flashResult" aria-live="polite"></div>',
  parent: () => '<p class="tool-intro">Prepare a warm, clear family message. Keep it factual, respectful, and focused on a helpful next step.</p>'+field('MESSAGE PURPOSE','parentPurpose','e.g. celebrate progress, share an update')+field('STUDENT FIRST NAME (OPTIONAL)','parentName','')+'<div class="field"><label for="parentDetails">KEY DETAILS</label><textarea id="parentDetails" placeholder="What would you like the family to know?"></textarea></div>'+field('NEXT STEP / REQUEST (OPTIONAL)','parentNext','')+'<button class="tool-action" id="generateParent">Draft message</button><div id="parentResult" aria-live="polite"></div>',
  behavior: () => '<p class="tool-intro">Keep classroom notes neutral and specific. Record observable events rather than assumptions or labels.</p>'+field('DATE','behaviorDate','','date')+field('STUDENT / GROUP LABEL','behaviorStudent','Use initials or a classroom-safe identifier')+'<div class="field"><label for="behaviorObservation">OBSERVATION · WHAT HAPPENED?</label><textarea id="behaviorObservation" placeholder="Describe the observable action and context..."></textarea></div><div class="field"><label for="behaviorResponse">RESPONSE / SUPPORT PROVIDED</label><textarea id="behaviorResponse" placeholder="What support or redirection was offered?"></textarea></div>'+field('FOLLOW-UP','behaviorFollowup','e.g. check in tomorrow')+'<button class="tool-action" id="generateBehavior">Format note</button><div id="behaviorResult" aria-live="polite"></div>',
  progress: () => '<p class="tool-intro">Get a quick class or individual progress snapshot from scores you enter. This stays in your browser and is not a permanent gradebook.</p>'+field('LEARNER / GROUP LABEL','progressName','e.g. Period 2 or Student initials')+'<div class="field"><label for="progressScores">ASSESSMENT SCORES · ONE PER LINE (EARNED / POSSIBLE)</label><textarea id="progressScores" placeholder="8/10&#10;15/20&#10;18/20"></textarea></div>'+field('NEXT SKILL TO PRACTICE','progressNext','e.g. showing work for multi-step problems')+'<button class="tool-action" id="generateProgress">Create snapshot</button><div id="progressResult" aria-live="polite"></div>',
  vocab: () => '<p class="tool-intro">Create a study list from vocabulary terms. Add a term per line; use a dash to include your own definition. Missing definitions become student-friendly writing prompts.</p>'+field('SUBJECT / UNIT','vocabTopic','e.g. weather and climate')+'<div class="field"><label for="vocabTerms">TERMS · ONE PER LINE</label><textarea id="vocabTerms" placeholder="Climate — Usual weather patterns over time&#10;Precipitation&#10;Humidity"></textarea></div><button class="tool-action" id="generateVocab">Build vocabulary list</button><div id="vocabResult" aria-live="polite"></div>'

};

function openTool(name) {
  $('#modalTitle').textContent = toolTitles[name];
  content.innerHTML = tools[name]();
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  activeCleanup = null;
  if (name === 'timer') initTimer();
  if (name === 'noise') initNoise();
  if (name === 'roster') renderSavedRoster();
}
cards.forEach((card) => card.addEventListener('click', () => openTool(card.dataset.tool)));

function show(id, html) { const target = $('#'+id); if (target) target.innerHTML = html; }
function copyText(text, statusId) {
  if (!navigator.clipboard || !navigator.clipboard.writeText) {
    show(statusId, '<p class="muted">Copy is unavailable in this browser. You can select the text above and copy it manually.</p>');
    return;
  }
  navigator.clipboard.writeText(text).then(() => show(statusId, '<p class="muted">Copied to clipboard.</p>')).catch(() => show(statusId, '<p class="muted">Copy was blocked. Please select and copy the text manually.</p>'));
}

document.addEventListener('click', (event) => {
  const id = event.target.id;
  if (id === 'makeGroups') {
    const students = shuffle(splitNames($('#names').value));
    const count = Math.max(1, Math.min(30, Number($('#groupCount').value) || 1));
    if (!students.length) return show('groupResult', result('Add some names first.'));
    if (count > students.length) return show('groupResult', result('Choose no more groups than students.'));
    const groups = Array.from({length:count}, () => []);
    students.forEach((student, i) => groups[i % count].push(student));
    show('groupResult', result(groups.map((group,i) => '<b>Group '+(i+1)+'</b><br>'+group.map(escapeHTML).join(', ')).join('<br><br>')));
  }
  if (id === 'pick') {
    const students = splitNames($('#names').value);
    show('pickResult', result(students.length ? '<strong style="font:30px var(--serif)">'+escapeHTML(shuffle(students)[0])+'</strong>' : 'Add some names first.'));
  }
  if (id === 'arrange') {
    const students = shuffle(splitNames($('#names').value));
    const columns = Number($('#seatColumns').value);
    show('seatResult', students.length ? result('<p class="muted">FRONT OF CLASSROOM</p><div class="seat-grid" style="grid-template-columns:repeat('+columns+',1fr)">'+students.map((name) => '<div class="seat">'+escapeHTML(name)+'</div>').join('')+'</div>') : result('Add some names first.'));
  }
  if (id === 'calcGrade') {
    const earned = Number($('#earned').value), possible = Number($('#possible').value);
    if ($('#earned').value === '' || $('#possible').value === '' || !Number.isFinite(earned) || !Number.isFinite(possible) || possible <= 0 || earned < 0 || earned > possible) return show('gradeResult', result('Enter valid points. Earned points must be between zero and the possible points.'));
    const percent = earned / possible * 100;
    const letter = percent >= 90 ? 'A' : percent >= 80 ? 'B' : percent >= 70 ? 'C' : percent >= 60 ? 'D' : 'F';
    show('gradeResult', result('<b style="font-size:30px">'+percent.toFixed(1)+'%</b><br>Letter grade: '+letter));
  }
  if (id === 'buildRubric') {
    const assignment = $('#assignment').value.trim() || 'Assignment';
    const criterion = $('#criterion').value.trim() || 'Criterion';
    const success = $('#success').value.trim() || 'Demonstrates the learning goal clearly.';
    const rubric = assignment+'\n\n'+criterion+'\n4 · Exceeds: '+success+'\n3 · Meets: Demonstrates the expected skill consistently.\n2 · Developing: Demonstrates the skill with some support.\n1 · Beginning: Needs additional practice and guidance.';
    show('rubricResult', result('<b>'+escapeHTML(assignment)+'</b><br><br>'+escapeHTML(criterion)+'<br><br>'+rubric.split('\n').slice(2).map(escapeHTML).join('<br>'))+'<button class="tool-action secondary" id="copyRubric">Copy rubric</button>');
    $('#copyRubric').dataset.copy = rubric;
  }
  if (id === 'copyRubric') copyText(event.target.dataset.copy, 'rubricResult');
  if (id === 'makeExit') {
    const topic = $('#topic').value.trim() || 'today’s lesson';
    const style = $('#exitStyle').value;
    const questions = style === 'reflect'
      ? ['What is one idea from '+topic+' that you want to remember?','What is one question you still have?']
      : style === 'check'
      ? ['Explain one important idea about '+topic+' in your own words.','Show an example that demonstrates your understanding.']
      : ['How confident do you feel about '+topic+'? What would help you feel more confident?','Rate your understanding from 1–5 and explain your rating.'];
    const text = 'BEFORE YOU GO…\n\n'+questions.map((q,i)=>(i+1)+'. '+q).join('\n\n');
    show('exitResult', result('<b>Before you go…</b><br><br>'+questions.map((q,i)=>(i+1)+'. '+escapeHTML(q)).join('<br><br>'))+'<button class="tool-action secondary" id="copyExit">Copy questions</button>');
    $('#copyExit').dataset.copy = text;
  }
  if (id === 'copyExit') copyText(event.target.dataset.copy, 'exitResult');
  if (id === 'loadAttendance') loadAttendance();
  if (id === 'saveRoster') saveRoster();
  if (id === 'buildSchedule') buildSchedule();
  if (id === 'estimateReading') {
    const words=Number($('#readingWords').value), pace=Number($('#readingPace').value);
    if(!Number.isFinite(words)||words<=0||!Number.isFinite(pace)||pace<=0)return show('readingResult',result('Enter a word count and reading pace greater than zero.'));
    const mins=words/pace;const label=mins<1?Math.max(1,Math.round(mins*60))+' seconds':Math.floor(mins)+' min '+Math.round((mins%1)*60)+' sec';
    show('readingResult',result('<b style="font-size:26px">'+label+'</b><br>Estimated time at '+pace+' words per minute.'));
  }
  if (id === 'buildObjective') {
    const grade=$('#objectiveGrade').value.trim()||'Students',topic=$('#objectiveTopic').value.trim()||'the topic',verb=$('#objectiveVerb').value,measure=$('#objectiveMeasure').value.trim()||'with evidence of understanding';
    const objective='By the end of the lesson, '+grade+' will be able to '+verb+' '+topic+' '+measure+'.';
    show('objectiveResult',result(escapeHTML(objective))+'<button class="tool-action secondary" id="copyObjective">Copy objective</button>');$('#copyObjective').dataset.copy=objective;
  }
  if (id === 'copyObjective') copyText(event.target.dataset.copy,'objectiveResult');
  if (id === 'buildSubplan') {
    const plan='SUBSTITUTE PLAN\\n'+($('#subTeacher').value||'Teacher')+' · '+($('#subDate').value||'Date not set')+' · '+($('#subClass').value||'Class / room not set')+'\\n\\nSCHEDULE\\n'+($('#subSchedule').value||'No schedule added.')+'\\n\\nIMPORTANT NOTES\\n'+($('#subNotes').value||'No additional notes.');
    show('subplanResult',result('<b>Substitute plan ready</b><br>'+escapeHTML(plan).replace(/\\n/g,'<br>'))+'<button class="tool-action secondary" id="copySubplan">Copy plan</button>');$('#copySubplan').dataset.copy=plan;
  }
  if (id === 'copySubplan') copyText(event.target.dataset.copy,'subplanResult');
});

function initTimer() {
  let seconds = Math.max(1, Number($('#minutes').value) || 10) * 60;
  let interval = null;
  const display = () => { $('#timerDisplay').textContent = Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'); };
  $('#minutes').addEventListener('input', () => { if (!interval) { seconds = Math.max(1, Number($('#minutes').value)||1)*60; display(); } });
  $('#startTimer').addEventListener('click', () => {
    if (interval) { clearInterval(interval); interval = null; $('#startTimer').textContent = 'Resume'; return; }
    if (seconds <= 0) seconds = Math.max(1, Number($('#minutes').value)||10)*60;
    $('#timerStatus').textContent = 'Activity in progress.';
    $('#startTimer').textContent = 'Pause';
    interval = setInterval(() => {
      seconds--;
      display();
      if (seconds <= 0) {
        clearInterval(interval); interval = null;
        $('#timerStatus').textContent = 'Time is up. Nice work!';
        $('#startTimer').textContent = 'Start again';
      }
    }, 1000);
  });
  $('#resetTimer').addEventListener('click', () => {
    if (interval) clearInterval(interval);
    interval = null; seconds = Math.max(1, Number($('#minutes').value)||10)*60;
    display(); $('#startTimer').textContent = 'Start timer'; $('#timerStatus').textContent = 'Ready when you are.';
  });
  display();
  activeCleanup = () => { if (interval) clearInterval(interval); };
}
function initNoise() {
  const labels = ['Silent / independent work','Whisper voices','Partner voices','Group discussion','Presentation / outside'];
  const descriptions = ['A quiet space for focus.','Soft voices, just above a whisper.','A comfortable level for two-person collaboration.','Share ideas while keeping nearby groups in mind.','A voice that can reach the whole room.'];
  const update = () => {
    const level = Number($('#noiseLevel').value);
    $('#noiseLabel').textContent = labels[level]+' — '+descriptions[level];
    $('#noiseFill').style.width = (level*25)+'%';
  };
  $('#noiseLevel').addEventListener('change', update); update();
  $('#listenNoise').addEventListener('click', async () => {
    if (activeCleanup && activeCleanup.noiseStop) { activeCleanup(); activeCleanup = null; return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio:true});
      const context = new AudioContext();
      const source = context.createMediaStreamSource(stream);
      const analyser = context.createAnalyser();
      source.connect(analyser); analyser.fftSize = 256;
      const data = new Uint8Array(analyser.frequencyBinCount);
      let running = true;
      $('#listenNoise').textContent = 'Stop microphone';
      $('#noiseStatus').textContent = 'Listening locally. Select Stop when finished.';
      const draw = () => {
        if (!running) return;
        analyser.getByteTimeDomainData(data);
        let sum = 0; for (const value of data) sum += (value-128)**2;
        const rms = Math.sqrt(sum/data.length);
        $('#noiseLevel').value = Math.max(0,Math.min(4,Math.floor(rms/5)));
        update(); request = requestAnimationFrame(draw);
      };
      let request = requestAnimationFrame(draw);
      const stop = () => { running=false; cancelAnimationFrame(request); stream.getTracks().forEach(t=>t.stop()); context.close(); $('#listenNoise').textContent='Use microphone'; $('#noiseStatus').textContent='Microphone off. No audio was recorded.'; };
      stop.noiseStop = true; activeCleanup = stop;
    } catch (error) {
      $('#noiseStatus').textContent = 'Microphone access was unavailable. You can still choose a level manually.';
    }
  });
}
function loadAttendance() {
  const students = splitNames($('#attendanceNames').value);
  if (!students.length) return show('attendanceList', result('Add a class list first.'));
  show('attendanceList', '<div class="attendance-list">'+students.map((name,i)=>'<label class="attendance-row"><span>'+escapeHTML(name)+'</span><select aria-label="Attendance for '+escapeHTML(name)+'" data-attendance><option value="Present">Present</option><option value="Absent">Absent</option><option value="Late">Late</option><option value="Excused">Excused</option></select></label>').join('')+'</div><button class="tool-action secondary" id="copyAttendance">Copy attendance summary</button>');
  $('#copyAttendance').addEventListener('click', () => {
    const rows = $$('#attendanceList [data-attendance]').map((select,i)=>students[i]+': '+select.value);
    const summary = rows.join('\n');
    copyText(summary, 'attendanceSummary');
  });
}
function rosterRead() {
  try { return JSON.parse(localStorage.getItem('pencilmark-roster') || '[]'); } catch { return []; }
}
function renderSavedRoster() {
  const roster = rosterRead();
  show('rosterResult', roster.length ? '<div class="result">'+roster.map((name,i)=>'<div class="attendance-row"><span>'+escapeHTML(name)+'</span><button class="tool-action secondary" data-remove-roster="'+i+'">Remove</button></div>').join('')+'</div><button class="tool-action secondary" id="copyRoster">Copy class list</button>' : '<p class="muted">No saved names on this device yet.</p>');
  const copy = $('#copyRoster');
  if (copy) copy.addEventListener('click', () => copyText(roster.join('\n'),'rosterResult'));
}
function saveRoster() {
  const names = splitNames($('#rosterInput').value);
  if (!names.length) return show('rosterResult','<p class="muted">Add at least one name first.</p>');
  try { localStorage.setItem('pencilmark-roster', JSON.stringify([...new Set(names)])); renderSavedRoster(); }
  catch { show('rosterResult','<p class="muted">This browser does not allow local storage. You can still use the other tools.</p>'); }
}
document.addEventListener('click', (event) => {
  if (event.target.matches('[data-remove-roster]')) {
    const roster = rosterRead(); roster.splice(Number(event.target.dataset.removeRoster),1);
    localStorage.setItem('pencilmark-roster',JSON.stringify(roster)); renderSavedRoster();
  }
});
function buildSchedule() {
  const lines = $('#scheduleItems').value.split('\n').map(x=>x.trim()).filter(Boolean);
  if (!lines.length) return show('scheduleResult',result('Add at least one activity.'));
  const date = $('#scheduleDate').value;
  const output = (date ? 'DAILY PLAN · '+date+'\n\n' : 'DAILY PLAN\n\n')+lines.join('\n');
  show('scheduleResult',result('<b>'+escapeHTML(date ? 'Daily plan · '+date : 'Daily plan')+'</b><br><br>'+lines.map(escapeHTML).join('<br>'))+'<button class="tool-action secondary" id="copySchedule">Copy daily plan</button>');
  $('#copySchedule').dataset.copy = output;
}
document.addEventListener('click', (event) => { if (event.target.id === 'copySchedule') copyText(event.target.dataset.copy,'scheduleResult'); });


// Dashboard tabs and locally saved teacher workspace
const dashTabs = $$('.dash-tab');
function setDashboardTab(name) {
  dashTabs.forEach((tab) => tab.classList.toggle('active', tab.dataset.tab === name));
  $$('.dash-panel').forEach((panel) => panel.classList.toggle('active', panel.dataset.panel === name));
}
dashTabs.forEach(tab => tab.addEventListener('click', () => setDashboardTab(tab.dataset.tab)));
$$('[data-open-tab]').forEach(button => button.addEventListener('click', () => setDashboardTab(button.dataset.openTab)));
const dashboardToolGrid = $('#dashboardToolGrid');
if (dashboardToolGrid) {
  cards.forEach(card => {
    const clone = card.cloneNode(true);
    clone.addEventListener('click', () => openTool(clone.dataset.tool));
    dashboardToolGrid.appendChild(clone);
  });
}
$$('[data-tool]').forEach(button => {
  if (!button.classList.contains('tool-card')) button.addEventListener('click', () => openTool(button.dataset.tool));
});
const dashboardDate = $('#dashboardDate');
if (dashboardDate) dashboardDate.textContent = new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric'}).format(new Date());
const weekStrip = $('#weekStrip');
if (weekStrip) {
  const today = new Date();
  const monday = new Date(today); monday.setDate(today.getDate() - ((today.getDay()+6)%7));
  weekStrip.innerHTML = Array.from({length:7},(_,i)=>{const d=new Date(monday);d.setDate(monday.getDate()+i);return '<div class="week-day '+(d.toDateString()===today.toDateString()?'today':'')+'"><span>'+d.toLocaleDateString(undefined,{weekday:'short'})+'</span><b>'+d.getDate()+'</b></div>';}).join('');
}
function readStore(key,fallback=[]) { try { return JSON.parse(localStorage.getItem('pencilmark-'+key)||JSON.stringify(fallback)); } catch { return fallback; } }
function writeStore(key,value) { try { localStorage.setItem('pencilmark-'+key,JSON.stringify(value)); return true; } catch { return false; } }
let tasks = readStore('tasks');
function renderTasks() {
  const list=$('#taskList'); if(!list)return;
  list.innerHTML=tasks.map((task,i)=>'<li><input type="checkbox" data-task-done="'+i+'" '+(task.done?'checked':'')+' aria-label="Mark task complete"><span class="'+(task.done?'done':'')+'">'+escapeHTML(task.text)+'</span><button class="task-remove" data-task-remove="'+i+'" aria-label="Remove task">×</button></li>').join('');
  $('#taskCount').textContent=tasks.length ? tasks.filter(t=>!t.done).length+' tasks remaining · '+tasks.length+' total' : 'No tasks yet. Add one to get started.';
}
renderTasks();
$('#taskForm')?.addEventListener('submit',event=>{event.preventDefault();const input=$('#taskInput');const text=input.value.trim();if(!text)return;tasks.push({text,done:false});writeStore('tasks',tasks);input.value='';renderTasks();});
document.addEventListener('change',event=>{if(event.target.matches('[data-task-done]')){tasks[Number(event.target.dataset.taskDone)].done=event.target.checked;writeStore('tasks',tasks);renderTasks();}});
document.addEventListener('click',event=>{if(event.target.matches('[data-task-remove]')){tasks.splice(Number(event.target.dataset.taskRemove),1);writeStore('tasks',tasks);renderTasks();}});
$('#plannerDate')?.addEventListener('change',loadPlanner);
function loadPlanner(){const date=$('#plannerDate')?.value;if(!date)return;const plans=readStore('plans',{});$('#plannerNotes').value=plans[date]||'';$('#plannerStatus').textContent='';}
$('#plannerDate') && ($('#plannerDate').value=new Date().toISOString().slice(0,10),loadPlanner());
$('#savePlanner')?.addEventListener('click',()=>{const date=$('#plannerDate').value;if(!date)return;const plans=readStore('plans',{});plans[date]=$('#plannerNotes').value;writeStore('plans',plans);$('#plannerStatus').textContent='Plan saved on this device.';});
function renderClasses(){const classes=readStore('classes');const target=$('#classList');if(!target)return;target.innerHTML=classes.map((c,i)=>'<div class="saved-entry"><b>'+escapeHTML(c.name)+'</b><p>'+escapeHTML(c.students.join(', '))+'</p><button data-class-remove="'+i+'">Remove class</button></div>').join('')||'<p class="widget-foot">No class lists saved yet.</p>';}
renderClasses();
$('#saveClass')?.addEventListener('click',()=>{const name=$('#className').value.trim();const students=splitNames($('#classStudents').value);if(!name||!students.length)return;const list=readStore('classes');list.push({name,students});writeStore('classes',list);$('#className').value='';$('#classStudents').value='';renderClasses();});
document.addEventListener('click',event=>{if(event.target.matches('[data-class-remove]')){const list=readStore('classes');list.splice(Number(event.target.dataset.classRemove),1);writeStore('classes',list);renderClasses();}});
function renderResources(){const target=$('#resourceList');if(!target)return;const list=readStore('resources');target.innerHTML=list.map((r,i)=>'<div class="saved-entry"><b>'+escapeHTML(r.title)+'</b><p>'+escapeHTML(r.body)+'</p><button data-resource-remove="'+i+'">Remove</button></div>').join('')||'<p class="widget-foot">No saved resources yet.</p>';}
renderResources();
$('#saveResource')?.addEventListener('click',()=>{const title=$('#resourceTitle').value.trim();const body=$('#resourceBody').value.trim();if(!title||!body)return;const list=readStore('resources');list.unshift({title,body});writeStore('resources',list);$('#resourceTitle').value='';$('#resourceBody').value='';renderResources();});
document.addEventListener('click',event=>{if(event.target.matches('[data-resource-remove]')){const list=readStore('resources');list.splice(Number(event.target.dataset.resourceRemove),1);writeStore('resources',list);renderResources();}});


document.addEventListener('click', (event) => {
  const id = event.target.id;
  const output = (target, title, text) => {
    const safe = escapeHTML(text).replace(/\n/g,'<br>');
    show(target, result('<div class="output-heading">'+escapeHTML(title)+'</div><div class="generated-copy">'+safe+'</div><div class="output-actions"><button class="tool-action secondary" data-copy-output="'+target+'">Copy</button><button class="tool-action secondary" onclick="window.print()">Print</button></div>'));
    const copyButton = $('#'+target+' [data-copy-output]');
    if (copyButton) copyButton.dataset.copy = text;
  };
  if (id === 'generateLesson') {
    const topic=$('#lpTopic').value.trim(), grade=$('#lpGrade').value.trim(), goal=$('#lpGoal').value.trim(), mins=Number($('#lpMinutes').value), materials=$('#lpMaterials').value.trim()||'Materials selected by the teacher';
    if(!topic||!grade||!goal)return show('lessonResult',result('Add a topic, grade or course, and learning goal.'));
    const segments=[['Warm-up',Math.round(mins*.1),'Connect to prior learning and introduce a question about '+topic+'.'],['Mini lesson',Math.round(mins*.2),'Model the key idea. Check for understanding before independent work.'],['Guided practice',Math.round(mins*.3),'Work through examples together. Invite students to explain their reasoning.'],['Independent / collaborative practice',Math.round(mins*.3),'Students practice the learning goal: '+goal],['Exit check',mins-Math.round(mins*.1)-Math.round(mins*.2)-Math.round(mins*.3)-Math.round(mins*.3),'Use a short response or example to check understanding.']];
    output('lessonResult','Lesson plan', 'LESSON: '+topic+'\nGRADE / COURSE: '+grade+'\nLEARNING GOAL: '+goal+'\nLENGTH: '+mins+' minutes\nMATERIALS: '+materials+'\n\n'+segments.map(x=>x[0]+' · '+x[1]+' min\n'+x[2]).join('\n\n'));
  }
  if (id === 'generateWorksheet') {
    const topic=$('#wsTopic').value.trim(),grade=$('#wsGrade').value.trim(),count=Number($('#wsCount').value),type=$('#wsType').value;
    if(!topic||!grade)return show('worksheetResult',result('Add a topic and grade level.'));
    const prompts=Array.from({length:count},(_,i)=> type==='short'?'Explain '+(i+1)+': one important idea about '+topic+'.':type==='reflection'?'Show your thinking: how would you explain or use '+topic+'?':(['What do you already know about '+topic+'?','Give an example of '+topic+'.','Explain one important idea about '+topic+'.','How would you solve a problem involving '+topic+'?','What is a common mistake to avoid with '+topic+'?'][i%5]));
    output('worksheetResult','Practice worksheet','NAME: __________________________    DATE: ______________\n\nTOPIC: '+topic+' · '+grade+'\n\n'+prompts.map((q,i)=>(i+1)+'. '+q+'\n\n__________________________________________________').join('\n\n'));
  }
  if (id === 'generateQuiz') {
    const topic=$('#quizTopic').value.trim(),count=Number($('#quizCount').value),level=$('#quizLevel').value;
    if(!topic)return show('quizResult',result('Add a topic first.'));
    const qs=Array.from({length:count},(_,i)=>(i+1)+'. '+['Define or describe one key idea about ','Explain how two ideas related to ','Give an example that demonstrates ','What evidence would help you support a claim about ','Apply what you know to a new situation involving '][i%5]+topic+'.\nAnswer: __________________________________');
    output('quizResult','Quiz draft','TOPIC: '+topic+'\nLEVEL: '+level+'\n\n'+qs.join('\n\n')+'\n\nTEACHER ANSWER KEY\nAdd and verify the correct answer for each question before assigning.');
  }
  if (id === 'generateFlashcards') {
    const lines=$('#flashItems').value.split('\n').map(x=>x.trim()).filter(Boolean);
    if(!lines.length)return show('flashResult',result('Add at least one term and definition.'));
    const cards=lines.map((line,i)=>{const parts=line.split(/\s+[—–-]\s+/);return (i+1)+'. '+parts[0]+'\n   '+(parts.slice(1).join(' — ')||'Write the definition here: __________________');});
    output('flashResult','Flashcard study set',cards.join('\n\n'));
  }
  if (id === 'generateParent') {
    const purpose=$('#parentPurpose').value.trim(),name=$('#parentName').value.trim(),details=$('#parentDetails').value.trim(),next=$('#parentNext').value.trim();
    if(!purpose||!details)return show('parentResult',result('Add the message purpose and key details.'));
    output('parentResult','Family message draft','Hello'+(name?' '+name+'’s family':'')+',\n\nI’m reaching out to '+purpose.toLowerCase()+'. '+details+'\n\n'+(next?next+'\n\n':'')+'Thank you for your partnership,\n[Teacher name]');
  }
  if (id === 'generateBehavior') {
    const date=$('#behaviorDate').value,student=$('#behaviorStudent').value.trim(),obs=$('#behaviorObservation').value.trim(),response=$('#behaviorResponse').value.trim(),follow=$('#behaviorFollowup').value.trim();
    if(!obs)return show('behaviorResult',result('Add an objective observation first.'));
    output('behaviorResult','Classroom observation note','DATE: '+(date||'Not specified')+'\nSTUDENT / GROUP: '+(student||'Not specified')+'\n\nOBSERVATION\n'+obs+'\n\nSUPPORT PROVIDED\n'+(response||'Not recorded')+'\n\nFOLLOW-UP\n'+(follow||'None specified'));
  }
  if (id === 'generateProgress') {
    const scores=$('#progressScores').value.split('\n').map(x=>x.trim()).filter(Boolean),name=$('#progressName').value.trim(),next=$('#progressNext').value.trim();
    if(!scores.length)return show('progressResult',result('Enter scores such as 8/10, one per line.'));
    const parsed=scores.map(x=>{const m=x.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);return m?{earned:Number(m[1]),possible:Number(m[2]),raw:x}:null;});
    if(parsed.some(x=>!x||x.possible<=0||x.earned<0||x.earned>x.possible))return show('progressResult',result('Check the score format. Use earned/possible, and make sure earned does not exceed possible.'));
    const earned=parsed.reduce((a,x)=>a+x.earned,0),possible=parsed.reduce((a,x)=>a+x.possible,0),pct=earned/possible*100;
    output('progressResult','Progress snapshot',(name||'Class progress')+'\nAssessments: '+scores.length+'\nCombined points: '+earned+' / '+possible+'\nCombined percentage: '+pct.toFixed(1)+'%\n\nNEXT STEP\n'+(next||'Review recent work and identify one skill to reinforce.'));
  }
  if (id === 'generateVocab') {
    const terms=$('#vocabTerms').value.split('\n').map(x=>x.trim()).filter(Boolean),topic=$('#vocabTopic').value.trim();
    if(!terms.length)return show('vocabResult',result('Add at least one vocabulary term.'));
    output('vocabResult','Vocabulary study list',(topic?'UNIT: '+topic+'\n\n':'')+terms.map((line,i)=>{const p=line.split(/\s+[—–-]\s+/);return (i+1)+'. '+p[0]+'\n   '+(p.slice(1).join(' — ')||'Student-friendly definition: ______________________________')+'\n   Example or illustration: ______________________________';}).join('\n\n'));
  }
  if (event.target.matches('[data-copy-output]')) copyText(event.target.dataset.copy,event.target.dataset.copyOutput);
});
