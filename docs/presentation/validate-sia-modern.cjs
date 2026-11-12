const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {createRequire} = require('node:module');
const req = createRequire(path.resolve('storage/framework/testing/presentation-tools/package.json'));
const JSZip = req('jszip');
const hash = data => crypto.createHash('sha256').update(data).digest('hex');
(async () => {
  const zip = await JSZip.loadAsync(fs.readFileSync('docs/presentation/MinSU_CCS_SIA_Modern.pptx'));
  const slides = Object.keys(zip.files).filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n));
  if (slides.length !== 18) throw new Error('Expected 18 slides');
  const bulletCounts = {};
  for (const file of slides) {
    const xml = await zip.file(file).async('string');
    bulletCounts[path.basename(file)] = (xml.match(/<a:buChar\b/g) || []).length;
  }
  for (const slide of [2,3,4,5,7,8,9,10,15,16,17,18]) {
    if (!bulletCounts[`slide${slide}.xml`]) throw new Error(`Missing native bullets on slide ${slide}`);
  }
  const mediaHashes = [];
  for (const name of Object.keys(zip.files).filter(n => /^ppt\/media\//.test(n) && !zip.files[n].dir)) mediaHashes.push(hash(await zip.file(name).async('nodebuffer')));
  const screenshots = ['public-desktop.png','public-mobile.png','student-dashboard.png','cms-overview.png'];
  for (const file of screenshots) {
    if (!mediaHashes.includes(hash(fs.readFileSync('docs/presentation/screenshots/'+file)))) throw new Error('Changed screenshot: '+file);
  }
  const validation = {slides:18,nativeBulletCounts:bulletCounts,exactEmbeddedScreenshots:screenshots,authors:['Jeremie Bacay','Harry Olores'],canvaDesign:'DAHat3Q6Qdo',canvaEditUrl:'https://www.canva.com/d/yGKf5h20J-VfETr',review:'All-slide PDF preview reviewed; spacing corrected on crowded slides; selected Canva screenshots and text verified.'};
  fs.writeFileSync('docs/presentation/MinSU_CCS_SIA_Modern_Validation.json',JSON.stringify(validation,null,2)+'\n');
  console.log('Validated 18 slides, native bullets and four unchanged screenshot images.');
})();
