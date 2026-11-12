// Regenerate with: node docs/presentation/create-sia-presentation.cjs
// Uses pptxgenjs installed in ignored storage/framework/testing/presentation-tools.
const {createRequire} = require('node:module');
const fs = require('node:fs');
const path = require('node:path');
const req = createRequire(path.resolve(process.env.CCS_PRESENTATION_TOOLS || 'storage/framework/testing/presentation-tools', 'package.json'));
const pptxgen = req('pptxgenjs');
const pptx = new pptxgen();
pptx.layout='LAYOUT_WIDE';
pptx.author='Jeremie Bacay; John Joshua M. Escarez; Jonash C. Ramirez';
pptx.subject='System Integration and Architecture';
pptx.title='MinSU CCS — College Website & Student Services Portal';
pptx.company='MinSU CCS academic project';
pptx.lang='en-PH';
pptx.theme={headFontFace:'Arial',bodyFontFace:'Arial',lang:'en-PH'};
const C={bg:'FCFAF3',green:'183F32',gold:'EBC24B',orange:'B8612A',ink:'263C34',muted:'66736A',line:'DEDfD4',white:'FFFFFF',pale:'F3E9C7',soft:'E8EEE8'};
const W=13.333333,H=7.5,S=pptx.ShapeType;
const source='Sources: docs/CCS_WEBSITE_MASTER_SPEC.md; docs/DECISIONS.md; routes/ccs.php; composer.json; package.json; config/ccs_content.php; app/Providers/ContentServiceProvider.php; scripts/project-paper-content.mjs. Repository snapshot: 12 November 2026. Recorded test evidence is not a new full-suite execution.';
const outline=[];
function containPng(file,x,y,w,h) {
const png=fs.readFileSync(file),ratio=png.readUInt32BE(16)/png.readUInt32BE(20);
const width=Math.min(w,h*ratio),height=width/ratio;
return {x:x+(w-width)/2,y:y+(h-height)/2,w:width,h:height};
}
function text(sl,t,x,y,w,h,size=18,color=C.ink,bold=false,extra={}) {sl.addText(t,{x,y,w,h,fontFace:'Arial',fontSize:size,color,bold,margin:0,breakLine:false,vertAlign:'mid',...extra});}
function rect(sl,x,y,w,h,fill=C.white,line=fill,radius=false) {sl.addShape(radius?S.roundRect:S.rect,{x,y,w,h,rectRadius:0.12,fill:{color:fill},line:{color:line,width:0.8},radius:0.12});}
function line(sl,x1,y1,x2,y2,color=C.green,arrow=false) {sl.addShape(S.line,{x:Math.min(x1,x2),y:Math.min(y1,y2),w:Math.abs(x2-x1),h:Math.abs(y2-y1),flipH:x2<x1,flipV:y2<y1,line:{color,width:1.3,...(arrow?{endArrowType:'triangle'}:{})},beginArrowType:'none'});}
function slide(title,tag='SYSTEM INTEGRATION & ARCHITECTURE',dark=false){const sl=pptx.addSlide();sl.background={color:dark?C.green:C.bg};const fg=dark?C.white:C.green;rect(sl,0,0,0.13,H,C.gold);text(sl,'MinSU CCS  /  '+tag,0.65,0.35,11.9,0.25,10,dark?C.gold:C.muted,true,{charSpacing:1.2});text(sl,title,0.65,0.95,12.0,0.7,32,fg,true);line(sl,0.65,6.92,12.65,6.92,dark?'597062':C.line);text(sl,'COLLEGE WEBSITE & STUDENT SERVICES PORTAL',0.65,7.08,10,0.18,8,dark?'BFD0C6':C.muted);text(sl,String(pptx._slides.length).padStart(2,'0')+' / 18',11.85,7.05,0.8,0.25,10,dark?C.gold:C.green,true,{align:'right'});sl.addNotes(source);outline.push(title);return sl;}
function label(sl,t,x,y,w,color=C.orange){text(sl,t.toUpperCase(),x,y,w,0.25,10,color,true,{charSpacing:1});}
function body(sl,t,x,y,w,h=1.0,size=19,color=C.ink){text(sl,t,x,y,w,h,size,color,false,{valign:'top',paraSpaceAfterPt:8});}
function card(sl,num,title,desc,x,y,w,h=2.0){rect(sl,x,y,w,h,C.white,C.line,true);text(sl,num,x+0.22,y+0.2,w-0.44,0.35,19,C.orange,true);text(sl,title,x+0.22,y+0.77,w-0.44,0.42,21,C.green,true);body(sl,desc,x+0.22,y+1.34,w-0.44,h-1.44,16);}
function node(sl,title,desc,x,y,w,h=0.85,dark=false){rect(sl,x,y,w,h,dark?'295242':C.white,dark?'6E8778':C.line,true);text(sl,title,x+0.12,y+0.12,w-0.24,0.28,14,dark?C.gold:C.green,true,{align:'center'});if(desc)text(sl,desc,x+0.12,y+0.43,w-0.24,h-0.48,11.5,dark?C.white:C.muted,false,{align:'center',valign:'top'});}
function bullet(sl,n,title,desc,y){text(sl,n,0.7,y,0.55,0.45,24,C.orange,true);text(sl,title,1.48,y,10.9,0.42,23,C.green,true);if(desc)body(sl,desc,1.48,y+0.53,10.7,0.6,18);}

