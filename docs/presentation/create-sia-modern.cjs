// Modern presentation revision. Original deck and Canva design remain separate.
const fs=require('node:fs');
const path=require('node:path');
const {createRequire}=require('node:module');
const req=createRequire(path.resolve('storage/framework/testing/presentation-tools/package.json'));
const PptxGenJS=req('pptxgenjs');
const pptx=new PptxGenJS();
pptx.layout='LAYOUT_WIDE';
pptx.title='MinSU CCS — System Integration & Architecture';
pptx.author='Jeremie Bacay; Harry Olores';
pptx.subject='Modern presentation with bullet-form content and actual application screenshots';
pptx.lang='en-PH';
pptx.theme={headFontFace:'Arial',bodyFontFace:'Arial',lang:'en-PH'};
const S=pptx.ShapeType;
const C={white:'FFFFFF',paper:'FAFBF9',ink:'172E27',green:'176B46',deep:'103A2D',muted:'65766E',line:'DDE5DF',gold:'F4C542',orange:'C86921',pale:'FFF5D8',soft:'EDF4EF'};
const titles=[];
const source='Updated from Canva design DAHat2gsSLo. Author names preserve the current Canva title slide: Jeremie Bacay and Harry Olores. Technical basis: project specification, decisions, routes and implementation. Screenshots are original captures of the actual local application; protected screens use isolated demo accounts. Test claims refer to documented evidence, not new application testing.';
function txt(s,text,x,y,w,h,size=22,color=C.ink,bold=false,extra={}) {
    s.addText(text,{x,y,w,h,fontFace:'Arial',fontSize:size,color,bold,margin:0,vertAlign:'mid',valign:'top',breakLine:false,...extra});
}
function rect(s,x,y,w,h,fill,line=fill,r=0) {s.addShape(r?S.roundRect:S.rect,{x,y,w,h,rectRadius:r,fill:{color:fill},line:{color:line,width:.6},radius:r});}
function line(s,x1,y1,x2,y2,color=C.line,arrow=false) {s.addShape(S.line,{x:Math.min(x1,x2),y:Math.min(y1,y2),w:Math.abs(x2-x1),h:Math.abs(y2-y1),flipH:x2<x1,flipV:y2<y1,line:{color,width:1.3,...(arrow?{endArrowType:'triangle'}:{})}});}
function slide(title,section,dark=false) {
    const s=pptx.addSlide();s.background={color:dark?C.deep:C.white};
    rect(s,.65,.40,.38,.055,C.gold);
    txt(s,section,.65,.64,11,.20,10,dark?'B6CEC0':C.muted,true,{charSpacing:.8});
    if(title)txt(s,title,.65,1.04,12,.66,34,dark?C.white:C.ink,true);
    line(s,.65,7.0,12.68,7.0,dark?'3F6251':C.line);
    txt(s,'MinSU CCS · System Integration & Architecture',.65,7.13,10,.17,9,dark?'B6CEC0':C.muted);
    txt(s,String(pptx._slides.length).padStart(2,'0')+' / 18',11.88,7.10,.8,.22,10,dark?'EFD576':C.muted,false,{align:'right'});
    s.addNotes(source);titles.push(title);return s;
}
function bullets(s,items,x,y,w,{size=22,step=.62,color=C.ink,height=.5}={}) {
    items.forEach((text,i)=>s.addText(text,{x,y:y+i*step,w,h:height,fontFace:'Arial',fontSize:size,color,margin:0,breakLine:false,valign:'top',bullet:{indent:size*.95},hanging:size*.23,paraSpaceAfterPt:7}));
}
function heading(s,t,x,y,w,size=19,color=C.green) {txt(s,t,x,y,w,.35,size,color,true);}
function contain(file,x,y,w,h) {const b=fs.readFileSync(file),ratio=b.readUInt32BE(16)/b.readUInt32BE(20);const width=Math.min(w,h*ratio),height=width/ratio;return{x:x+(w-width)/2,y:y+(h-height)/2,w:width,h:height};}
function screen(s,file,x,y,w,h) {file=path.resolve('docs/presentation/screenshots/'+file);s.addImage({path:file,...contain(file,x,y,w,h)});}
function node(s,title,description,x,y,w,h=.9) {rect(s,x,y,w,h,C.soft,C.line,.1);txt(s,title,x+.13,y+.13,w-.26,.29,15,C.ink,true,{align:'center'});if(description)txt(s,description,x+.13,y+.48,w-.26,h-.5,11,C.muted,false,{align:'center'});}

