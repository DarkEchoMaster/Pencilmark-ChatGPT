/* Pencilmark school suite: fictional, local-only interactive demo */
(() => {
  const one = (s) => document.querySelector(s);
  const many = (s) => [...document.querySelectorAll(s)];
  const roles = many('[data-suite-role]');
  const student = one('#suiteStudent'), teacher = one('#suiteTeacher');
  const switchRole = (role) => {
    const isTeacher = role === 'teacher';
    student.hidden = isTeacher; teacher.hidden = !isTeacher;
    roles.forEach(button => button.classList.toggle('active', button.dataset.suiteRole === role));
    one('#suiteAvatar').textContent = isTeacher ? 'R' : 'A';
    one('#suiteName').textContent = isTeacher ? 'Ms. Rivera' : 'Alex Morgan';
    one('#suiteRoleLabel').textContent = isTeacher ? 'Teacher · Mathematics' : 'Student · Grade 6';
    one('#suiteGreeting').textContent = isTeacher ? 'TEACHER DASHBOARD' : 'STUDENT DASHBOARD';
    one('#suiteTitle').textContent = isTeacher ? 'Welcome back, Ms. Rivera.' : 'Good morning, Alex!';
    one('#suiteSubtitle').textContent = isTeacher ? 'Your classroom overview and teaching tools.' : 'Here’s what’s happening in your school day.';
  };
  roles.forEach(button => button.addEventListener('click', () => switchRole(button.dataset.suiteRole)));
  one('#suiteDate').textContent = new Intl.DateTimeFormat(undefined,{weekday:'short',month:'short',day:'numeric'}).format(new Date());
  one('#studentSubmitWork').addEventListener('click', () => {
    const note = one('#studentWorkInput').value.trim();
    if (!note) { one('#studentSubmitStatus').textContent = 'Add a short note before submitting your sample work.'; return; }
    one('#studentSubmitStatus').textContent = 'Sample work submitted in this demo. Your teacher would see it in the class gradebook.';
    one('#studentWorkInput').value = '';
  });
  many('[data-demo-grade]').forEach(select => select.addEventListener('change', () => {
    const name = select.dataset.demoGrade;
    const status = one('[data-grade-status="'+name+'"]');
    if (!select.value) return;
    status.textContent = 'Graded · '+select.value;
    status.className = 'suite-status done';
    one('#teacherGradeFeedback').textContent = name+' received '+select.value+'. Sample grade updated in the demo.';
    const remaining = Math.max(0,8-many('[data-demo-grade]').filter(item=>item.value).length);
    one('#teacherToGrade').textContent = remaining;
  }));
  one('#suiteSaveAttendance').addEventListener('click', () => {
    const labels = many('#suiteAttendance label');
    const summary = labels.map(label => label.firstChild.textContent.trim()+': '+label.querySelector('select').value);
    const present = labels.filter(label => label.querySelector('select').value === 'Present').length;
    one('#teacherPresent').textContent = present+'/25';
    one('#suiteAttendanceFeedback').textContent = 'Demo attendance updated — '+present+' of '+labels.length+' sample students marked present.';
  });
  let focusActive = false;
  one('#suiteFocusToggle').addEventListener('click', () => {
    focusActive = !focusActive;
    one('#suiteFocusLabel').textContent = focusActive ? 'Demo session active' : 'Session not active';
    one('.suite-live-dot').classList.toggle('active',focusActive);
    one('#suiteFocusRoster').hidden = !focusActive;
    one('#suiteFocusToggle').textContent = focusActive ? 'End demo focus session' : 'Start demo focus session';
  });
  one('#suitePostAnnouncement').addEventListener('click', () => {
    const message = one('#suiteAnnouncementInput').value.trim();
    if (!message) { one('#suiteAnnouncementFeedback').textContent = 'Write a message before posting.'; return; }
    one('#suiteAnnouncementFeedback').textContent = 'Demo announcement posted: “'+message+'”';
    one('#suiteAnnouncementInput').value = '';
  });
  switchRole('student');
})();
