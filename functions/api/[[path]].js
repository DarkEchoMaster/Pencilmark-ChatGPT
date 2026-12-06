const COOKIE = "pencilmark_session";
const SESSION_DAYS = 14;
const json = (data, status=200, headers={}) => new Response(JSON.stringify(data), {status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...headers}});
const fail = (message,status=400) => json({error:message},status);
const id = () => crypto.randomUUID();
const bytesToB64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const randomToken = () => { const b=new Uint8Array(32); crypto.getRandomValues(b); return bytesToB64(b); };
const digest = async value => bytesToB64(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value)));
async function passwordHash(password,salt) {
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);
  const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:new TextEncoder().encode(salt),iterations:210000,hash:"SHA-256"},key,256);
  return salt+"."+bytesToB64(bits);
}
async function verifyPassword(password,stored) {
  const [salt,expected]=String(stored||"").split(".");
  if(!salt||!expected)return false;
  const actual=(await passwordHash(password,salt)).split(".")[1];
  return actual===expected;
}
function cookie(token,maxAge=SESSION_DAYS*86400) {
  return COOKIE+"="+token+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age="+maxAge;
}
function readCookie(request,name) {
  const raw=request.headers.get("Cookie")||"";
  const item=raw.split(";").map(x=>x.trim()).find(x=>x.startsWith(name+"="));
  return item?item.slice(name.length+1):null;
}
async function body(request) { try { return await request.json(); } catch { return null; } }
async function auth(request,env) {
  const token=readCookie(request,COOKIE); if(!token)return null;
  const hash=await digest(token);
  const row=await env.DB.prepare("SELECT u.id,u.email,u.display_name,m.school_id,m.role,s.name AS school_name FROM sessions se JOIN users u ON u.id=se.user_id JOIN memberships m ON m.user_id=u.id AND m.status='active' JOIN schools s ON s.id=m.school_id WHERE se.token_hash=? AND se.expires_at>? AND u.status='active' ORDER BY m.created_at LIMIT 1").bind(hash,new Date().toISOString()).first();
  return row||null;
}
const slugify = s => String(s||"school").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,48)||"school";
async function requireAuth(request,env) { const user=await auth(request,env); return user||null; }
async function writeAudit(env,user,action,type,target) {
  await env.DB.prepare("INSERT INTO audit_logs(id,school_id,actor_id,action,target_type,target_id) VALUES(?,?,?,?,?,?)").bind(id(),user.school_id,user.id,action,type||null,target||null).run();
}
export async function onRequest({request,env}) {
  if(!env.DB)return fail("Pencilmark database is not configured. Add the D1 binding named DB in Cloudflare Pages.",503);
  const url=new URL(request.url),path=url.pathname.replace(/^\/api\/?/,"").replace(/\/$/,""),method=request.method;
  if(path==="health"&&method==="GET")return json({ok:true,service:"Pencilmark API",database:"connected"});
  if(path==="auth/register"&&method==="POST") {
    const data=await body(request); if(!data)return fail("Invalid request body.");
    const name=String(data.name||"").trim(),email=String(data.email||"").trim().toLowerCase(),password=String(data.password||""),school=String(data.school||"").trim(),role=String(data.role||"teacher");
    if(name.length<2||name.length>100||!/^\S+@\S+\.\S+$/.test(email)||password.length<12||password.length>200||school.length<2||school.length>120)return fail("Enter your name, valid email, school name, and a password with at least 12 characters.");
    if(!["administrator","teacher"].includes(role))return fail("Initial school registration is for school administrators and teachers. Students and guardians must join through a school invitation.");
    const existing=await env.DB.prepare("SELECT id FROM users WHERE email=?").bind(email).first(); if(existing)return fail("An account with that email already exists.",409);
    const userId=id(),schoolId=id(),salt=randomToken().slice(0,22),hash=await passwordHash(password,salt),slug=slugify(school)+"-"+schoolId.slice(0,6);
    await env.DB.batch([
      env.DB.prepare("INSERT INTO schools(id,name,slug) VALUES(?,?,?)").bind(schoolId,school,slug),
      env.DB.prepare("INSERT INTO users(id,email,display_name,password_hash) VALUES(?,?,?,?)").bind(userId,email,name,hash),
      env.DB.prepare("INSERT INTO memberships(id,school_id,user_id,role) VALUES(?,?,?,?)").bind(id(),schoolId,userId,role)
    ]);
    const token=randomToken(),expires=new Date(Date.now()+SESSION_DAYS*86400000).toISOString();
    await env.DB.prepare("INSERT INTO sessions(id,user_id,token_hash,expires_at) VALUES(?,?,?,?)").bind(id(),userId,await digest(token),expires).run();
    return json({user:{id:userId,email,name,role,school:{id:schoolId,name:school}}},201,{"set-cookie":cookie(token)});
  }
  if(path==="auth/login"&&method==="POST") {
    const data=await body(request); if(!data)return fail("Invalid request body.");
    const email=String(data.email||"").trim().toLowerCase(),password=String(data.password||"");
    const row=await env.DB.prepare("SELECT u.id,u.email,u.display_name,u.password_hash FROM users u WHERE u.email=? AND u.status='active'").bind(email).first();
    if(!row||!(await verifyPassword(password,row.password_hash)))return fail("Email or password is incorrect.",401);
    const token=randomToken(),expires=new Date(Date.now()+SESSION_DAYS*86400000).toISOString();
    await env.DB.prepare("INSERT INTO sessions(id,user_id,token_hash,expires_at) VALUES(?,?,?,?)").bind(id(),row.id,await digest(token),expires).run();
    const membership=await env.DB.prepare("SELECT m.role,m.school_id,s.name AS school_name FROM memberships m JOIN schools s ON s.id=m.school_id WHERE m.user_id=? AND m.status='active' ORDER BY m.created_at LIMIT 1").bind(row.id).first();
    return json({user:{id:row.id,email:row.email,name:row.display_name,...membership,school:{id:membership?.school_id,name:membership?.school_name}}},200,{"set-cookie":cookie(token)});
  }
  if(path==="auth/logout"&&method==="POST") {
    const token=readCookie(request,COOKIE); if(token)await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await digest(token)).run();
    return json({ok:true},200,{"set-cookie":cookie("",0)});
  }
  if(path==="auth/me"&&method==="GET") {
    const user=await auth(request,env); return user?json({user}):fail("Not signed in.",401);
  }
  const user=await requireAuth(request,env); if(!user)return fail("Sign in to access this school workspace.",401);
  if(path==="school/overview"&&method==="GET") {
    if(user.role!=="administrator"&&user.role!=="teacher")return fail("You do not have permission to view school-wide information.",403);
    const [people,classes,assignments]=await Promise.all([
      env.DB.prepare("SELECT role,COUNT(*) AS count FROM memberships WHERE school_id=? AND status='active' GROUP BY role").bind(user.school_id).all(),
      env.DB.prepare("SELECT COUNT(*) AS count FROM classes WHERE school_id=?").bind(user.school_id).first(),
      env.DB.prepare("SELECT COUNT(*) AS count FROM assignments WHERE school_id=?").bind(user.school_id).first()
    ]);
    return json({school:user.school_name,people:people.results,classes:classes.count,assignments:assignments.count});
  }
  if(path==="classes"&&method==="GET") {
    const rows=await env.DB.prepare("SELECT c.id,c.name,c.subject,c.grade_band,c.room,c.term,c.teacher_id,u.display_name AS teacher,COUNT(e.user_id) AS student_count FROM classes c JOIN users u ON u.id=c.teacher_id LEFT JOIN enrollments e ON e.class_id=c.id WHERE c.school_id=? AND (?='administrator' OR c.teacher_id=? OR e.user_id=?) GROUP BY c.id ORDER BY c.created_at DESC").bind(user.school_id,user.role,user.id,user.id).all();
    return json({classes:rows.results});
  }
  if(path==="classes"&&method==="POST") {
    if(!["administrator","teacher"].includes(user.role))return fail("Only teachers and administrators can create classes.",403);
    const data=await body(request);if(!data)return fail("Invalid request body.");
    const name=String(data.name||"").trim(),subject=String(data.subject||"").trim(),grade=String(data.grade_band||"").trim();
    if(name.length<2||name.length>120)return fail("Enter a class name.");
    const classId=id();
    await env.DB.prepare("INSERT INTO classes(id,school_id,teacher_id,name,subject,grade_band,room,term) VALUES(?,?,?,?,?,?,?,?)").bind(classId,user.school_id,user.id,name,subject,grade,String(data.room||"").slice(0,40),String(data.term||"").slice(0,60)).run();
    await writeAudit(env,user,"class.created","class",classId);
    return json({class:{id:classId,name,subject,grade_band:grade,teacher_id:user.id}},201);
  }
  if(path==="assignments"&&method==="GET") {
    const rows=await env.DB.prepare("SELECT a.id,a.class_id,a.title,a.instructions,a.due_at,a.points_possible,a.status,a.created_at,c.name AS class_name FROM assignments a JOIN classes c ON c.id=a.class_id WHERE a.school_id=? AND (?='administrator' OR c.teacher_id=? OR EXISTS(SELECT 1 FROM enrollments e WHERE e.class_id=c.id AND e.user_id=?)) ORDER BY a.due_at").bind(user.school_id,user.role,user.id,user.id).all();
    return json({assignments:rows.results});
  }
  if(path==="assignments"&&method==="POST") {
    if(!["administrator","teacher"].includes(user.role))return fail("Only teachers and administrators can create assignments.",403);
    const data=await body(request);if(!data)return fail("Invalid request body.");
    const classId=String(data.class_id||""),title=String(data.title||"").trim(),instructions=String(data.instructions||"").trim();
    if(title.length<2||title.length>180)return fail("Enter an assignment title.");
    const cls=await env.DB.prepare("SELECT id FROM classes WHERE id=? AND school_id=? AND (?='administrator' OR teacher_id=?)").bind(classId,user.school_id,user.role,user.id).first();
    if(!cls)return fail("Class not found or not permitted.",404);
    const assignmentId=id();
    await env.DB.prepare("INSERT INTO assignments(id,school_id,class_id,created_by,title,instructions,due_at,points_possible,status) VALUES(?,?,?,?,?,?,?,?,?)").bind(assignmentId,user.school_id,classId,user.id,title,instructions,String(data.due_at||"")||null,Math.max(1,Math.min(10000,Number(data.points_possible)||100)),data.publish===false?"draft":"published").run();
    await writeAudit(env,user,"assignment.created","assignment",assignmentId);
    return json({assignment:{id:assignmentId,class_id:classId,title,instructions,status:data.publish===false?"draft":"published"}},201);
  }
  if(path==="announcements"&&method==="GET") {
    const rows=await env.DB.prepare("SELECT a.id,a.class_id,a.title,a.body,a.created_at,u.display_name AS author FROM announcements a JOIN users u ON u.id=a.author_id WHERE a.school_id=? AND (a.class_id IS NULL OR EXISTS(SELECT 1 FROM enrollments e WHERE e.class_id=a.class_id AND e.user_id=? ) OR a.author_id=?) ORDER BY a.created_at DESC LIMIT 100").bind(user.school_id,user.id,user.id).all();
    return json({announcements:rows.results});
  }
  if(path==="announcements"&&method==="POST") {
    if(!["administrator","teacher"].includes(user.role))return fail("Only teachers and administrators can post announcements.",403);
    const data=await body(request);if(!data)return fail("Invalid request body.");
    const title=String(data.title||"").trim(),bodyText=String(data.body||"").trim(),classId=String(data.class_id||"")||null;
    if(title.length<2||title.length>180||bodyText.length<1||bodyText.length>10000)return fail("Enter a title and announcement.");
    if(classId){const cls=await env.DB.prepare("SELECT id FROM classes WHERE id=? AND school_id=? AND (?='administrator' OR teacher_id=?)").bind(classId,user.school_id,user.role,user.id).first();if(!cls)return fail("Class not found or not permitted.",404);}
    const announcementId=id();
    await env.DB.prepare("INSERT INTO announcements(id,school_id,class_id,author_id,title,body) VALUES(?,?,?,?,?,?)").bind(announcementId,user.school_id,classId,user.id,title,bodyText).run();
    await writeAudit(env,user,"announcement.created","announcement",announcementId);
    return json({announcement:{id:announcementId,title,body:bodyText}},201);
  }
  return fail("API endpoint not found.",404);
}
