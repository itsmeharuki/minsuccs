import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import sharp from 'sharp';
import {chromium} from '@playwright/test';
import {pages} from './project-paper-content.mjs';
import {createPaperFigures} from './project-paper-figures.mjs';

const root=process.cwd();
const toolsPath=path.resolve(process.env.CCS_PAPER_TOOLS || 'storage/framework/testing/paper-tools/node_modules');
const docx=await import(pathToFileURL(path.join(toolsPath,'docx/dist/index.mjs')).href);
const {Document,Packer,Paragraph,TextRun,ImageRun,Table,TableRow,TableCell,Header,Footer,PageNumber,AlignmentType,HeadingLevel,WidthType,TableLayoutType,SectionType,NumberFormat,TabStopType,BorderStyle}=docx;
const meta=JSON.parse(fs.readFileSync('docs/paper/title-page.json','utf8'));
const out=path.resolve('docs/paper');
const figures=path.join(out,'figures');
await createPaperFigures(figures);
const stem='MinSU_CCS_Final_Project_Paper';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const label=i=>i===0?'':i===1?'i':i===2?'ii':String(i-2);
const imageInfo={};
for(const f of fs.readdirSync(figures).filter(f=>f.endsWith('.png'))) {
    const file=path.join(figures,f);const metadata=await sharp(file).metadata();
    imageInfo[f.replace('.png','')]={...metadata,data:fs.readFileSync(file)};
}
const figureHTML=b=>{
    const image=imageInfo[b.file];
    return `<figure><img style="max-height:${b.height}px" src="data:image/png;base64,${image.data.toString('base64')}" alt="${esc(b.caption)}"><figcaption>${esc(b.caption)}</figcaption></figure>`;
};
const blockHTML=b=>{
    if(b.type==='p')return `<p>${esc(b.text)}</p>`;
    if(b.type==='h2')return `<h2>${esc(b.text)}</h2>`;
    if(b.type==='list')return `<ul>${b.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`;
    if(b.type==='figure')return figureHTML(b);
    return `<table><colgroup>${(b.widths || b.headers.map(()=>100/b.headers.length)).map(w=>`<col style="width:${w}%">`).join('')}</colgroup><thead><tr>${b.headers.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
};
function coverHTML(){
    return `<div class="cover"><img class="logo" src="data:image/png;base64,${imageInfo['ccs-logo'].data.toString('base64')}" alt="CCS logo"><p>${esc(meta.institution)}<br>${esc(meta.college)}</p><h1>${esc(meta.title)}</h1><p>${esc(meta.subtitle)}</p><p class="cover-gap">Submitted in partial fulfillment of the final project requirements for<br>${meta.courses.map(esc).join('<br>')}</p><p class="cover-gap">Prepared by</p>${meta.authors.map(a=>`<p class="author">${esc(a.name)}<br><span>${esc(a.section)}</span></p>`).join('')}<p class="cover-gap">Submitted to<br>${esc(meta.instructor)}</p><p>${esc(meta.submissionDate)}</p></div>`;
}
const tocHTML=()=>`<div class="toc">${pages.slice(3).map((p,i)=>`<div><span>${esc(p.title)}</span><span>${i+1}</span></div>`).join('')}</div>`;
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(meta.title)}</title><style>
@page { size:A4; margin:25.4mm; }
* { box-sizing:border-box; }
body { margin:0; color:#111; font:12pt 'Times New Roman',serif; }
.paper-page { height:245mm; position:relative; break-after:page; padding-bottom:10mm; }
.paper-page:last-child { break-after:auto; }
.page-body { display:flow-root; }
h1 { font-size:14pt; line-height:1.25; margin:0 0 16pt; font-weight:bold; }
h2 { font-size:12pt; line-height:1.25; margin:12pt 0 7pt; font-weight:bold; break-after:avoid; }
p { margin:0 0 8pt; line-height:1.5; text-align:justify; text-indent:.3in; overflow-wrap:anywhere; }
ul { padding-left:19pt; margin:6pt 0 9pt; }
li { padding-left:3pt; margin-bottom:5pt; line-height:1.35; }
table { width:100%; border-collapse:collapse; table-layout:fixed; margin:8pt 0 11pt; font-size:10.5pt; line-height:1.18; }
th,td { border:0.6pt solid #737b84; padding:4pt 5pt; text-align:left; vertical-align:top; overflow-wrap:anywhere; }
th { background:#edf0f3; font-weight:bold; }
tr { break-inside:avoid; }
figure { margin:5pt 0 12pt; text-align:center; break-inside:avoid; }
figure img { width:100%; height:auto; object-fit:contain; }
figcaption { margin-top:7pt; text-align:left; line-height:1.25; font-size:10pt; }
.page-footer { position:absolute; bottom:0; right:0; font-size:10pt; }
.cover { text-align:center; }
.cover p { text-align:center; text-indent:0; line-height:1.4; }
.cover h1 { font-size:16pt; line-height:1.35; margin:22pt 0 14pt; }
.logo { width:68pt; height:68pt; margin-bottom:10pt; }
.cover-gap { margin-top:14pt; }
.cover .author { margin-bottom:8pt; }
.author span { font-size:11pt; }
.toc > div { display:flex; justify-content:space-between; gap:12pt; font-size:11pt; line-height:1.2; padding:2.5pt 0; border-bottom:.4pt dotted #adb5bd; }
.toc > div span:last-child { min-width:20pt; text-align:right; }
.references p { text-align:left; padding-left:.3in; text-indent:-.3in; font-size:10.5pt; line-height:1.2; margin-bottom:9pt; }
</style></head><body>${pages.map((p,i)=>`<section class="paper-page ${p.id==='references'?'references':''}" id="${p.id}" data-page="${i+1}"><div class="page-body">${i===0?coverHTML():`<h1>${esc(p.title)}</h1>`+(p.id==='contents'?tocHTML():p.blocks.map(blockHTML).join(''))}</div>${label(i)?`<footer class="page-footer">${label(i)}</footer>`:''}</section>`).join('')}</body></html>`;
fs.writeFileSync(path.join(out,stem+'.html'),html);

const browser=await chromium.launch({headless:true});
try {
    const page=await browser.newPage({viewport:{width:1000,height:1200},deviceScaleFactor:1});
    await page.setContent(html,{waitUntil:'load'});
    await page.evaluate(()=>document.fonts.ready);
    const metrics=await page.locator('.paper-page').evaluateAll(elements=>elements.map(el=>({
        page:Number(el.getAttribute('data-page')),
        heading:el.querySelector('h1')?.textContent,
        used:el.querySelector('.page-body').getBoundingClientRect().height,
        available:el.clientHeight-parseFloat(getComputedStyle(el).paddingBottom),
        horizontalOverflow:el.querySelector('.page-body').scrollWidth>el.clientWidth+1,
    })));
    const overflowing=metrics.filter(m=>m.used>m.available+1 || m.horizontalOverflow);
    fs.writeFileSync(path.join(out,'layout-validation.json'),JSON.stringify({pages:metrics.length,overflowing,metrics},null,2)+'\n');
    if(overflowing.length)throw new Error('Pages need layout correction: '+JSON.stringify(overflowing));
    await page.pdf({path:path.join(out,stem+'.pdf'),format:'A4',printBackground:true,preferCSSPageSize:true,tagged:true,outline:true});
} finally { await browser.close(); }

const pr=(text,options={})=>new Paragraph({children:[new TextRun({text,font:'Times New Roman',size:24})],spacing:{line:360,after:120},indent:{firstLine:432},alignment:AlignmentType.JUSTIFIED,...options});
const run=(text,size=24,bold=false)=>new TextRun({text,font:'Times New Roman',size,bold});
const border={style:BorderStyle.SINGLE,size:4,color:'737B84'};
const blocksDOCX=blocks=>blocks.flatMap(b=>{
    if(b.type==='p')return [pr(b.text)];
    if(b.type==='h2')return [new Paragraph({text:b.text,heading:HeadingLevel.HEADING_2})];
    if(b.type==='list')return b.items.map(text=>pr(text,{bullet:{level:0},indent:{left:300,hanging:220},spacing:{line:300,after:80},alignment:AlignmentType.LEFT}));
    if(b.type==='figure') {
        const image=imageInfo[b.file];
        let width=600,height=600*image.height/image.width;
        if(height>b.height){width*=b.height/height;height=b.height;}
        return [new Paragraph({children:[new ImageRun({type:'png',data:image.data,transformation:{width,height},altText:{title:b.caption,description:b.caption,name:b.file}})],alignment:AlignmentType.CENTER,keepNext:true,spacing:{after:80}}),pr(b.caption,{indent:{firstLine:0},spacing:{line:260,after:160},alignment:AlignmentType.LEFT,children:[run(b.caption,20)]})];
    }
    const widths=(b.widths || b.headers.map(()=>100/b.headers.length)).map(w=>Math.round(9026*w/100));
    const cell=(text,i,header)=>new TableCell({width:{size:widths[i],type:WidthType.DXA},margins:{top:70,bottom:70,left:90,right:90},shading:header?{fill:'EDF0F3'}:undefined,borders:{top:border,bottom:border,left:border,right:border},children:[new Paragraph({children:[run(text,21,header)],spacing:{line:250,after:0},alignment:AlignmentType.LEFT})]});
    return [new Table({width:{size:9026,type:WidthType.DXA},columnWidths:widths,layout:TableLayoutType.FIXED,rows:[new TableRow({tableHeader:true,cantSplit:true,children:b.headers.map((text,i)=>cell(text,i,true))}),...b.rows.map(row=>new TableRow({cantSplit:true,children:row.map((text,i)=>cell(text,i,false))}))]}),new Paragraph({spacing:{after:20},children:[]})];
});
const cover=[];
cover.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:160},children:[new ImageRun({type:'png',data:imageInfo['ccs-logo'].data,transformation:{width:90,height:90}})]}));
const cp=(text,size=24,bold=false,before=0,after=120)=>new Paragraph({alignment:AlignmentType.CENTER,spacing:{line:320,before,after},children:[run(text,size,bold)]});
cover.push(cp(meta.institution),cp(meta.college),cp(meta.title,32,true,260,160),cp(meta.subtitle),cp('Submitted in partial fulfillment of the final project requirements for',24,false,160));
meta.courses.forEach(c=>cover.push(cp(c)));
cover.push(cp('Prepared by',24,false,140));
meta.authors.forEach(a=>{cover.push(cp(a.name,24,false,0,0));cover.push(cp(a.section,22,false,0,100));});
cover.push(cp('Submitted to',24,false,140,0),cp(meta.instructor),cp(meta.submissionDate));
const pageDOCX=(p)=>p.id==='contents'?[new Paragraph({text:p.title,heading:HeadingLevel.HEADING_1}),...pages.slice(3).map((item,i)=>new Paragraph({tabStops:[{type:TabStopType.RIGHT,position:8950}],spacing:{line:260,after:50},children:[run(item.title+'\t'+(i+1),22)]}))]:p.id==='references'?[new Paragraph({text:p.title,heading:HeadingLevel.HEADING_1}),...p.blocks.map(b=>pr(b.text,{children:[run(b.text,21)],indent:{left:432,hanging:432},spacing:{line:240,after:180},alignment:AlignmentType.LEFT}))]:[new Paragraph({text:p.title,heading:HeadingLevel.HEADING_1}),...blocksDOCX(p.blocks)];
const numberedFooter=new Footer({children:[new Paragraph({alignment:AlignmentType.RIGHT,children:[new TextRun({children:[PageNumber.CURRENT],font:'Times New Roman',size:20})]})]});
const commonPage={size:{width:11906,height:16838},margin:{top:1440,bottom:1440,left:1440,right:1440,header:720,footer:720}};
const section=(selected,numbering)=>({properties:{type:SectionType.NEXT_PAGE,page:{...commonPage,...(numbering?{pageNumbers:numbering}:{})}},headers:{default:new Header({children:[new Paragraph('')]})},footers:{default:numbering?numberedFooter:new Footer({children:[new Paragraph('')]})},children:selected.flatMap((p,i)=>[...(i?[new Paragraph({pageBreakBefore:true,children:[]})]:[]),...pageDOCX(p)])});
const doc=new Document({creator:meta.authors.map(a=>a.name).join('; '),title:meta.title,subject:meta.subtitle,description:'Project paper prepared against the supplied seven-page final-project guide.',styles:{default:{document:{run:{font:'Times New Roman',size:24,color:'111111'},paragraph:{spacing:{line:360,after:120}}}},paragraphStyles:[{id:'Heading1',name:'heading 1',basedOn:'Normal',next:'Normal',quickFormat:true,run:{font:'Times New Roman',size:28,bold:true,color:'111111'},paragraph:{keepNext:true,spacing:{before:0,after:200,line:300}}},{id:'Heading2',name:'heading 2',basedOn:'Normal',next:'Normal',quickFormat:true,run:{font:'Times New Roman',size:24,bold:true,color:'111111'},paragraph:{keepNext:true,spacing:{before:130,after:90,line:280}}}]},sections:[{properties:{page:commonPage},footers:{default:new Footer({children:[new Paragraph('')]})},children:cover},section(pages.slice(1,3),{start:1,formatType:NumberFormat.LOWER_ROMAN}),section(pages.slice(3),{start:1,formatType:NumberFormat.DECIMAL})]});
fs.writeFileSync(path.join(out,stem+'.docx'),await Packer.toBuffer(doc));

