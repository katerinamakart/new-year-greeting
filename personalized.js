'use strict';
const $=id=>document.getElementById(id);
const video=$('film'),screen=$('screen'),ctx=screen.getContext('2d'),W=1280,H=720;
let name='Рома',gender='boy',photo=null,rotation=0;
let photos=[],previewIndex=0,photosLoading=false;
const MAX_PHOTOS=5,PHOTO_START=44.5,PHOTO_END=67.6,PHOTO_FADE=.65;
function sequenceAt(time,count){if(count<=1)return {index:0,next:0,blend:0};const slot=(PHOTO_END-PHOTO_START)/count;const pos=Math.max(0,Math.min(PHOTO_END-PHOTO_START-.0001,time-PHOTO_START));const index=Math.min(count-1,Math.floor(pos/slot)),offset=pos-index*slot;const a=index<count-1?Math.max(0,Math.min(1,(offset-(slot-PHOTO_FADE))/PHOTO_FADE)):0;return {index,next:Math.min(count-1,index+1),blend:a*a*(3-2*a)}}
const EDIT_TIMELINE=[{"start":0.0,"end":19.05,"src0":0.0,"src1":19.05,"tag":""},{"start":19.05,"end":20.7,"src0":19.05,"src1":21.6,"tag":"karam1","role":"karam","line":"Давайте наряжать ёлку!","altline":"Давайте наряжать ёлку!"},{"start":20.7,"end":21.5,"src0":21.6,"src1":22.4,"tag":""},{"start":21.5,"end":22.85,"src0":22.4,"src1":24.5,"tag":"kor1","role":"kor","line":"Я принёс игрушки!","altline":"Я принёс игрушки!"},{"start":22.85,"end":23.9,"src0":24.5,"src1":25.55,"tag":""},{"start":23.9,"end":25.55,"src0":25.55,"src1":28.0,"tag":"comp1","role":"comp","line":"А я повешу гирлянду!","altline":"А я повешу гирлянду!"},{"start":25.55,"end":26.75,"src0":28.0,"src1":29.2,"tag":""},{"start":26.75,"end":30.1,"src0":29.2,"src1":32.5,"tag":"karam2","role":"karam","line":"А давайте поздравим всех наших друзей с Новым годом!","altline":"А давайте поздравим всех наших друзей с Новым годом!"},{"start":30.1,"end":30.65,"src0":32.5,"src1":33.05,"tag":""},{"start":30.65,"end":31.95,"src0":33.05,"src1":34.35,"tag":"kor2","role":"kor","line":"Отличная идея!","altline":"Отличная идея!"},{"start":31.95,"end":32.7,"src0":34.35,"src1":35.1,"tag":""},{"start":32.7,"end":35.5,"src0":35.1,"src1":38.05,"tag":"comp2","role":"comp","line":"Сейчас проверим, никого ли мы не забыли.","altline":"Сейчас проверим, никого ли мы не забыли."},{"start":35.5,"end":40.5,"src0":38.05,"src1":43.05,"tag":""},{"start":40.5,"end":42.65,"src0":43.05,"src1":45.7,"tag":"comp3","role":"comp","line":"Лапочка, Сажик, Горчица…","altline":"Лапочка, Сажик, Горчица…"},{"start":42.65,"end":43.0,"src0":45.7,"src1":46.05,"tag":""},{"start":43.0,"end":46.85,"src0":46.05,"src1":49.6,"tag":"karam3","role":"karam","line":"Ой, точно! Рома! Его тоже надо поздравить!","altline":"Ой, точно! Вот кого ещё нужно поздравить!"},{"start":46.85,"end":47.2,"src0":49.6,"src1":49.95,"tag":""},{"start":47.2,"end":51.15,"src0":49.95,"src1":54.15,"tag":"kor3","role":"kor","line":"Мы часто видимся, придумываем новые идеи и учимся новому!","altline":"Мы часто видимся, придумываем новые идеи и учимся новому!"},{"start":51.15,"end":51.35,"src0":54.15,"src1":54.35,"tag":""},{"start":51.35,"end":55.45,"src0":54.35,"src1":59.35,"tag":"shared","role":"all","line":"Дорогой наш друг Рома! С наступающим Новым годом!","altline":"С наступающим Новым годом!"},{"start":55.45,"end":61.4,"src0":59.4,"src1":64.15,"tag":"wish-comp","role":"comp","line":"Желаем тебе интересных открытий, добрых друзей и самых замечательных приключений!","altline":"Желаем тебе интересных открытий, добрых друзей и самых замечательных приключений!"},{"start":61.4,"end":63.75,"src0":59.4,"src1":64.15,"tag":"wish-kor","role":"kor","line":"Мы всегда ждём от тебя новых идей!","altline":"Мы всегда ждём от тебя новых идей!"},{"start":63.75,"end":67.6,"src0":59.4,"src1":64.15,"tag":"wish-karam","role":"karam","line":"Пусть в новом году сбываются твои самые заветные мечты!","altline":"Пусть в новом году сбываются твои самые заветные мечты!"},{"start":67.6,"end":74.3,"src0":68.5,"src1":75.2,"tag":""}];
const DURATION=74.3;
let currentMode='roma';
const NAME_MODES={
 'рома':{mode:'roma',spoken:'Рома',gender:'boy'},'роман':{mode:'roma',spoken:'Рома',gender:'boy'},
 'костя':{mode:'kostya',spoken:'Костя',gender:'boy'},'константин':{mode:'kostya',spoken:'Костя',gender:'boy'},
 'андрей':{mode:'andrey',spoken:'Андрей',gender:'boy'},'аделина':{mode:'adelina',spoken:'Аделина',gender:'girl'},
 'марк':{mode:'mark',spoken:'Марк',gender:'boy'},'максим':{mode:'maksim',spoken:'Максим',gender:'boy'},
 'егор':{mode:'egor',spoken:'Егор',gender:'boy'},'ваня':{mode:'vanya',spoken:'Ваня',gender:'boy'},'иван':{mode:'vanya',spoken:'Ваня',gender:'boy'},
 'лёня':{mode:'lenya',spoken:'Лёня',gender:'boy'},'леня':{mode:'lenya',spoken:'Лёня',gender:'boy'},'леонид':{mode:'lenya',spoken:'Лёня',gender:'boy'},'марта':{mode:'marta',spoken:'Марта',gender:'girl'},
 'коля':{mode:'kolya',spoken:'Коля',gender:'boy'},'николай':{mode:'kolya',spoken:'Коля',gender:'boy'},
 'лёша':{mode:'lesha',spoken:'Лёша',gender:'boy'},'леша':{mode:'lesha',spoken:'Лёша',gender:'boy'},'алексей':{mode:'lesha',spoken:'Лёша',gender:'boy'},
 'саша':{mode:'sasha',spoken:'Саша',gender:'boy'},'александр':{mode:'sasha',spoken:'Саша',gender:'boy'},
 'дима':{mode:'dima',spoken:'Дима',gender:'boy'},'дмитрий':{mode:'dima',spoken:'Дима',gender:'boy'},
 'матвей':{mode:'matvey',spoken:'Матвей',gender:'boy'},
 'даня':{mode:'danya',spoken:'Даня',gender:'boy'},'даниил':{mode:'danya',spoken:'Даня',gender:'boy'},
 'лёва':{mode:'leva',spoken:'Лёва',gender:'boy'},'лева':{mode:'leva',spoken:'Лёва',gender:'boy'},'лев':{mode:'leva',spoken:'Лёва',gender:'boy'},
 'маша':{mode:'masha',spoken:'Маша',gender:'girl'},'мария':{mode:'masha',spoken:'Маша',gender:'girl'},
 'ксюша':{mode:'ksyusha',spoken:'Ксюша',gender:'girl'},'ксения':{mode:'ksyusha',spoken:'Ксюша',gender:'girl'},
 'полина':{mode:'polina',spoken:'Полина',gender:'girl'},
 'вика':{mode:'vika',spoken:'Вика',gender:'girl'},'виктория':{mode:'vika',spoken:'Вика',gender:'girl'},
 'оксана':{mode:'oksana',spoken:'Оксана',gender:'girl'},
 'кристина':{mode:'kristina',spoken:'Кристина',gender:'girl'},
 'алина':{mode:'alina',spoken:'Алина',gender:'girl'},
 'катя':{mode:'katya',spoken:'Катя',gender:'girl'},'екатерина':{mode:'katya',spoken:'Катя',gender:'girl'},
 'никита':{mode:'nikita',spoken:'Никита',gender:'boy'},
 'ника':{mode:'nika',spoken:'Ника',gender:'girl'},
 'оля':{mode:'olya',spoken:'Оля',gender:'girl'},'ольга':{mode:'olya',spoken:'Оля',gender:'girl'}
};
function lookupName(value){const k=value.trim().toLocaleLowerCase('ru-RU');return Object.prototype.hasOwnProperty.call(NAME_MODES,k)?NAME_MODES[k]:null}
function namedMode(){return lookupName(name)?.mode||'general'}
function selectGenderForName(){const record=lookupName($('name').value);if(record){document.querySelector('[name=gender][value='+record.gender+']').checked=true}}
function modeStatus(){const record=lookupName(name);return record?'Именная озвучка: '+record.spoken+'.':'Универсальная озвучка, имя ребёнка на открытке.'}

