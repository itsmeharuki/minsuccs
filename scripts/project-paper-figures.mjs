import fs from 'node:fs';
import sharp from 'sharp';

const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const words=(text,max=31)=>{
    const out=[];let line='';
    for(const word of String(text).split(/\s+/)) {
        if(line && (line+' '+word).length>max) {out.push(line);line=word;} else line+=(line?' ':'')+word;
    }
    if(line)out.push(line);return out;
};
const txt=(x,y,text,size=24,anchor='start',weight=400)=>String(text).split('\n').map((t,i)=>`<text x="${x}" y="${y+i*size*1.25}" font-family="Arial, sans-serif" font-size="${size}" text-anchor="${anchor}" font-weight="${weight}" fill="#17212b">${esc(t)}</text>`).join('');
const rect=(x,y,w,h,fill='#fff',stroke='#53606c',rx=8)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const path=(d,arrow=false,dashed=false)=>`<path d="${d}" fill="none" stroke="#657380" stroke-width="2" ${dashed?'stroke-dasharray="7 5"':''} ${arrow?'marker-end="url(#arrow)"':''}/>`;
const box=(x,y,w,h,title,lines=[])=>rect(x,y,w,h)+rect(x,y,w,42,'#edf0f3')+txt(x+14,y+29,title,23,'start',700)+lines.map((l,i)=>txt(x+14,y+74+i*27,l,21)).join('');
const actor=(x,y,name)=>`<circle cx="${x}" cy="${y}" r="18" fill="white" stroke="#17212b" stroke-width="3"/>`+path(`M${x},${y+18}V${y+70} M${x-28},${y+40}H${x+28} M${x},${y+70}L${x-26},${y+103} M${x},${y+70}L${x+26},${y+103}`)+txt(x,y+134,name,22,'middle');
const svg=(w,h,content)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#657380"/></marker></defs><rect width="100%" height="100%" fill="white"/>${content}</svg>`;
const tag=(x,y,text)=>txt(x+2,y,text,21);
const frame=(title,body)=>rect(15,15,970,665,'#fff','#17212b',4)+rect(15,15,970,45,'#edf0f3','#17212b',4)+txt(35,46,title,24,'start',700)+body;
const field=(x,y,w,label)=>txt(x,y,label,22)+rect(x,y+10,w,40,'#f8f9fa','#9aa4ac',3);
const button=(x,y,w,label)=>rect(x,y,w,40,'#e4e9ed','#647482',4)+txt(x+w/2,y+28,label,21,'middle',700);
const line=(x,y,w)=>`<line x1="${x}" y1="${y}" x2="${x+w}" y2="${y}" stroke="#c5ccd2" stroke-width="10"/>`;

