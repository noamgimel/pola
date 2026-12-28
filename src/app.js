/* ההגדרות נכנסות בבנייה: config.json, ומפתח הטופס ממשתני הסביבה בוורסל */
const CONFIG=__CONFIG__;
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],nis=n=>n.toLocaleString('en-US')+' ₪',Q=new URLSearchParams(location.search);

/* מצב בדיקה: ‎?test=1 נשמר במכשיר, ‎?test=0 מכבה. בכל כתובת שאינה האתר החי הוא דלוק מראש.
   הפיקסל לא נטען בכלל, והליד מגיע לגי וור מסומן כבדיקה ולא נספר */
const TEST=(()=>{const q=Q.get('test');let v=/^[01]$/.test(q)?q:null;try{if(v)localStorage.setItem('pola_test',v);else v=localStorage.getItem('pola_test')}catch{}return v?v==='1':location.hostname!==CONFIG.liveHost})();
if(TEST){const b=document.createElement('p');b.className='testing';b.textContent='מצב בדיקה, בלי פיקסל';document.body.append(b)}

/* פיקסל מטא. שולחים רק את האירועים שכתובים כאן, ואף פעם לא שם או טלפון */
if(CONFIG.pixelId&&!TEST){!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('set','autoConfig',false,CONFIG.pixelId);fbq('init',CONFIG.pixelId);fbq('track','PageView')}
const ev=(n,p={})=>{(window.dataLayer=window.dataLayer||[]).push({event:n,...p});if(window.fbq)fbq('trackCustom',n,p)};

/* מאיפה הגיע: באותם ערכים שגי וור מכירה */
const from=(()=>{const o={};for(const k of['utm_source','utm_medium','utm_campaign','utm_content','utm_term'])if(Q.get(k))o[k]=Q.get(k);const fb=Q.get('fbclid')||'',u=o.utm_source||'';let h='';try{h=document.referrer?new URL(document.referrer).hostname.replace(/^www\./,''):''}catch{}if(h===location.hostname)h='';
 const[a,b]=TEST?['test','בדיקה']:/^(fb|ig|meta)$|facebook|instagram/i.test(u)?['meta_ad','קמפיין מטא']:u?['utm','קמפיין: '+u]:fb||/(^|\.)(facebook\.com|instagram\.com|fb\.com|fb\.me)$/i.test(h)?['meta','פייסבוק / אינסטגרם']:h?['referral','הפניה: '+h]:['direct','ישיר'];
 return{utm_source:'direct',...o,traffic_source:a,traffic_source_label:'פולה · '+b, // כך מבדילים בגי וור בין פולה למשפכים אחרים
 is_test:TEST,...(fb&&{fbclid:fb}),...(h&&{referrer_host:h})}})();

/* גלילה. בספארי הגלילה המובנית נגמרת אחרי חמישית שנייה ונראית כמו קפיצה, לכן התנועה כאן שלנו.
   מי שביטל תנועה במכשיר מקבל מעבר עדין בלי תזוזה, ומי שנוגע במסך באמצע עוצר אותה */
const calm=matchMedia('(prefers-reduced-motion:reduce)'),ease=t=>t<.5?4*t*t*t:1-Math.pow(2-2*t,3)/2;let roll=0;
const run=(ms,step,done)=>{const t0=performance.now();let id=0;const f=now=>{const t=Math.min(1,Math.max(0,now-t0)/ms);step(ease(t));if(t<1)id=roll=requestAnimationFrame(f);else done&&done()};id=roll=requestAnimationFrame(f)};
const halt=()=>cancelAnimationFrame(roll);for(const e of['wheel','touchstart','keydown'])addEventListener(e,halt,{passive:true});
const glide=(to,done)=>{halt();const a=scrollY,y=()=>Math.max(0,Math.min(to(),document.documentElement.scrollHeight-innerHeight)),d=Math.abs(y()-a);if(d<2)return done&&done();
 if(calm.matches){const m=$('#main'),out=m.animate([{opacity:1},{opacity:0}],{duration:130,fill:'forwards'});out.onfinish=()=>{scrollTo(0,y());out.cancel();m.animate([{opacity:0},{opacity:1}],{duration:240});done&&done()};return}
 run(Math.min(1400,420+9*Math.sqrt(d)),k=>scrollTo(0,a+(y()-a)*k),done)};