function sourceAt(time){const s=EDIT_TIMELINE.find(x=>time>=x.start&&time<x.end)||EDIT_TIMELINE.at(-1); return s.src0+(s.src1-s.src0)*Math.max(0,Math.min(1,(time-s.start)/(s.end-s.start)))}

function label(str,x,y,size,color='#352619',align='center',maxWidth=1000){ctx.font='700 '+size+'px Arial, sans-serif';ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(str,x,y,maxWidth)}
function rect(x,y,w,h,r,c){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill()}
function pic(x,y,w,h){
 if(!photo)return;
 ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,12);ctx.clip();ctx.fillStyle='#e0efe8';ctx.fillRect(x,y,w,h);
 ctx.translate(x+w/2,y+h/2);ctx.rotate(rotation*Math.PI/180);
 const sw=photo.naturalWidth,sh=photo.naturalHeight,sideways=rotation%180!==0;
 const k=Math.max((sideways?h:w)/sw,(sideways?w:h)/sh);
 ctx.drawImage(photo,-sw*k/2,-sh*k/2,sw*k,sh*k);ctx.restore()
}
function strokeRect(x,y,w,h,r,c,lw){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.stroke()}
function dot(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
function sparkle(x,y,r,c){
 ctx.save();ctx.translate(x,y);ctx.beginPath();
 for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,rrr=i%2?r*.27:r;let px=Math.cos(a)*rrr,py=Math.sin(a)*rrr;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}
 ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.restore()
}
function pine(x,y,angle,len){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 ctx.lineCap='round';ctx.strokeStyle='#405d42';ctx.lineWidth=2.8;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(len*.42,-4,len,0);ctx.stroke();
 for(let i=0;i<14;i++){
  const q=(i+1)/15,xx=len*q,ll=(1-q*.73)*28;
  for(let side of [-1,1]){
   ctx.beginPath();ctx.moveTo(xx,0);ctx.quadraticCurveTo(xx+ll*.38,side*ll*.52,xx+ll*.82,side*ll);
   ctx.strokeStyle=['#306d58','#55896c','#80a681'][i%3];ctx.lineWidth=2.5;ctx.stroke();
  }
 }ctx.restore()
}
function branch(x,y,flip=1,scale=1){
 ctx.save();ctx.translate(x,y);ctx.scale(flip*scale,scale);
 pine(0,0,.32,110);pine(0,0,.78,91);pine(28,15,-.08,80);pine(18,30,1.08,72);
 for(let [xx,yy] of [[34,9],[40,23],[50,15]]){dot(xx,yy,7,'#ad3d44');dot(xx-2,yy-2,2,'#ffb6a2')}
 ctx.restore()
}
function drawPhotoInside(item,x,y,w,h,alpha=1){
 if(!item)return;const img=item.image,rot=item.rotation,sw=img.naturalWidth,sh=img.naturalHeight,sideways=rot%180!==0;
 ctx.save();ctx.globalAlpha*=alpha;ctx.beginPath();ctx.roundRect(x+4,y+4,w-8,h-8,11);ctx.clip();ctx.fillStyle='#e6f0e7';ctx.fillRect(x,y,w,h);
 ctx.translate(x+w/2,y+h/2);ctx.rotate(rot*Math.PI/180);const k=Math.min((sideways?h-8:w-8)/sw,(sideways?w-8:h-8)/sh);
 ctx.drawImage(img,-sw*k/2,-sh*k/2,sw*k,sh*k);ctx.restore()
}
function festivePhoto(x,y,w,h){
 const q=sequenceAt(video.currentTime,photos.length),item=photos[q.index];
 if(photos.length===1){const img=item.image,sideways=item.rotation%180!==0;const aspect=sideways?img.naturalHeight/img.naturalWidth:img.naturalWidth/img.naturalHeight;
  let fw=Math.min(w,h*aspect),fh=Math.min(h,w/aspect);x+=(w-fw)/2;y+=(h-fh)/2;w=fw;h=fh;}
 rect(x-8,y-8,w+16,h+16,20,'#b88d42');rect(x-5,y-5,w+10,h+10,18,'#f4dda0');rect(x,y,w,h,14,'#e6f0e7');strokeRect(x,y,w,h,14,'#ffffff',3);
 if(item){drawPhotoInside(item,x,y,w,h);if(q.blend>0)drawPhotoInside(photos[q.next],x,y,w,h,q.blend)}
 else{dot(x+w/2,y+h*.38,Math.min(w,h)*.15,'#99bfad');ctx.beginPath();ctx.ellipse(x+w/2,y+h*.73,w*.23,h*.19,0,0,Math.PI*2);ctx.fillStyle='#99bfad';ctx.fill();label('Фото ребёнка',x+w/2,y+h-22,19,'#53756a','center',w-16)}
}
function bauble(x,y,r,base){
 ctx.save();ctx.strokeStyle='#c2a15a';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y-r-64);ctx.lineTo(x,y-r-6);ctx.stroke();rect(x-6,y-r-7,12,8,2,'#b7954c');
 const g=ctx.createRadialGradient(x-r*.36,y-r*.42,2,x,y,r);g.addColorStop(0,'#fff6d8');g.addColorStop(.24,base);g.addColorStop(1,base==='#c34947'?'#9c3438':'#c49940');dot(x,y,r,g);
 ctx.strokeStyle='#fff0c1';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y,r*.75,r*.32,0,0,Math.PI*2);ctx.stroke();dot(x-r*.31,y-r*.4,r*.10,'#fff4d1');ctx.restore()
}
function festivePanel(x,y,w,h){
 const grd=ctx.createLinearGradient(x,y,x+w,y+h);grd.addColorStop(0,'#fff9e9');grd.addColorStop(.52,'#fffdf3');grd.addColorStop(1,'#f8e6bf');
 rect(x,y,w,h,26,'#2c6657');rect(x+5,y+5,w-10,h-10,23,'#d2ad60');rect(x+10,y+10,w-20,h-20,20,grd);
 strokeRect(x+19,y+19,w-38,h-38,15,'#e4c988',1.8);
 // Fine snow and gold stars, framing the portrait rather than covering it.
 for(let i=0;i<22;i++){
  const side=i%2,xx=x+(side?w-31-(i*11)%67:31+(i*11)%67),yy=y+90+(i*31)%(h-170);
  if(i%3===0)sparkle(xx,yy,4+(i%3)*2,'#d9b866');else dot(xx,yy,2+(i%2),'#d0decb');
 }
 branch(x+26,y+24,1,.95);branch(x+w-26,y+24,-1,.95);
 bauble(x+73,y+h*.47,15,'#c34947');bauble(x+w-73,y+h*.43,16,'#e1ba62');sparkle(x+104,y+h*.67,9,'#d7b86d');sparkle(x+w-105,y+h*.65,9,'#d7b86d');
 ctx.save();ctx.translate(x+28,y+h-28);ctx.rotate(-.8);pine(0,0,.15,90);pine(0,0,-.55,77);ctx.restore();
 ctx.save();ctx.translate(x+w-28,y+h-28);ctx.scale(-1,1);ctx.rotate(-.8);pine(0,0,.15,90);pine(0,0,-.55,77);ctx.restore();
}
function tabletGreeting(){
 festivePanel(338,78,604,484);
 label(gender==='girl'?'Наша подруга':'Наш друг',640,119,25,'#366859');
 label(name,640,154,38,'#a93f40','center',390);
 festivePhoto(465,192,350,301);
 label('С Новым годом!',640,530,27,'#356857','center',440);
}
function finalGreeting(){
 festivePanel(305,46,666,537);
 label(gender==='girl'?'Дорогая наша подруга':'Дорогой наш друг',638,91,25,'#326c59','center',420);
 label(name+'!',638,127,42,'#b33c43','center',400);
 festivePhoto(433,159,410,280);
 label('С наступающим',638,470,40,'#326c59','center',540);
 label('Новым годом!',638,522,51,'#b33c43','center',540);
}
function render(){
 ctx.clearRect(0,0,W,H);const t=sourceAt(video.currentTime)-18.85;
 if(t>=28.15&&t<35.5){
  let u=Math.max(0,Math.min(1,(t-28.15)/(29.30-28.15)));u=u*u*(3-2*u);
  if(u>=.5){
   const rot=Math.max(.045,Math.abs(Math.cos(Math.PI*u))),w=(178+(630-178)*u)*rot,h=113+(510-113)*u,cx=720+(640-720)*u,y=405+(65-405)*u;
   ctx.save();ctx.translate(cx,y);ctx.scale(w/630,h/510);ctx.translate(-640,-65);
   tabletGreeting();
   ctx.restore()
  }
 }
 if(video.currentTime>=51.35&&video.currentTime<67.6){
  finalGreeting()
 }
 if(exportJob?.recording)captureExportFrame();
 $('seek').value=video.currentTime;
 $('time').textContent=Math.floor(video.currentTime/60)+':'+String(Math.floor(video.currentTime%60)).padStart(2,'0');
 $('play').textContent=video.paused?'▶ Смотреть':'Ⅱ Пауза';
 requestAnimationFrame(render)
}
function apply(){name=$('name').value.trim()||'Рома';selectGenderForName();gender=document.querySelector('[name=gender]:checked').value}
async function start(reset){apply();const mode=namedMode();if(mode!==currentMode){currentMode=mode;video.src='greeting-v20-'+mode+'.mp4';reset=true;}if(reset)video.currentTime=0;try{await video.play();$('status').textContent=modeStatus()}catch(e){$('status').textContent='Нажми «Смотреть», чтобы запустить видео.'}}
$('form').addEventListener('submit',e=>{e.preventDefault();start(true);$('stage').scrollIntoView({behavior:'smooth',block:'center'})});
$('play').addEventListener('click',()=>video.paused?start(video.ended):video.pause());
$('stop').onclick=()=>{video.pause();video.currentTime=0};
$('seek').oninput=e=>{video.currentTime=Number(e.target.value)};
// Keep video and its live personalized overlay unified. iPhone/Telegram may block
// the system Fullscreen API or device rotation; provide a viewport-filling player.
const movie=$('movie'),fullscreenButton=$('fullscreen');
let cinemaTimer=0,nativeCinema=false,cinemaScroll=0;
function cinemaOpen(){return movie.classList.contains('cinema')}
function sizeCinema(){
 if(!cinemaOpen())return;
 const view=window.visualViewport;
 const w=view?.width||window.innerWidth,h=view?.height||window.innerHeight;
 const portrait=h>w;
 const fw=portrait?h:w,fh=portrait?w:h;
 const pw=Math.min(fw,fh*16/9),ph=pw*9/16;
 for(const [key,val] of Object.entries({'--view-w':w,'--view-h':h,'--view-x':view?.offsetLeft||0,'--view-y':view?.offsetTop||0,'--frame-w':fw,'--frame-h':fh,'--picture-w':pw,'--picture-h':ph}))movie.style.setProperty(key,val+'px');
 movie.style.setProperty('--frame-turn',portrait?'90deg':'0deg');
}
function showCinemaControls(){
 clearTimeout(cinemaTimer);movie.classList.remove('controls-hidden');
 if(cinemaOpen()&&!video.paused)cinemaTimer=setTimeout(()=>movie.classList.add('controls-hidden'),3500);
}
function closeCinema(){
 if(!cinemaOpen())return;
 clearTimeout(cinemaTimer);nativeCinema=false;movie.classList.remove('cinema','controls-hidden');
 document.documentElement.classList.remove('cinema-active');document.body.classList.remove('cinema-active');
 fullscreenButton.textContent='⛶';fullscreenButton.setAttribute('aria-label','Во весь экран');fullscreenButton.title='Во весь экран';
 if(document.fullscreenElement===movie)document.exitFullscreen().catch(()=>{});
 window.scrollTo(0,cinemaScroll);
}
function enterCinema(){
 cinemaScroll=window.scrollY;movie.classList.add('cinema');document.documentElement.classList.add('cinema-active');document.body.classList.add('cinema-active');
 fullscreenButton.textContent='✕';fullscreenButton.setAttribute('aria-label','Выйти из полноэкранного режима');fullscreenButton.title='Выйти';
 sizeCinema();showCinemaControls();
 // Standard fullscreen, when available, removes surrounding browser chrome. On
 // iPhone there is only native video fullscreen in many WebViews, which would
 // discard the child's name/photos. Never use native video-only fullscreen.
 if(document.fullscreenEnabled&&movie.requestFullscreen){movie.requestFullscreen().then(()=>{if(cinemaOpen()){nativeCinema=true;sizeCinema()}else if(document.fullscreenElement===movie)document.exitFullscreen().catch(()=>{})}).catch(()=>{sizeCinema()})}
}
fullscreenButton.onclick=()=>cinemaOpen()?closeCinema():enterCinema();
window.addEventListener('resize',sizeCinema);window.addEventListener('orientationchange',sizeCinema);window.visualViewport?.addEventListener('resize',sizeCinema);window.visualViewport?.addEventListener('scroll',sizeCinema);
document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement===movie){nativeCinema=true;sizeCinema()}else if(nativeCinema)closeCinema()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cinemaOpen())closeCinema()});
$('stage').addEventListener('click',()=>{if(cinemaOpen()){if(movie.classList.contains('controls-hidden'))showCinemaControls();else if(!video.paused){clearTimeout(cinemaTimer);movie.classList.add('controls-hidden')}}});
movie.querySelector('.controls').addEventListener('pointerdown',showCinemaControls);
video.addEventListener('play',showCinemaControls);video.addEventListener('pause',showCinemaControls);video.addEventListener('ended',showCinemaControls);

