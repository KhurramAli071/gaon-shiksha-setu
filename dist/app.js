'use strict';
const byId = id => document.getElementById(id);
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const key = 'gaon-shiksha-notebook-v1';
function readState() {
  let data = {};
  try { data = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  const ids = (items, limit) => Array.isArray(items) ? [...new Set(items.filter(x => Number.isInteger(x) && x >= 0 && x < limit))] : [];
  return {lang:data.lang === 'hi' ? 'hi' : 'en', grade:Number.isInteger(data.grade) && data.grade >= 1 && data.grade <= 12 ? data.grade : 10,
    complete:ids(data.complete,12), paths:ids(data.paths,routes.length), spoken:ids(data.spoken,9), doubts:Array.isArray(data.doubts) ? data.doubts.filter(q=>typeof q==='string').slice(0,30) : []};
}
let state = readState();
const t = pair => { const parts=pair.split('|'); return state.lang === 'hi' && parts[1] ? parts[1] : parts[0]; };
let toastTimer;
function notify(message) {
  const el=byId('status'); el.hidden=false; el.textContent=message; clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.hidden=true,4200);
}
function save() {
  try { localStorage.setItem(key,JSON.stringify(state)); }
  catch { notify(t('Storage is unavailable. Progress lasts for this visit.|स्टोरेज उपलब्ध नहीं है। प्रगति इसी सत्र तक रहेगी।')); }
}
const icons = {
 book:'<path d="M3 5q5-2 9 2 4-4 9-2v14q-5-2-9 1-4-3-9-1zM12 7v13"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.4 5.6L8 16l2.4-5.6z"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>',
 chat:'<path d="M21 11a8 8 0 0 1-8 8H8l-5 3 1-6a8 8 0 0 1 6-13h3a8 8 0 0 1 8 8Z"/><path d="M8 10h8M8 14h5"/>',
 globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
 notebook:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M9 3v18M3 7h4M3 12h4M3 17h4M12 8h5"/>',
 leaf:'<path d="M4 18C2 9 8 4 21 4c0 13-8 17-15 13M4 21 16 9"/>',
 people:'<circle cx="10" cy="8" r="3"/><path d="M3 21v-2a7 7 0 0 1 14 0v2M17 5a3 3 0 0 1 0 6M19 15q3 1 3 5"/>',
 sound:'<path d="m3 9 4 0 5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
 check:'<path d="m4 12 5 5L20 6"/>'
};
const icon = name => '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
const link = (route,label,cls='') => '<a class="'+cls+'" href="#'+route+'">'+t(label)+'</a>';
const external = (url,label) => '<a class="textlink" href="'+url+'" target="_blank" rel="noopener">'+t(label)+'</a>';
const button = (action,label,cls='btn') => '<button class="'+cls+'" data-action="'+action+'">'+t(label)+'</button>';
const list = items => '<ol class="steps">'+items.map(item=>'<li>'+t(item)+'</li>').join('')+'</ol>';
const brand = '<a class="brand" href="#home"><img src="mark.svg" width="43" height="43" alt=""><span>Gaon Shiksha Setu</span></a>';
let current='home', left=0, right=1, level=0, phrase=0, query='', showResult=false, quizChoice=null;
function chrome() {
  document.documentElement.lang=state.lang;
  const nav=[['home','Home|मुखपृष्ठ'],['study','Study room|अध्ययन कक्ष'],['career','Careers|करियर'],['parents','For parents|अभिभावक']];
  byId('header').innerHTML=brand+'<nav aria-label="'+t('Main navigation|मुख्य नेविगेशन')+'">'+nav.map(([id,label])=>'<a href="#'+id+'" '+(id===current?'aria-current="page"':'')+'>'+t(label)+'</a>').join('')+'</nav><div class="tools"><button class="language" data-action="language">'+icon('globe')+(state.lang==='hi'?'English':'हिन्दी')+'</button>'+link('notebook',icon('notebook')+' '+t('My notebook|मेरी कॉपी'),'btn compact')+'</div>';
  byId('footer').innerHTML=brand+'<div>'+link('parents','Parent Saathi|अभिभावक साथी')+link('notebook','My notebook|मेरी कॉपी')+'</div>';
  byId('skip').textContent=t('Skip to content|मुख्य सामग्री पर जाएँ');
}
function home() {
  const cards=modules.map(([id,symbol,title,description,action,tag])=>'<article class="card '+id+'"><div class="cardtop"><span class="tile">'+icon(symbol)+'</span><small>'+t(tag)+'</small></div><h3>'+link(id,title)+'</h3><p>'+t(description)+'</p>'+link(id,action,'cardlink')+'</article>').join('');
  return '<section class="hero"><div class="heroCopy"><div class="kicker">'+icon('leaf')+t('Village learning hub|गाँव का अध्ययन केंद्र')+'</div><h1>'+t('Learn today.<br><em>Choose your tomorrow.</em>|आज सीखें।<br><em>अपना कल चुनें।</em>')+'</h1><p>'+t('School lessons, career guidance and English practice for rural students and their families.|गाँव के विद्यार्थियों और उनके परिवारों के लिए स्कूली पाठ, करियर मार्गदर्शन और अंग्रेज़ी अभ्यास।')+'</p><div class="actions">'+link('study',icon('book')+' '+t('Start learning|पढ़ाई शुरू करें'),'btn sun')+link('ask',icon('chat')+' '+t('Ask a doubt|सवाल पूछें'),'btn outline')+'</div></div><img class="heroArt" fetchpriority="high" src="village.jpg" width="1020" height="680" alt="'+t('Two students studying together under a tree beside a village school.|गाँव के स्कूल के पास पेड़ के नीचे साथ पढ़ते दो विद्यार्थी।')+'"></section>'+
  '<section class="explore"><div class="eyebrow"><i></i>'+t('Learning spaces|सीखने की जगहें')+'</div><h2>'+t('What would you like to explore?|आज आप क्या सीखना चाहेंगे?')+'</h2><div class="grid">'+cards+'</div></section>'+
  '<section class="parentStrip"><span class="tile">'+icon('people')+'</span><div><h3>'+t('Learning starts at home.|सीखने की शुरुआत घर से।')+'</h3><p>'+t('Simple ways to support your child, from a study routine to scholarship searches.|पढ़ने की दिनचर्या से लेकर छात्रवृत्ति की खोज तक, बच्चे का साथ देने के आसान तरीके।')+'</p></div>'+link('parents','Visit Parent Saathi|अभिभावक साथी खोलें','btn pale')+'</section>';
}
function head(title,intro,symbol) {
  return '<div class="crumb">'+link('home','Home|मुखपृष्ठ')+' <span>/</span> '+t(title)+'</div><div class="sectionIntro"><span class="tile">'+icon(symbol)+'</span><h1>'+t(title)+'</h1><p>'+t(intro)+'</p></div>';
}
function options(items,selected) { return items.map((x,i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+'>'+t(x)+'</option>').join(''); }
function study() {
  const n=state.grade-1, lesson=lessons[n], done=state.complete.includes(n);
  const choices=lesson[3].map((ans,i)=>'<button class="answer '+(i===quizChoice?'selected':'')+'" data-answer="'+i+'">'+escapeHTML(ans)+'</button>').join('');
  return head('Study room|अध्ययन कक्ष','Choose your class for a short lesson and a practice question.|छोटा पाठ पढ़ने और अभ्यास करने के लिए कक्षा चुनें।','book')+
  '<div class="split"><aside class="panel"><label for="grade">'+t('Your class|आपकी कक्षा')+'</label><select id="grade">'+options(lessons.map((_,i)=>t('Class|कक्षा')+' '+(i+1)),n)+'</select><hr><h3>'+t('School resources|पढ़ाई के संसाधन')+'</h3><p>'+t('For other subjects, select your class, language and book in the official library.|अन्य विषयों के लिए आधिकारिक पुस्तकालय में अपनी कक्षा, भाषा और पुस्तक चुनें।')+'</p>'+external('https://ncert.nic.in/textbook.php','NCERT textbook library|एनसीईआरटी पुस्तकालय')+'</aside><article class="panel"><div class="eyebrow">'+t('Practice lesson|अभ्यास पाठ')+' · '+t('Class|कक्षा')+' '+state.grade+'</div><h2>'+t(lesson[0])+'</h2><p>'+t(lesson[1])+'</p><hr><h3>'+t(lesson[2])+'</h3><div class="answers">'+choices+'</div><div role="status">'+(quizChoice===null?'':quizChoice===lesson[4]?'<div class="feedback">'+t('Correct. |सही जवाब। ')+t(lesson[5])+'</div>':'<div class="feedback retry">'+t('Try again. |फिर कोशिश करें। ')+t(lesson[5])+'</div>')+'</div>'+(done?'<p class="saved">'+icon('check')+t('Completed in your notebook|आपकी कॉपी में पूरा दर्ज है')+'</p>':'')+'</article></div>';
}
function pathBox(index,side) {
  const route=routes[index], saved=state.paths.includes(index);
  return '<article class="panel"><label for="'+side+'">'+t('Interest|रुचि')+'</label><select id="'+side+'">'+options(routes.map(r=>r[0]),index)+'</select><h2>'+t(route[1])+'</h2><p class="source">'+route[2]+'</p><dl>'+['Entry requirement|प्रवेश योग्यता','Duration|अवधि','Course fee|कोर्स फीस'].map((x,i)=>'<dt>'+t(x)+'</dt><dd>'+t(route[i+3])+'</dd>').join('')+'</dl><h3>'+t('Preparation roadmap|तैयारी का रास्ता')+'</h3>'+list(route.slice(6,9))+external(route[9],'Official programme details|आधिकारिक कार्यक्रम विवरण')+'<hr>'+button('path-'+index,saved?'Remove from notebook|कॉपी से हटाएँ':'Save to notebook|कॉपी में रखें','btn pale')+'</article>';
}
function career() {
  return head('Career Saathi|करियर साथी','Compare two example routes. See what to study, how long it takes and where to check admission details.|दो रास्ते चुनें। पढ़ाई, समय और प्रवेश की जानकारी साथ-साथ देखें।','compass')+'<div class="duo">'+pathBox(left,'left')+pathBox(right,'right')+'</div><p class="note">'+t('Programme examples checked on 11 December 2026. Allow for exams, travel, materials and any other charges. Confirm current fees with the institution.|उदाहरण 11 दिसंबर 2026 को जाँचे गए। परीक्षा, यात्रा, सामग्री और अन्य खर्च भी जोड़ें। वर्तमान फीस संस्थान से जाँचें।')+'</p>';
}
function speak() {
  const line=speaking[level][1][phrase],id=level*3+phrase;
  return head('SpeakSaathi|बोलचाल साथी','Listen to a line, say it aloud, then try it with a detail from your own life.|एक वाक्य सुनें, बोलकर दोहराएँ और फिर अपनी जानकारी के साथ कहें।','mic')+
  '<div class="split"><aside class="panel"><label for="level">'+t('Practice set|अभ्यास चुनें')+'</label><select id="level">'+options(speaking.map(s=>s[0]),level)+'</select><p>'+t('Each set has three short lines. Tick a line after you practise.|हर सेट में तीन छोटे वाक्य हैं। अभ्यास के बाद पूरा दर्ज करें।')+'</p></aside><article class="panel speech"><div class="eyebrow">'+t(speaking[level][0])+' · '+(phrase+1)+' / 3</div><h2 lang="en">'+line[0]+'</h2><p lang="hi">'+line[1]+'</p><div class="actions">'+button('listen',icon('sound')+' '+t('Listen|सुनें'),'btn pale')+button('spoken',state.spoken.includes(id)?'Practised ✓|अभ्यास पूरा ✓':'Mark as practised|अभ्यास पूरा करें')+'</div><hr><div class="actions">'+(phrase>0?button('prev','Previous line|पिछला वाक्य','btn secondary'):'')+(phrase<2?button('next','Next line|अगला वाक्य','btn secondary'):link('notebook','View notebook|कॉपी देखें','btn secondary'))+'</div><p id="audioMessage" role="status"></p></article></div>';
}
// Topic routing is deterministic. Unknown questions remain available for a teacher.
function matchDoubt(text) {
  const q=text.toLowerCase().normalize('NFKC');
  const topics=[
    [/quadratic|द्विघात|dwighat/, 'study',9],
    [/fraction|भिन्न|bhin[n]?|हिस्सा/, 'study',5],
    [/percent|प्रतिशत|pratishat/, 'study',6],
    [/speed|distance|चाल|दूरी|raftaar/, 'study',8],
    [/english|speak|angrezi|angreji|अंग्रेज|इंग्लिश/, 'speak'],
    [/scholarship|छात्रवृत्ति|स्कॉलरशिप|fees? help|वजीफा/, 'parents'],
    [/career|stream|after 1[02]|1[02].{0,12}(?:baad|बाद)|करियर|कॉमर्स|career|computer|कंप्यूटर|engineering/, 'career'],
    [/routine|timetable|समय सारणी|दिनचर्या|पढ़ने का समय/, 'parents']
  ];
  return topics.find(([rule])=>rule.test(q))?.slice(1) || [];
}
function ask() {
  const samples=['How do fractions work?','10th ke baad kya padhu?','English bolne mein dikkat hai'];
  let result='';
  if(showResult) {
    const [dest,n]=matchDoubt(query);
    const module=modules.find(x=>x[0]===dest);
    let content=dest==='study'?'<h3>'+t(lessons[n][0])+'</h3><p>'+t(lessons[n][1])+'</p>'+button('related-'+n,'Try the practice question|अभ्यास प्रश्न हल करें','btn pale'):
      dest?'<h3>'+t(module?.[2]??'Parent Saathi|अभिभावक साथी')+'</h3><p>'+t(module?.[3]??'Find study routine ideas and official scholarship information.|पढ़ने की दिनचर्या और आधिकारिक छात्रवृत्ति की जानकारी देखें।')+'</p>'+link(dest,'Open guide|मार्गदर्शिका खोलें','btn pale'):
      '<h3>'+t('Prepare a question for your teacher|शिक्षक के लिए सवाल तैयार करें')+'</h3><p>'+t('There is no matching guide yet. Add the chapter, what you tried and the first step that felt unclear. You can save or download your question below.|इस सवाल की मार्गदर्शिका अभी उपलब्ध नहीं है। पाठ, अपना प्रयास और जहाँ दिक्कत हुई वह कदम लिखें। नीचे सवाल सहेजें या डाउनलोड करें।')+'</p>';
    result='<section class="panel result" aria-live="polite"><div class="eyebrow">'+t('Suggested next step|सुझाया गया अगला कदम')+'</div>'+content+'<hr><div class="actions">'+button('saveDoubt',state.doubts.includes(query)?'Saved in notebook|कॉपी में सहेजा गया':'Save my question|सवाल सहेजें','btn secondary')+button('download','Download question|सवाल डाउनलोड करें','btn secondary')+'</div></section>';
  }
  return head('Ask Saathi|सवाल साथी','Write in Hindi, Hinglish or English to find a related guide or prepare a question for a teacher.|हिंदी, हिंग्लिश या अंग्रेज़ी में लिखें। संबंधित मार्गदर्शिका खोजें या शिक्षक के लिए सवाल तैयार करें।','chat')+'<div class="askLayout"><form class="panel" id="askForm"><label for="question">'+t('What are you stuck on?|आप कहाँ अटके हैं?')+'</label><textarea id="question" required minlength="4" maxlength="700" placeholder="'+t('Write your question here…|अपना सवाल यहाँ लिखें…')+'">'+escapeHTML(query)+'</textarea><p class="note">'+t('Use a study question without names or contact details. Questions stay on this device.|नाम या संपर्क विवरण के बिना पढ़ाई का सवाल लिखें। सवाल इसी डिवाइस पर रहता है।')+'</p><button class="btn" type="submit">'+t('Find guidance|मार्गदर्शन खोजें')+'</button><hr><h3>'+t('Try a question|एक सवाल आज़माएँ')+'</h3><div class="samples">'+samples.map(x=>'<button type="button" data-sample="'+x+'">'+x+'</button>').join('')+'</div></form>'+result+'</div>';
}
function parents() {
  return head('Parent Saathi|अभिभावक साथी','Small ways to support learning at home, even when a phone is shared.|एक ही फ़ोन होने पर भी घर में पढ़ाई का साथ देने के आसान तरीके।','people')+'<div class="duo"><article class="panel"><h2>'+t('A shared-phone routine|साझा फ़ोन पर पढ़ाई')+'</h2>'+list(['Choose a ten-minute time together when the phone is free.|मिलकर दस मिनट का समय चुनें जब फ़ोन खाली हो।','Ask your child to pick one lesson and explain an example in their own language.|बच्चे से एक पाठ चुनने और अपनी भाषा में उदाहरण समझाने को कहें।','Write down one question to take to school the next day.|अगले दिन स्कूल में पूछने के लिए एक सवाल लिखें।'])+link('study','Choose a lesson|पाठ चुनें','textlink')+'</article><article class="panel"><h2>'+t('Plan the next school step|आगे की पढ़ाई की योजना')+'</h2><p>'+t('Ask which subject your child would like to spend more time on. Compare two routes together and write down the fees, travel time and one question for a teacher.|बच्चे से पूछें कि उसे किस विषय में अधिक समय देना अच्छा लगेगा। दो रास्तों की फीस, आने-जाने का समय और शिक्षक के लिए एक सवाल लिखें।')+'</p>'+link('career','Compare career routes|करियर के रास्ते देखें','textlink')+'<hr><h3>'+t('Find scholarship information|छात्रवृत्ति की जानकारी')+'</h3><p>'+t('On the National Scholarship Portal, check the scheme rules, dates and documents with your school before applying.|राष्ट्रीय छात्रवृत्ति पोर्टल पर योजना के नियम, तिथियाँ और दस्तावेज़ अपने स्कूल के साथ जाँचें।')+'</p>'+external('https://scholarships.gov.in/','National Scholarship Portal|राष्ट्रीय छात्रवृत्ति पोर्टल')+'</article></div>';
}
function notebook() {
  const block=(title,items,empty,route,action)=>'<article class="panel"><h2>'+t(title)+' <small>('+items.length+')</small></h2>'+(items.length?'<ul>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul>':'<p>'+t(empty)+'</p>')+link(route,action,'textlink')+'</article>';
  return head('My notebook|मेरी कॉपी','Your progress and saved questions on this browser. Anyone using this browser can see them.|इस ब्राउज़र में आपकी प्रगति और सवाल। इसे इस्तेमाल करने वाला कोई भी इन्हें देख सकता है।','notebook')+'<div class="duo">'+
  block('Completed lessons|पूरे किए पाठ',state.complete.map(i=>t(lessons[i][0])),'Finish a practice question to add your first lesson.|पहला पाठ जोड़ने के लिए अभ्यास का सही जवाब दें।','study','Open study room|अध्ययन कक्ष खोलें')+
  block('Saved pathways|सहेजे रास्ते',state.paths.map(i=>button('viewpath-'+i,routes[i][1],'plain')),'Save a career route you want to explore.|जिस करियर में रुचि है उसे सहेजें।','career','Compare paths|रास्ते देखें')+
  block('Speaking practice|बोलने का अभ्यास',state.spoken.map(i=>speaking[Math.floor(i/3)][1][i%3][0]),'Practised lines will appear here.|अभ्यास किए हुए वाक्य यहाँ दिखेंगे।','speak','Open SpeakSaathi|बोलचाल साथी खोलें')+
  block('My questions|मेरे सवाल',state.doubts.map((q,i)=>escapeHTML(q)+' '+button('remove-'+i,'Remove|हटाएँ','plain')),'Save a question from Ask Saathi to discuss later.|बाद में चर्चा के लिए सवाल साथी से सवाल सहेजें।','ask','Ask a doubt|सवाल पूछें')+'</div>';
}
const screens={home,study,career,speak,ask,parents,notebook};
function render() {
  current=location.hash.slice(1);
  if(!Object.hasOwn(screens,current)) current='home';
  chrome(); byId('main').innerHTML=screens[current]();
  const title=byId('main').querySelector('h1')?.textContent;
  document.title=current==='home'?'Gaon Shiksha Setu':title+' · Gaon Shiksha Setu';
}
function navigate(route) { if(location.hash==='#'+route) render(); else location.hash=route; }
window.addEventListener('hashchange',()=>{window.speechSynthesis?.cancel();render();window.scrollTo(0,0);byId('main').focus({preventScroll:true});});
document.addEventListener('input',e=>{if(e.target.id==='question'){query=e.target.value; showResult=false; document.querySelector('.result')?.remove();}});
document.addEventListener('change',e=>{
  const n=Number(e.target.value);
  if(e.target.id==='grade'){state.grade=n+1;quizChoice=null;save();}
  else if(e.target.id==='left'){if(n===right)right=left;left=n;}
  else if(e.target.id==='right'){if(n===left)left=right;right=n;}
  else if(e.target.id==='level'){level=n;phrase=0;window.speechSynthesis?.cancel();}
  else return;
  render();byId(e.target.id)?.focus();
});
document.addEventListener('submit',e=>{
  if(e.target.id!=='askForm')return;
  e.preventDefault();query=byId('question').value.trim();
  if(query.length<4){notify(t('Write at least four characters.|कम से कम चार अक्षर लिखें।'));return;}
  showResult=true;render();document.querySelector('.result').scrollIntoView({block:'nearest'});
});
document.addEventListener('click',e=>{
  const target=e.target.closest('button');if(!target)return;
  if(target.hasAttribute('data-answer')){
    quizChoice=Number(target.dataset.answer);const n=state.grade-1;
    if(quizChoice===lessons[n][4]&&!state.complete.includes(n)){state.complete.push(n);save();}
    render();document.querySelector('[data-answer="'+quizChoice+'"]').focus();return;
  }
  if(target.dataset.sample){query=target.dataset.sample;showResult=true;render();document.querySelector('.result').scrollIntoView({block:'nearest'});return;}
  const action=target.dataset.action;if(!action)return;
  if(action==='language'){state.lang=state.lang==='hi'?'en':'hi';save();}
  else if(action.startsWith('related-')){state.grade=Number(action.split('-')[1])+1;quizChoice=null;save();navigate('study');return;}
  else if(action.startsWith('viewpath-')){left=Number(action.split('-')[1]);if(left===right)right=(left+1)%routes.length;navigate('career');return;}
  else if(action.startsWith('path-')){const n=Number(action.split('-')[1]);state.paths=state.paths.includes(n)?state.paths.filter(x=>x!==n):[...state.paths,n];save();}
  else if(action==='next'||action==='prev'){window.speechSynthesis?.cancel();phrase+=action==='next'?1:-1;}
  else if(action==='spoken'){const n=level*3+phrase;if(!state.spoken.includes(n)){state.spoken.push(n);save();}}
  else if(action==='listen'){
    const msg=byId('audioMessage');
    if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){msg.textContent=t('Audio is unavailable here. Read the line aloud with a partner.|यहाँ ऑडियो उपलब्ध नहीं है। साथी के साथ वाक्य बोलें।');return;}
    const speech=new SpeechSynthesisUtterance(speaking[level][1][phrase][0]);speech.lang='en-IN';speech.rate=0.82;
    speech.onerror=()=>msg.textContent=t('Audio could not play. Read the line aloud and try again.|ऑडियो नहीं चला। वाक्य बोलकर फिर प्रयास करें।');
    window.speechSynthesis.cancel();window.speechSynthesis.speak(speech);return;
  }
  else if(action==='saveDoubt'){if(!state.doubts.includes(query)){if(state.doubts.length>=30){notify(t('Your notebook holds 30 questions. Remove one before saving.|कॉपी में 30 सवाल हैं। एक हटाकर नया सवाल सहेजें।'));return;}state.doubts.unshift(query);save();}}
  else if(action.startsWith('remove-')){state.doubts.splice(Number(action.split('-')[1]),1);save();}
  else if(action==='download'){
    const url=URL.createObjectURL(new Blob([query+'\n'],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='my-study-question.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
  }
  render();document.querySelector('[data-action="'+action+'"]')?.focus({preventScroll:true});
});
window.addEventListener('storage',e=>{if(e.key===key){state=readState();render();}});
render();
if('serviceWorker' in navigator && location.protocol!=='file:') navigator.serviceWorker.register('./sw.js').catch(()=>{});