const spot=e=>{const c=getComputedStyle(e),p=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0;return()=>e.getBoundingClientRect().top+scrollY-p-(parseFloat(c.scrollMarginTop)||0)};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.classList.contains('skip')||e.metaKey||e.ctrlKey||e.shiftKey)return;const h=a.getAttribute('href'),t=h==='#top'?null:$(h);if(!t&&h!=='#top')return;e.preventDefault();a.closest('dialog')?.close();
 glide(t?spot(t):()=>0,()=>{if(!t)return history.replaceState(null,'',location.pathname+location.search);history.pushState(null,'',h);const f=t.querySelector('h2')||t;f.tabIndex=-1;f.focus({preventScroll:true})})});
// בטלפון: אם מה שנפתח נמצא מתחת למסך, גוללים אליו
const reveal=e=>{if(innerWidth>900)return;const n=$('.nav').getBoundingClientRect().bottom,t=e.getBoundingClientRect().top;if(t<n||t>innerHeight*.4)glide(()=>e.getBoundingClientRect().top+scrollY-Math.max(0,$('.nav').getBoundingClientRect().bottom)-12)};
// הכפתור שנבחר עובר לאמצע השורה הנגללת
const center=b=>{const p=b.parentNode;if(p.scrollWidth<=p.clientWidth+1)return;const r=b.getBoundingClientRect(),q=p.getBoundingClientRect();p.scrollBy({left:r.left+r.width/2-q.left-q.width/2,behavior:calm.matches?'auto':'smooth'})};