// 01 — preserve the authors edited in Canva.
{
const s=slide('','System Integration & Architecture',true);
s.addImage({path:path.resolve('public/assets/images/campus-background.jpg'),x:8.15,y:0,w:5.18,h:7});
rect(s,7.95,0,.2,7,C.gold);
txt(s,'MinSU CCS',.7,1.55,7,.9,55,C.white,true);
txt(s,'College website &\nstudent services portal',.74,2.64,6.7,1.25,31,'F8D870',true);
txt(s,'Mindoro State University — Main Campus\nCollege of Computer Studies',.76,4.22,6.5,.7,18,'D6E6DC');
txt(s,'Jeremie Bacay\nHarry Olores',.76,5.55,6.5,.65,18,C.white);
titles[0]='MinSU CCS — College website & student services portal';
}
// 02
{
const s=slide('One platform. Clear responsibilities.','Introduction');
txt(s,'College information,\nconnected to student services.',.7,2.12,6.5,1.65,32,C.ink,true);
bullets(s,['Publish current college information.','Verify and approve student access.','Protect personal records by role.'],.7,4.14,6.5,{size:23,step:.67});
rect(s,8.05,2.1,4.58,4.33,C.soft);
['Public website','Student portal','Staff workspaces'].forEach((t,i)=>{txt(s,t,8.48,2.58+i*1.16,3.78,.42,25,C.green,true);if(i<2)line(s,8.48,3.28+i*1.16,12.17,3.28+i*1.16);});
}
// 03
{
const s=slide('Project objectives','Purpose');
const groups=[['Maintain content',['Keep college information in the CMS.','Update approved text and images.']],['Verify students',['Confirm school email through OTP.','Require approval before sign-in.']],['Deliver scoped services',['Support profile self-service.','Show each student’s own fines.']],['Integrate responsibly',['Connect mail and optional Web Push.','Keep private records protected.']]];
groups.forEach(([title,items],i)=>{const x=.7+(i%2)*6.1,y=2.12+Math.floor(i/2)*2.2;rect(s,x,y,.055,1.6,i%2?C.orange:C.green);heading(s,title,x+.22,y,5.55,23);bullets(s,items,x+.2,y+.58,5.6,{size:20,step:.48,height:.45});});
}
// 04
{
const s=slide('Assumptions & limitations','Scope');
rect(s,.7,2.08,5.8,4.43,C.soft);rect(s,6.75,2.08,5.88,4.43,C.pale);
heading(s,'Assumptions',1.0,2.38,5.2,24);
bullets(s,['Staff maintain authorized content.','Hosting supports the chosen stack.','HTTPS and SMTP are configured.','A scheduler runs timed operations.'],1.0,3.05,5.1,{size:21,step:.67});
heading(s,'Limitations',7.05,2.38,5.25,24,C.orange);
bullets(s,['Departmental scope; grades retired.','Manual ledger; no payment gateway.','Push requires consent and providers.','Public-only mode may restrict portals.'],7.05,3.05,5.1,{size:21,step:.67});
s.addNotes('The former student grades route returns 404. Preserved academic data does not imply an available grade module. Deployment/provider and institutional acceptance remain separate.');
}
// 05
{
const s=slide('Three coordinated experiences','System overview');
const groups=[['Public website',['Programs and faculty','News, events and gallery','Officers and activity reports']],['Student portal',['Approved account access','Own profile and fines','Permitted college updates']],['Staff workspaces',['Editorial publishing','Approvals and staff accounts','Scoped fines and audits']]];
groups.forEach(([title,items],i)=>{const x=.7+i*4.05;rect(s,x,2.1,3.82,3.85,i===1?C.pale:C.paper,C.line,.12);heading(s,title,x+.25,2.47,3.32,23);bullets(s,items,x+.22,3.25,3.36,{size:19,step:.7,height:.58});});
txt(s,'Shared application · Separate data ownership',.7,6.25,11.95,.35,20,C.green,true,{align:'center'});
}
// 06 — diagram remains a diagram, with short labels.
{
const s=slide('System architecture','Application design');
node(s,'Browser','Visitors · students · staff',.7,2.3,2.05,1);
node(s,'React + TypeScript','Public and student Inertia views',3.15,2.15,4.55,.95);
node(s,'Native Statamic /cp','Single CMS administrator',8.5,2.15,4.1,.95);
line(s,2.75,2.7,3.15,2.7,C.green,true);
line(s,5.4,3.1,5.4,3.48,C.green,true);line(s,10.55,3.1,10.55,3.48,C.green,true);
node(s,'Laravel controllers and domain services','Validation · roles · approval · student ownership',3.15,3.48,9.45,.95);
node(s,'SMTP / Web Push','External providers',.7,4.66,2.05,1.05);
line(s,3.15,4,2.93,4,C.green);line(s,2.93,4,2.93,5.18,C.green);line(s,2.93,5.18,2.75,5.18,C.green,true);
line(s,5.38,4.43,5.38,4.85,C.green,true);line(s,10.35,4.43,10.35,4.85,C.green,true);
node(s,'Content readers + DTOs','Statamic editorial adapter',3.15,4.85,4.5,.85);
node(s,'Eloquent services','Private relational records',8.1,4.85,4.5,.85);
line(s,5.38,5.7,5.38,6.02,C.green,true);line(s,10.35,5.7,10.35,6.02,C.green,true);
node(s,'Collections, globals and media','',3.15,6.02,4.5,.55);node(s,'MySQL / local SQLite','',8.1,6.02,4.5,.55);
s.addNotes('Modular monolith, not microservices. Public content crosses the adapter/DTO boundary. Identity, approvals, fines and audits remain in relational application services. Native CMS utilities call those same services without owning private records.');
}
// 07
{
const s=slide('Modules & components','Functional design');
const groups=[['Publishing',['Public pages and updates','Research & Extension reports']],['Registration',['Encrypted drafts and OTP','Administrative approval']],['Student profiles',['Permitted profile changes','Own password settings']],['Fines',['Entries and settlement status','Preserved semester history']],['Administration',['Staff accounts and scope','Audited privileged actions']],['Notifications',['Installable PWA','Optional browser alerts']]];
groups.forEach(([title,items],i)=>{const x=.7+(i%3)*4.04,y=2.07+Math.floor(i/3)*2.2;line(s,x,y,x+3.7,y,i<3?C.green:C.gold);heading(s,title,x,y+.23,3.7,23);bullets(s,items,x,y+.86,3.7,{size:19,step:.68,height:.66});});
}
// 08
{
const s=slide('Integration patterns & frameworks','System integration');
const groups=[['Inertia request–response',['Laravel routes return page props.','React renders the application UI.']],['Adapter + DTO boundary',['Reader contracts isolate the CMS.','Typed objects feed public pages.']],['External delivery',['Laravel Mail connects to SMTP.','Scheduler dispatches Web Push.']],['Build and deployment',['Composer, npm and Vite build assets.','Docker and GitHub Actions support delivery.']]];
groups.forEach(([title,items],i)=>{const x=.7+(i%2)*6.1,y=2.08+Math.floor(i/2)*2.18;heading(s,title,x,y,5.8,24);bullets(s,items,x,y+.62,5.65,{size:21,step:.55,height:.5});});
}
// 09
{
const s=slide('Roles & access','Server-enforced permissions');
const rows=[['Student','Own profile, own fines and permitted content.'],['Admin','Single CMS identity; publishing, approvals and fines.'],['Super admin','Staff accounts, approvals and audits; no CMS access.'],['Society treasurer','Fines across all year levels and sections.'],['Homeroom treasurer','Fines for the assigned year and exact section only.']];
rows.forEach(([title,scope],i)=>{const y=2.08+i*.8;if(i%2===0)rect(s,.7,y,11.92,.7,C.soft);heading(s,title,.94,y+.16,3.25,21);bullets(s,[scope],4.2,y+.15,8.15,{size:19,height:.45});});
txt(s,'Visitors browse public content without an account.',.92,6.4,11.5,.3,17,C.muted);
}
// 10
{
const s=slide('Technology stack','Implementation foundation');
const groups=[['Backend',['PHP 8.4 runtime','Laravel 13 + Eloquent','Statamic 6 Core']],['Frontend',['React 19 + TypeScript 5','Inertia.js 2','Tailwind CSS 4','Radix UI + Lucide icons']],['Storage',['MySQL for hosted data','SQLite in local Docker','CMS files + media']]];
groups.forEach(([title,items],i)=>{const x=.7+i*4.05;rect(s,x,2.12,3.82,3.9,C.paper,C.line,.12);heading(s,title,x+.25,2.48,3.3,24);bullets(s,items,x+.22,3.2,3.38,{size:19,step:.55,height:.45});});
txt(s,'Tooling',.7,6.32,1.2,.3,17,C.green,true);txt(s,'Vite · Node.js / npm · Composer · Docker / Apache · GitHub Actions',2.1,6.32,10.2,.3,17,C.muted);
}
// 11–13 — actual screenshots remain unchanged.
{
const s=slide('Public website','Actual application screens');
screen(s,'public-desktop.png',.7,1.93,9.35,4.8);screen(s,'public-mobile.png',10.35,1.93,2.3,4.8);
txt(s,'Desktop',.7,6.77,9.35,.16,10,C.muted,false,{align:'center'});txt(s,'Mobile',10.35,6.77,2.3,.16,10,C.muted,false,{align:'center'});
}
{
const s=slide('Student dashboard','Actual application screens');
screen(s,'student-dashboard.png',.7,1.96,9.6,4.82);
heading(s,'Student portal',10.48,2.5,2.15,18);
bullets(s,['Actual overview','Demo account'],10.48,3.22,2.1,{size:17,step:.65,height:.52});
}
{
const s=slide('CMS administrator','Actual application screens');
screen(s,'cms-overview.png',.7,1.96,9.6,4.82);
heading(s,'Native Statamic',10.48,2.5,2.15,18);
bullets(s,['Actual CMS screen','Demo account'],10.48,3.22,2.1,{size:17,step:.7,height:.6});
}
// 14
{
const s=slide('Data flow','Process design');
heading(s,'Student registration',.7,2.0,11,23);
const steps=[['Form','Student details'],['Validate','Encrypted draft'],['SMTP OTP','Email verification'],['Pending','Await review'],['Approval','Admin decision'],['Sign in','Approved user']];
steps.forEach(([title,desc],i)=>{const x=.7+i*2.03;node(s,title,desc,x,2.7,1.8,1.0);if(i<5)line(s,x+1.8,3.2,x+2.03,3.2,C.green,true);});
heading(s,'Public publishing',.7,4.2,11,23);
['CMS edit','Publish','Reader / DTO','Inertia page','Browser'].forEach((t,i)=>{const x=.7+i*2.44;node(s,t,'',x,4.9,2.16,.6);if(i<4)line(s,x+2.16,5.2,x+2.44,5.2,C.green,true);});
bullets(s,['Email verification does not replace administrative approval.'],.7,6.2,11.95,{size:20,height:.4});
}
// 15
{
const s=slide('Implementation details','Engineering approach');
const rows=[['Application structure',['Thin controllers delegate to services.','Content readers isolate editorial access.']],['Security controls',['Middleware and policies gate actions.','Scoped queries enforce student ownership.']],['Reliable writes',['Validate inputs before persistence.','Use transactions and audit events.']],['Operations',['Version migrations; protect secrets.','Schedule dispatch and retention jobs.']]];
rows.forEach(([title,items],i)=>{const x=.7+(i%2)*6.1,y=2.08+Math.floor(i/2)*2.12;heading(s,title,x,y,5.7,24);bullets(s,items,x,y+.64,5.7,{size:20,step:.5,height:.46});});
txt(s,'Private records are not cached for offline use.',.7,6.63,11.9,.25,16,C.muted);
}
// 16
{
const s=slide('Testing & validation','Evidence and acceptance');
const groups=[['PHPUnit',['Registration, approvals and roles','Ownership, fines and CMS boundaries']],['Playwright',['Desktop and mobile layouts','Navigation, forms and publishing']],['Build quality',['TypeScript and Vite build','Pint and formatting checks']]];
groups.forEach(([title,items],i)=>{const x=.7+i*4.05;heading(s,title,x,2.18,3.75,24);bullets(s,items,x,2.93,3.7,{size:20,step:.88,height:.84});});
rect(s,.7,4.84,11.93,1.58,C.pale);
heading(s,'Still required',.98,5.08,11.35,21,C.orange);
bullets(s,['Institutional UAT, live delivery and physical-device checks','Performance benchmarks and operational acceptance'],.98,5.64,11.1,{size:18,step:.42,height:.38});
txt(s,'Results refer to repository-recorded checks, not a new full-suite run.',.7,6.65,11.9,.2,14,C.muted);
}
// 17
{
const s=slide('Integration with clear boundaries','Conclusion',true);
bullets(s,['Public information stays editable in Statamic.','Private records stay in Laravel services.','Role-based workflows control access.'],.8,2.25,11.5,{size:30,step:1.05,height:.72,color:C.white});
rect(s,.8,5.84,.55,.065,C.gold);
txt(s,'One maintainable departmental application.',.8,6.08,11.5,.5,24,'F5D96F',true);
}
// 18
{
const s=slide('Recommended next steps','What comes next');
bullets(s,['Complete institutional UAT and privacy review.','Verify SMTP, push delivery and device support.','Rehearse backup, restore and deployment monitoring.','Benchmark performance and accessibility.','Expand only within approved scope and policies.'],.8,2.08,11.4,{size:24,step:.72,height:.54});
txt(s,'Thank you. Questions?',.8,6.34,11.6,.4,25,C.green,true);
}

const out=path.resolve('docs/presentation/MinSU_CCS_SIA_Modern.pptx');
fs.mkdirSync(path.dirname(out),{recursive:true});
pptx.writeFile({fileName:out}).then(()=>{
fs.writeFileSync(path.resolve('docs/presentation/MinSU_CCS_SIA_Modern_Outline.md'),'# MinSU CCS — Modern SIA presentation\n\n18 slides. Text-heavy content is structured as concise native bullet paragraphs; diagrams and screenshots retain their visual format. Authors follow the latest Canva title slide: Jeremie Bacay and Harry Olores.\n\n'+titles.map((t,i)=>`${i+1}. ${t}`).join('\n')+'\n\n'+source+'\n');
console.log(out);
});
