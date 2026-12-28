/* הדמו לשיחה. הכול רץ בדפדפן, ושום פרט לא נשלח לשום מקום.
   הנוסחים הקבועים של פולה זהים לאלה שבסוכן עצמו. שאר התשובות נכתבו לפי ההנחיות שלו. */
(()=>{
const T=__TRADES__,$=x=>document.getElementById(x),F=Object.fromEntries([...$('form').querySelectorAll('[name]')].map(x=>[x.name,x]));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,small=matchMedia('(max-width:900px)');
const CH=['ההצעות','אישור בבוקר','השיחה','אחרי 30 יום','מתחילים'];
const esc=x=>String(x).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const num=x=>+String(x).replace(/[^\d]/g,'')||0,fmt=n=>n.toLocaleString('en-US'),nis=n=>fmt(n)+'\u00a0₪';
const wait=ms=>new Promise(r=>setTimeout(r,calm?0:ms));
const FACE=$('polaface').innerHTML;

/* ---------- תאריכים: לא שישי, לא שבת, לא חג ---------- */
const DAY=864e5,TODAY=new Date(),plus=(d,n)=>new Date(+d+n*DAY);
const heb=new Intl.DateTimeFormat('en-u-ca-hebrew',{day:'numeric',month:'long'});
const holy=d=>{const p=Object.fromEntries(heb.formatToParts(d).map(x=>[x.type,x.value])),n=+p.day,m=p.month;
 return(m==='Elul'&&n===29)||(/^Tish/.test(m)&&(n<3||n===9||n===10||(n>13&&n<24)))||(m==='Nisan'&&n>13&&n<23)||(m==='Sivan'&&(n===5||n===6))};
const free=d=>{while(d.getDay()>4||holy(d))d=plus(d,1);return d};
const dm=d=>d.toLocaleDateString('he-IL',{day:'numeric',month:'long'}),wd=d=>d.toLocaleDateString('he-IL',{weekday:'long'});
const back8=free(plus(TODAY,8)),back60=free(plus(TODAY,61));
const ago=n=>n<21?'לפני שבועיים':n<28?'לפני 3 שבועות':n<46?'לפני חודש':n<76?'לפני חודשיים':n>167?'לפני חצי שנה':`לפני ${Math.round(n/30.5)} חודשים`;

/* ---------- פרטי העסק ---------- */
let S={},now=0;
const trade=()=>T.find(t=>t.trade===F.trade.value)||T[0];
const avgOf=t=>{const a=[t.sum,...t.more.map(m=>m[1])];return Math.round(a.reduce((x,y)=>x+y)/a.length/500)*500};
F.trade.innerHTML=T.map(t=>`<option>${esc(t.trade)}</option>`).join('');
let own={}; // שדות שנערכו ביד, כדי לא לדרוס אותם
const fill=()=>{const t=trade();F.item.value=t.item;F.item.placeholder=t.item||'למשל: דלת כניסה';F.sum.value=fmt(t.sum);F.drop.value=t.drop;F.alt.value=t.alt?fmt(t.alt):'';F.fact.value=t.fact;F.avg.value=fmt(avgOf(t));$('q').textContent=t.q;F.biz.placeholder=t.biz;own={}};
const read=()=>{const t=trade(),sum=num(F.sum.value)||t.sum,drop=F.drop.value.trim(),alt=num(F.alt.value);
 S={t,biz:F.biz.value.trim()||t.biz,owner:F.owner.value.trim(),item:F.item.value.trim()||t.item||'העבודה שביקשתם',sum,age:+F.age.value,drop:drop&&alt&&alt<sum?drop:'',alt,fact:F.fact.value.trim().replace(/\.$/,''),
  n:Math.min(999,Math.max(5,num(F.n.value)||30)),avg:Math.max(500,num(F.avg.value)||avgOf(t))};S.who=S.owner||'בעל העסק';S.x=Math.round(S.sum*.88/500)*500||S.sum};
const keep=['biz','owner','trade','item','sum','age','drop','alt','fact','n','avg'];
const pack=()=>btoa(unescape(encodeURIComponent(JSON.stringify(keep.map(k=>F[k].value))))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unpack=h=>{try{const a=JSON.parse(decodeURIComponent(escape(atob(h.replace(/-/g,'+').replace(/_/g,'/')))));if(!Array.isArray(a)||a.length!==keep.length)return;
 if(T.some(t=>t.trade===a[2]))F.trade.value=a[2];fill();keep.forEach((k,i)=>{if(k!=='trade')F[k].value=String(a[i]).slice(0,90)});if(!F.age.value)F.age.value='61'}catch{}};

/* ---------- הנוסחים הקבועים, כמו בסוכן ---------- */
const to=x=>(/^\d/.test(x)?'ל־':'ל')+x,month=()=>plus(TODAY,-S.age).toLocaleDateString('he-IL',{month:'long'});
const T1=()=>`היי, כאן פולה, העוזרת הדיגיטלית של ${S.biz}. ב${month()} קיבלת מאיתנו הצעה ${to(S.item)}. רציתי לשאול אם זה עדיין על הפרק?`;
const T2=()=>`היי, כאן פולה מ${S.biz}. כתבתי לפני כמה ימים לגבי ההצעה ${to(S.item)}. זה עדיין רלוונטי? אם לא, אפשר לסמן כאן ולא נכתוב שוב.`;
const OLD='עבר זמן מאז ההצעה, אז צריך לעדכן את המחיר, ועוד לא ידוע אם הוא ישתנה.';
const REPLY=[['עדיין רלוונטי','rel'],['כבר לא','no'],['להסיר אותי','rm']];

/* ---------- השיחה: מה פולה עונה, מה הלקוח יכול לענות, ומה מגיע לבעל העסק ----------
   תשובה של לקוח: t מה הוא כותב, go לאן ממשיכים, s איך זה מסוכם לבעל העסק */
const node=(k,seen)=>{const w=S.who,home=S.t.home,
 A={rel:{t:'עדיין רלוונטי',go:'rel'},no:{t:'כבר לא',go:'no'},rm:{t:'להסיר אותי',go:'rm'},
  price:{t:'זה יצא לנו יקר',go:'price',s:'זה יצא להם יקר'},ask:home?{t:'צריכים להתייעץ בבית',go:'consult',s:'צריכים להתייעץ בבית'}:{t:'מחכים לאישור של המנהלת',go:'consult',s:'מחכים לאישור של המנהלת'},
  cheap:{t:'קיבלנו הצעה זולה יותר',go:'cheap',s:'קיבלו הצעה זולה יותר'},q:{t:S.t.q,go:'fact',s:`שאלו: ${S.t.q}`},go:{t:'רוצים להתקדם. מה עושים?',go:'close',s:'רוצים להתקדם'},
  drop:{t:`על ${S.drop} אפשר לוותר`,go:'alt',s:`על ${S.drop} אפשר לוותר`},self:{t:'עדיף שאנחנו נפנה אליכם',go:'soft'}};
 const upto={t:`עד ${nis(S.x)}`,go:'upto',s:`התקציב שכתבו: עד ${nis(S.x)}`};
 switch(k){
 case'start':return{p:T1(),qr:1,why:'ההודעה הראשונה יוצאת בשם העסק, ורק אחרי שאישרתם בבוקר.',o:[A.rel,A.no,A.rm,A.price,{t:'זה רובוט?',go:'bot'},{t:'לא ביקשתי שום הצעה',go:'wrong'},{mute:'הלקוח לא עונה',go:'remind'}]};
 case'rel':return{p:'מעולה, שמחה לשמוע. מה השתנה מאז שקיבלתם את ההצעה, אם בכלל?',why:'שאלה אחת בכל הודעה, כדי שיהיה קל לענות.',o:[A.price,A.ask,A.cheap,A.q,A.go]};
 case'price':return{p:`אני מבינה. ${OLD} מה הכי חשוב לכם שיישאר בהצעה?`,why:'קודם היא מבררת מה חשוב ללקוח. היא לא מורידה מחיר, ולא מבטיחה את המחיר הישן.',o:[...(S.drop?[A.drop]:[]),{t:'הכול חשוב לנו',go:'all',s:'הכול חשוב להם'},{t:'אם תורידו 10% נסגור היום',go:'disc',s:'כתבו: עם 10% פחות נסגור היום'}]};
 case'alt':return{p:`יש אפשרות בלי ${S.drop}, והיא עולה ${nis(S.alt)}. כל השאר נשאר כמו בהצעה. זה מתאים לכם יותר?`,why:'את האפשרות הזאת ואת המחיר שלה אתם אישרתם מראש. פולה לא ממציאה מחירים.',o:[{t:'כן, בואו נדבר',go:'altyes',s:`האפשרות ב־${nis(S.alt)} מתאימה להם`},{t:'נחשוב על זה',go:'consult',s:`חושבים על האפשרות ב־${nis(S.alt)}`},{t:'זה עדיין הרבה',go:'budget',s:`גם ${nis(S.alt)} זה הרבה בשבילם`}]};
 case'altyes':return{p:`איזה יופי. אעביר ל${w} שהאפשרות בלי ${S.drop} מתאימה לכם, ונחזור אליכם כדי להתקדם.`,why:'מכאן זה שלכם. אתם מתקשרים, וכבר יודעים מה הם רוצים.',out:{call:`רוצים להתקדם בלי ${S.drop}`,open:[]}};
 case'all':return{p:'הבנתי, אז לא מורידים כלום. איזה תקציב נוח לכם?',why:S.drop?`הכול חשוב להם, אז פולה לא מציעה לוותר על ${S.drop}.`:'היא לא מתמקחת. היא מבררת איזה תקציב מתאים, כדי שתגיעו מוכנים לשיחה.',o:[upto]};
 case'budget':return{p:'מובן. איזה תקציב כן יתאים לכם?',why:'היא לא ממשיכה להוריד. היא מבררת איזה תקציב מתאים, כדי שתחליטו אתם.',o:[{...upto,t:`עד ${nis(low())}`,s:`התקציב שכתבו: עד ${nis(low())}`,v:low()}]};
 case'upto':{const v=seen.at(-1).v||S.x;return{p:`אעביר ל${w} שכתבתם עד ${nis(v)}, ונחזור אליכם עם תשובה.`,why:'היא לא אמרה כן ולא אמרה לא. על המחיר מחליטים אתם.',out:{call:'מחכים למחיר מעודכן',open:[`מה אפשר לעשות עד ${nis(v)}?`]}}}
 case'disc':return{p:`כל שאלה על הנחה עוברת ל${w}. אעביר שכתבתם שעם 10% פחות תסגרו היום, ונחזור אליכם עם תשובה.`,why:'היא לא הבטיחה הנחה, גם לא ״אולי״. ההחלטה שלכם, ואתם יודעים שמחכים לה.',out:{call:'מוכנים לסגור היום',open:['האם לתת 10% הנחה?']}};
 case'consult':return{p:'הגיוני. חסר לכם מידע שיעזור להחליט?',why:'בלי לחץ. היא בודקת אם חסר משהו, ואז קובעת מתי לחזור.',o:[{t:'לא, הכול ברור',go:'date'},...(seen.some(x=>x.go==='fact')?[]:[{...A.q,go:S.fact?'factd':'nofact'}])]};
 case'date':return{p:`אז נחזור אליכם ב${wd(back8)}, ${dm(back8)}. מתאים?`,why:'תאריך אחד ברור, במקום ״נדבר״. לא בשבת ולא בחג.',o:[{t:'כן, מתאים',go:'set'},A.self]};
 case'factd':return{p:`${S.fact}. נחזור אליכם ב${wd(back8)}, ${dm(back8)}. מתאים?`,why:'את התשובה הזאת אתם אישרתם מראש. כשפולה לא יודעת, היא לא מנחשת.',o:[{t:'כן, מתאים',go:'set'},A.self]};
 case'set':return{p:`מעולה, נדבר ב${wd(back8)}, ${dm(back8)}.`,why:`אתם לא צריכים לזכור כלום. ב־${dm(back8)} בבוקר תקבלו תזכורת עם כל מה שנאמר.`,out:{date:back8}};
 case'later':return{p:`מובן. לחזור אליכם ב${wd(back60)}, ${dm(back60)}?`,why:'הלקוח נתן רמז לזמן, ופולה הופכת אותו לתאריך.',o:[{t:'כן, מתאים',go:'set2'},A.self]};
 case'set2':return{p:`מעולה, נדבר ב${wd(back60)}, ${dm(back60)}.`,why:`אתם לא צריכים לזכור כלום. ב־${dm(back60)} בבוקר תקבלו תזכורת עם כל מה שנאמר.`,out:{date:back60}};
 case'cheap':return{p:`טוב שבדקתם. ${OLD} מה יכריע אצלכם?`,why:'היא לא מתווכחת עם ההצעה השנייה. היא מבררת מה חשוב ללקוח.',o:[...(S.drop?[{...A.drop,t:`המחיר. על ${S.drop} אפשר לוותר`,s:`מה שיכריע: המחיר. על ${S.drop} אפשר לוותר`}]:[{t:'המחיר',go:'budget',s:'מה שיכריע: המחיר'}]),{t:'שהעבודה תהיה טובה',go:'trust',s:'מה שיכריע: שהעבודה תהיה טובה'},{t:'האמת, כבר סגרנו איתם',go:'chose'}]};
 case'trust':return{p:`זה באמת חשוב. אעביר את זה ל${w}, ונחזור אליכם עם הצעה מעודכנת.`,why:'אתם מתקשרים כשאתם כבר יודעים שלא רק המחיר חשוב להם.',out:{call:'מחכים להצעה מעודכנת',open:['מה המחיר היום?']}};
 case'close':return{p:`איזה יופי! עבר זמן מאז ההצעה, אז צריך לעדכן את המחיר. אעביר ל${w} שאתם רוצים להתקדם, ונחזור אליכם עם הצעה מעודכנת.`,why:'גם כשהלקוח רוצה לסגור, פולה לא מתחייבת על המחיר הישן.',out:{call:'רוצים להתקדם',open:['מה המחיר היום?']}};
 case'fact':return S.fact?{p:`${S.fact}. יש עוד משהו שחשוב לכם לדעת?`,why:'את התשובה הזאת אתם אישרתם מראש. כשפולה לא יודעת, היא לא מנחשת.',o:[{t:'אפשר לחלק לתשלומים?',go:'pay',s:'שאלו אם אפשר לחלק לתשלומים'},A.price,A.ask,A.go]}:node('nofact',seen);
 case'nofact':return{p:`אעביר את השאלה ל${w}, ונחזור אליכם עם תשובה.`,why:'את התשובה הזאת עוד לא נתתם לפולה, אז היא לא מנחשת. היא מעבירה אליכם.',out:{call:'מחכים לתשובה',open:[S.t.q]}};
 case'pay':return{p:`תנאי התשלום נקבעים מול ${w}. אעביר את השאלה, ונחזור אליכם עם תשובה.`,why:'אין לפולה תשובה מאושרת על תשלומים, אז היא לא מנחשת. היא מעבירה אליכם.',out:{call:'מחכים לתשובה',open:['אפשר לחלק לתשלומים?']}};
 case'bot':return{p:`כן, אני העוזרת הדיגיטלית של ${S.biz}. אפשר גם לדבר ישירות עם ${w}. ההצעה עדיין רלוונטית מבחינתכם?`,why:'היא לא מתחזה לבן אדם. מי שרוצה לדבר איתכם, עובר אליכם.',o:[{t:'עדיף לדבר עם בן אדם',go:'human',s:'ביקשו לדבר עם בן אדם'},{t:'כן, עדיין רלוונטית',go:'rel'},{t:'לא, כבר לא',go:'no'}]};
 case'human':return{p:`אין בעיה. אעביר ל${w}, ונחזור אליכם.`,why:'בלי עוד שאלות. ביקשו בן אדם, מקבלים בן אדם.',out:{call:'רוצים לדבר איתכם',open:[]}};
 case'no':return{p:'תודה על העדכון. אפשר לשאול מה הכריע? אם לא מתאים לענות, הכול בסדר.',why:'היא לא מתווכחת ולא משכנעת. רק מבררת מה הכריע, כדי שתדעו.',o:[{t:'סגרנו עם מישהו אחר, היה זול יותר',go:'chose'},{t:'דחינו את זה בחודשיים',go:'later',s:'דחו את זה בחודשיים'},{t:'לא משנה, תודה',go:'soft'}]};
 case'chose':return{p:'תודה שכתבתם, זה עוזר לנו לדעת. בהצלחה!',why:'אתם כבר לא מחכים להם, ואתם יודעים למה.',out:{stop:'סגרו עם מישהו אחר, בגלל המחיר',st:'no'}};
 case'soft':return{p:'אין בעיה בכלל, לא נכתוב לך יותר. אם זה יחזור להיות רלוונטי, אנחנו כאן 🙂',why:'היא הבינה את הרמז והפסיקה. עדיף לוותר על לקוח מאשר להציק לו.',out:{stop:'ביקשו שלא נכתוב להם יותר',st:'out'}};
 case'rm':return{p:'הורדתי אותך מהרשימה. לא נכתוב לך שוב.',why:'ההסרה מיידית. פולה לא תכתוב להם שוב בשם העסק.',out:{stop:'ביקשו הסרה',st:'out'}};
 case'wrong':return{p:`סליחה על הטעות, כאן פולה מ${S.biz}. ההודעה הגיעה למספר הלא נכון, ולא נכתוב לכאן שוב.`,why:'קורה שמספר עובר לאדם אחר. התנצלות אחת, והמספר יורד מהרשימה.',out:{stop:'המספר לא נכון',st:'out'}};
 case'remind':return{day:'אחרי ארבעה ימי עבודה',p:T2(),qr:1,why:'תזכורת אחת, וזהו.',o:[A.rel,A.no,A.rm,{mute:'עדיין לא עונה',go:'silent'}]};
 case'silent':return{day:'לא נשלחה עוד הודעה',why:'שתי הודעות בלי תשובה, ופולה מפסיקה. לא מציקים לאף אחד.',out:{stop:'לא ענו',st:''}};
 }};
const low=()=>Math.round((S.alt||S.sum)*.88/500)*500||S.alt;

/* ---------- טלפון ---------- */
const BAR=t=>`<div class="bar" aria-hidden="true"><span>${t}</span><i></i><svg viewBox="0 0 46 12" width="46" height="12"><path fill="currentColor" d="M0 8h2.4v4H0zM3.8 5.5h2.4V12H3.8zM7.6 3H10v9H7.6zM11.4 0h2.4v12h-2.4z"/><rect x="20.6" y=".6" width="21.8" height="10.8" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="22.4" y="2.4" width="15" height="7.2" rx="1.6" fill="currentColor"/><path fill="currentColor" d="M43.6 4h1.6v4h-1.6z"/></svg></div>`;
const WHO=()=>`<div class="who">${FACE}<span><b>${esc(S.biz)}</b><small>פולה, העוזרת הדיגיטלית</small></span></div>`;
const chat=(el,time,html)=>{el.innerHTML=`<div class="scr">${BAR(time)}${WHO()}<div class="chat" tabindex="0" role="region" aria-label="השיחה">${html}</div></div>`;const c=el.querySelector('.chat');c.scrollTop=c.scrollHeight;return c};
const qr=live=>`<div class="qr">${REPLY.map(([t,g])=>live?`<button type="button" data-go="${g}">${t}</button>`:`<span>${t}</span>`).join('')}</div>`;
const lock=(el,when,h,html='')=>{el.innerHTML=`<div class="scr lock">${BAR('')}<div class="clock">${wd(when)}, ${dm(when)}<b>${h}</b></div>${html}</div>`};
const PUSH=(b,t)=>`<button type="button" class="push pop">${FACE}<span><b>${b}</b>${esc(t)}</span></button>`;

/* ---------- קיר ההצעות ---------- */
const NAMES=['אורית ב.','שלומי ר.','מיטל א.','דורון ק.','רמי ל.','שירה מ.','אבי ש.','ליאת ג.','גיא נ.','הילה ד.','משה ח.','רותם ס.','יניב צ.','נורית פ.','עופר ט.','קרן י.','אלון ז.','סיגל ה.','רועי מ.','תמי ב.','ארז כ.','ענת ר.','חיים ל.','יעל ש.','ניר א.','מאיה ג.','דני ו.','אסנת ק.','צחי נ.'];
const RESULT=['','alive','','no','','date','','no','','','alive','','no','','date','','','no','','out','','','no','','date','','','out',''];
const jit=i=>{const x=Math.sin((i+1)*12.9898)*43758.5453;return .74+.56*(x-Math.floor(x))};
let slips=[];
const build=()=>{const k=Math.min(30,S.n),m=S.t.more.length?S.t.more:[.55,1.3,.8,1.6,.65].map(f=>[S.item,S.sum*f]);
 const o=Array.from({length:k-1},(_,i)=>({name:NAMES[i],item:m[(i*3+Math.floor(i/5))%m.length][0],raw:m[(i*3+Math.floor(i/5))%m.length][1]*jit(i),age:Math.round(16+i*(158/Math.max(1,k-2))),st:RESULT[i]}));
 const f=Math.max(.05,(k*S.avg-S.sum)/o.reduce((a,x)=>a+x.raw,0));o.forEach(x=>x.sum=Math.max(500,Math.round(x.raw*f/100)*100));
 slips=[...o,{name:S.t.cust,item:S.item,sum:S.sum,age:S.age,me:1}].sort((a,b)=>a.age-b.age||(a.me?-1:1));
 S.total=S.n>30?S.n*S.avg:slips.reduce((a,x)=>a+x.sum,0)};
const wall=(el,last)=>{el.innerHTML=slips.map((s,i)=>{const r=s.me?mine():s.st;return`<div class="slip ${last?r:s.me?'me':''}" role="listitem" style="--i:${i}"><b>${nis(s.sum)}</b><span>${esc(s.item)}</span><em>${esc(s.name)}</em><small>${last?LABEL[r]:ago(s.age)}</small></div>`}).join('')+(last?'':`<div class="slip more" role="listitem">ועוד ${Math.max(0,slips.length-11)} הצעות</div>`);
 if(!last&&slips.length<12)el.lastChild.remove();el.classList.remove('run');void el.offsetWidth;el.classList.add('run')};
const LABEL={alive:'חזרו לחיים',date:'נקבע תאריך',no:'סגרו עם אחר',out:'לא לפנות',"":'לא ענו'};
const mine=()=>{const o=path.length&&path.at(-1).n.out;return!o?'':o.call?'alive':o.date?'date':o.st};

/* ---------- אישור בבוקר ---------- */
let am=0;
const morning=step=>{am=step;const el=$('ph2'),i=slips.findIndex(s=>s.me),rows=[...slips.slice(i,i+5),...slips.slice(Math.max(0,i-5),i).reverse()].slice(0,Math.min(5,slips.length));
 if(!step){const c=chat(el,'08:30',`<p class="day">היום</p><p class="m pop">בוקר טוב${S.owner?' '+esc(S.owner):''}. הרשימה של פולה להיום מוכנה. מספר הלקוחות שמחכים לאישור שלך: ${rows.length}.</p><div class="qr pop"><button type="button" id="openlist">לפתוח את הרשימה</button></div>`);c.querySelector('#openlist').onclick=()=>morning(1);return}
 el.innerHTML=`<div class="scr">${BAR('08:31')}<div class="page"><h2>למי לכתוב היום?</h2><small>מי שלא יורד מהרשימה, יקבל היום הודעה</small><ul class="names">${rows.map(s=>`<li><span><b>${esc(s.name)}</b><small>${esc(s.item)}, ${ago(s.age)}</small></span>${s.me?'<em>הדוגמה שלנו</em>':`<button type="button" aria-pressed="false" aria-label="${esc(s.name)}, כבר נסגר">כבר נסגר</button>`}</li>`).join('')}</ul><button type="button" class="do"></button></div></div>`;
 const go=el.querySelector('.do'),left=()=>rows.length-el.querySelectorAll('.off').length,say=()=>go.textContent=left()===1?'לאשר הודעה אחת':`לאשר ${left()} הודעות`;say();
 el.querySelectorAll('.names button').forEach(b=>b.onclick=()=>{const on=b.closest('li').classList.toggle('off');b.setAttribute('aria-pressed',on);b.textContent=on?'להחזיר':'כבר נסגר';say()});
 go.onclick=()=>{am=2;el.querySelectorAll('.names button').forEach(b=>b.remove());go.disabled=true;go.textContent='אושר. ההודעות יוצאות מ־10:00'};
 if(step===2)go.click();if(small.matches)el.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})};

/* ---------- השיחה ---------- */
let path=[],run=0;const YOU='עכשיו אתם הלקוח';
const clockAt=n=>`10:${String(12+n*2).padStart(2,'0')}`;
const line=(st,i,live)=>(st.t?`<p class="m c">${esc(st.t)}</p>`:'')+(st.n.day?`<p class="day">${st.n.day}</p>`:'')+(st.n.p?`<p class="m">${esc(st.n.p)}</p>`:'')+(st.n.qr&&st.n.p?qr(live):'');
const draw=(upto=path.length)=>chat($('phc'),clockAt(path.length-1),'<p class="day">היום</p>'+path.slice(0,upto).map((s,i)=>line(s,i,i===path.length-1)).join(''));
const options=()=>{const n=path.at(-1).n,box=$('opts'),had=box.contains(document.activeElement);$('h3').textContent=!n.out?YOU:n.out.call?'הלקוח מחכה לטלפון שלכם':n.out.date?'פולה תזכיר לכם לחזור':n.out.st==='no'?'עכשיו אתם יודעים למה':'פולה מפסיקה לכתוב';$('ask').textContent=n.o?'מה עונים לפולה?':'אפשר לבדוק גם תשובות אחרות.';
 box.innerHTML=n.o?n.o.map((o,i)=>`<button type="button" class="${o.mute?'mute':''}" data-i="${i}">${esc(o.mute||o.t)}</button>`).join(''):'<button type="button" class="again" data-again>להתחיל מחדש</button><button type="button" class="mute" data-undo>לחזור צעד אחד</button>';
 $('why').textContent=n.why||'';if(had)box.querySelector('button').focus({preventScroll:true})};
const ownerPhone=async(id,quick)=>{const n=path.at(-1).n,o=n.out,el=$('pho'),side=el.parentElement,time=clockAt(path.length-1);
 side.toggleAttribute('data-quiet',!o||!!o.stop);
 if(!o||o.stop){lock(el,TODAY,time,`<p class="quiet">${o?`אין התראה, כי אין לכם מה לעשות.<br>בדוח יופיע: ${esc(o.stop)}.`:'שקט. תקבלו התראה רק כשיש לכם מה לעשות.'}</p>`);return}
 const when=o.date||TODAY,h=o.date?'08:30':time,said=path.map(x=>x.s).filter(Boolean);
 if(!quick){lock(el,when,h);await wait(o.date?1100:700);if(id!==run)return}
 lock(el,when,h,PUSH('פולה',o.date?`היום חוזרים ל${S.t.cust}. כל הפרטים בפנים.`:`יש לקוח שמחכה לשיחה לגבי ${S.item}. כל הפרטים בפנים.`));
 if(small.matches&&!quick)side.scrollIntoView({block:'end',behavior:calm?'auto':'smooth'});
 const open=()=>{el.innerHTML=`<div class="scr">${BAR(h)}<div class="page pop"><span class="tagz">${o.date?'לחזור היום':'להתקשר עכשיו'}</span><h2>${esc(S.t.cust)}</h2><small>${esc(S.item)}, ההצעה הייתה ${nis(S.sum)}</small><dl>${o.call?`<div><dt>איפה זה עומד</dt><dd>${esc(o.call)}</dd></div>`:'<div><dt>איפה זה עומד</dt><dd>ביקשו שתחזרו היום</dd></div>'}${said.length?`<div><dt>מה הלקוח אמר</dt><dd><ul>${said.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></dd></div>`:''}${(o.open||[]).length?`<div><dt>מחכה לתשובה שלכם</dt><dd>${o.open.map(esc).join('<br>')}</dd></div>`:''}</dl><button type="button" class="do" aria-disabled="true">להתקשר</button><div class="marks"><span>דיברתי</span><span>נסגר</span><span>לא נסגר</span></div></div></div>`;if(small.matches&&!quick)side.scrollIntoView({block:'end',behavior:calm?'auto':'smooth'})};
 el.querySelector('.push').onclick=()=>{run++;open()};
 if(quick)return open();await wait(2300);if(id===run)open()};
const step=async(o,k)=>{const id=++run,seen=[...path,o||{}],n=node(k,seen);if(small.matches)scrollTo({top:0,behavior:calm?'auto':'smooth'});path.push({...(o||{}),n});
 $('opts').innerHTML='';$('h3').textContent=YOU;$('ask').textContent=o?'פולה כותבת…':'פולה כותבת ללקוח…';$('why').textContent='';
 const c=draw(path.length-1);c.querySelectorAll('.qr button').forEach(b=>b.disabled=true);
 const add=h=>{c.insertAdjacentHTML('beforeend',h);c.scrollTop=c.scrollHeight};
 lock($('pho'),TODAY,clockAt(path.length-1),'<p class="quiet">שקט. תקבלו התראה רק כשיש לכם מה לעשות.</p>');$('pho').parentElement.toggleAttribute('data-quiet',true);
 if(o&&o.t)add(`<p class="m c pop">${esc(o.t)}</p>`);
 if(n.day){await wait(450);if(id!==run)return;add(`<p class="day pop">${n.day}</p>`)}
 if(n.p){await wait(550);if(id!==run)return;add('<p class="m dots" aria-hidden="true"><i></i><i style="--i:1"></i><i style="--i:2"></i></p>');await wait(Math.min(1700,600+n.p.length*9));if(id!==run)return}
 draw().lastElementChild.classList.add('pop');options();ownerPhone(id)};
const pick=o=>step(o,o.go),restart=()=>{path=[];step(null,'start')};
$('opts').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if('again'in b.dataset)return restart();
 if('undo'in b.dataset){path.pop();const id=++run;draw();options();ownerPhone(id,1);return}
 pick(path.at(-1).n.o[b.dataset.i])};
$('phc').onclick=e=>{const b=e.target.closest('[data-go]');if(b&&!b.disabled){const o=path.at(-1).n.o.find(x=>x.go===b.dataset.go);if(o)pick(o)}};

/* ---------- אחרי 30 יום ---------- */
const report=()=>{wall($('wall4'),1);const c={alive:0,date:0,no:0,out:0,'':0};let m=0;slips.forEach(s=>{const r=s.me?mine():s.st;c[r]++;if(r==='alive')m+=s.sum});
 $('alive').textContent=c.alive===1?'הצעה אחת חזרה לחיים':`${c.alive} הצעות חזרו לחיים`;$('money').textContent=`בשווי ${nis(m)}`;
 $('sum').innerHTML=[['alive','ביקשו שיחה, פגישה או הצעה מעודכנת'],['date','ביקשו שתחזרו בתאריך אחר'],['no','סגרו עם מישהו אחר'],['out','ביקשו לא לפנות, או מספר לא נכון'],['','לא ענו']].filter(([k])=>c[k]).map(([k,t])=>`<li class="${k}"><i></i>${t}<b>${c[k]}</b></li>`).join('');
 $('honest').textContent='זאת דוגמה, לא תחזית. רוב הלקוחות לא יענו. '+(slips.length<30?`כשיש פחות מ־30 הצעות, קובעים יחד יעד לפני שמתחילים.`:'ההתחייבות: לפחות 2 מתוך 30 חוזרות לחיים, או שתקבלו את כל הכסף בחזרה.')};

/* ---------- מעבר בין תחנות ---------- */
const tape=$('tape');tape.querySelector('ol').innerHTML=CH.map((c,i)=>`<li><button type="button" data-to="${i+1}" aria-label="${c}"><span>${c}</span></button></li>`).join('');
const go=(k,focus=1)=>{if(k&&!now){read();build();path=[];am=0;try{history.replaceState(null,'','#'+pack())}catch{}}
 if(k===3&&!path.length)setTimeout(()=>now===3&&!path.length&&restart(),calm?0:350);
 now=k;document.body.dataset.now=k;document.querySelectorAll('.ch').forEach(s=>s.hidden=+s.dataset.ch!==k);
 tape.style.setProperty('--k',k);tape.style.setProperty('--hook',k?1:0);tape.querySelectorAll('li').forEach((l,i)=>{l.classList.toggle('on',i<k);i===k-1?l.setAttribute('aria-current','step'):l.removeAttribute('aria-current')});
 $('edit').hidden=!k;$('back').disabled=!k;
 if(k===0)preview();
 if(k===1){$('total').textContent=nis(S.total>1e5?Math.round(S.total/1e3)*1e3:S.total);$('open').textContent=`מחכים ב־${fmt(S.n)} הצעות שאף אחד לא ענה עליהן`;$('first').textContent=S.n>30?'פולה מתחילה מ־30 ההצעות החדשות ביותר.':'פולה מתחילה מההצעות החדשות.';wall($('wall1'))}
 if(k===2)morning(am);
 if(k===3&&path.length){const id=++run;draw();options();ownerPhone(id,1)}
 if(k===4)report();
 if(k===5)$('copied').textContent='';
 scrollTo(0,0);if(focus)$('h'+k).focus({preventScroll:true})};
const next=()=>{if(now===2&&am<2)return morning(am+1);if(now&&now<5)go(now+1)},prev=()=>{if(now)go(now-1)};
const preview=()=>{read();chat($('ph0'),'10:12',`<p class="day">היום</p><p class="m">${esc(T1())}</p>${qr(0)}`)};
$('next').onclick=next;$('back').onclick=prev;$('home').onclick=$('edit').onclick=()=>go(0);
tape.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(!now&&!check())return;go(+b.dataset.to)};
addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||/INPUT|SELECT/.test(e.target.tagName))return;const k=e.key;if(k==='ArrowLeft'||k==='PageDown'){e.preventDefault();next()}if(k==='ArrowRight'||k==='PageUp'){e.preventDefault();prev()}});