/* הדגמה: מה דני עונה, איך פולה מקדמת, ומה מגיע לבעל העסק */
const perg=(c,l,x='')=>`<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${l}"><path fill="#dcebf3" d="M0 0h120v90H0z"/><path fill="#f7f4ec" d="M0 18h46v52H0z"/><path fill="#9fb7c4" d="M10 34h22v36H10z"/><path fill="#7fae6f" d="M0 70h120v20H0z"/><path fill="#d9cfbd" d="M34 70h78l8 12H26z"/><g fill="${c}"><path d="M40 24h74v5H40z"/><path d="M104 29h5v46h-5zM44 29h4v41h-4z"/>${[0,1,2,3,4,5,6,7,8].map(i=>`<path d="M${43+i*8} 18h3.5v7h-3.5z"/>`).join('')}</g><path fill="#5d4a3a" d="M62 58h30v3H62zM66 61h2.5v13H66zM86 61h2.5v13H86z"/><path fill="#fefefd" d="M56 63h7v3h-7zM92 63h7v3h-7zM57 66h1.5v8H57zM61 66h1.5v8H61zM93 66h1.5v8H93zM97 66h1.5v8H97z"/>${x}</svg>`;
const WOOD=[['אגוז','#6b4327'],['אלון','#b98a52'],['טיק','#97602f']],pics=`<span class="pics">${WOOD.map(w=>`<span>${perg(w[1],'פרגולה בגוון '+w[0])}${w[0]}</span>`).join('')}</span>`;
const vid=`<span class="vid">${perg('#97602f','סרטון של לקוחות מרוצים ליד הפרגולה שלהם','<circle cx="81" cy="48" r="4.5" fill="#c98f6b"/><path fill="#0c7a41" d="M75 53h12v13H75z"/><circle cx="95" cy="47" r="4.5" fill="#e0ab86"/><path fill="#ffd21f" d="M89 52h12v14H89z"/>')}<i aria-hidden="true"></i><small>0:42</small></span>`;
const BY='<i class="by">פולה</i>',OPEN='היי דני, כאן פולה, העוזרת הדיגיטלית של <mark>שם העסק</mark>. איפה זה עומד עם הפרגולה?<span class="d"> להסרה אפשר לכתוב ״הסר״.</span>';
const DEMO=[
['קצת יקר לי',['קצת יקר לי.','מבינה. מה הכי חשוב לך להשאיר בפרגולה, ועל מה אפשר לוותר?','המראה של העץ. קיוויתי להישאר מתחת ל־28 אלף','יש אלומיניום בגוון עץ ב־27,000 ₪. ככה זה נראה:'+`<span class="pics one"><span>${perg('#a8784c','פרגולה מאלומיניום בגוון עץ')}אלומיניום בגוון עץ</span></span>`,'בדיוק כזה! תתקשרו אליי אחרי ארבע'],'דני מחכה לשיחה',[['להתקשר','היום, אחרי 16:00'],['רוצה','אלומיניום, 27,000 ₪'],['ההצעה המקורית','32,000 ₪']],'פולה שאלה מה חשוב לו, והציעה אפשרות שאישרתם לה מראש.'],
['צריך להתייעץ בבית',['אני צריך להתייעץ בבית.','ברור. מה יעזור לכם להחליט יחד, תמונות או פירוט של מה שכלול?','פירוט. שאלו אותי אם זה כולל תאורה','כן. תאורה, צביעה והתקנה, הכול בתוך המחיר. אפשר להעביר את ההודעה הזאת הביתה.','מעולה, נשב על זה בשבת','מתאים שאכתוב לך ביום ראשון?','כן'],'לחזור לדני ביום ראשון',[['מה עצר אותו','לא היה ברור מה כלול'],['נשלח','פירוט מלא'],['ביום ראשון','פולה כותבת לו']],'אתם לא צריכים לזכור. פולה זוכרת.'],
['יש עוד צבעים?',['אפשר לראות איך זה נראה בצבעים אחרים?','בטח, אלה הגוונים שיש לנו:'+pics,'אגוז! זה משנה את המחיר?','לא, אותו מחיר. לבקש שיעדכנו לך את ההצעה לאגוז?','כן'],'דני בחר צבע',[['גוון','אגוז'],['מחיר','32,000 ₪, בלי שינוי'],['הצעד הבא','לאשר את ההצעה המעודכנת']],'הוא שאל בתשע בערב ובחר צבע באותה שיחה. לא חיכה שתתפנו.'],
['איך העבודה שלכם?',['איך אני יודע שתעשו עבודה טובה?','הכי טוב לשמוע ממי שכבר גר עם אחת. זאת משפחת לוי, שנה אחרי ההתקנה:'+vid,'וואו, יפה. אפשר לראות אחת במציאות?','יש אחת שהתקנו עשר דקות ממך. חמישי ב־17:00 פנוי ביומן. לרשום אותך?','כן'],'נקבע ביקור עם דני',[['מתי','חמישי, 17:00'],['ראה','סרטון של משפחת לוי'],['ביומן שלכם','נכנס']],'את הסרטון צילמתם פעם אחת. פולה יודעת מתי לשלוח אותו.'],
['מתי תתקינו?',['אם אני סוגר השבוע, מתי זה מוכן?','לפי היומן פנוי להתקנה ב־12 במאי או ב־19 במאי. מה נוח לך?','12 במאי','רשמתי. הצוות יאשר לך את התאריך עד מחר בערב.','מעולה'],'דני קרוב לסגירה',[['התקנה','מבקש 12 במאי'],['ביומן','פנוי, מחכה לאישור שלכם'],['הצעד הבא','לאשר תאריך ולסגור']],'פולה מציעה תאריכים פנויים. האישור האחרון נשאר אצלכם.'],
['סגרתי במקום אחר',['האמת שסגרתי עם מישהו אחר.','תודה שאמרת, ותתחדש. אפשר לשאול מה הכריע?','הם יכלו להתחיל מיד.','הבנתי, תודה. לא אכתוב לך שוב על ההצעה הזאת.'],'ההצעה של דני נסגרה',[['מה הכריע','זמן ההתחלה'],['המעקב','נעצר']],'מפסיקים לחכות לו, ויודעים מה להציע ללקוח הבא.']];
const AT=['11:20','12:35','21:04','10:12','09:41','13:08']; // השעה על המסך של דני
$('#tabs').innerHTML=DEMO.map((d,i)=>`<button type="button" role="tab" id="t${i}" aria-controls="stage">${d[0]}</button>`).join('');
let cur=0;const show=(i,anim)=>{cur=i;const[,m,t,r,w]=DEMO[i];$$('#tabs button').forEach((b,j)=>{b.setAttribute('aria-selected',i===j);b.tabIndex=i===j?0:-1});$('#stage').setAttribute('aria-labelledby','t'+i);
 $('#stage .bar span').textContent=AT[i];$('#chat').innerHTML=`<p class="old">הצעה לפרגולה, 9 ימים בלי תשובה</p><p class="m">${BY+OPEN}</p>`+m.map((x,j)=>`<p class="m pop ${j%2?'':'c'}" style="--i:${j}">${j%2?BY:''}${x}</p>`).join('');
 $('#note').innerHTML=`<small>ואצלכם בטלפון</small><h3>${t}</h3>`+r.map(x=>`<div><span>${x[0]}</span><b>${x[1]}</b></div>`).join('');$('#what').textContent=w;const nx=DEMO[(i+1)%DEMO.length][0];$('#next').textContent=`ואם דני עונה ״${nx}״`+(nx.endsWith('?')?'':'?');center($('#t'+i));
 const s=$('#stage');s.classList.remove('go');if(anim){void s.offsetWidth;s.classList.add('go')}};