// 01: original campus photograph, preserved without invented institutional marks.
{
const sl=slide('','SIA PROJECT PRESENTATION',true);
sl.addImage({path:path.resolve('public/assets/images/campus-background.jpg'),x:8.1,y:0,w:5.24,h:6.9,sizing:{type:'crop',w:5.24,h:6.9}});
rect(sl,7.95,0,0.16,6.9,C.gold);
text(sl,'MinSU CCS',0.7,1.52,7.0,1.0,54,C.white,true);
text(sl,'College Website &\nStudent Services Portal',0.72,2.68,6.8,1.35,30,C.gold,true);
body(sl,'Mindoro State University — Main Campus\nCollege of Computer Studies',0.74,4.42,6.5,0.7,17,'D3E0D7');
text(sl,'Jeremie Bacay  •  John Joshua M. Escarez\nJonash C. Ramirez',0.74,5.65,6.8,0.65,15,C.white);
outline[0]='MinSU CCS — College Website & Student Services Portal';
sl.addNotes('Title slide. The campus photograph is the original supplied repository asset. This is an academic departmental project, not a claim of official university-wide adoption.');
}
// 02
{
const sl=slide('One platform for information and services','INTRODUCTION');
body(sl,'A responsive departmental website connects public college information with protected student services.',0.7,1.95,8.3,1.18,28);
const items=[['01','Publish','Maintain college pages and timely updates.'],['02','Connect','Verify students and provide their workspaces.'],['03','Protect','Separate public content from private records.']];
items.forEach((a,i)=>card(sl,...a,0.7+i*4.12,3.6,3.9,2.3));
}
// 03
{
const sl=slide('Project objectives','PURPOSE');
card(sl,'01','Centralize information','Keep public college information editable through the CMS.',0.7,1.95,5.85,1.95);
card(sl,'02','Verify student access','Require email OTP and administrative approval.',6.78,1.95,5.85,1.95);
card(sl,'03','Deliver scoped services','Provide profile self-service and access to own fines.',0.7,4.15,5.85,1.95);
card(sl,'04','Integrate securely','Connect services while protecting private data.',6.78,4.15,5.85,1.95);
}
// 04
{
const sl=slide('Assumptions & limitations','SCOPE');
rect(sl,0.7,1.95,5.75,4.32,C.soft);rect(sl,6.7,1.95,5.94,4.32,C.pale);
label(sl,'Assumptions',0.98,2.25,5.1,C.green);
body(sl,'Authorized staff maintain accurate content and records.\n\nCompatible hosting, HTTPS, SMTP and a scheduler are available.',0.98,2.95,5.0,2.7,22);
label(sl,'Limitations',6.98,2.25,5.1);
body(sl,'Departmental scope; grades screen retired.\n\nManual fines ledger; no payment gateway.\n\nPush depends on consent/providers; public-only mode may restrict portals.',6.98,2.9,5.25,3.0,20);
sl.addNotes('Institutional acceptance is still required. The retired /student/grades route returns 404; preserved private grade records remain protected. Public-only mode is configurable, not an assertion that every deployment currently disables portals.');
}
// 05
{
const sl=slide('Three coordinated experiences','SYSTEM OVERVIEW');
card(sl,'PUBLIC','College website','Programs, faculty, news, events, gallery, officers and Research & Extension.',0.7,2.1,3.88,3.35);
card(sl,'STUDENT','Student portal','Approved access, profile, own fines and permitted announcements.',4.73,2.1,3.88,3.35);
card(sl,'STAFF','Staff workspaces','CMS publishing, approvals, account management and scoped fines.',8.76,2.1,3.88,3.35);
text(sl,'Shared application. Distinct responsibilities.',0.7,5.95,11.95,0.45,22,C.green,true,{align:'center'});
}
// 06
{
const sl=slide('System architecture','SIA  /  ARCHITECTURE',true);
rect(sl,2.98,1.88,9.66,4.95,'204A3A','6E8778',true);
text(sl,'ONE LARAVEL APPLICATION',3.2,2.03,7,0.22,10,C.gold,true,{charSpacing:1});
node(sl,'Browser','Visitors · students · staff',0.65,2.35,2.05,1.0,true);
node(sl,'React + TypeScript','Inertia.js 2 views',3.25,2.4,4.9,0.85,true);
node(sl,'Native Statamic /cp','Sole CMS administrator',9.15,2.4,3.15,0.85,true);
line(sl,2.7,2.8,3.25,2.8,C.gold,true);
line(sl,2.7,2.6,2.85,2.6,C.gold);line(sl,2.85,2.6,2.85,2.26,C.gold);line(sl,2.85,2.26,10.72,2.26,C.gold);line(sl,10.72,2.26,10.72,2.4,C.gold,true);
line(sl,5.1,3.25,5.1,3.57,C.gold,true);
node(sl,'Laravel controllers & services','Middleware · policies · validation',3.25,3.57,4.9,0.9,true);
node(sl,'SMTP / Web Push','External delivery providers',0.65,4.27,2.05,1.03,true);
line(sl,3.25,4.02,2.9,4.02,C.gold);line(sl,2.9,4.02,2.9,4.65,C.gold);line(sl,2.9,4.65,2.7,4.65,C.gold,true);
line(sl,4.35,4.47,4.35,4.8,C.gold,true);line(sl,7.05,4.47,7.05,4.8,C.gold,true);
node(sl,'Content readers + DTOs','Statamic adapter',3.25,4.8,2.65,0.9,true);
node(sl,'Identity / student services','Eloquent relational access',6.2,4.8,2.65,0.9,true);
node(sl,'Editorial files','Collections, globals & media',3.25,5.85,2.65,0.74,true);
node(sl,'Relational DB','MySQL / local SQLite',6.2,5.85,2.65,0.74,true);
line(sl,4.575,5.7,4.575,5.85,C.gold,true);line(sl,7.5,5.7,7.5,5.85,C.gold,true);
line(sl,10.72,3.25,10.72,6.73,C.gold);line(sl,10.72,6.73,4.575,6.73,C.gold);line(sl,4.575,6.73,4.575,6.59,C.gold,true);
text(sl,'Separate data\nownership',0.7,5.95,2.05,0.55,12,C.gold,true,{align:'center'});
sl.addNotes('Read left to right: browsers use React/Inertia or the native CMS within one Laravel application. Public content readers return application-owned DTOs through a Statamic adapter; editorials are file-based. Laravel relational services own identities, approvals, fines and audits. CMS academic utilities call the same Laravel services; student records do not become CMS entries. SMTP and Web Push are external delivery integrations. Arrows show logical dependencies; this is a modular monolith, not microservices.');
}
// 07
{
const sl=slide('Modules & components','SIA  /  FUNCTIONAL DESIGN');
const modules=[['01','Publishing','Pages, news, events and activity reports.'],['02','Registration','Encrypted drafts, OTP and approval.'],['03','Student profiles','Permitted self-service fields.'],['04','Fines','Entries, settlement and semester history.'],['05','Administration','Staff accounts, access scopes and audits.'],['06','Notifications','Installable PWA and optional browser alerts.']];
modules.forEach((a,i)=>card(sl,...a,0.7+(i%3)*4.04,1.95+Math.floor(i/3)*2.25,3.88,2.03));
}
// 08
{
const sl=slide('Integration patterns & frameworks','SIA  /  INTEGRATION');
bullet(sl,'01','Inertia request–response','Laravel routes provide typed page props to React.',1.95);
bullet(sl,'02','Adapter + DTO boundary','Public pages read editorial content through application contracts.',3.03);
bullet(sl,'03','External service integration','Laravel Mail → SMTP; scheduler → Web Push providers.',4.11);
bullet(sl,'04','Build and deployment tools','Composer, npm, Vite, Docker Compose and GitHub Actions.',5.19);
}
// 09
{
const sl=slide('Roles & access','SIA  /  AUTHORIZATION');
const rows=[['Student','Own profile, own fines and permitted content.'],['Admin','Sole /cp identity; publishing and approved student/fines operations.'],['Super admin','Separate Laravel area; accounts, approvals and audits; no /cp.'],['Society treasurer','Fines across all year levels and sections.'],['Homeroom treasurer','Fines only for assigned year and exact section.']];
label(sl,'Role',0.95,1.98,3);label(sl,'Server-enforced scope',4.0,1.98,8);
rows.forEach(([role,scope],i)=>{const y=2.5+i*0.7;rect(sl,0.7,y,11.95,0.64,i%2===0?C.soft:C.white);text(sl,role,0.95,y+0.12,2.75,0.38,17,C.green,true);text(sl,scope,4.0,y+0.1,8.25,0.42,16,C.ink);});
text(sl,'Public visitors browse anonymously; they are not an authenticated role.',0.95,6.25,11.4,0.35,15,C.muted);
}
// 10
{
const sl=slide('Technology stack','SIA  /  TECHNOLOGY');
const cols=[['Backend','PHP 8.4 runtime\nLaravel 13 + Eloquent\nStatamic 6 Core'],['Frontend','React 19 + TypeScript 5\nInertia.js 2\nTailwind CSS 4\nRadix UI + Lucide icons'],['Storage','MySQL: native / hosting\nSQLite: Docker development\nCMS: files and media']];
cols.forEach(([title,desc],i)=>{const x=0.7+i*4.04;rect(sl,x,2.0,3.88,3.45,C.white,C.line,true);label(sl,title,x+0.25,2.32,3.3);body(sl,desc,x+0.25,3.03,3.35,2.1,20);});
rect(sl,0.7,5.85,11.95,0.56,C.green);text(sl,'Vite 7  •  Node.js / npm  •  Composer  •  Docker / Apache  •  GitHub Actions',0.95,5.98,11.45,0.25,15,C.white,false,{align:'center'});
}
// 11–13: original application screenshots, embedded without recoloring or reconstruction.
{
const sl=slide('Public website','SIA  /  ACTUAL INTERFACE');
const desktop=path.resolve('docs/presentation/screenshots/public-desktop.png');
const mobile=path.resolve('docs/presentation/screenshots/public-mobile.png');
sl.addImage({path:desktop,...containPng(desktop,0.7,1.95,9.4,4.68)});
sl.addImage({path:mobile,...containPng(mobile,10.35,1.95,2.3,4.68)});
text(sl,'Desktop website',0.7,6.66,9.4,0.2,11,C.muted,false,{align:'center'});
text(sl,'Mobile view',10.35,6.66,2.3,0.2,11,C.muted,false,{align:'center'});
sl.addNotes('Actual screenshots rendered from the current local application code. Desktop: 1440 × 1000; mobile: 390 × 844. Captures use the same public React interface and CSS as the website. External Facebook embeds were blocked during capture to avoid third-party network delays. Images are contained at their original aspect ratio. Protected screens in the following slides use isolated demo accounts, not real student records. Screenshot details are in docs/presentation/screenshots/capture-manifest.json.');
}
{
const sl=slide('Student dashboard','SIA  /  ACTUAL INTERFACE');
const image=path.resolve('docs/presentation/screenshots/student-dashboard.png');
sl.addImage({path:image,...containPng(image,0.7,1.95,9.6,4.82)});
label(sl,'Student portal',10.55,2.35,2.1,C.green);
body(sl,'Original student screen.\n\nDemo account.',10.55,2.95,2.1,2.0,17);
sl.addNotes('Actual /student/dashboard screenshot from the same application with an isolated synthetic student. No account, fine or profile information from real users was captured. No controls or layout were recreated as slide shapes.');
}
{
const sl=slide('CMS administrator','SIA  /  ACTUAL INTERFACE');
const image=path.resolve('docs/presentation/screenshots/cms-overview.png');
sl.addImage({path:image,...containPng(image,0.7,1.95,9.6,4.82)});
label(sl,'Native Statamic',10.55,2.35,2.1,C.green);
body(sl,'Original CMS screen.\n\nDemo account.',10.55,2.95,2.1,2.0,17);
sl.addNotes('Actual /cp/utilities/college-overview screenshot from native Statamic using an isolated synthetic admin. The page shows the application’s configured collections and tools. The academic/editorial separation and single-CMS-admin boundary remain unchanged.');
}
// 12
{
const sl=slide('Data flow','SIA  /  PROCESS DESIGN');
label(sl,'Student registration',0.7,1.97,11);
const steps=[['Form','Input details'],['Validate','Encrypted draft'],['SMTP OTP','Verify email'],['Pending','Await approval'],['Approval','Admin review'],['Sign-in','Approved user']];
steps.forEach(([t,d],i)=>{const x=0.7+i*2.03;node(sl,t,d,x,2.52,1.8,1.2);if(i<5)line(sl,x+1.8,3.1,x+2.03,3.1,C.green,true);});
label(sl,'Public publishing',0.7,4.27,11);
['CMS edit','Publish','Reader / DTO','Inertia page','Browser'].forEach((t,i)=>{const x=0.7+i*2.44;node(sl,t,'',x,4.85,2.16,0.75);if(i<4)line(sl,x+2.16,5.21,x+2.44,5.21,C.green,true);});
text(sl,'OTP verifies email. Administrative approval is required before sign-in.',0.7,6.15,11.95,0.4,18,C.green,true,{align:'center'});
}
// 13
{
const sl=slide('Implementation details','SIA  /  ENGINEERING');
const rows=[['Application structure','Thin controllers delegate to services and content readers.'],['Security controls','Middleware, policies and scoped queries enforce access.'],['Reliable writes','Validation, transactions and audits preserve accountability.'],['Operations','Versioned migrations, private storage and scheduled jobs.']];
rows.forEach(([t,d],i)=>{const y=2+i*0.96;label(sl,t,0.7,y,3.0,C.orange);body(sl,d,4.0,y-0.02,8.3,0.72,21);line(sl,0.7,y+0.72,12.6,y+0.72,C.line);});
text(sl,'Configurable public-only mode  •  No private records cached offline',0.7,6.25,11.95,0.3,15,C.muted,false,{align:'center'});
}
// 14
{
const sl=slide('Testing & validation','QUALITY & EVIDENCE');
const tests=[['PHPUnit','Registration, approvals, permissions, ownership, fines and CMS boundaries.'],['Playwright','Desktop/mobile navigation, forms and publishing workflows.'],['Build & quality','TypeScript / Vite build, Laravel Pint and formatting checks.']];
tests.forEach(([t,d],i)=>{const y=2.0+i*1.03;rect(sl,0.7,y,11.95,0.87,i%2===0?C.soft:C.white);text(sl,t,0.95,y+0.22,2.8,0.35,19,C.green,true);text(sl,d,4.0,y+0.16,8.2,0.56,17,C.ink);});
text(sl,'Evidence: repository-recorded feature and responsive checks.',0.95,5.3,11.2,0.35,15,C.muted);
rect(sl,0.7,5.95,11.95,0.7,C.pale);text(sl,'Still required: institutional UAT, live delivery, device checks and performance benchmarks.',0.95,6.12,11.4,0.34,16,C.green,true);
sl.addNotes('Do not claim that every test currently passes or that tests were rerun for this presentation. Decisions record multiple focused checks and historical suite results, together with some known interrupted or failing runs. Real external-provider receipt, physical-device acceptance, institutional usability evaluation and performance measurement remain separate acceptance tasks.');
}
// 15
{
const sl=slide('Integration with clear boundaries','CONCLUSION',true);
text(sl,'Public publishing.\nProtected student services.\nOne maintainable application.',0.75,2.0,11.9,2.15,36,C.white,true);
rect(sl,0.75,4.7,0.08,1.18,C.gold);
body(sl,'Statamic owns editorial content. Laravel owns private relational records. Role-based workflows control access to both.',1.1,4.76,10.65,1.18,23,'DFE8E1');
}
// 16
{
const sl=slide('Recommended next steps','RECOMMENDATIONS');
const recs=['Complete institutional UAT and privacy review.','Validate SMTP, push delivery and device support.','Rehearse backup / restore and monitor deployment.','Benchmark performance and continue accessibility checks.','Expand features only within approved scope and policies.'];
recs.forEach((r,i)=>{const y=2.0+i*0.74;text(sl,String(i+1).padStart(2,'0'),0.75,y,0.6,0.37,22,C.orange,true);text(sl,r,1.65,y,10.8,0.46,21,C.green);});
text(sl,'Thank you  /  Questions',0.75,6.15,11.8,0.44,24,C.green,true);
}

const out=path.resolve('docs/presentation/MinSU_CCS_SIA_Presentation.pptx');
fs.mkdirSync(path.dirname(out),{recursive:true});
pptx.writeFile({fileName:out}).then(()=>{fs.writeFileSync(path.resolve('docs/presentation/MinSU_CCS_SIA_Outline.md'),'# MinSU CCS — SIA presentation\n\n18 slides. Editable text, shapes and diagrams; actual website screenshots on slides 11–13. Snapshot: 12 November 2026.\n\n'+outline.map((t,i)=>`${i+1}. ${t}`).join('\n')+'\n\n'+source+'\n\nUI slides 11–13 contain actual current application screenshots, not schematics. Screenshot provenance: screenshots/capture-manifest.json. The previously shared Canva copy is not updated by local regeneration.\n');console.log(out);});
