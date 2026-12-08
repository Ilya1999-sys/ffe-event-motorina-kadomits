import {paintTable} from './table.js';

const counterId = Number(document.querySelector('meta[name="metrika-id"]')?.content);
const measure = counterId > 0 && location.hostname === 'ffe-events.ru'
 && !new URLSearchParams(location.search).has('preview');
if (measure) {
 window.ym = window.ym || function(){ (window.ym.a ||= []).push(arguments); };
 window.ym.l = Date.now();
 const tag = document.createElement('script');
 tag.async = true;
 tag.src = 'https://mc.yandex.ru/metrika/tag.js?id='+counterId;
 document.head.append(tag);
 window.ym(counterId,'init',{webvisor:false,clickmap:false,trackLinks:false});
}
function goal(name){ if(measure) window.ym(counterId,'reachGoal',name); }
const milestones = {video:'cafe_enter',menu:'menu_open',design:'task_1_done',slogan:'task_2_done',
 card:'task_3_done',letter:'task_4_done',result:'task_5_done'};
const achieved = new Set();
function milestone(name){
 if(name && !achieved.has(name)){achieved.add(name);goal(name);}
}

const root = document.querySelector('#app');
const cups = [
 ['01-chalet','Домик с огоньком'],['02-bullfinch','Снегирь'],['03-bow','Бант'],
 ['04-pencils','Карандаши-лыжи'],['05-lantern','Фонарь'],['06-mitten','Варежка'],
 ['07-manuscript','Ёлка из строк'],['08-snow-globe','Горы под стеклом'],['09-midnight','До полуночи']
];
const papers = [
 ['84309','Лесные ромбы'],['0dae7','Звёздные полосы'],['e57c8','Клетка со звёздами'],
 ['6035e','Игрушки на кремовом'],['d3242','Северные розетки'],['e1acf','Зимние ветки'],
 ['61d9f','Еловые ленты'],['9a368','Скандинавские леденцы'],['1ddf9','Алые игрушки'],['8d972','Вязаные олени']
];
const words = [
 'зима вечер с кофе', 'и счастье Москва снегом',
 'встречать в пахнет корицей', 'рядом за чашкой встречаемся',
 'всегда нас начинается город', 'праздник хочу правки больше',
 'мы пишем письма друзьям', 'огни зажигают тепло внутри',
 'слова греют даже зимой', 'пусть утро будет тихим'
].join(' ').split(' ');
const blankAnswers = () => ({answer:'',cup:null,words:[],paper:0,letter:''});
let state = blankAnswers();
let round = crypto.randomUUID();
const $ = selector => root.querySelector(selector);
function go(step,replace=false){
 const url = new URL(location.href);url.hash=step;
 history[replace?'replaceState':'pushState']({step,round},'',url);
 milestone(milestones[step]);
 render(step);
}
window.addEventListener('popstate',event=>event.state?.round===round ? render(event.state.step) : go('outside',true));
function scene(inside){
 root.innerHTML='<section class="scene '+(inside?'inside':'outside')+'"><button class="enter">'+(inside?'Открыть меню':'Зайти в кофейню')+'</button></section>';
 $('.enter').onclick=()=>go(inside?'menu':'video');
}
function video(){
 root.innerHTML='<section class="movie"><video playsinline muted autoplay aria-label="Вход в редакторскую кофейню" src="intro.mp4"></video><button>Пропустить вступление</button></section>';
 const movie=$('video'),button=$('button');
 const finish=()=>{if(movie.isConnected)go('inside',true)};
 movie.onended=finish;button.onclick=finish;
 movie.onerror=()=>{button.textContent='Видео недоступно · Открыть кофейню'};
 movie.play().catch(()=>{if(!movie.error && movie.isConnected){movie.controls=true}});
}
function panel(kind,title,body,button='Далее'){
 root.innerHTML='<section class="questions"><div class="panel"><div class="page '+kind+'-page"><h1 tabindex="-1">'+title+'</h1>'+body+'<button class="next">'+button+'</button></div></div></section>';
 $('h1').focus({preventScroll:true});window.scrollTo(0,0);
}
function grid(group,items,chosen,onChange){
 const buttons=items.map(([src,label],index)=>{
   const b=document.createElement('button');b.className='swatch';b.setAttribute('aria-label',label);
   b.setAttribute('aria-pressed',String(index===chosen));
   const img=new Image();img.src=src;img.alt='';b.append(img);
   b.onclick=()=>{buttons.forEach((s,i)=>s.setAttribute('aria-pressed',String(i===index)));onChange(index)};
   group.append(b);return b;
 });
}
function menu(){
 const drinks=[[64,338,'Раф','овсяная печенька'],[6,573,'Каппучино брюле','с карамельной корочкой'],[271,635,'Бамбл','с шоколодам'],[365,368,'Лате малина','и еловые веточки'],[479,609,'Раф','шорлотка']];
 const tags=drinks.map(([x,y,name,detail])=>'<div class="drink" style="left:'+x/6+'%;top:'+y/10+'%;'+(x===6?'width:34.5%;':'')+'"><strong>'+name+'</strong>'+detail+'</div>').join('');
 panel('menu','Зимнее меню',tags+'<form class="answer-box"><label for="answer">Напишите через запятую 3 слова из названий напитков с ошибкой</label><input id="answer" placeholder="Раф, раф, раф..." autocomplete="off" spellcheck="false"><p role="status" class="status"></p></form>','Проверить');
 const form=$('form'),input=$('input');form.append($('.next'));input.value=state.answer;input.oninput=()=>state.answer=input.value;
 form.onsubmit=e=>{
   e.preventDefault();
   const tokens=state.answer.toLowerCase().replaceAll('ё','е').match(/[а-я]+/g)||[];
   const patterns=[/^лат+[еэ]$/,/^кап+у[чш]+[иы]н+о$/,/^ш[ао]рл[ао]тк[аиу]$/,/^ш[ао]к[ао]л[ао]д(?:[ао]м|а)?$/];
   const found=patterns.filter(re=>tokens.some(t=>re.test(t))).length;
   if(found>=3)go('design');else $('.status').textContent='Найдено '+found+' из 3. Можно написать слово с ошибкой или исправить его.';
 };
}
function design(){
 panel('design','Какой дизайн вам больше нравится','<div class="grid designs" role="group" aria-label="Выберите одну картинку"></div>');
 const btn=$('.next');btn.disabled=state.cup===null;
 grid($('.designs'),cups.map(([id,n])=>['cards/'+id+'.webp',n]),state.cup,i=>{state.cup=i;btn.disabled=false});
 btn.onclick=()=>go('slogan');
}
function slogan(){
 panel('word','Соберите свой слоган','<div class="word-area"><output class="phrase" aria-live="polite"></output><div class="words"></div></div>');
 const next=$('.next'),group=$('.words');
 function sync(){
   $('.phrase').classList.toggle('is-empty',state.words.length===0);
   $('.phrase').textContent=state.words.map(i=>words[i]).join(' ')||'Ваш слоган…';
   [...group.querySelectorAll('.word')].forEach((b,i)=>{const picked=state.words.includes(i);b.setAttribute('aria-pressed',picked)});
   next.disabled=state.words.length===0;
 }
 let row;
 words.forEach((w,i)=>{
   if(i%4===0){
     row=document.createElement('div');row.className='word-row';group.append(row);
   }
   const b=document.createElement('button');b.className='word';b.textContent=w;b.onclick=()=>{
   if(state.words.includes(i))state.words=state.words.filter(n=>n!==i);else state.words.push(i);sync();
 };row.append(b)});
 sync();next.onclick=()=>go('card');
}
function card(){
 panel('card','Зимняя открытка','<div class="card-area"><h2>Фон</h2><div class="grid patterns" role="group" aria-label="Фон открытки"></div></div>');
 grid($('.patterns'),papers.map(([id,n])=>['art/'+id+'.png',n]),state.paper,i=>state.paper=i);
 $('.next').onclick=()=>go('letter');
}
function letter(){
 panel('letter','Письмо на будущее','<div class="letter-area"><label for="letter">Представьте, что вы читаете это в 2037 году. Какие у вас были достижения? А что хорошее произошло? Опишите так, чтобы вспомнить этот год с теплом</label><textarea id="letter" maxlength="500"></textarea></div>','Посмотреть праздничный стол');
 const field=$('textarea'),next=$('.next');field.value=state.letter;
 field.oninput=()=>{state.letter=field.value;next.disabled=!state.letter.trim()};field.oninput();next.onclick=()=>go('result');
}
async function result(){
 root.innerHTML=`<section class="result"><h1>Ваш столик готов</h1>
   <canvas width="1536" height="1072" aria-label="Праздничный стол с вашим стаканом, открыткой, письмом и слоганом"></canvas>
   <div role="status"></div><nav><button disabled>Сохранить PNG</button><button class="restart">Сделать новую открытку</button></nav>
   <a class="promo" href="https://t.me/proeditor_figma" target="_blank" rel="noopener noreferrer">
     <span class="promo-title">Перейти в канал<br>«Фигма для редакторов»</span>
     <span class="covers" aria-hidden="true">
       ${['692c8','bfb26','18ef1','4e70c'].map(id=>'<img alt="" src="promo/'+id+'.png">').join('')}
     </span><img class="promo-icon" alt="" src="promo/88f13.svg">
   </a></section>`;
 window.scrollTo(0,0);
 const canvas=$('canvas'),save=$('nav button'),status=$('[role=status]');
 $('.promo').addEventListener('click',()=>goal('telegram_click'));
 $('.restart').onclick=()=>{
   achieved.clear();
   round=crypto.randomUUID();
   state=blankAnswers();
   go('outside',true);
   window.scrollTo(0,0);
   $('.enter').focus({preventScroll:true});
 };
 try{
  await paintTable(canvas,{cup:cups[state.cup][0],paper:papers[state.paper][0],slogan:state.words.map(i=>words[i]).join(' '),letter:state.letter});
  if(canvas.isConnected) milestone('result_ready');
  save.disabled=false;
 }catch{status.textContent='Не удалось загрузить иллюстрацию. ';const retry=document.createElement('button');retry.textContent='Попробовать ещё раз';retry.onclick=result;status.append(retry)}
 save.onclick=()=>canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Мой праздничный стол.png';a.click();goal('png_download');setTimeout(()=>URL.revokeObjectURL(url),2000)});
}
function render(step){
 document.body.dataset.step=step;
 if(step==='outside'||step==='inside')scene(step==='inside');
 else ({video,menu,design,slogan,card,letter,result}[step]||menu)();
}
// Snow lives outside the quiz so its timeline survives screen changes.
document.querySelectorAll('.rail').forEach(rail=>{
 for(let i=0;i<32;i++){
   const flake=document.createElement('i');
   flake.style.left=(Math.random()*100)+'%';
   flake.style.setProperty('--diameter',(2+Math.random()*4)+'px');
   const duration=8+Math.random()*9;
   flake.style.animationDuration=duration+'s';
   flake.style.animationDelay=(-Math.random()*duration)+'s';
   rail.append(flake);
 }
});
if(new URLSearchParams(location.search).get('preview')==='result'){
 Object.assign(state,{cup:4,paper:4,words:[0,10,3],letter:'Пусть этой зимой будет больше добрых встреч за чашкой кофе.'});
 go('result',true);
}else go('outside',true);
