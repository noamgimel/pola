import fs from 'node:fs/promises';
import sharp from 'sharp';
import opentype from 'opentype.js';
import subset from 'subset-font';
const rd=p=>fs.readFile(p,'utf8'),nm=p=>fs.readFile('node_modules/'+p);
const NAME='פולה'; // השם באתר. משנים כאן בלבד
const CFG=JSON.parse(await rd('config.json')); // פיקסל, וואטסאפ והכתובת החיה. זה הקובץ שעורכים
const{GWARE_FORM_ID:formId='',GWARE_FORM_KEY:formKey=''}=process.env; // מפתח "טופס באתר" בגי וור, מוגדר בוורסל
if(!formId||!formKey)console.warn('⚠️  חסרים GWARE_FORM_ID ו־GWARE_FORM_KEY: הטופס לא ישלח לידים');
if(CFG.pixelId&&!/^\d{8,20}$/.test(CFG.pixelId))throw Error('pixelId צריך להיות מספר בלבד');
if(CFG.whatsapp&&!/^972\d{8,9}$/.test(CFG.whatsapp))throw Error('whatsapp בפורמט 9725XXXXXXXX');
const ORIGIN='https://'+CFG.liveHost,NICHES=JSON.parse(await rd('src/niches.json'));
await fs.rm('dist',{recursive:true,force:true});for(const d of['f','i'])await fs.mkdir('dist/'+d,{recursive:true});

// הדף: עיצוב וקוד נכנסים לתוך הקובץ, בקשה אחת
const css=(await rd('src/style.css')+await rd('src/media.css')).replace(/\n+/g,'\n'),json=x=>JSON.stringify(x).replace(/</g,'\\u003c'),shekel=x=>x.replace(/(\d) ₪/g,'$1\u00a0₪');
const js=(await rd('src/app.js')).replace('__CONFIG__',()=>json({...CFG,formId,formKey})).replace('__NICHES__',()=>shekel(json(NICHES)));
const P=JSON.parse(await rd('src/promise.json')); // נוסח ההבטחה וההחזר. משנים שם, ומתעדכן בכל הדף
const LOGO=(await rd('src/brand/logo.svg')).trim(),POLA='<svg viewBox="0 0 100 100" focusable="false"><use href="#pola"/></svg>'; // הדמות מצוירת פעם אחת בתוך הלוגו
const make=async f=>{const page=shekel((await rd('src/'+f)).replace('/*CSS*/',()=>css).replaceAll('/*ORIGIN*/',ORIGIN).replace('/*JS*/',()=>js).replaceAll('{{NAME}}',NAME).replace('{{LOGO}}',()=>LOGO).replaceAll('{{POLA}}',()=>POLA)
 .replace(/{{P:(\w+)}}/g,(_,k)=>{if(!P[k])throw Error('promise '+k);return P[k]})
 .replace(/<!--PIXEL-->(.*?)<!--\/PIXEL-->/gs,(_,x)=>CFG.pixelId?x:'').replace(/<!--NOPIXEL-->(.*?)<!--\/NOPIXEL-->/gs,(_,x)=>CFG.pixelId?'':x));
 if(/__CONFIG__|__NICHES__|{{|\/\*(CSS|JS|ORIGIN)\*\//.test(page))throw Error('נשאר סימון שלא הוחלף ב־'+f);await fs.writeFile('dist/'+f,page)};
await make('index.html');await make('privacy.html');

// פונטים: רק התווים שהדף צריך
const V='@fontsource-variable/google-sans/files/google-sans-',ascii=Array.from({length:95},(_,i)=>String.fromCharCode(32+i)).join('');
await fs.writeFile('dist/f/he.woff2',await nm(V+'hebrew-wght-normal.woff2'));
await fs.writeFile('dist/f/la.woff2',await subset(await nm(V+'latin-wght-normal.woff2'),ascii+'\u00a0\u00b7\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026',{targetFormat:'woff2'}));
await fs.writeFile('dist/f/sig.woff2',await subset(await nm('@fontsource/gveret-levin/files/gveret-levin-hebrew-400-normal.woff2'),'נועם',{targetFormat:'woff2'}));

// התמונה של נועם
const ph=await fs.readFile('src/noam.avif');
await fs.writeFile('dist/i/noam-928.avif',ph);
await sharp(ph).resize(480).avif({quality:62}).toFile('dist/i/noam-480.avif');
await sharp(ph).jpeg({quality:84,mozjpeg:true}).toFile('dist/i/noam-928.jpg');

// תמונת שיתוף: הטקסט נצייר כקווים, מימין לשמאל
const G='@fontsource/google-sans/files/google-sans-',ab=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length);
const he=opentype.parse(ab(await nm(G+'hebrew-700-normal.woff'))),la=opentype.parse(ab(await nm(G+'latin-700-normal.woff')));
const line=(t,x,y,s,fill)=>{let o='';for(const w of t.match(/\d+|\D/g)){const f=/[\u0590-\u05ff]/.test(w)?he:la;x-=f.getAdvanceWidth(w,s);o+=f.getPath(w,x,y,s).toPathData(1)}return`<path fill="${fill}" d="${o}"/>`};
let t='';for(let i=0;i<120;i++)t+=`<path d="M${i*10+.5} 506v${i%10?(i%5?10:17):24}" stroke="#10231a" stroke-width="1.5"/>`;
const at=(svg,x,y,w,h)=>svg.replace('<svg ',`<svg x="${x}" y="${y}" `).replace(/ width="[\d.]+" height="[\d.]+"/,` width="${w}" height="${h}"`);
const pola=await rd('src/brand/pola.svg'),top=await rd('src/brand/logo-top.svg');
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><path fill="#0b3320" d="M0 0h1200v630H0z"/>${at(pola,60,50,404,404)}${at(top,838,44,286,138)}${line('או שהלקוח חוזר,',1124,292,81,'#fff')}${line('או שהכסף חוזר.',1124,381,81,'#fff')}<path fill="#ffd21f" d="M0 506h1200v124H0z"/>${t}${line('מחזירה לחיים הצעות מחיר שנתקעו',1124,586,35,'#10231a')}</svg>`;
await sharp(Buffer.from(svg)).jpeg({quality:88,mozjpeg:true}).toFile('dist/og.jpg');

// פאביקון ואייקונים לטלפון, קבצים מוכנים
await fs.cp('src/brand/icons','dist',{recursive:true});
for(const f of['index.html','privacy.html','f/he.woff2','f/la.woff2','f/sig.woff2','i/noam-480.avif','i/noam-928.avif','i/noam-928.jpg','og.jpg','favicon.ico','apple-touch-icon.png'])console.log(f,(await fs.stat('dist/'+f)).size);