function updateThumb(){
 const item=photos[previewIndex];$('thumb').replaceChildren();if(item){const clone=item.image.cloneNode();clone.style.transform='rotate('+item.rotation+'deg)';$('thumb').append(clone);$('filename').textContent=photos.length===1?item.name:'Добавлено фотографий: '+photos.length+' из '+MAX_PHOTOS}else{$('thumb').textContent='📷';$('filename').textContent='Выбрать фотографии'}
 $('rotate').hidden=!item;$('remove').hidden=!item;$('photoNav').hidden=photos.length<2;$('photoCounter').textContent=(previewIndex+1)+' / '+photos.length;$('prevPhoto').disabled=previewIndex<=0;$('nextPhoto').disabled=previewIndex>=photos.length-1;
}
function readPhoto(file){return new Promise(resolve=>{const blobURL=URL.createObjectURL(file),img=new Image();img.onload=()=>resolve({image:img,url:blobURL,name:file.name,rotation:0});img.onerror=()=>{URL.revokeObjectURL(blobURL);resolve(null)};img.src=blobURL})}
$('file').onchange=async e=>{
 if(exportJob||photosLoading)return;const selection=Array.from(e.target.files||[]);e.target.value='';if(!selection.length)return;
 const free=MAX_PHOTOS-photos.length;if(free<=0){$('status').textContent='Можно добавить до пяти фотографий. Удали одну, чтобы выбрать другую.';return}
 photosLoading=true;$('export').disabled=true;$('status').textContent='Загружаем фотографии…';
 const results=await Promise.all(selection.slice(0,free).map(readPhoto));const added=results.filter(Boolean);photos.push(...added);previewIndex=0;photosLoading=false;$('export').disabled=false;updateThumb();
 $('status').textContent=added.length?('Добавлено '+photos.length+' из '+MAX_PHOTOS+' фотографий. '+(selection.length>free?'Лишние фотографии не добавлены. ':'')+(results.some(x=>!x)?'Некоторые фотографии не открылись. ':'' )+'Они остаются на устройстве.'):'Не удалось открыть выбранные фотографии. Попробуй JPG или PNG.';
};
$('prevPhoto').onclick=()=>{if(previewIndex>0){previewIndex--;updateThumb()}};$('nextPhoto').onclick=()=>{if(previewIndex<photos.length-1){previewIndex++;updateThumb()}};
$('rotate').onclick=()=>{const item=photos[previewIndex];if(item){item.rotation=(item.rotation+90)%360;updateThumb()}};
$('remove').onclick=()=>{const [item]=photos.splice(previewIndex,1);if(item)URL.revokeObjectURL(item.url);previewIndex=Math.max(0,Math.min(previewIndex,photos.length-1));updateThumb();$('status').textContent='Осталось фотографий: '+photos.length+'.'};