const choose=i=>{show(i,1);reveal($('#tabs'));ev('demo_choice',{answer:DEMO[i][0]})};$('#next').onclick=()=>choose((cur+1)%DEMO.length);
$$('#tabs button').forEach((b,i)=>{b.onclick=()=>choose(i);b.onkeydown=e=>{const d={ArrowLeft:1,ArrowRight:-1}[e.key];if(d){const j=(i+d+DEMO.length)%DEMO.length;show(j,1);$('#t'+j).focus()}}});show(0);

/* מחשבון */
let touched=false,k=1,calc={};const price=v=>{const x=2000*Math.pow(100,v/100),s=x<10000?500:x<50000?1000:5000;return Math.round(x/s)*s};
const draw=()=>{const n=+$('#n').value,a=price(+$('#a').value),j=+$('#j').value;calc={open_quotes:n,avg_deal:a,deals_month:j,open_total:n*a};
 $('#no').textContent=n;$('#ao').textContent=nis(a);$('#a').setAttribute('aria-valuetext',nis(a));$('#jo').textContent=j;$('#total').textContent=nis(n*a);$('#total').classList.toggle('long',n*a>=1e6);$('#won').textContent=nis(k*a);$('#pct').textContent=+(k/j*100).toFixed(1)+'%';
 for(const e of[$('#n'),$('#a'),$('#j')])e.style.setProperty('--p',(e.value-e.min)/(e.max-e.min)*100+'%');$$('.pick button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.k===k))};
for(const e of $$('.dial input'))e.addEventListener('input',()=>{touched=true;draw()});$$('.pick button').forEach(b=>b.onclick=()=>{k=+b.dataset.k;draw()});draw();

/* דוגמה לכל תחום. הטקסטים ב־src/niches.json */
const NICHES=__NICHES__,TR=NICHES.map(n=>n.trade);
$$('#tr,#tr0').forEach(e=>e.insertAdjacentHTML('beforeend',TR.map(t=>`<option>${t}</option>`).join('')));$('#trades').innerHTML=TR.map((t,i)=>`<button type="button" role="tab" id="n${i}" aria-controls="ex">${t}</button>`).join('');
let mine='';const pick=(i,user)=>{const n=NICHES[i],b=$$('#trades button');b.forEach((x,j)=>{x.setAttribute('aria-selected',i===j);x.tabIndex=i===j?0:-1});$('#ex').setAttribute('aria-labelledby','n'+i);
 const go='<a class="btn dk" href="#form">לקביעת דמו חינמי</a>';
 $('#ex').innerHTML=n.talk?`<div class="slip"><small>הצעה שנתקעה</small><b>${n.what}</b><em>${n.sum}</em><span>${n.when}, ואין תשובה</span></div><div class="chat">${n.talk.map(([w,x],j)=>`<p class="m pop ${w==='c'?'c':''}" style="--i:${j}">${w==='c'?'':BY}${x}</p>`).join('')}</div><div class="got"><div><small>ואצלכם בטלפון</small><b>${n.note}</b><p>${n.next}</p></div>${go}</div><p class="fine">המחשה. השמות והסכומים מומצאים.</p>`
  :`<div class="else"><h3>התחום שלכם לא כאן?</h3><p>אם אתם שולחים הצעות מחיר ומחכים לתשובה, זה אותו סיפור. כתבו לנו בטופס מה אתם עושים.</p>${go}</div>`;
 const e=$('#ex');e.classList.remove('go');if(user){void e.offsetWidth;e.classList.add('go');ev('trade_example',{trade:n.trade});if(!$('#tr').value||$('#tr').value===mine){mine=n.trade;setT(mine,[''])}}};
$$('#trades button').forEach((b,i)=>{b.onclick=()=>{pick(i,1);reveal($('#ex'))};b.onkeydown=e=>{const d={ArrowLeft:1,ArrowRight:-1}[e.key];if(d){const j=(i+d+TR.length)%TR.length;pick(j,1);$('#n'+j).focus()}}});

/* טופס. יש שניים: בראש הדף (סיומת 0) ובסוף. אותו קוד ואותו מזהה ליד, ומי ששלח באחד רואה תודה בשניהם */
const K=['0',''],other=k=>{$('#ot'+k).closest('label').hidden=$('#tr'+k).value!=='אחר'};
const setT=(t,ks=K)=>{if(TR.includes(t))for(const k of ks)if($('#tr'+k)){$('#tr'+k).value=t;other(k)}};
const flag=(id,msg)=>{const e=$(id);if(!e)return;const l=e.closest('label');l.classList.toggle('bad',!!msg);l.querySelector('.err').textContent=msg;e.setAttribute('aria-invalid',!!msg)};
setT(Q.get('trade'));pick(Math.max(0,TR.indexOf(Q.get('trade')))); // קישור עם ‎?trade=שיפוצים פותח את הדוגמה של התחום
const LID='pola-'+(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2,12)); // מזהה קבוע: אותו ליד לא נקלט פעמיים
// בלי https ו־www: גי וור חוסמת כספאם פנייה עם שני סימני קישור, וכתובת מלאה אחת נספרת כשניים
const site=x=>x.replace(/https?:\/*|www\./gi,'').replace(/[?#]\S*/g,'').replace(/\s+/g,' ').replace(/\/+(?=\s|$)/g,'').trim();
for(const k of K){const f=$('#lead'+k),say=f.querySelector('.say'),v=i=>$(i+k)?.value.trim()??'',digits=()=>v('#ph').replace(/\D/g,'').replace(/^972/,'0');
f.addEventListener('input',e=>{if(e.target.type==='checkbox')return;if(e.target.id==='tr'+k)other(k);if(e.target.id!=='hp'+k)flag('#'+e.target.id,'')});
f.onsubmit=async e=>{e.preventDefault();
 const bad=[['#nm',!/\p{L}{2}/u.test(v('#nm'))?'חסר שם':/@|(\d\D*){4}/.test(v('#nm'))&&'כאן רק שם. לטלפון יש שדה נפרד'],['#ph',!/^0(5\d|7\d|[23489])\d{7}$/.test(digits())&&'המספר לא נראה תקין'],['#tr',!v('#tr')&&'צריך לבחור תחום'],['#ot',v('#tr')==='אחר'&&v('#ot').length<2&&'כתבו לנו מה אתם עושים'],['#qt',!v('#qt')&&'צריך לבחור כמות']];
 bad.forEach(([i,m])=>flag(i+k,m||''));const first=bad.find(x=>x[1]);if(first){$(first[0]+k).focus();return}
 const trade=v('#tr')==='אחר'?v('#ot'):v('#tr'),open=v('#qt'),st=site(v('#st'));
 const notes=['תחום: '+trade,'הצעות פתוחות מחצי השנה האחרונה: '+open,st&&'אתר: '+st,touched&&`מהמחשבון: ${calc.open_quotes} הצעות פתוחות, עסקה ממוצעת ${nis(calc.avg_deal)}, ${calc.deals_month} עסקאות בחודש. ביחד מחכים ${nis(calc.open_total)}`,// בהערות ולא כ־followup_consent: בגי וור השדה הזה אומר ש־G מטפל בליד, והוא יורד מהרשימה של נועם
  'תזכורות בוואטסאפ: '+($('#rm'+k).checked?'אישר':'לא אישר'),'טופס: '+(k?'ראש הדף':'סוף הדף')].filter(Boolean).join('\n');
 const lead={form_id:CONFIG.formId,secret_key:CONFIG.formKey,submission_id:LID,name:v('#nm'),phone:digits(),notes,hp:v('#hp'),page_url:location.origin+location.pathname,...from};
 if(!CONFIG.formId||!CONFIG.formKey){say.textContent='הטופס עוד לא מחובר, והפרטים לא נשלחו.';return}
 const b=f.querySelector('[type=submit]'),old=b.textContent;b.disabled=true;b.textContent='שולח...';
 try{const r=await fetch(CONFIG.leadUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(lead),signal:AbortSignal.timeout(20000)}),a=await r.json().catch(()=>({}));if(!r.ok||!a.success)throw r.status;
  if(window.fbq)fbq('track','Lead',{},{eventID:LID});if(/^(30|50|מעל)/.test(open))ev('QualifiedLead',{open});ev('lead_sent',{form:k?'top':'bottom'});
  for(const q of K){const g=$('#lead'+q);g.removeAttribute('aria-labelledby');g.classList.add('done');g.innerHTML='<h3 tabindex="-1"></h3><p>אתקשר אליכם לתאם את הדמו, ותראו איך פולה יכולה לעבוד בשביל העסק שלכם.<br>נועם</p>';g.querySelector('h3').textContent=lead.name+', קיבלתי את הפרטים'}f.querySelector('h3').focus()
 }catch(x){b.disabled=false;b.textContent=old;ev('lead_error',{code:typeof x==='number'?x:0});say.textContent=(x===429?'נשלחו מכאן כבר כמה פניות. נסו שוב בעוד עשר דקות':'משהו נתקע והפרטים לא נשלחו. נסו שוב עוד רגע')+(CONFIG.whatsapp?', או כתבו לנו בוואטסאפ.':'.')}}}