const markdownBlock=b=>b.type==='p'?b.text:b.type==='h2'?'### '+b.text:b.type==='list'?b.items.map(i=>'- '+i).join('\n'):b.type==='figure'?`![${b.caption}](figures/${b.file}.png)\n\n${b.caption}`:`| ${b.headers.join(' | ')} |\n| ${b.headers.map(()=> '---').join(' | ')} |\n${b.rows.map(r=>'| '+r.join(' | ')+' |').join('\n')}`;
const md=`# ${meta.title}\n\n${meta.subtitle}\n\n${meta.institution} — ${meta.college}\n\n${meta.authors.map(a=>a.name+' ('+a.section+')').join('; ')}\n\nInstructor: ${meta.instructor}  \nSubmission: ${meta.submissionDate}\n\n`+pages.slice(1).map(p=>`## ${p.title}\n\n${p.id==='contents'?pages.slice(3).map((p,i)=>`${i+1}. ${p.title}`).join('\n'):p.blocks.map(markdownBlock).join('\n\n')}`).join('\n\n');
fs.writeFileSync(path.join(out,stem+'.md'),md+'\n');
fs.writeFileSync(path.join(out,'paper-manifest.json'),JSON.stringify({title:meta.title,guide:'docs/FINAL PROJECT REQUIREMENTS.pdf',guidePages:7,paperPages:pages.length,sourceRevision:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),scope:'Reviewed working copy including local changes; not a claim about the deployed remote.',snapshotDate:meta.snapshotDate,bodyFont:'Times New Roman 12 pt',paper:'A4',margins:'25.4 mm',lineSpacing:'1.5 for body paragraphs',requiredReview:['Author names and sections','Instructor name','Submission date','Instructor approval of departmental service/revenue interpretation','Operational acceptance evidence'],figures:pages.flatMap(p=>p.blocks.filter(b=>b.type==='figure').map(b=>({file:b.file,caption:b.caption}))),sections:pages.map((p,i)=>({physicalPage:i+1,printedPage:label(i),title:p.title}))},null,2)+'\n');
console.log(`Created ${pages.length}-page PDF, editable DOCX and source manuscript in docs/paper.`);
