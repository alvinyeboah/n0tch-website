(() => {
const host=document.getElementById('listening-demo')
const root=host.attachShadow({mode:'open'})
root.append(document.getElementById('listening-template').content.cloneNode(true))

const $=s=>root.querySelector(s), lines=['Meet me at the bend','Where the city ends','We could take it slow','Let the headlights fade','•   •   •','Windows open wide','Salt against the glass','Let the night roll by'], cues=[[0,.55,1.1,1.44,2.2],[4,4.6,5.1,6.3],[8,8.35,9,9.5,10.2],[12,12.4,13,14.1],[16,17,18],[20,21,22],[24,24.7,25.5,26],[28,28.4,29,30,30.6]]
const rows=lines.map(l=>{let p=document.createElement('p');for(let w of l.split(/ +/)){let s=document.createElement('span');s.textContent=w;p.append(s,' ')}$('article').append(p);return p})
let t=9.6,last=performance.now(),run=!matchMedia("(prefers-reduced-motion: reduce)").matches,word=true,single=false,prev=-1
function layout(){let narrow=innerWidth<=innerHeight;root.querySelector("#player").classList.toggle('single',single||narrow);$('#mode').hidden=narrow;$('#mode').textContent=single?'Try Sleeve':'Try Single'}
window.addEventListener('resize',layout);layout()
$('#play').textContent=run?'Pause':'Play'
$('#mode').onclick=()=>{single=!single;layout()}
$('#play').onclick=e=>{run=!run;e.target.textContent=run?'Pause':'Play'}
$('#words').onclick=e=>{word=!word;e.target.textContent=word?'Line sync':'Word sync'}
$('#missing').onclick=e=>e.target.textContent=root.querySelector("#player").classList.toggle('empty')?'Restore lyrics':'No lyrics'
$('input').oninput=e=>t=+e.target.value
function frame(now){if(!visible)return;if(run)t=(t+(now-last)/1000)%32;last=now;let i=Math.floor(t/4)
if(i!==prev){rows.forEach((p,j)=>p.dataset.d=j-i);prev=i}
Array.from(rows[i].children).forEach((s,k)=>s.classList.toggle('lit',word&&t>=cues[i][k]))
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){$('#label').style.rotate=t*45+'deg';$('#arm').style.rotate=18+t*.65+'deg'}
$('input').value=t;$('output').textContent='0:'+String(Math.floor(t)).padStart(2,'0');requestAnimationFrame(frame)}
let visible=false
new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting && !visible){last=performance.now();requestAnimationFrame(frame)}
  visible=entry.isIntersecting
}).observe(host)

})()
