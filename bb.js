/* Bench Bridge module framework: Learn (animated steps + check-offs), Practice, Assessment, scoring. */
(function(){
const $=i=>document.getElementById(i);
const LOGO='<svg width="34" height="22" viewBox="0 0 34 22" aria-hidden="true" style="width:34px"><path d="M2 20h30" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M5 20V14q12-14 24 0v6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M11 9v11M17 7v13M23 9v11" stroke="#fff" stroke-width="2"/></svg>';
const DONE='<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" style="width:18px"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

window.BB={store,module(M){
 const KEY='bb-learned-'+M.id,N=M.steps.length;
 let learned=Math.min(N,+store.get(KEY)||0);
 const F={view:null,mode:'practice',st:{},mist:[],log:[],over:false,extra:'',task:null,stat:''};

 document.body.insertAdjacentHTML('afterbegin',`
<header class="top band"><div class="wrap"><div>
 <div class="brand">${LOGO}Bench Bridge<span class="tag">Prototype</span></div>
 <h1>${M.title}, module ${M.num}</h1><p>${M.blurb}</p></div>
 <div class="mode" role="group" aria-label="Mode"><button id="m-l">Learn</button><button id="m-g">Practice</button><button id="m-a">Assessment</button></div>
</div></header>
<main class="band">
 <div class="wrap" id="learn">
  <h2>${M.learnTitle}</h2>
  <p>${M.intro} Your score is 100 minus 8 for each mistake, so you can make at most 2 and still hit the 80 you need to pass. Repeating the same mistake doesn't cost extra. Each card's important tips are exactly what the sim counts as mistakes.</p>
  <ol class="lsteps" id="lsteps"></ol>
  <div class="ctlbox"><p><b>In the sim:</b> ${M.controls}</p>
   <div style="display:grid;gap:8px;min-width:min(100%,260px)"><button id="go-p">Start practice</button><div class="pbar"><i id="lbar"></i></div><span id="lprog" style="font-size:14px;color:#dfe6ff"></span></div></div>
 </div>
 <div class="wrap grid" id="simv" hidden>
  <div class="stage" id="stage"></div>
  <aside><div class="card" id="taskc"></div><div class="card"><h2>Status</h2><div id="stat"></div></div><div class="card"><h2>Bench log</h2><ol class="log" id="log"></ol></div></aside>
 </div>
</main>
${M.why?'<section class="band why"><div class="wrap"><h2>Why each step matters</h2><div class="cols">'+M.why.map(w=>'<div><h3>'+w[0]+'</h3><p>'+w[1]+'</p></div>').join('')+'</div></div></section>':''}
<footer>Bench Bridge prototype. Scores are practice scores, not an accredited certificate. Amounts and timings are simplified for teaching.</footer>`);

 const art=i=>'<svg viewBox="0 0 160 130" aria-hidden="true">'+M.steps[i].art+'</svg>';
 $('lsteps').innerHTML=M.steps.map((x,i)=>'<li>'+art(i)+'<span class="n">Step '+(i+1)+'</span><h3>'+x.h+'</h3><p>'+x.p+'</p><div class="tips"><b>Important tips</b><ul>'+x.x.map(m=>'<li>'+m+'</li>').join('')+'</ul></div><button class="b chk" data-li="'+i+'">Got it</button></li>').join('');

 function renderLearn(){
  document.querySelectorAll('#lsteps>li').forEach((li,i)=>{const d=i<learned,lock=i>learned;li.classList.toggle('done',d);li.classList.toggle('locked',lock);
   const b=li.querySelector('.chk');b.disabled=lock;b.setAttribute('aria-pressed',d);b.innerHTML=d?DONE+' Checked off':lock?'Finish step '+i+' first':'Got it'});
  $('lprog').textContent=learned+' of '+N+' steps checked off';$('lbar').style.width=(learned/N*100)+'%';
  const all=learned>=N;$('go-p').disabled=!all;$('go-p').textContent=all?'Start practice':'Check off all '+N+' steps to start'}
 $('lsteps').addEventListener('click',e=>{const b=e.target.closest('[data-li]');if(!b||b.disabled)return;const i=+b.dataset.li;learned=i<learned?i:i+1;store.set(KEY,learned);renderLearn();views();
  const nb=document.querySelector('[data-li="'+(i+1)+'"]');if(nb&&!nb.disabled&&i+1===learned)nb.focus({preventScroll:true})});

 const score=()=>Math.max(0,100-8*F.mist.length);
 const api={
  get mode(){return F.mode},get over(){return F.over},get st(){return F.st},get practice(){return F.mode==='practice'},
  // each mistake is charged once per key (default: its message). Repeats are logged but cost nothing.
  mistake(m,why,key){key=key||m;F.charged=F.charged||{};if(F.charged[key]){api.log('warn','<b>'+m+'</b> Already counted, so no extra points off.');return false}F.charged[key]=1;F.mist.push({m,why});api.log('err','<b>'+m+'</b> '+why);return true},
  log(k,m){F.log.unshift({k,m});F.log.length=Math.min(F.log.length,40);aside()},
  task(t,h,prog){F.task={t,h,prog};aside()},
  stat(html){F.stat=html;$('stat').innerHTML=html},
  finish(extra){if(F.over)return;F.over=true;F.extra=extra||'';
   const k='bb-best-'+M.id+'-'+F.mode,sc=score();if(sc>(+(store.get(k)??-1)))store.set(k,sc);aside();M.redraw&&M.redraw()},
 };

 function aside(){
  if(!F.over){const T=F.task||{t:'',h:''};
   $('taskc').innerHTML='<div class="kicker">'+(F.mode==='practice'?'Practice':'Assessment')+'</div><div class="task">'+T.t+'</div>'+(F.mode==='practice'&&T.h?'<div class="hint">'+T.h+'</div>':F.mode==='practice'?'':'<p class="note" style="margin:0">No hints in assessment mode.</p>')
   +(T.prog?'<div class="steps">'+Array.from({length:T.prog[1]},(_,i)=>'<i class="'+(i<T.prog[0]?'d':i===T.prog[0]?'c':'')+'"></i>').join('')+'</div>':'')}
  else{const sc=score(),ok=sc>=80,u={};F.mist.forEach(x=>{const m=typeof x==='string'?x:x.m;u[m]=u[m]||{c:0,why:x.why||''};u[m].c++});
   $('taskc').innerHTML='<div class="kicker">Module complete · '+F.mode+'</div><div class="score">'+sc+'</div><div class="pass" style="color:var('+(ok?'--ok':'--err')+')">'+(ok?'Passed':'Not yet, 80 to pass')+'</div>'
   +'<p class="note" style="margin:14px 0 6px">'+(F.mist.length?'100 − 8 × '+F.mist.length+' mistake'+(F.mist.length>1?'s':'')+':':'No mistakes. Clean run.')+'</p>'
   +(F.mist.length?'<ul style="margin:0 0 12px;padding-left:20px;font-size:15px">'+Object.entries(u).map(([m,o])=>'<li style="margin-bottom:6px"><b>'+m+(o.c>1?' ×'+o.c:'')+'</b>'+(o.why?'<br><span class="note">'+o.why+'</span>':'')+'</li>').join('')+'</ul>':'')
   +F.extra+'<div class="row" style="margin-top:12px"><button class="b pri" id="again">Try again</button>'+(F.mode==='practice'?'<button class="b" id="toA">Take the assessment</button>':'')+'</div><p class="note" style="margin:12px 0 0">Practice score, not an accredited certificate.</p>';
   $('again').onclick=()=>start(F.mode);if($('toA'))$('toA').onclick=()=>start('assessment')}
  $('stat').innerHTML=F.stat;
  $('log').innerHTML=F.log.slice(0,7).map(e=>'<li class="'+e.k+'">'+e.m+'</li>').join('')}

 function start(mode){F.mode=mode;F.st={};F.mist=[];F.charged={};F.log=[{k:'info',m:M.startMsg}];F.over=false;F.extra='';F.task=null;F.stat='';F.view='sim';
  $('stage').innerHTML='';M.mount($('stage'),api);views();aside()}
 function views(){
  const lk=learned<N;if(lk&&F.view==='sim'&&!F.started)F.view='learn';
  const L=F.view==='learn';$('learn').hidden=!L;$('simv').hidden=L;
  $('m-l').setAttribute('aria-pressed',L);$('m-g').setAttribute('aria-pressed',!L&&F.mode==='practice');$('m-a').setAttribute('aria-pressed',!L&&F.mode==='assessment');
  $('m-g').disabled=$('m-a').disabled=lk;$('m-g').title=$('m-a').title=lk?'Check off the Learn steps first':'';renderLearn()}
 const toSim=()=>{F.started=true;views();$('simv').scrollIntoView({block:'start'})};
 $('m-l').onclick=()=>{F.view='learn';views()};
 $('go-p').onclick=()=>{if(F.mode!=='practice'||!F.mounted){F.mounted=true;start('practice')}F.view='sim';toSim()};
 $('m-g').onclick=()=>{if(F.mode!=='practice'||!F.mounted){F.mounted=true;start('practice')}F.view='sim';toSim()};
 $('m-a').onclick=()=>{if(F.mode!=='assessment'||!F.mounted){F.mounted=true;start('assessment')}F.view='sim';toSim()};

 const hot=window.claude&&window.claude.hot;
 let booted=false;
 const boot=d=>{if(booted)return;booted=true;
  if(d&&d.id===M.id&&d.F&&d.F.st){try{Object.assign(F,d.F);learned=Math.max(learned,d.learned||0);$('stage').innerHTML='';M.mount($('stage'),api);views();aside();return}catch(e){F.log=[];F.mist=[];F.over=false}}
  {F.mounted=true;start('practice');F.view='learn';views()}};
 F.view='learn';views();
 // the host's ready callback can fail to arrive (seen when a module is reopened inside the hub), so start on our own after a moment
 if(hot){hot.snapshot(()=>({id:M.id,F,learned}));hot.ready?hot.ready(boot):boot(hot.data);setTimeout(()=>boot(null),700)}else boot(null);
}};
})();