/* ---------- הטופס ---------- */
const check=()=>{const bad=!F.item.value.trim();F.item.setAttribute('aria-invalid',bad);$('err').textContent=bad?'כתבו מה הצעתם, ואז ממשיכים.':'';if(bad)F.item.focus();return!bad};
F.trade.onchange=()=>{fill();preview()};
$('form').addEventListener('input',e=>{const n=e.target.name;if(n==='trade')return;own[n]=1;
 if(n==='item'){if(!own.drop){F.drop.value='';F.alt.value=''}F.item.removeAttribute('aria-invalid');$('err').textContent=''}
 if((n==='sum'||n==='drop')&&!own.alt&&F.drop.value.trim()){const t=trade(),r=t.alt?t.alt/t.sum:.82;F.alt.value=fmt(Math.round(num(F.sum.value)*r/500)*500)}
 if(n==='sum'&&!own.avg){const t=trade();F.avg.value=fmt(Math.max(500,Math.round(num(F.sum.value)*avgOf(t)/t.sum/500)*500))}
 preview()});
['sum','alt','avg','n'].forEach(k=>F[k].addEventListener('blur',()=>{const v=num(F[k].value);if(v)F[k].value=fmt(v)}));
$('form').onsubmit=e=>{e.preventDefault();if(check())go(1)};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('copied').textContent='הקישור הועתק. הוא נפתח עם הפרטים של העסק הזה.'}catch{$('copied').textContent='לא הצלחתי להעתיק. אפשר להעתיק את הכתובת משורת הדפדפן.'}};
if(document.body.hasAttribute('data-nolink'))$('copy').hidden=true;
F.n.value='30';fill();if(location.hash.length>9)unpack(location.hash.slice(1));go(0,0);
})();