export async function createPaperFigures(directory) {
    fs.mkdirSync(directory,{recursive:true});
    const diagrams={};
    let s='';
    s+=path('M260,150 H355 V260 H390',true)+tag(258,125,'Public requests');
    s+=path('M390,300 H315 V200 H260',true)+tag(265,225,'Published pages');
    s+=path('M260,450 H390',true)+txt(270,410,'Account\nrequests',21);
    s+=path('M390,500 H260',true)+tag(267,535,'Own data');
    s+=path('M740,150 H680 V260 H650',true)+tag(710,42,'Authorized actions');
    s+=path('M650,305 H710 V205 H740',true)+tag(670,335,'Scoped reports');
    s+=path('M650,435 H740',true)+tag(690,366,'Verification email');
    s+=path('M740,480 H650',true)+tag(690,563,'Provider response');
    s+=path('M520,540 V640 H740',true)+tag(545,680,'Alerts / status');
    s+=box(25,100,235,125,'Visitors',['Public information']);
    s+=box(25,400,235,150,'Students',['Registration inputs','Own profile / fines']);
    s+=box(740,75,235,200,'Authorized staff',['CMS admin','Super admin','Society / homeroom','treasurers']);
    s+=box(390,235,260,305,'MinSU CCS system',['Public content','Identity / approval','Scoped fines / history','Editorial publishing','Notification dispatch']);
    s+=box(740,385,235,140,'SMTP provider',['Email verification','Transport outcome']);
    s+=box(740,595,235,140,'Push provider',['Browser endpoints','Opt-in device delivery']);
    diagrams.context=svg(1000,780,s);

    s=rect(235,30,530,925,'#fff','#657380',8)+txt(500,61,'MinSU CCS use cases',25,'middle',700);
    const cases=['Browse public content','Register and verify email','Sign in','Update own profile','View own fines / history','Enable device alerts','Manage editorial content','Review registrations','Manage authorized fines','Close / reset semester','Provision staff / read audits','Schedule / cancel notices'];
    const cy=i=>110+i*70;
    const link=(x,y,i,right=false)=>path(`M${x},${y} L${right?715:285},${cy(i)}`);
    s+=link(85,150,0)+link(85,150,1);
    for(const i of [2,3,4,5])s+=link(85,395,i);
    for(const i of [6,7,8,9,11])s+=link(915,330,i,true);
    for(const i of [7,8,10,11])s+=link(915,690,i,true);
    s+=link(85,665,8)+link(85,855,8);
    cases.forEach((c,i)=>{
        s+=`<ellipse cx="500" cy="${cy(i)}" rx="215" ry="27" fill="#f7f8fa" stroke="#53606c" stroke-width="2"/>`+txt(500,cy(i)+7,c,21,'middle');
    });
    s+=actor(85,95,'Visitor')+actor(85,340,'Student')+actor(85,610,'Society\ntreasurer')+actor(85,800,'Homeroom\ntreasurer');
    s+=actor(915,275,'CMS admin')+actor(915,635,'Super admin');
    s+=txt(500,992,'All authenticated roles sign in; repeated sign-in/public-access links are omitted.',19,'middle');
    diagrams['use-cases']=svg(1000,1010,s);

    s=box(35,30,930,115,'Browser presentation',['Public/student React + Inertia 2 | native Statamic CMS | Laravel staff pages']);
    s+=path('M500,145 V190',true)+tag(520,175,'HTTPS / session / CSRF');
    s+=box(100,200,800,130,'Laravel request and authorization layer',['Explicit routes • role/approval gates • ownership • validated inputs']);
    s+=path('M500,330 V375',true);
    s+=box(100,385,800,140,'Application-owned services and contracts',['Registration / approvals / fines / reports / audits / notifications','PageReader + SiteContentReader → typed content objects']);
    s+=path('M265,525 V575',true)+path('M730,525 V575',true);
    s+=box(35,585,450,145,'Editorial adapter / Statamic',['Collections + globals + public media','No student-record ownership']);
    s+=box(515,585,450,145,'Eloquent / private relational data',['Identity, fines, approvals, audit and push','SQLite local / MySQL hosting target']);
    s+=path('M500,525 V780',true)+box(180,790,640,125,'External integration adapters',['SMTP mail provider | Web Push/VAPID provider']);
    diagrams.architecture=svg(1000,950,s);

    s='';
    // Core edges are routed outside entity boxes; actor-reference FKs are also listed in the schema dictionary.
    s+=path('M305,160 H400')+tag(313,142,'1 : 0..1');
    s+=path('M790,160 H705')+tag(710,142,'N : 0..1');
    s+=path('M165,255 V315')+tag(175,290,'0..1 : 0..*');
    s+=path('M550,255 V375')+tag(565,330,'1 : 0..*');
    s+=path('M705,465 H790')+tag(708,442,'N : 0..1');
    s+=path('M110,255 H20 V715 H105')+tag(23,605,'Actor');
    s+=path('M80,255 H8 V910 H105')+tag(25,830,'0..1 : 0..*');
    s+=box(25,55,280,200,'users',['id PK','email UNIQUE','role / active','approval_status','reviewed_by FK users']);
    s+=box(400,55,305,200,'students',['id PK','user_id FK UNIQUE','program_id FK nullable','student_number UNIQUE','year_level / section']);
    s+=box(790,55,260,145,'academic_programs',['id PK','name UNIQUE']);
    s+=box(25,315,280,215,'student_registrations',['id UUID PK','email_hash','payload (encrypted)','otp_hash / expiry','user_id FK nullable']);
    s+=box(400,375,305,225,'fines',['id PK','student_id FK','amount / status','fine_reset_id FK nullable','updated_by FK users']);
    s+=box(790,375,260,225,'fine_resets',['id PK / request_key UQ','academic_year','semester_key','created_by FK users','closed_at / totals']);
    s+=box(105,630,280,170,'audit_logs',['id PK','actor_id FK nullable','action / subject / time']);
    s+=box(105,840,280,145,'sessions',['id PK','user_id FK nullable','payload / last_activity']);
    s+=txt(480,690,'FK actor references → users:',22,'start',700)+txt(480,725,'fines.updated_by\nfine_resets.created_by\naudit_logs.actor_id\nusers.reviewed_by (self-reference)',21);
    s+=txt(480,885,'Current fines: fine_reset_id is null.\nArchived fines: reference one reset batch.\nN = many; nullable FK = optional.',21);
    diagrams['erd-core']=svg(1080,1015,s);

    s=path('M500,165 V220 H170 V270')+path('M500,220 H830 V270')+tag(180,250,'1 : 0..*')+tag(720,250,'0..1 : 0..*');
    s+=path('M330,380 H420 V535')+path('M670,380 H580 V535')+tag(332,430,'1 : 0..*')+tag(552,430,'1 : 0..*');
    s+=box(335,30,330,135,'users',['id PK','Current application role']);
    s+=box(20,270,310,190,'push_subscriptions',['id PK','user_id FK','endpoint_hash UNIQUE','subscription (encrypted)']);
    s+=box(670,270,310,190,'push_notices',['id PK','created_by FK nullable','destination / scheduled_at','expanded_at / cancelled_at']);
    s+=box(335,535,330,215,'push_deliveries',['id PK','push_notice_id FK','push_subscription_id FK','status / attempts','available_at']);
    s+=txt(500,790,'UNIQUE (push_notice_id, push_subscription_id)',23,'middle',700);
    diagrams['erd-push']=svg(1000,825,s);

    s=rect(20,20,630,620)+rect(690,20,290,620);
    s+=rect(20,20,630,62,'#edf0f3')+txt(40,58,'CCS  |  Home  About  Programs  Updates  Portal',19);
    s+=txt(50,130,'College of Computer Studies',28,'start',700)+txt(50,175,'Overview and approved college information',19);
    s+=button(50,220,155,'Programs')+button(220,220,155,'About CCS');
    s+=rect(425,105,190,210,'#f3f5f7')+txt(520,195,'Supplied',22,'middle')+txt(520,226,'portrait',22,'middle');
    s+=line(50,355,565)+txt(50,400,'Announcements  |  News  |  Events',22,'start',700);
    for(const x of [50,245,440])s+=rect(x,430,170,115,'#f8f9fa')+line(x+15,465,140)+line(x+15,500,115);
    s+=txt(50,595,'Footer / public links / install action',20);
    s+=rect(690,20,290,62,'#edf0f3')+txt(710,58,'CCS                        Menu',20);
    s+=txt(835,133,'College of',26,'middle',700)+txt(835,168,'Computer Studies',26,'middle',700);
    s+=txt(835,218,'Public overview',21,'middle')+button(710,260,115,'Programs')+button(835,260,125,'About');
    s+=txt(835,350,'Text-only mobile hero',21,'middle');
    s+=line(710,385,250)+rect(710,420,250,90,'#f8f9fa')+txt(835,475,'Updates and services',20,'middle');
    s+=txt(335,680,'Desktop',24,'middle',700)+txt(835,680,'Mobile',24,'middle',700);
    diagrams['wireframe-home']=svg(1000,710,s);

    s=frame('Student registration and approval states',
      txt(55,100,'Create an account',27,'start',700)+field(55,142,410,'Student number')+field(55,224,195,'First name')+field(270,224,195,'Last name')+
      field(55,306,410,'School email: @minsu.edu.ph')+field(55,388,195,'Year level')+field(270,388,195,'Section')+field(55,470,410,'Password / confirm password')+button(55,545,410,'Sign up')+
      path('M485,330 H535',true)+box(550,95,390,190,'Email verification',['Six-digit code','Expiry / cooldown feedback','[ Verify email ]'])+
      path('M745,285 V330',true)+box(550,345,390,150,'Pending approval',['Account not yet active','Admin review required'])+
      path('M745,495 V540',true)+box(550,550,390,95,'Approved / rejected',['Sign in only if approved']));
    diagrams['wireframe-registration']=svg(1000,700,s);

    s=frame('Native CMS: Research & Extension editor',
      rect(15,60,225,620,'#f6f7f8')+txt(35,105,'Overview',23,'start',700)+txt(35,160,'Website content\nAbout & pages\nPrograms / Faculty\nAnnouncements\nNews / Events\nGallery\nResearch & Extension\nITS officers\nWebsite settings',21)+
      txt(35,485,'Student records',22,'start',700)+txt(35,525,'Approvals\nDirectory / Fines',21)+
      field(270,105,445,'Title')+field(270,188,445,'Activity type')+field(270,271,445,'Cover image / description')+
      field(270,354,445,'Short summary')+txt(270,438,'Report body',22)+rect(270,448,445,125,'#f8f9fa')+line(285,480,410)+line(285,518,355)+
      txt(270,615,'Optional: date, venue, additional photos',20)+
      box(750,105,205,220,'Publication',['Draft / publish','Release time','Expiry','Archived'])+button(765,355,175,'Save'));
    diagrams['wireframe-cms']=svg(1000,700,s);

    s=frame('Student workspace: own fines and semester history',
      rect(15,60,215,620,'#f6f7f8')+txt(35,110,'Student portal',24,'start',700)+txt(35,170,'Overview\nAnnouncements\nEvents\nMy fines\nMy profile\nAccount settings\nNotifications',22)+
      txt(265,112,'My fines',30,'start',700)+button(265,150,160,'Current')+button(440,150,190,'History')+
      field(265,230,665,'Search own records')+rect(265,300,665,65,'#edf0f3')+txt(280,340,'Violation        Amount        Status        Date',21,'start',700)+
      rect(265,365,665,68)+txt(280,405,'[record]          [amount]       [state]       [date]',21)+
      rect(265,433,665,68)+txt(280,473,'[record]          [amount]       [state]       [date]',21)+
      txt(265,555,'History: select academic year / semester',22)+txt(265,605,'Only the signed-in student’s records appear.',21));
    diagrams['wireframe-student']=svg(1000,700,s);

    s=frame('Public Research & Extension activity pages',
      txt(45,110,'Research & Extension',30,'start',700)+field(45,160,430,'Search activities')+
      rect(45,235,430,235,'#f4f6f8')+txt(260,360,'Uploaded activity photograph',23,'middle')+
      txt(45,515,'Extension',21)+txt(45,553,'PROJECT KUL-AI',27,'start',700)+txt(45,592,'Summary and View activity link',21)+
      path('M490,380 H530',true)+txt(555,110,'Activity detail',29,'start',700)+txt(555,160,'Title / category',24,'start',700)+
      rect(555,195,390,200,'#f4f6f8')+txt(750,300,'Approved cover',23,'middle')+
      txt(555,440,'Optional date / venue',22)+line(555,483,380)+line(555,525,360)+line(555,567,380)+txt(555,625,'Report and additional photos',21));
    diagrams['wireframe-research']=svg(1000,700,s);

    for(const [name,source] of Object.entries(diagrams)) {
        fs.writeFileSync(`${directory}/${name}.svg`,source);
        await sharp(Buffer.from(source)).resize({width:2200}).png().toFile(`${directory}/${name}.png`);
    }
    await sharp('public/assets/images/optimized/ccs-logo-512.webp').resize(240,240).png().toFile(`${directory}/ccs-logo.png`);
    return Object.keys(diagrams);
}
