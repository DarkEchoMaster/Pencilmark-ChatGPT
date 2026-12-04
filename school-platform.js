/* Pencilmark connected classroom product preview — demo data only */
(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const roleNames = {student:"Student · Grade 6",teacher:"Teacher · Mathematics",admin:"School administrator"};
  const users = {student:"Alex Morgan",teacher:"Ms. Rivera",admin:"Taylor Bennett"};
  const tabsByRole = {
    student:["home","classes","work","games","grades"],
    teacher:["home","classes","work","grades","classroom"],
    admin:["home","classes","admin"]
  };
  let role="student", activeTab="home", questionIndex=0, score=0, answered=false, timerSeconds=300, timerId=null;
  const questions=[
    {q:"Which fraction is equivalent to 1/2?",a:["2/4","2/3","3/5"],correct:0,why:"2/4 simplifies to 1/2."},
    {q:"Which is a producer in most ecosystems?",a:["A mushroom","A green plant","A hawk"],correct:1,why:"Plants make their own food using sunlight."},
    {q:"Which sentence best uses evidence?",a:["I liked the story.","The character changed because the text says they apologized.","It was a good book."],correct:1,why:"A strong response supports an idea with details from the text."}
  ];
  const students=["Jordan Lee","Sam Taylor","Casey Brooks","Avery Chen","Morgan Diaz","Riley James"];
  const assignments=[
    ["Fractions practice","Mathematics","Tomorrow","In progress"],
    ["Ecosystems reflection","Science","Friday","Not started"],
    ["Reading response","Language Arts","Friday","Submitted"],
    ["Primary source notes","Social Studies","Monday","In progress"]
  ];
  function safe(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function setRole(next){
    role=next; activeTab="home";
    $("#platformAvatar").textContent=users[role].charAt(0);
    $("#platformUser").textContent=users[role];
    $("#platformRoleName").textContent=roleNames[role];
    $("#platformRolePicker").hidden=true;
    $("#platformWelcome").textContent=role==="student"?"Welcome back, Alex!":role==="teacher"?"Good morning, Ms. Rivera.":"Welcome, Taylor.";
    $("#platformWelcomeEyebrow").textContent=role==="student"?"YOUR SCHOOL DAY":role==="teacher"?"TEACHER WORKSPACE":"SCHOOL ADMINISTRATION";
    $("#platformWelcomeText").textContent=role==="student"?"Pick up where you left off and see what’s happening in your classes.":role==="teacher"?"Your classes, grading queue and classroom tools are ready.":"A school-wide view of people, learning and operations.";
    $("#platformWelcomeBadge").textContent=role==="student"?"Ready to learn?":role==="teacher"?"Your classes are ready":"School overview";
    renderNavigation(); renderHome(); renderClasses(); renderAssignments(); renderGrades(); renderAdmin(); showTab("home");
  }
  function renderNavigation(){
    const labels={home:"⌂|Home",classes:"▦|My classes",work:"▤|Assignments",games:"✧|Learning games",grades:"▥|Grades & progress",classroom:"◉|Classroom tools",admin:"⚙|Administration"};
    $("#platformNav").innerHTML=tabsByRole[role].map(t=>'<button data-platform-tab="'+t+'">'+labels[t].split("|")[0]+' <span>'+labels[t].split("|")[1]+'</span></button>').join("");
    $$("#platformNav button").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.platformTab)));
  }
  function showTab(tab){
    activeTab=tab;
    $$("#platformNav button").forEach(b=>b.classList.toggle("active",b.dataset.platformTab===tab));
    $$(".platform-view").forEach(v=>v.classList.toggle("active",v.dataset.platformView===tab));
    const titles={home:"Your learning space",classes:role==="teacher"?"My classrooms":role==="admin"?"School programs":"Your classes",work:role==="teacher"?"Assignment center":"Assignments",games:"Learning games",grades:role==="teacher"?"Gradebook & progress":"Grades and progress",classroom:"Classroom control center",admin:"Administration center"};
    $("#platformHeading").textContent=titles[tab]||"Pencilmark";
    $("#platformCrumb").textContent=tab.toUpperCase();
  }
  function renderHome(){
    const stats=$("#platformStats");
    if(role==="student") stats.innerHTML='<article><small>Assignments due</small><b>3</b><span>Across your classes</span></article><article><small>Current average</small><b>92%</b><span>Across 4 subjects</span></article><article><small>Learning points</small><b>240</b><span>Keep exploring</span></article>';
    if(role==="teacher") stats.innerHTML='<article><small>Students today</small><b>25</b><span>Across 3 class sections</span></article><article><small>To be graded</small><b>8</b><span>Recent submissions</span></article><article><small>Class average</small><b>87%</b><span>Current grading period</span></article>';
    if(role==="admin") stats.innerHTML='<article><small>Active students</small><b>684</b><span>Demo school total</span></article><article><small>Teaching staff</small><b>42</b><span>Across departments</span></article><article><small>Class sections</small><b>31</b><span>Current school year</span></article>';
    const primary=$("#platformPrimaryContent");
    if(role==="student"){
      $("#platformPrimaryLabel").textContent="YOUR CLASSES";$("#platformPrimaryTitle").textContent="Continue learning";
      primary.innerHTML=[["M","Mathematics","Fractions · Lesson 4","72%","math"],["S","Science","Ecosystems · Unit 2","48%","science"],["R","Language Arts","Reading response","90%","reading"]].map(x=>'<article><span class="course-icon '+x[4]+'">'+x[0]+'</span><div><b>'+x[1]+'</b><small>'+x[2]+'</small></div><span class="course-progress"><i style="width:'+x[3]+'"></i></span></article>').join("");
    } else if(role==="teacher"){
      $("#platformPrimaryLabel").textContent="TEACHING TODAY";$("#platformPrimaryTitle").textContent="Your class sections";
      primary.innerHTML=[["M","Mathematics · Grade 6","Period 2 · 25 students","86%","math"],["M","Mathematics · Grade 7","Period 4 · 22 students","91%","science"],["A","Advisory","Period 6 · 18 students","100%","reading"]].map(x=>'<article><span class="course-icon '+x[4]+'">'+x[0]+'</span><div><b>'+x[1]+'</b><small>'+x[2]+'</small></div><span class="course-progress"><i style="width:'+x[3]+'"></i></span></article>').join("");
    } else {
      $("#platformPrimaryLabel").textContent="SCHOOL OVERVIEW";$("#platformPrimaryTitle").textContent="Academic departments";
      primary.innerHTML=[["M","Mathematics","12 class sections · 18 teachers","82%","math"],["S","Science","8 class sections · 11 teachers","78%","science"],["L","Language Arts","11 class sections · 13 teachers","88%","reading"]].map(x=>'<article><span class="course-icon '+x[4]+'">'+x[0]+'</span><div><b>'+x[1]+'</b><small>'+x[2]+'</small></div><span class="course-progress"><i style="width:'+x[3]+'"></i></span></article>').join("");
    }
    $("#platformFeed").innerHTML=(role==="student"?[["Ms. Rivera","posted a new math activity.","Today · Mathematics"],["Mr. Chen","shared a science resource.","Yesterday · Science"]]:role==="teacher"?[["Jordan Lee","submitted Fractions practice.","8 minutes ago · Period 2"],["School office","shared the weekly staff update.","Today · School news"]]:[["Enrollment","New student enrollment summary is ready.","Today · Administration"],["Curriculum team","Updated the standards review calendar.","Yesterday · Academics"]]).map(x=>'<p><b>'+x[0]+'</b> '+x[1]+'<small>'+x[2]+'</small></p>').join("");
  }
  function renderClasses(){
    const data=role==="student"?[["M","Mathematics","Ms. Rivera · Room 204","4 learning modules","math"],["S","Science","Mr. Chen · Room 118","3 learning modules","science"],["R","Language Arts","Ms. Patel · Room 203","5 learning modules","reading"],["H","Social Studies","Mr. Brooks · Room 110","2 learning modules","science"]]:role==="teacher"?[["M","Mathematics · Grade 6","Period 2 · 25 students","8 assignments · 2 drafts","math"],["M","Mathematics · Grade 7","Period 4 · 22 students","6 assignments · 1 draft","science"],["A","Advisory","Period 6 · 18 students","Class announcements · 1 task","reading"]]:[["M","Mathematics department","12 sections · 18 teachers","Curriculum coverage · 82%","math"],["S","Science department","8 sections · 11 teachers","Curriculum coverage · 78%","science"],["L","Language Arts department","11 sections · 13 teachers","Curriculum coverage · 88%","reading"]];
    $("#classesTitle").textContent=role==="teacher"?"Your classroom spaces":role==="admin"?"School departments":"Your classes";
    $("#classesDescription").textContent=role==="admin"?"Review departments, grade bands and school-wide learning coverage.":"Open a learning space to find lessons, resources and class activity.";
    $("#platformClassGrid").innerHTML=data.map(x=>'<article class="platform-class-card"><span>'+x[0]+'</span><h5>'+x[1]+'</h5><p>'+x[2]+'</p><small>'+x[3]+'</small></article>').join("");
  }
  function renderAssignments(){
    $("#workTitle").textContent=role==="teacher"?"Assignments & submissions":"Assignments";
    $("#workDescription").textContent=role==="teacher"?"Review student work, grade submissions and publish classroom tasks.":"Track due dates and see what you have submitted.";
    const rows=role==="teacher"?[["Jordan Lee","Fractions practice","Today","Needs grading"],["Sam Taylor","Fractions practice","Today","Needs grading"],["Casey Brooks","Fractions practice","Today","Reviewed"],["Avery Chen","Math reflection","Tomorrow","Assigned"]]:role==="admin"?[["Grade 6 Mathematics","Unit 2 assessment","This week","Published"],["Grade 7 Science","Ecosystems project","Next week","Draft"]]:assignments;
    $("#platformAssignments").innerHTML=rows.map(x=>'<tr><td>'+safe(x[0])+'</td><td>'+safe(x[1])+'</td><td>'+safe(x[2])+'</td><td><span class="platform-status '+(/submitted|reviewed|published/i.test(x[3])?"done":"")+'">'+safe(x[3])+'</span></td></tr>').join("");
  }
  function renderGrades(){
    $("#gradesTitle").textContent=role==="teacher"?"Gradebook and assessment review":"Grades and progress";
    $("#gradesDescription").textContent=role==="teacher"?"Enter scores, review submissions and identify students who may need support.":"See feedback and progress against your learning goals.";
    const rows=role==="teacher"?[["Jordan Lee","Fractions practice","—","Needs review"],["Sam Taylor","Fractions practice","—","Needs review"],["Casey Brooks","Fractions practice","9 / 10","Graded"]]:role==="admin"?[["Grade 6 · Math","Unit 2 assessment","86%","On track"],["Grade 7 · Science","Ecosystems project","78%","Review"]]:[["Mathematics","Fractions practice","92%","Graded"],["Science","Ecosystems reflection","88%","Graded"],["Language Arts","Reading response","96%","Graded"]];
    $("#platformGradeRows").innerHTML=rows.map(x=>'<tr>'+x.map((v,i)=>'<td>'+safe(v)+'</td>').join("")+'</tr>').join("");
    $("#platformStandards").innerHTML=(role==="teacher"?[["Math · Fractions","18 students on track"],["Math · Ratios","4 students need review"],["Math · Expressions","Next unit"]]:role==="admin"?[["Standards mapped","92% of courses"],["Curriculum review","In progress"],["Assessment windows","3 scheduled"]]:[["Math · Fractions","Developing"],["Science · Ecosystems","On track"],["Reading · Evidence","Mastered"]]).map(x=>'<p class="platform-standard"><b>'+x[0]+'</b><span>'+x[1]+'</span></p>').join("");
  }
  function renderAdmin(){ $("#platformAdminNotice").textContent="Administrator preview · Fictional school data."; }
  $("#platformDate").textContent=new Intl.DateTimeFormat(undefined,{weekday:"short",month:"short",day:"numeric"}).format(new Date());
  $("#platformRoleSwitch").addEventListener("click",()=>{$("#platformRolePicker").hidden=!$("#platformRolePicker").hidden;});
  $$("[data-platform-role]").forEach(b=>b.addEventListener("click",()=>setRole(b.dataset.platformRole)));
  $("#platformStartQuiz").addEventListener("click",()=>{questionIndex=0;score=0;renderQuestion();$("#platformQuiz").hidden=false;$("#platformQuiz").scrollIntoView({behavior:"smooth",block:"nearest"});});
  function renderQuestion(){
    const q=questions[questionIndex];answered=false;$("#platformQuizCount").textContent="Question "+(questionIndex+1)+" of "+questions.length;$("#platformQuestion").textContent=q.q;$("#platformQuizFeedback").textContent="Choose the best answer.";$("#platformNextQuestion").hidden=true;
    $("#platformAnswers").innerHTML=q.a.map((a,i)=>'<button data-answer="'+i+'">'+safe(a)+'</button>').join("");
    $$("#platformAnswers button").forEach(b=>b.addEventListener("click",()=>{if(answered)return;answered=true;const correct=Number(b.dataset.answer)===q.correct;if(correct)score++;b.classList.add(correct?"correct":"incorrect");$$("#platformAnswers button").forEach((button,i)=>{button.disabled=true;if(i===q.correct)button.classList.add("correct");});$("#platformQuizFeedback").textContent=(correct?"Correct! ":"Good try. ")+q.why;$("#platformNextQuestion").hidden=false;}));
  }
  $("#platformNextQuestion").addEventListener("click",()=>{questionIndex++;if(questionIndex>=questions.length){$("#platformQuestion").textContent="Round complete!";$("#platformAnswers").innerHTML="";$("#platformQuizCount").textContent="Finished";$("#platformQuizFeedback").textContent="You got "+score+" out of "+questions.length+" questions correct. Great practice!";$("#platformNextQuestion").textContent="Play again";$("#platformNextQuestion").hidden=false;$("#platformNextQuestion").onclick=()=>{questionIndex=0;score=0;$("#platformNextQuestion").textContent="Next question →";renderQuestion();};}else renderQuestion();});
  $("#platformPickStudent").addEventListener("click",()=>{$("#platformPickerResult").textContent=students[Math.floor(Math.random()*students.length)];});
  $("#platformPoll").addEventListener("click",e=>{const b=e.target.closest("[data-poll]");if(!b)return;$$("#platformPoll button").forEach(x=>x.classList.toggle("selected",x===b));$("#platformPollResult").textContent="Your sample response: "+b.dataset.poll+". Real class totals will appear when connected to student accounts.";});
  $("#platformAlignLesson").addEventListener("click",()=>{const subject=$("#platformSubject").value,framework=$("#platformFramework").value,grade=$("#platformGradeBand").value;$("#platformAlignmentResult").textContent=subject+" · "+grade+" · "+framework+". Select a specific standard and learning objective when building the full lesson.";});
  $$("[data-admin-notice]").forEach(b=>b.addEventListener("click",()=>{$("#platformAdminNotice").textContent=b.dataset.adminNotice;}));
  $("#platformTimerStart").addEventListener("click",()=>{if(timerId){clearInterval(timerId);timerId=null;$("#platformTimerStart").textContent="Resume";return;}$("#platformTimerStart").textContent="Pause";timerId=setInterval(()=>{timerSeconds=Math.max(0,timerSeconds-1);$("#platformTimer").textContent=String(Math.floor(timerSeconds/60)).padStart(2,"0")+":"+String(timerSeconds%60).padStart(2,"0");if(!timerSeconds){clearInterval(timerId);timerId=null;$("#platformTimerStart").textContent="Start again";}},1000);});
  $("#platformTimerReset").addEventListener("click",()=>{if(timerId)clearInterval(timerId);timerId=null;timerSeconds=300;$("#platformTimer").textContent="05:00";$("#platformTimerStart").textContent="Start";});
  setRole("student");
  window.addEventListener("pagehide",()=>{if(timerId)clearInterval(timerId);});
})();