if(CONFIG.whatsapp){const u='https://wa.me/'+CONFIG.whatsapp,t='היי, יש לי שאלה על המעקב אחרי הצעות מחיר';for(const[p,c]of[['.act',''],['#stick','btn wa']]){const a=document.createElement('a');a.href=u+'?text='+encodeURIComponent(t);a.className=c;a.textContent=c?'וואטסאפ':'יש לי שאלה, בוואטסאפ';$(p).append(a)}}
$$('[data-d]').forEach(b=>b.onclick=()=>$('#'+b.dataset.d).showModal());$('#menu').onclick=e=>{if(e.target===e.currentTarget)e.currentTarget.close()};
$('#more').onclick=e=>{const o=$('.doc').classList.toggle('full');e.currentTarget.setAttribute('aria-expanded',o);e.currentTarget.textContent=o?'להסתיר פירוט':'מה כלול בכל שורה?'};
const vis=new Set(),io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?vis.add(e.target):vis.delete(e.target));$('#stick').classList.toggle('on',!vis.size)});[$('.hero'),$('#form')].forEach(e=>io.observe(e));
const once=new IntersectionObserver(es=>{if(es[0].isIntersecting){show(cur,1);ev('demo_view');once.disconnect()}},{rootMargin:'0px 0px -22% 0px'});once.observe($('#stage header'));
// מה שנכנס פעם אחת כשמגיעים אליו: השיחה עם יוסי, והסטטוסים בלוח ההצעות
for(const e of[$('.duo'),$('#board')]){if(calm.matches)break;e.classList.add('wait');new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){e.classList.add('seen');o.disconnect()}},{threshold:.3}).observe(e)}
}
