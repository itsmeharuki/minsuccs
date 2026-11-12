import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, Header, Footer, PageNumber, AlignmentType, BorderStyle } from 'docx';
import { mkdirSync, writeFileSync } from 'node:fs';

const orange='B4510B', green='24543B', grey='5F635D';
const p=(text,opts={})=>new Paragraph({children:[new TextRun({text,...opts})],spacing:{after:120,line:290}});
const h=(text)=>new Paragraph({text,heading:HeadingLevel.HEADING_1,spacing:{before:120,after:220}});
const sub=(text)=>new Paragraph({text,heading:HeadingLevel.HEADING_2,spacing:{before:180,after:100}});
const cue=(label,text)=>new Paragraph({children:[new TextRun({text:label+'  ',bold:true,color:orange}),new TextRun(text)],spacing:{after:130,line:290}});
const bullet=(text)=>new Paragraph({text,bullet:{level:0},spacing:{after:90,line:280}});
const table=(rows)=>new Table({width:{size:100,type:WidthType.PERCENTAGE},rows:rows.map((row,i)=>new TableRow({children:row.map(text=>new TableCell({shading:i===0?{fill:'FFF0BF'}:undefined,margins:{top:100,bottom:100,left:120,right:120},children:[p(text,i===0?{bold:true}:{} )]}))}))});
const pages=[];
pages.push([
 p('MinSU • COLLEGE OF COMPUTER STUDIES',{bold:true,color:green,size:22}),
 new Paragraph({text:'CMS presentation guide',heading:HeadingLevel.TITLE,spacing:{before:360,after:180}}),
 p('Presenter notes and live demonstration',{color:orange,size:30}),
 p('Prepared for Jeremie Bacay • 11 November 2026',{color:grey}),
 p('A practical guide to presenting the native Statamic content management system used by the MinSU CCS website. Suggested duration: 10–12 minutes.'),
 sub('Your main message'),
 p('“Our CMS lets the administrator maintain college information, publish updates and manage website images without changing the website code.”',{italics:true}),
 sub('Presentation flow'),
 table([['Part','Time','Demonstration'],['1. Introduction','1 minute','Sign in and explain the CMS sidebar'],['2. Publish content','3 minutes','Create and publish a demonstration announcement'],['3. Images and settings','3 minutes','Replace a cover; show website settings'],['4. ITS officers','2 minutes','Edit the public officer directory'],['5. Wrap-up and questions','1–3 minutes','Explain permissions and summarize the workflow']]),
 sub('Scope of this guide'),
 p('Focus on public website content: pages, programs, faculty, announcements, news, events, gallery, website settings and ITS officers. Student accounts, grades, fine collection and deployment are outside the live demonstration.'),
 p('Use the CMS admin account. The super-admin account opens a separate Laravel workspace and cannot enter the native CMS. Passwords are intentionally excluded from this document.',{color:grey}),
]);
pages.push([
 h('1  Introduce the CMS'),
 cue('SAY','“CMS stands for Content Management System. It is the administrator’s workspace for organizing and updating the information visitors see on our college website.”'),
 sub('Open the administrator workspace'),
 cue('DO','Open /login on the chosen local or demonstration website. Sign in with the CMS admin account, then open /cp. Locally, the Docker address is http://127.0.0.1:8080/cp when Docker is running.'),
 cue('SHOW','Overview, the Website content group, Website settings and ITS officers. Point to one or two content collections instead of opening every menu.'),
 table([['CMS location','What it manages'],['About & pages','About CCS and other information pages or listing introductions'],['Programs / Faculty','Program descriptions and faculty profiles'],['Announcements / News','Notices, college updates and stories'],['Events / Gallery','Dates, venues, event details and photo albums'],['Website settings','Branding, homepage copy, video, dean message, statistics, contact and navigation/footer'],['ITS officers','The public officer roster, portraits and display order']]),
 sub('Explain the two editing patterns'),
 cue('SAY','“Collections contain individual entries, such as a news story or event. Website settings and ITS officers are shared settings: saving them updates the website immediately.”'),
 p('Collection visibility also depends on publication, release time, expiry, archive state and audience. Saving an entry is not the same as making it publicly eligible.'),
 sub('Boundary to mention briefly'),
 p('The sidebar also includes student tools, but these use separate application records and permissions. Public editorial content belongs to Statamic; private student and financial records do not become CMS content.'),
]);
pages.push([
 h('2  Demonstrate an announcement'),
 cue('SAY','“I will create a clearly labeled demonstration announcement, check its content, then show how publication changes what visitors can see.”'),
 sub('A. Create the draft'),
 cue('DO','Open Announcements → Create Entry. Enter the title, summary, body and a unique slug. Optionally choose a cover image and enter an image description.'),
 table([['Field','Suggested demonstration value'],['Title','DEMO — CMS presentation notice'],['Slug','demo-cms-presentation-notice'],['Summary','A sample notice created to demonstrate the publishing workflow.'],['Body','This is demonstration content for the CMS presentation. It is not an official college announcement.'],['Audience','Public or Both, if the demonstration should appear to anonymous visitors']]),
 cue('DO','Keep the entry unpublished/draft and save. In a separate signed-out browser tab, confirm that the draft is not publicly visible.'),
 sub('B. Publish and verify'),
 cue('DO','Use the editor’s publication control. Check that Release date and time is current or in the past, Expiry date is empty or later, and Archived is off. Save or confirm publication as the editor prompts.'),
 cue('SHOW','Refresh the public Announcements page, find the demonstration notice and open its detail page. Point out its title, summary, body and cover image.'),
 cue('SAY','“The public website reads the saved CMS content. I did not change a React file or edit the website source code.”'),
 sub('C. Make one edit and clean up'),
 cue('DO','Change a sentence, save and refresh the public detail page. After the presentation, unpublish or archive the demonstration entry.'),
 p('If it does not appear: check publication, audience, release time, expiry and Archived first. A student-only announcement should not appear to anonymous visitors. A scheduled future release should not appear early.',{color:grey}),
]);
pages.push([
 h('3  Manage images and website settings'),
 sub('Images: use one concrete example'),
 cue('DO','In the demonstration entry, choose its Cover image field. Upload or select a JPEG, PNG or WebP. Add a useful image description, save the entry and inspect the public result.'),
 cue('SAY','“Images use the existing CMS media picker. The administrator can choose a cover, replace a portrait and provide descriptive text for accessibility.”'),
 bullet('Website image uploads accept JPEG/PNG/WebP, up to 5 MB and 6000 × 6000 pixels.'),
 bullet('In a single-image field, remove the selected image before choosing its replacement. Clearing a field does not delete the underlying file.'),
 bullet('This is a public media library. Do not upload private student documents or confidential records.'),
 sub('Website settings: show selected tabs'),
 table([['Tab','What to point out'],['Identity','University/college names, approved logos and campus background'],['Homepage','Heading, introduction, people photo, buttons and quick links'],['CCS video','Public Facebook video link, heading and thumbnail; clearing the link hides the video'],['Dean message / Statistics','Editable content with visibility controls; statistics are entered editorial figures'],['Contact','Address, email, phone and map link'],['Navigation and footer','Public labels, destinations, footer copy and legal links']]),
 cue('DO','Open Website settings. Show two relevant fields. If making a live change, record the original value, change one harmless text field on the local/demo environment, save, verify and restore it.'),
 cue('SAY','“These shared settings do not have the entry draft workflow. Saving applies the change immediately, so the administrator reviews the values before saving.”'),
 p('On a narrow screen, use the settings-tab overflow menu to reach tabs that are hidden. Facebook playback depends on provider availability and browser settings; demonstrate the saved link/thumbnail if playback is unavailable.',{color:grey}),
]);
pages.push([
 h('4  Present the ITS officers page'),
 cue('SAY','“The Information Technology Society directory is a separate public page. The administrator controls the roster, its order and its visibility through the CMS.”'),
 cue('DO','Open Website content → ITS officers, or /cp/globals/its. Keep the public /its-officers page open in another tab.'),
 table([['Officer field','Purpose'],['Photo','An approved portrait selected through the editorial media picker'],['Name','Officer’s public display name'],['Position','Officer’s society position'],['Year','Year level shown on the card'],['Section','Class section shown on the card']]),
 sub('Demonstrate the dynamic roster'),
 cue('DO','Edit a sample officer’s name or position and save. Refresh /its-officers to show the updated card. Demonstrate Add officer and the row remove/reorder controls as time permits.'),
 cue('SAY','“Ten officers were provided as samples, but ten is not a fixed layout requirement. The administrator can add or remove rows, up to 100, and the public cards follow the saved order.”'),
 bullet('Show officers page and navigation link controls the directory and its automatic desktop/mobile navigation link.'),
 bullet('A disabled directory returns 404. An enabled directory with no rows displays an availability message.'),
 bullet('Show sample-data notice identifies placeholder content. Keep it on while presenting samples; turn it off only when the real approved roster replaces them.'),
 bullet('An empty or unavailable portrait uses a neutral fallback. Officer rows do not create student login accounts.'),
 cue('SHOW','Use the ITS officers navbar link. Resize the public page or use the mobile menu to show how the cards adapt to a smaller screen.'),
 cue('CLOSE','“This makes annual officer updates a CMS task: replace names, positions and photos, reorder the roster and save.”'),
]);
pages.push([
 h('5  Rehearsal checklist and Q&A'),
 sub('Before presenting'),
 bullet('Start the chosen environment and verify /login, /cp and the public website. If using Docker, confirm it is running before opening port 8080.'),
 bullet('Verify the CMS admin login privately. Do not show passwords or private environment files on the projector.'),
 bullet('Prepare two tabs: the CMS and a signed-out public view. Use a local/demo environment for edits.'),
 bullet('Prepare one approved image and the demonstration announcement text from page 3. Know which values to restore.'),
 bullet('Confirm ITS officers is enabled and the directory is reachable. Keep the sample notice when using placeholders.'),
 sub('Likely questions and short answers'),
 table([['Question','Suggested answer'],['Do content changes require coding?','Routine entry, image, settings and officer updates use the CMS. New application features or layout changes require development.'],['Can every user edit the CMS?','No. Only the designated active CMS admin can enter /cp. Students and treasurers have separate permissions; super admins use a separate workspace.'],['Does Save always publish?','Shared settings apply immediately. Collection entries must also satisfy publication, audience, release, expiry and archive rules.'],['Can an officer count change?','Yes. Add, remove and reorder the rows; the number is not fixed at ten.'],['Can the CMS hold grades or private student files?','Public content is separate from private application records. This CMS demonstration covers editorial information and public images only.']]),
 sub('Closing statement'),
 p('“The CMS gives the college an organized way to keep its public information current. We demonstrated creating and publishing a notice, managing images and website settings, and maintaining ITS officers—all through the administrator interface.”',{italics:true}),
 p('After the demo: restore temporary settings, unpublish/archive the demo announcement and sign out. If a live save fails, explain the intended result and use your rehearsed public example instead of repeatedly submitting changes.',{color:grey}),
 p('Basis: current repository CMS navigation, content blueprints, docs/WEBSITE_CONTENT.md and application access rules. Prepared from the code and documentation; this document does not claim a live production acceptance test.',{size:18,color:grey}),
]);
const doc=new Document({creator:'MinSU CCS',title:'MinSU CCS CMS Presentation Guide',description:'CMS-only presenter guide with demonstration steps and speaker notes.',styles:{default:{document:{run:{font:'Calibri',size:22,color:'242C27'},paragraph:{spacing:{after:120}}}},paragraphStyles:[{id:'Title',name:'Title',basedOn:'Normal',run:{font:'Calibri',size:58,bold:true,color:green}},{id:'Heading1',name:'heading 1',basedOn:'Normal',next:'Normal',quickFormat:true,run:{size:34,bold:true,color:green},paragraph:{keepNext:true}},{id:'Heading2',name:'heading 2',basedOn:'Normal',next:'Normal',quickFormat:true,run:{size:25,bold:true,color:orange},paragraph:{keepNext:true}}]},sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:900,bottom:900,left:1000,right:1000}}},headers:{default:new Header({children:[new Paragraph({text:'MinSU CCS  |  CMS PRESENTATION',alignment:AlignmentType.RIGHT,children:[],border:{bottom:{style:BorderStyle.SINGLE,size:10,color:'E8B837'}},spacing:{after:160}})]})},footers:{default:new Footer({children:[new Paragraph({alignment:AlignmentType.RIGHT,children:[new TextRun({text:'CMS presentation guide  •  ',size:18,color:grey}),new TextRun({children:[PageNumber.CURRENT],size:18})]})]})},children:pages.flatMap((page,i)=>i?[new Paragraph({pageBreakBefore:true,children:[]}),...page]:page)}]});
mkdirSync('docs/presentation',{recursive:true});
writeFileSync('docs/presentation/MinSU_CCS_CMS_Presentation_Guide.docx',await Packer.toBuffer(doc));
console.log('Created docs/presentation/MinSU_CCS_CMS_Presentation_Guide.docx');