// Browser-local composition of the exact selected greeting; no photo/name uploads.
let exportJob=null, exportAudio=null, audioSource=null, saveURL=null, savedFile=null;
const exportCanvas=document.createElement('canvas'); exportCanvas.width=854;exportCanvas.height=480;
const exportCtx=exportCanvas.getContext('2d',{alpha:false});
function captureExportFrame(){
 if(video.readyState>=2){exportCtx.drawImage(video,0,0,854,480);exportCtx.drawImage(screen,0,0,854,480)}
 const progress=video.duration?Math.min(99,Math.floor(video.currentTime/video.duration*100)):0;
 $('exportprogress').value=progress;$('exportstatus').textContent='Создаём видео: '+progress+'%. Не закрывай страницу и не блокируй экран.';
}
function setExportLock(locked){
 for(const el of [$('play'),$('stop'),$('seek'),$('fullscreen'),$('export'),$('name'),$('file'),$('rotate'),$('remove'),$('prevPhoto'),$('nextPhoto'),...document.querySelectorAll('#form [name=gender],#form button[type=submit]')])el.disabled=locked;
 $('cancelExport').hidden=!locked;if(!locked)updateThumb();
}
function resetExportResult(){if(saveURL)URL.revokeObjectURL(saveURL);saveURL=null;savedFile=null;$('savefile').hidden=true;$('sharefile').hidden=true;$('exportprogress').value=0}
function audioForExport(){
 if(!exportAudio){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Этот браузер не поддерживает запись звука.');exportAudio=new AC();audioSource=exportAudio.createMediaElementSource(video);audioSource.connect(exportAudio.destination)}
 const destination=exportAudio.createMediaStreamDestination();audioSource.connect(destination);return destination;
}
function stopExport(cancelled=false){
 const job=exportJob;if(!job)return;job.cancelled=cancelled;
 video.pause();
 if(job.recorder&&job.recorder.state!=='inactive'){job.recorder.stop();return}
 finishExport(job)
}
function finishExport(job){
 if(job!==exportJob)return;exportJob=null;
 try{audioSource?.disconnect(job.destination)}catch{}
 job.stream?.getVideoTracks().forEach(t=>t.stop());job.destination?.stream.getTracks().forEach(t=>t.stop());
 if(job.wakeLock)job.wakeLock.release().catch(()=>{});
 video.removeEventListener('ended',job.onEnd);video.removeEventListener('error',job.onError);
 setExportLock(false);
 if(job.cancelled){$('exportstatus').textContent='Сохранение отменено.';return}
 if(job.error){$('exportstatus').textContent=job.error;return}
 if(!job.chunks.length){$('exportstatus').textContent='Не удалось сформировать файл. Попробуй ещё раз.';return}
 const mime=job.recorder.mimeType||job.chunks[0].type||'video/webm';const ext=mime.includes('mp4')?'mp4':'webm';
 const blob=new Blob(job.chunks,{type:'video/'+ext});
 if(blob.size<10000){$('exportstatus').textContent='Файл получился пустым. Попробуй в Safari или Chrome.';return}
 const filename='Новогоднее поздравление — '+job.name.replace(/[\\/:*?"<>|]/g,'_')+'.'+ext;
 savedFile=new File([blob],filename,{type:'video/'+ext});saveURL=URL.createObjectURL(blob);
 const link=$('savefile');link.href=saveURL;link.download=filename;link.textContent='Сохранить видео · '+ext.toUpperCase()+' · '+(blob.size/1048576).toFixed(1)+' МБ';link.hidden=false;
 if(navigator.canShare?.({files:[savedFile]}))$('sharefile').hidden=false;
 $('exportprogress').value=100;$('exportstatus').textContent='Видео готово! Нажми «Сохранить видео» или «Поделиться».';
}
function waitForVideo(){return video.readyState>=2?Promise.resolve():new Promise((resolve,reject)=>{
 const timer=setTimeout(()=>{clear();reject(Error('Видео не загрузилось. Проверь интернет и попробуй снова.'))},20000);
 const clear=()=>{clearTimeout(timer);video.removeEventListener('loadeddata',ok);video.removeEventListener('error',bad)};
 const ok=()=>{clear();resolve()};const bad=()=>{clear();reject(Error('Не удалось загрузить видео.'))};
 video.addEventListener('loadeddata',ok,{once:true});video.addEventListener('error',bad,{once:true})
})}
function waitForSeek(){return !video.seeking?Promise.resolve():new Promise((resolve,reject)=>{
 const timer=setTimeout(()=>{clear();reject(Error('Не удалось начать запись с начала.'))},8000);
 const clear=()=>{clearTimeout(timer);video.removeEventListener('seeked',ok)};const ok=()=>{clear();resolve()};video.addEventListener('seeked',ok,{once:true})
})}
async function exportGreeting(){
 if(exportJob||photosLoading)return;apply();resetExportResult();$('exportpanel').hidden=false;
 if(!window.MediaRecorder||!exportCanvas.captureStream){$('exportstatus').textContent='Запись видео в этом браузере недоступна. Открой эту страницу в Safari или Chrome.';return}
 const job={name,recording:false,chunks:[],cancelled:false};exportJob=job;setExportLock(true);$('exportstatus').textContent='Подготавливаем видео…';
 try{
  // Resume audio inside the original click gesture for Safari/iPhone.
  job.destination=audioForExport();await exportAudio.resume();if(exportJob!==job)return;
  video.pause();video.preload='auto';const mode=namedMode();if(mode!==currentMode){currentMode=mode;video.src='greeting-v20-'+mode+'.mp4'}
  await waitForVideo();if(exportJob!==job)return;video.currentTime=0;await waitForSeek();if(exportJob!==job)return;
  exportCtx.drawImage(video,0,0,854,480);exportCtx.drawImage(screen,0,0,854,480);
  job.stream=exportCanvas.captureStream(20);for(const t of job.destination.stream.getAudioTracks())job.stream.addTrack(t);
  if(!job.stream.getAudioTracks().length)throw Error('Не удалось подключить звуковую дорожку.');
  const types=['video/mp4;codecs=avc1.42001f,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm'];
  const settings={videoBitsPerSecond:950000,audioBitsPerSecond:96000};
  for(const type of types){if(!MediaRecorder.isTypeSupported(type))continue;try{job.recorder=new MediaRecorder(job.stream,{...settings,mimeType:type});break}catch{}}
  if(!job.recorder)job.recorder=new MediaRecorder(job.stream,settings);
  job.recorder.ondataavailable=e=>{if(e.data.size)job.chunks.push(e.data)};
  job.recorder.onstop=()=>finishExport(job);
  job.recorder.onerror=()=>{job.error='Ошибка записи. Попробуй ещё раз в обычном браузере.';stopExport()};
  job.onEnd=()=>stopExport();job.onError=()=>{job.error='Видео прервалось, попробуй ещё раз.';stopExport()};
  video.addEventListener('ended',job.onEnd,{once:true});video.addEventListener('error',job.onError,{once:true});
  // Capture the first frame and hold the final frame briefly for complete audio/video muxing.
  job.recording=true;job.recorder.start(500);await video.play();
  if(navigator.wakeLock?.request){navigator.wakeLock.request('screen').then(lock=>{if(exportJob===job)job.wakeLock=lock;else lock.release()}).catch(()=>{})}
  $('stage').scrollIntoView({behavior:'smooth',block:'center'});
 }catch(err){job.error=err.message||'Не удалось начать сохранение.';stopExport()}
}
$('export').onclick=exportGreeting;$('cancelExport').onclick=()=>stopExport(true);
$('sharefile').onclick=async()=>{if(!savedFile)return;try{await navigator.share({files:[savedFile],title:'Новогоднее поздравление'})}catch(e){if(e.name!=='AbortError')$('exportstatus').textContent='Не получилось открыть меню. Нажми «Сохранить видео».'}};
window.addEventListener('pagehide',()=>{if(exportJob)stopExport(true);if(saveURL)URL.revokeObjectURL(saveURL)});
$('name').addEventListener('change',selectGenderForName);$('name').value='Рома';render();
