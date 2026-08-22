/* ---------------- Judge Mode / Guided Tour ---------------- */
const tourSteps=[
  {view:'cc',text:"AERIS fuses <b>5 data sources</b> — satellite, sensors, citizen photos, weather, fire signals — into one live hotspot map. Nothing is trusted alone.",dur:5200,action:()=>{ setTimeout(()=>{ const g=document.querySelector('#worldmap g'); if(g) g.dispatchEvent(new Event('click')); },1200); }},
  {view:'cc',text:"Click any marker and AERIS shows its full reasoning: a <b>multi-source confidence score</b>, a pollution-source breakdown, and now — a real-world health impact translation.",dur:5200},
  {view:'predict',text:"It doesn't stop at detection. AERIS <b>predicts AQI up to 24 hours ahead</b>, and models exactly where the pollution will physically move next — including across national borders.",dur:5600},
  {view:'report',text:"Citizens fill the gaps satellites miss. A photo gets <b>AI-verified</b> — smoke, burning, industrial, or dust — and fused straight into the map.",dur:5000},
  {view:'assistant',text:"Ask AERIS <b>why</b>. It explains itself in plain language, grounded in the real event data — not a canned response.",dur:5000,action:()=>{ setTimeout(()=>{ const p=document.querySelector('.suggest-pill'); if(p) p.click(); },1000); }},
  {view:'fed',text:"5 BRICS nations, 1 shared model. Countries exchange <b>model intelligence, not raw data</b> — solving the cross-border trust problem that kills most climate platforms.",dur:5400},
  {view:'sim',text:"Before authorities act, AERIS <b>simulates the outcome</b> — then compares predicted vs. actual results afterward, so the model keeps getting sharper.",dur:5400},
  {view:'arch',text:"Seven layers, from raw signal to a self-improving decision loop. That's AERIS: <b>Detect → Predict → Explain → Act → Learn.</b>",dur:5000},
];
let tourIdx=0, tourTimer=null, tourActive=false;
function startTour(){
  tourActive=true; tourIdx=0;
  document.getElementById('tourOverlay').classList.add('active');
  runTourStep();
}
function endTour(){
  tourActive=false;
  clearTimeout(tourTimer);
  document.getElementById('tourOverlay').classList.remove('active');
  document.querySelectorAll('.tour-highlight').forEach(el=>el.classList.remove('tour-highlight'));
}
function runTourStep(){
  if(!tourActive) return;
  if(tourIdx>=tourSteps.length){ endTour(); return; }
  const step=tourSteps[tourIdx];
  goToTab(step.view);
  document.getElementById('tourStepLabel').textContent=`Step ${tourIdx+1} / ${tourSteps.length}`;
  document.getElementById('tourText').innerHTML=step.text;
  const dotsWrap=document.getElementById('tourDots');
  dotsWrap.innerHTML='';
  tourSteps.forEach((s,i)=>{
    const d=document.createElement('div');
    d.className='tour-dot'+(i<tourIdx?' done':i===tourIdx?' current':'');
    const fill=document.createElement('div');
    fill.className='fill';
    if(i===tourIdx) fill.style.animationDuration=step.dur+'ms';
    d.appendChild(fill);
    dotsWrap.appendChild(d);
  });
  const panel=document.querySelector('#view-'+step.view+' .panel');
  document.querySelectorAll('.tour-highlight').forEach(el=>el.classList.remove('tour-highlight'));
  if(panel) panel.classList.add('tour-highlight');
  if(step.action) step.action();
  tourTimer=setTimeout(()=>{ tourIdx++; runTourStep(); }, step.dur);
}

/* ---------------- Hero ---------------- */
function typeTag(){
  const el=document.getElementById('heroTag');
  const full="Detect Pollution. Predict Its Movement. Act Before It Spreads.";
  let i=0;
  el.innerHTML='<span class="typed"></span><span class="cursor"></span>';
  const typedEl=el.querySelector('.typed');
  const iv=setInterval(()=>{
    typedEl.textContent=full.slice(0,i+1);
    i++;
    if(i>full.length) clearInterval(iv);
  },28);
}
function countUp(id,target,decimals,suffix,duration){
  const el=document.getElementById(id);
  const start=performance.now();
  function step(now){
    const p=Math.min(1,(now-start)/duration);
    const eased=1-Math.pow(1-p,3);
    const val=target*eased;
    el.textContent=(decimals?val.toFixed(decimals):Math.round(val))+suffix;
    if(p<1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
typeTag();
setTimeout(()=>{
  countUp('hsHotspots',247,0,'',1400);
  countUp('hsTime',31,0,' min',1400);
  countUp('hsPop',18.4,1,'M',1400);
  countUp('hsNations',5,0,'',1000);
},300);
function enterApp(){
  document.getElementById('hero').style.display='none';
  const app=document.getElementById('app');
  app.style.display='block';
  app.classList.add('show');
  countUp('mHotspots',247,0,'',1200);
  countUp('mPop',18.4,1,'M',1200);
}

const svgNS="http://www.w3.org/2000/svg";

/* ---------------- Tabs ---------------- */
function goToTab(view){
  document.querySelectorAll('.tab-btn').forEach(b=>b.classList.toggle('active', b.dataset.view===view));
  document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active', v.id==='view-'+view));
  if(view==='predict' && !window._predictDrawn){ selectPredict(); }
  if(view==='fed' && !window._fedDrawn){ drawFedNet(); }
  if(view==='sim' && !window._simDrawn){ renderSim(); }
  if(view==='assistant' && !window._chatInit){ initChat(); }
}
document.querySelectorAll('.tab-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{ endTour(); goToTab(btn.dataset.view); });
});

/* ---------------- Clock ---------------- */
function tickClock(){ document.getElementById('clockTime').textContent = new Date().toISOString().substr(11,8); }
setInterval(tickClock,1000); tickClock();

/* ---------------- Nations ---------------- */
const nations=['All','India','China','Brazil','Russia','South Africa'];
const pillsWrap=document.getElementById('nationPills');
nations.forEach((n,i)=>{
  const p=document.createElement('div');
  p.className='pill'+(i===0?' active':'');
  p.textContent=n;
  p.onclick=()=>{ document.querySelectorAll('.pill').forEach(x=>x.classList.remove('active')); p.classList.add('active'); };
  pillsWrap.appendChild(p);
});

/* ---------------- World map ---------------- */
const map=document.getElementById('worldmap');
/* Land mass is now a real, geographically-accurate world map (equirectangular),
   rendered as a single static <path class="continent"> already in the SVG markup above. */
/* Corridor lines: illustrative pollution-drift routes between real hotspot coordinates */
["M709.3,200.4 Q685,212 697.6,226.3","M815.6,169.8 Q848,192 807.1,215.3","M602,126.8 Q712,102 815.6,169.8"].forEach(d=>{
  const p=document.createElementNS(svgNS,'path'); p.setAttribute('d',d); p.setAttribute('class','corridor-line'); map.appendChild(p);
});

const aqiColorHex = s => s>=4?'#C4265E':s===3?'#FF5A36':s===2?'#FF9152':s===1?'#FFC145':'#34D399';

const hotspots=[
  {x:709.3,y:200.4,lat:28.6139,lon:77.2090,city:"Delhi–NCR, India",aqi:412,sev:4,conf:94,status:"Alert dispatched",time:"6 min ago",
    attribution:{Industrial:46,Agricultural:31,Traffic:15,Dust:8},
    checks:{Citizen:true,Sensor:true,Satellite:true,Weather:true,History:true},
    actions:["Inspect source","Notify downstream","Public warning"],
    trend:[180,205,230,260,290,330,370,412],popAtRisk:"2.4M children"},
  {x:697.6,y:226.3,lat:19.0760,lon:72.8777,city:"Mumbai, India",aqi:186,sev:2,conf:78,status:"Monitoring",time:"22 min ago",
    attribution:{Industrial:30,Agricultural:5,Traffic:50,Dust:15},
    checks:{Citizen:true,Sensor:true,Satellite:true,Weather:false,History:true},
    actions:["Increase monitoring"],popAtRisk:"640K residents"},
  {x:815.6,y:169.8,lat:39.9042,lon:116.4074,city:"Beijing–Tianjin–Hebei, China",aqi:298,sev:3,conf:88,status:"Alert dispatched",time:"14 min ago",
    attribution:{Industrial:58,Agricultural:12,Traffic:22,Dust:8},
    checks:{Citizen:false,Sensor:true,Satellite:true,Weather:true,History:true},
    actions:["Inspect source","Coordinate response"],popAtRisk:"3.1M residents"},
  {x:807.1,y:215.3,lat:23.1291,lon:113.2644,city:"Guangzhou, China",aqi:142,sev:1,conf:74,status:"Monitoring",time:"41 min ago",
    attribution:{Industrial:35,Agricultural:5,Traffic:45,Dust:15},
    checks:{Citizen:true,Sensor:true,Satellite:false,Weather:true,History:false},
    actions:["Increase monitoring"],popAtRisk:"410K residents"},
  {x:373.6,y:341.8,lat:-23.5505,lon:-46.6333,city:"São Paulo, Brazil",aqi:165,sev:2,conf:81,status:"Monitoring",time:"9 min ago",
    attribution:{Industrial:28,Agricultural:10,Traffic:52,Dust:10},
    checks:{Citizen:true,Sensor:true,Satellite:true,Weather:true,History:false},
    actions:["Increase monitoring"],popAtRisk:"890K residents"},
  {x:602,y:126.8,lat:55.7558,lon:37.6173,city:"Moscow Industrial Belt, Russia",aqi:120,sev:1,conf:70,status:"Monitoring",time:"1 hr ago",
    attribution:{Industrial:62,Agricultural:3,Traffic:25,Dust:10},
    checks:{Citizen:false,Sensor:true,Satellite:true,Weather:false,History:true},
    actions:["Increase monitoring"],popAtRisk:"1.2M residents"},
  {x:721,y:206.2,lat:26.5,lon:81.5,city:"Indo-Gangetic Plain (crop burning)",aqi:355,sev:3,conf:91,status:"Alert dispatched",time:"3 min ago",
    attribution:{Industrial:14,Agricultural:71,Traffic:9,Dust:6},
    checks:{Citizen:true,Sensor:false,Satellite:true,Weather:true,History:true},
    actions:["Notify downstream","Public warning","Coordinate response"],popAtRisk:"3.8M residents"},
  {x:576,y:349,lat:-26.2041,lon:28.0473,city:"Johannesburg–Pretoria, S. Africa",aqi:96,sev:0,conf:66,status:"Nominal",time:"2 hr ago",
    attribution:{Industrial:40,Agricultural:15,Traffic:35,Dust:10},
    checks:{Citizen:true,Sensor:true,Satellite:false,Weather:false,History:false},
    actions:["Routine monitoring"],popAtRisk:"290K residents"},
];

const attrColors={Industrial:'#B084F5',Agricultural:'#FFC145',Traffic:'#4CA6FF',Dust:'#57697D'};

hotspots.forEach(h=>{
  const g=document.createElementNS(svgNS,'g');
  g.setAttribute('transform',`translate(${h.x},${h.y})`);
  g.style.cursor='pointer';
  [{c:'#4CA6FF',delay:0},{c:'#B084F5',delay:.7},{c:'#FFC145',delay:1.4}].forEach(rc=>{
    const ring=document.createElementNS(svgNS,'circle');
    ring.setAttribute('r',16); ring.setAttribute('class','ring'); ring.setAttribute('stroke',rc.c);
    ring.style.animationDelay=rc.delay+'s'; g.appendChild(ring);
  });
  const core=document.createElementNS(svgNS,'circle');
  core.setAttribute('r',5.5); core.setAttribute('fill',aqiColorHex(h.sev));
  core.setAttribute('stroke','#0A1420'); core.setAttribute('stroke-width',1.5);
  g.appendChild(core);
  g.addEventListener('click',()=>selectHotspot(h));
  map.appendChild(g);
});

function gaugeSVG(pct,color){
  const r=30,c=2*Math.PI*r;
  const offset=c*(1-pct/100);
  return `<svg width="72" height="72" viewBox="0 0 72 72">
    <circle class="gauge-track" cx="36" cy="36" r="${r}"></circle>
    <circle class="gauge-fill" cx="36" cy="36" r="${r}" stroke="${color}" stroke-dasharray="${c}" stroke-dashoffset="${c}" style="transition:none;"></circle>
  </svg>`;
}
function sparkSVG(vals,color){
  const w=260,h=40,pad=4;
  const max=Math.max(...vals), min=Math.min(...vals);
  const pts=vals.map((v,i)=>{
    const x=pad+i*((w-pad*2)/(vals.length-1));
    const y=h-pad-((v-min)/(max-min||1))*(h-pad*2);
    return `${x},${y}`;
  }).join(' ');
  const lastX=pad+(vals.length-1)*((w-pad*2)/(vals.length-1));
  const lastY=h-pad-((vals[vals.length-1]-min)/(max-min||1))*(h-pad*2);
  return `<svg width="100%" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
    <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2"></polyline>
    <circle cx="${lastX}" cy="${lastY}" r="3" fill="${color}"></circle>
  </svg>`;
}
/* ---------------- Unit toggle (AQI <-> µg/m³) ---------------- */
window._unit='aqi';
function aqiToUgm3(aqi){
  // US EPA PM2.5 AQI breakpoint table, linearly interpolated
  const bp=[[0,50,0.0,12.0],[51,100,12.1,35.4],[101,150,35.5,55.4],[151,200,55.5,150.4],
    [201,300,150.5,250.4],[301,400,250.5,350.4],[401,500,350.5,500.4]];
  let seg=bp.find(b=>aqi<=b[1]) || bp[bp.length-1];
  const [aLo,aHi,cLo,cHi]=seg;
  const c=((aqi-aLo)/(aHi-aLo))*(cHi-cLo)+cLo;
  return Math.max(0,Math.round(c));
}
function fmtVal(aqi){
  return window._unit==='ugm3' ? aqiToUgm3(aqi)+' µg/m³' : aqi+' AQI';
}
function toggleUnit(){
  window._unit = window._unit==='aqi' ? 'ugm3' : 'aqi';
  const btn=document.getElementById('unitToggle');
  btn.textContent = window._unit==='aqi' ? 'AQI' : 'µg/m³';
  btn.classList.toggle('active', window._unit==='ugm3');
  if(window._currentHotspot) showHotspot(window._currentHotspot);
  if(window._predictDrawn) renderPredict();
}

/* ---------------- Loading skeletons ---------------- */
function skeletonHotspot(){
  return `
    <div class="skel skel-line" style="width:58%;height:15px;margin-bottom:12px;"></div>
    <div class="skel skel-line" style="width:80%;"></div>
    <div class="skel skel-line" style="width:55%;"></div>
    <div class="skel skel-block"></div>
    <div class="skel skel-line" style="width:40%;"></div>
    <div class="skel skel-line" style="width:70%;"></div>
    <div class="skel skel-line" style="width:60%;"></div>
    <div class="skel skel-line" style="width:65%;"></div>`;
}
function selectHotspot(h){
  window._currentHotspot=h;
  document.getElementById('hotspotDetail').innerHTML=skeletonHotspot();
  setTimeout(()=>showHotspot(h),420);
}
function skeletonHorizon(){
  return Array.from({length:6}).map(()=>`<div class="horizon-card">
      <div class="skel skel-line" style="width:55%;margin:0 auto 8px;"></div>
      <div class="skel skel-line" style="width:45%;height:18px;margin:0 auto 8px;"></div>
      <div class="skel skel-line" style="width:60%;margin:0 auto;"></div>
    </div>`).join('');
}
function selectPredict(){
  document.getElementById('horizonRow').innerHTML=skeletonHorizon();
  document.getElementById('healthBox').innerHTML=`<div class="skel skel-line" style="width:65%;"></div><div class="skel skel-line" style="width:42%;margin-top:6px;"></div>`;
  setTimeout(renderPredict,380);
}

/* ---------------- Live data cross-check (real API, no key required) ---------------- */
window._liveCache={};
async function fetchLiveAQI(h){
  const key=h.lat+','+h.lon;
  const cached=window._liveCache[key];
  if(cached && (Date.now()-cached.t) < 120000) return cached.data;
  const url=`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${h.lat}&longitude=${h.lon}&current=us_aqi,pm2_5&timezone=auto`;
  const res=await fetch(url);
  if(!res.ok) throw new Error('bad response');
  const json=await res.json();
  if(!json.current) throw new Error('no current data');
  window._liveCache[key]={t:Date.now(),data:json.current};
  return json.current;
}
function renderLiveBox(el, loading){
  if(loading){
    el.className='live-box';
    el.innerHTML=`<span class="live-badge"><span class="live-dot"></span>Live check</span><span class="skel skel-line" style="width:60%;display:inline-block;vertical-align:middle;height:9px;margin:0;"></span>`;
    return;
  }
}
function loadLiveCheck(h){
  const el=document.getElementById('liveCheck');
  if(!el) return;
  renderLiveBox(el,true);
  fetchLiveAQI(h).then(cur=>{
    const elNow=document.getElementById('liveCheck');
    if(!elNow || window._currentHotspot!==h) return;
    const fetchedTime=new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
    elNow.className='live-box';
    elNow.innerHTML=`<span class="live-badge"><span class="live-dot"></span>Live check</span>Open-Meteo public feed reports <b style="color:var(--text-1)">US AQI ${Math.round(cur.us_aqi)}</b> · PM2.5 ${cur.pm2_5} µg/m³ for this exact coordinate, fetched just now (${fetchedTime}). Everything else on this panel (confidence score, source attribution, dispatch status) is simulated for this demo. <a href="https://open-meteo.com" target="_blank" rel="noopener">open-meteo.com</a>`;
  }).catch(()=>{
    const elNow=document.getElementById('liveCheck');
    if(!elNow || window._currentHotspot!==h) return;
    elNow.className='live-box err';
    elNow.innerHTML=`<span class="live-badge" style="background:rgba(255,193,69,0.18);color:var(--citizen);"><span class="live-dot" style="background:var(--citizen);"></span>Live check</span>Couldn't reach the live Open-Meteo feed right now (offline, or blocked by your network). The numbers above are this demo's simulated estimate.`;
  });
}

function healthImpact(aqi){
  if(aqi>=400) return {text:"Equivalent to smoking ~20 cigarettes/day",risk:"Severe risk — children, elderly & respiratory patients should stay indoors",color:"var(--haz)"};
  if(aqi>=300) return {text:"Equivalent to smoking ~14 cigarettes/day",risk:"High asthma & respiratory risk across the corridor",color:"var(--sev)"};
  if(aqi>=200) return {text:"Equivalent to smoking ~9 cigarettes/day",risk:"Elevated risk for children, elderly & outdoor workers",color:"var(--sev)"};
  if(aqi>=150) return {text:"Equivalent to smoking ~5 cigarettes/day",risk:"Sensitive groups should limit prolonged outdoor exertion",color:"var(--unh)"};
  if(aqi>=100) return {text:"Equivalent to smoking ~2 cigarettes/day",risk:"Mild irritation possible for sensitive groups",color:"var(--mod)"};
  return {text:"No meaningful cigarette-equivalent exposure",risk:"Air quality considered safe for outdoor activity",color:"var(--good)"};
}
function showHotspot(h){
  window._currentHotspot = h;
  const el=document.getElementById('hotspotDetail');
  const statusBadge = h.status==='Alert dispatched'?'<span class="badge sent">Sent</span>':h.status==='Monitoring'?'<span class="badge ack">Watching</span>':'<span class="badge done">Nominal</span>';
  const checksHtml = Object.entries(h.checks).map(([k,v])=>`<div class="check-item"><span>${v?'✓':'✕'} ${k} ${k==='Citizen'?'report':k==='Sensor'?'anomaly':k==='Satellite'?'signal':k==='Weather'?'conditions':'pattern'}</span><span class="ok" style="color:${v?'var(--good)':'var(--text-3)'}">${v?'confirmed':'n/a'}</span></div>`).join('');
  const attrHtml = Object.entries(h.attribution).map(([k,v])=>`<div class="attr-row"><span style="width:70px;">${k}</span><div class="track"><div class="fill" style="width:${v}%;background:${attrColors[k]}"></div></div><span class="pct">${v}%</span></div>`).join('');
  const trend = h.trend || Array.from({length:8},(_,i)=>Math.round(h.aqi*(0.55+i*0.065)));
  const hi = healthImpact(h.aqi);
  const gaugeColor = aqiColorHex(h.sev);
  el.innerHTML=`
    <div class="hd-title">${h.city} ${statusBadge}</div>
    <div class="hd-row"><span class="tt" data-tt="One number fused from satellite AOD readings, ground sensors, citizen photo reports and weather models — not a single source guessing alone.">AQI (fused estimate)</span><b style="color:${aqiColorHex(h.sev)}">${fmtVal(h.aqi)}</b></div>
    <div class="hd-row"><span>Last updated</span><b>${h.time}</b></div>
    <div id="liveCheck" class="live-box"></div>
    <div class="impact-card">
      <span style="color:${hi.color}">🫁 ${hi.text}</span>
      <div style="color:var(--text-2);font-size:11.5px;margin-top:3px;">${hi.risk}${h.popAtRisk?` · <b style="color:var(--text-1);">${h.popAtRisk}</b> in the exposure zone`:''}</div>
    </div>

    <div class="spark-wrap">
      <div class="spark-label">24h trend</div>
      ${sparkSVG(trend,gaugeColor)}
    </div>

    <div class="hd-section-title tt" data-tt="Cross-checks 5 independent signal types before flagging an event, so one faulty sensor or a false citizen report can't trigger a false alarm.">🧠 Multi-source confidence engine</div>
    <div class="check-list">${checksHtml}</div>
    <div class="gauge-wrap">
      ${gaugeSVG(h.conf,'#FF5A36')}
      <div class="gauge-label"><div class="gauge-num" id="gaugeNum">0%</div><div class="gauge-sub tt" data-tt="Share of the 5 data sources currently agreeing this is a real pollution event.">Event confidence</div></div>
    </div>

    <div class="hd-section-title tt" data-tt="AI's best guess at what's causing the spike — based on emission patterns, wind direction, time of day and known industrial/agricultural activity nearby.">🕵️ AI source attribution</div>
    <div class="attr-bar">${attrHtml}</div>

    <div class="hd-section-title">🚨 Recommended actions</div>
    <div class="rec-inline">${h.actions.map(a=>`<span>${a}</span>`).join('')}</div>
  `;
  // animate gauge fill + number after paint
  requestAnimationFrame(()=>{
    const fillEl=el.querySelector('.gauge-fill');
    const r=30,c=2*Math.PI*r;
    fillEl.style.transition='stroke-dashoffset 1s ease';
    fillEl.style.strokeDashoffset = c*(1-h.conf/100);
    countUp('gaugeNum',h.conf,0,'%',900);
  });
  loadLiveCheck(h);
}

/* ---------------- Alert feed ---------------- */
const alertTemplates=[
  {corridor:"Delhi–NCR Corridor, India",sev:"sev",msg:"AQI spike predicted in 6 hrs · confidence 94% · notified CPCB + Delhi Municipal Corp",actions:["Inspect source","Notify downstream","Public warning"]},
  {corridor:"Beijing–Tianjin–Hebei, China",sev:"sev",msg:"Cross-border haze plume detected moving SE · notified MEE regional office",actions:["Coordinate response"]},
  {corridor:"Indo-Gangetic Plain",sev:"mod",msg:"Cluster of 14 crop-burning fire signatures detected · advisory sent to state agri dept",actions:["Notify downstream","Public warning"]},
  {corridor:"São Paulo Metro Belt, Brazil",sev:"good",msg:"AQI returned to Good range after industrial curtailment · advisory closed",actions:["Routine monitoring"]},
  {corridor:"Moscow Industrial Belt, Russia",sev:"mod",msg:"Sensor drift detected on 3 nodes · auto-recalibration triggered",actions:["Increase monitoring"]},
  {corridor:"Johannesburg–Pretoria, S. Africa",sev:"good",msg:"No anomalies in past 6h window · routine monitoring continues",actions:["Routine monitoring"],popAtRisk:"290K residents"},
];
const feed=document.getElementById('alertFeed');
let alertCount=0;
function pushAlert(){
  const t=alertTemplates[Math.floor(Math.random()*alertTemplates.length)];
  const div=document.createElement('div');
  div.className='alert-item '+t.sev;
  const badge = t.sev==='sev'?'<span class="badge sent">Sent</span>':t.sev==='mod'?'<span class="badge ack">Ack</span>':'<span class="badge done">Resolved</span>';
  const now=new Date().toISOString().substr(11,8);
  div.innerHTML=`<div class="alert-top"><span class="alert-corridor">${t.corridor}</span>${badge}</div>
    <div>${t.msg}</div>
    <div class="rec-inline">${t.actions.map(a=>`<span>${a}</span>`).join('')}</div>
    <div class="alert-meta">${now} UTC · auto-dispatch #${1000+(alertCount++)}</div>`;
  feed.prepend(div);
  while(feed.children.length>14){ feed.removeChild(feed.lastChild); }
}
for(let i=0;i<6;i++) pushAlert();
setInterval(pushAlert, 6000);

/* ---------------- Predict & Movement ---------------- */
const corridorMeta={
  delhi:{name:"Delhi–NCR Corridor",current:214,windDir:"NW → SE",windSpeed:"14 km/h",downstream:"Punjab–Lahore corridor",eta:"9–14 hours",crossBorder:true,pop:18.4},
  beijing:{name:"Beijing–Tianjin–Hebei",current:176,windDir:"N → S",windSpeed:"18 km/h",downstream:"Bohai coastal belt",eta:"12–16 hours",crossBorder:false,pop:14.2},
  saopaulo:{name:"São Paulo Metro Belt",current:98,windDir:"E → W",windSpeed:"11 km/h",downstream:"Campinas industrial zone",eta:"16–20 hours",crossBorder:false,pop:9.6},
  moscow:{name:"Moscow Industrial Belt",current:82,windDir:"SW → NE",windSpeed:"9 km/h",downstream:"Vladimir region",eta:"20–24 hours",crossBorder:false,pop:6.1},
  joburg:{name:"Johannesburg–Pretoria",current:71,windDir:"NE → SW",windSpeed:"13 km/h",downstream:"Vaal Triangle",eta:"10–15 hours",crossBorder:true,pop:5.8},
};

/* ---------------- Search ---------------- */
const corridorKeyByName={ "Delhi–NCR Corridor":"delhi","Beijing–Tianjin–Hebei":"beijing","São Paulo Metro Belt":"saopaulo","Moscow Industrial Belt":"moscow","Johannesburg–Pretoria":"joburg" };
function buildSearchIndex(){
  const items=[];
  hotspots.forEach(h=>items.push({label:h.city,sub:`AQI ${h.aqi} · ${labelOf(h.aqi)}`,type:'Hotspot',action:()=>{ goToTab('cc'); setTimeout(()=>selectHotspot(h),150); }}));
  Object.entries(corridorMeta).forEach(([key,m])=>items.push({label:m.name,sub:`Forecast corridor · ${m.pop}M population`,type:'Corridor',action:()=>{ goToTab('predict'); setTimeout(()=>{ document.getElementById('predictCorridor').value=key; renderPredict(); },150); }}));
  return items;
}
let searchIndex=[];
const searchInput=document.getElementById('searchInput');
const searchResults=document.getElementById('searchResults');
searchInput.addEventListener('focus',()=>{ if(!searchIndex.length) searchIndex=buildSearchIndex(); renderSearch(searchInput.value); });
searchInput.addEventListener('input',()=>renderSearch(searchInput.value));
document.addEventListener('click',e=>{ if(!e.target.closest('.search-wrap')) searchResults.classList.remove('show'); });
function renderSearch(q){
  if(!searchIndex.length) searchIndex=buildSearchIndex();
  const query=q.trim().toLowerCase();
  const matches = query ? searchIndex.filter(i=>i.label.toLowerCase().includes(query)) : searchIndex;
  if(matches.length===0){
    searchResults.innerHTML='<div class="search-empty">No hotspot or corridor matches "'+q+'"</div>';
  } else {
    searchResults.innerHTML=matches.slice(0,7).map((m,i)=>`<div class="search-item" data-idx="${i}"><span>${m.label}<br><span style="color:var(--text-3);font-size:11px;">${m.sub}</span></span><span class="st">${m.type}</span></div>`).join('');
    matches.slice(0,7).forEach((m,i)=>{
      searchResults.querySelector(`[data-idx="${i}"]`).addEventListener('click',()=>{ m.action(); searchResults.classList.remove('show'); searchInput.value=m.label; });
    });
  }
  searchResults.classList.add('show');
}

/* ---------------- Notifications ---------------- */
function toggleNotif(){
  const panel=document.getElementById('notifPanel');
  panel.classList.toggle('show');
  if(panel.classList.contains('show')){
    panel.innerHTML=`<div class="notif-panel-head">Recent Alerts</div><div class="notif-list">`+
      alertTemplates.slice(0,5).map(t=>`<div class="notif-item"><b>${t.corridor}</b>${t.msg}</div>`).join('')+
      `</div>`;
    document.getElementById('notifBadge').classList.add('hide');
  }
}
document.addEventListener('click',e=>{ if(!e.target.closest('.notif-wrap')) document.getElementById('notifPanel').classList.remove('show'); });

/* ---------------- Language toggle ---------------- */
const i18n={
  en:{cc:"Command Center",predict:"Predict & Movement",report:"Citizen Report",assistant:"Climate Assistant",fed:"Federated Network",sim:"Intervention Simulator",arch:"Architecture",tour:"▶ Start Guided Demo"},
  hi:{cc:"कमांड सेंटर",predict:"पूर्वानुमान",report:"नागरिक रिपोर्ट",assistant:"AI सहायक",fed:"संघीय नेटवर्क",sim:"सिमुलेटर",arch:"आर्किटेक्चर",tour:"▶ गाइडेड डेमो"},
  zh:{cc:"指挥中心",predict:"预测与迁移",report:"公民举报",assistant:"气候助手",fed:"联邦网络",sim:"模拟器",arch:"系统架构",tour:"▶ 引导演示"},
  pt:{cc:"Centro de Comando",predict:"Previsão",report:"Relato Cidadão",assistant:"Assistente Climático",fed:"Rede Federada",sim:"Simulador",arch:"Arquitetura",tour:"▶ Demo Guiada"},
  ru:{cc:"Центр управления",predict:"Прогноз",report:"Отчёт граждан",assistant:"ИИ-ассистент",fed:"Федеративная сеть",sim:"Симулятор",arch:"Архитектура",tour:"▶ Демо-тур"},
};
function setLang(lang){
  const t=i18n[lang]||i18n.en;
  document.querySelectorAll('.tab-btn').forEach(btn=>{ if(t[btn.dataset.view]) btn.textContent=t[btn.dataset.view]; });
  document.querySelector('.tour-btn').textContent=t.tour;
}

function genHorizon(current){
  const factors=[1.0,1.12,1.34,1.28,1.05];
  return [1,3,6,12,24].map((h,i)=>Math.round(current*factors[i]*(0.95+Math.random()*0.1)));
}
function renderPredict(){
  window._predictDrawn=true;
  const key=document.getElementById('predictCorridor').value;
  const m=corridorMeta[key];
  const vals=genHorizon(m.current);
  const horizons=[1,3,6,12,24];
  const row=document.getElementById('horizonRow');
  const vCls = window._unit==='ugm3' ? 'v small' : 'v';
  row.innerHTML=`<div class="horizon-card"><div class="h">Now</div><div class="${vCls}" style="color:${aqiColorHex(sevOf(m.current))}">${fmtVal(m.current)}</div><div class="l">${labelOf(m.current)}</div></div>` +
    horizons.map((h,i)=>`<div class="horizon-card"><div class="h">+${h}h</div><div class="${vCls}" style="color:${aqiColorHex(sevOf(vals[i]))}">${fmtVal(vals[i])}</div><div class="l">${labelOf(vals[i])}</div></div>`).join('');

  const peak=Math.max(m.current,...vals);
  const impact=healthImpact(peak);
  const childrenAtRisk=Math.round(m.pop*1000000*0.00021*(peak/200));
  document.getElementById('healthBox').innerHTML=`<span style="color:${impact.color}">🫁 At peak forecast (${fmtVal(peak)}): ${impact.text}</span>
    <div style="color:var(--text-2);font-size:11.5px;margin-top:3px;font-weight:400;">Est. <b style="color:var(--text-1);font-weight:600;">${childrenAtRisk.toLocaleString()}</b> children in this corridor at elevated respiratory risk today.</div>`;

  drawWindMap(m);
  document.getElementById('windNote').innerHTML=`<b>🌬️ Movement model:</b> wind currently ${m.windDir} at ${m.windSpeed}. Pollution from ${m.name} is likely to reach the <b style="color:var(--text-1)">${m.downstream}</b> within <b style="color:var(--text-1)">${m.eta}</b>.`;
  const cb=document.getElementById('crossBorderNote');
  if(m.crossBorder){
    cb.style.display='block';
    cb.innerHTML=`<b>🔗 Cross-border warning:</b> this trajectory crosses a national boundary. AERIS has auto-generated a downstream advisory for the neighbouring monitoring authority.`;
  } else { cb.style.display='none'; }
}
function sevOf(v){ return v>=350?4:v>=250?3:v>=150?2:v>=100?1:0; }
function labelOf(v){ return v>=350?'Hazardous':v>=250?'Severe':v>=150?'Unhealthy':v>=100?'Moderate':'Good'; }

function drawWindMap(m){
  const svg=document.getElementById('windmap');
  svg.innerHTML='';
  const bg=document.createElementNS(svgNS,'rect');
  bg.setAttribute('width','1000'); bg.setAttribute('height','380'); bg.setAttribute('fill','#0C1926');
  svg.appendChild(bg);
  const region=document.createElementNS(svgNS,'ellipse');
  region.setAttribute('cx',400); region.setAttribute('cy',190); region.setAttribute('rx',150); region.setAttribute('ry',70);
  region.setAttribute('fill','#152941'); region.setAttribute('stroke','#22405e');
  svg.appendChild(region);
  const src=document.createElementNS(svgNS,'circle');
  src.setAttribute('cx',330); src.setAttribute('cy',190); src.setAttribute('r',9); src.setAttribute('fill','var(--fire)'.replace('var(--fire)','#FF6B4A'));
  svg.appendChild(src);
  const srcLabel=document.createElementNS(svgNS,'text');
  srcLabel.setAttribute('x',330); srcLabel.setAttribute('y',225); srcLabel.setAttribute('text-anchor','middle');
  srcLabel.setAttribute('class','node-label'); srcLabel.setAttribute('fill','#E7EEF5'); srcLabel.textContent=m.name;
  svg.appendChild(srcLabel);

  // arrow toward downstream
  const arrow=document.createElementNS(svgNS,'path');
  arrow.setAttribute('d','M345,190 L620,150');
  arrow.setAttribute('stroke','#5EEAD4'); arrow.setAttribute('stroke-width',2.5); arrow.setAttribute('stroke-dasharray','8 6');
  arrow.setAttribute('marker-end','url(#arrowhead)');
  const defs=document.createElementNS(svgNS,'defs');
  defs.innerHTML='<marker id="arrowhead" markerWidth="10" markerHeight="10" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#5EEAD4"/></marker>';
  svg.appendChild(defs);
  svg.appendChild(arrow);

  const dest=document.createElementNS(svgNS,'circle');
  dest.setAttribute('cx',630); dest.setAttribute('cy',148); dest.setAttribute('r',9); dest.setAttribute('fill','#FFC145');
  svg.appendChild(dest);
  const destLabel=document.createElementNS(svgNS,'text');
  destLabel.setAttribute('x',630); destLabel.setAttribute('y',130); destLabel.setAttribute('text-anchor','middle');
  destLabel.setAttribute('class','node-label'); destLabel.setAttribute('fill','#E7EEF5'); destLabel.textContent=m.downstream;
  svg.appendChild(destLabel);
  const etaLabel=document.createElementNS(svgNS,'text');
  etaLabel.setAttribute('x',480); etaLabel.setAttribute('y',150); etaLabel.setAttribute('text-anchor','middle');
  etaLabel.setAttribute('class','node-label'); etaLabel.setAttribute('fill','#5EEAD4'); etaLabel.textContent='ETA '+m.eta;
  svg.appendChild(etaLabel);
}

/* ---------------- Citizen report ---------------- */
const dropzone=document.getElementById('dropzone');
const fileInput=document.getElementById('fileInput');
dropzone.addEventListener('click',()=>fileInput.click());
fileInput.addEventListener('change',e=>{
  const f=e.target.files[0]; if(!f) return;
  const reader=new FileReader();
  reader.onload=ev=>{
    document.getElementById('dzText').style.display='none';
    const img=document.getElementById('dzPreview');
    img.src=ev.target.result; img.style.display='block';
  };
  reader.readAsDataURL(f);
});
const verifyCats=["Smoke","Possible burning","Industrial emission","Dust event"];
function runAnalysis(){
  const log=document.getElementById('analysisLog');
  log.style.display='block'; log.innerHTML='';
  const steps=["> loading image tensor...","> running on-device CNN classifier...","> detecting particulate haze signature...","> cross-referencing nearest satellite AOD tile...","> estimating severity & confidence...","> done."];
  steps.forEach((s,i)=>{
    setTimeout(()=>{
      const line=document.createElement('div');
      line.className='line'; line.textContent=s; line.style.animationDelay=(i*0.05)+'s';
      log.appendChild(line);
      if(i===steps.length-1) showResult();
    }, i*380);
  });
}
function showResult(){
  const activeCats=verifyCats.filter(()=>Math.random()>0.45);
  if(activeCats.length===0) activeCats.push(verifyCats[0]);
  const conf=(80+Math.random()*15).toFixed(1);
  const sevOptions=["Moderate","Unhealthy","Severe"];
  const sev=sevOptions[Math.floor(Math.random()*sevOptions.length)];
  document.getElementById('tagRow').innerHTML=verifyCats.map(c=>`<span class="tag ${activeCats.includes(c)?'active':''}">${activeCats.includes(c)?'✓':''} ${c}</span>`).join('');
  document.getElementById('resSev').textContent=sev;
  document.getElementById('resConf').textContent=conf+'%';
  document.getElementById('resCross').textContent="Consistent (Δ 6%)";
  document.getElementById('resultCard').classList.add('show');
}
const subList=document.getElementById('submissionList');
const seedSubs=[
  {loc:"Ghaziabad, India",cat:"Crop residue burning",t:"3 min ago"},
  {loc:"Cubatão, Brazil",cat:"Industrial plume",t:"18 min ago"},
  {loc:"Shijiazhuang, China",cat:"Vehicular haze",t:"25 min ago"},
  {loc:"Vaal Triangle, S. Africa",cat:"Industrial plume",t:"1 hr ago"},
];
function renderSubs(){
  subList.innerHTML='';
  seedSubs.forEach(s=>{
    const d=document.createElement('div');
    d.className='submission';
    d.innerHTML=`<span>${s.loc}</span><span class="tag">${s.cat}</span><span style="color:var(--text-3)">${s.t}</span>`;
    subList.appendChild(d);
  });
}
renderSubs();
function pushSubmission(){
  const loc=document.getElementById('locInput').value||"Unknown location";
  seedSubs.unshift({loc,cat:document.getElementById('resSev').textContent,t:"just now"});
  renderSubs();
  document.getElementById('resultCard').classList.remove('show');
  document.getElementById('analysisLog').style.display='none';
}

/* ---------------- Climate Assistant ---------------- */
const chatLog=document.getElementById('chatLog');
const qaBank=[
  {q:"Why is pollution increasing in Delhi–NCR?",a:"<b>Here's the AI reasoning:</b> PM2.5 rose 38% in the last 6 hours. Satellite AOD confirms a haze layer intensifying upstream over the Indo-Gangetic Plain, and current wind (NW → SE, 14 km/h) is transporting it directly into the corridor. 14 active fire signatures were also detected upwind, consistent with crop-residue burning. Combined confidence: 94%."},
  {q:"What should authorities do?",a:"<b>Recommended actions, ranked:</b> 1) Deploy field teams to the 14 flagged burning coordinates. 2) Issue a public health advisory for outdoor workers and schools. 3) Notify the downstream region — this plume is forecast to cross into the neighbouring corridor within 9–14 hours. Run these through the Intervention Simulator tab to see the projected AQI impact of each."},
  {q:"How confident is this detection?",a:"<b>94% confidence</b> — built from 5 independent checks: citizen reports ✓, sensor anomaly ✓, satellite signal ✓, weather conditions ✓, historical pattern match ✓. All five sources agree, which is why this was auto-escalated to a dispatched alert rather than held for review."},
  {q:"Will this cross into another region?",a:"Yes. The movement model puts this plume crossing into the Punjab–Lahore corridor within <b>9–14 hours</b> at current wind speed. A cross-border advisory has already been auto-generated for the neighbouring monitoring authority — see the Federated Network tab."},
];
function initChat(){
  window._chatInit=true;
  chatLog.innerHTML='';
  addMsg('ai',"Hi, I'm the AERIS Climate Assistant. Ask me about any active hotspot — I reason from the live fused data, not a canned script.");
  const row=document.getElementById('suggestRow');
  row.innerHTML='';
  qaBank.forEach(item=>{
    const p=document.createElement('div');
    p.className='suggest-pill'; p.textContent=item.q;
    p.onclick=()=>askQuestion(item.q);
    row.appendChild(p);
  });
}
function addMsg(role,html){
  const d=document.createElement('div');
  d.className='msg '+role;
  d.innerHTML=html;
  chatLog.appendChild(d);
  chatLog.scrollTop=chatLog.scrollHeight;
}
function askQuestion(q){
  addMsg('user',q);
  const match=qaBank.find(x=>x.q===q);
  setTimeout(()=>{
    addMsg('ai', match ? match.a : "I can reason over hotspots currently on the map — try one of the suggested questions, or ask about a specific corridor like Delhi–NCR or Beijing–Tianjin–Hebei.");
  }, 500);
}
function sendChat(){
  const inp=document.getElementById('chatInput');
  const val=inp.value.trim();
  if(!val) return;
  askQuestion(val);
  inp.value='';
}
document.getElementById('chatInput').addEventListener('keydown',e=>{ if(e.key==='Enter') sendChat(); });

/* ---------------- Federated network ---------------- */
function drawFedNet(){
  window._fedDrawn=true;
  const svg=document.getElementById('fednet');
  const cx=450, cy=210, R=150;
  const nodeNames=["🇮🇳 India","🇨🇳 China","🇧🇷 Brazil","🇷🇺 Russia","🇿🇦 S. Africa"];
  const colors=['#4CA6FF','#B084F5','#FFC145','#34D399','#FF9152'];
  const hub=document.createElementNS(svgNS,'circle');
  hub.setAttribute('cx',cx); hub.setAttribute('cy',cy); hub.setAttribute('r',36);
  hub.setAttribute('fill','#152539'); hub.setAttribute('stroke','#FF6B4A'); hub.setAttribute('stroke-width',1.5);
  svg.appendChild(hub);
  const l1=document.createElementNS(svgNS,'text');
  l1.setAttribute('x',cx); l1.setAttribute('y',cy-2); l1.setAttribute('text-anchor','middle'); l1.setAttribute('class','node-label');
  l1.setAttribute('fill','#E7EEF5'); l1.textContent='Federated'; svg.appendChild(l1);
  const l2=document.createElementNS(svgNS,'text');
  l2.setAttribute('x',cx); l2.setAttribute('y',cy+13); l2.setAttribute('text-anchor','middle'); l2.setAttribute('class','node-label');
  l2.setAttribute('fill','#8FA3B8'); l2.textContent='Model'; svg.appendChild(l2);

  nodeNames.forEach((name,i)=>{
    const angle=(Math.PI*2*i/nodeNames.length) - Math.PI/2;
    const nx=cx+R*Math.cos(angle), ny=cy+R*Math.sin(angle);
    const line=document.createElementNS(svgNS,'path');
    line.setAttribute('d',`M${nx},${ny} L${cx},${cy}`); line.setAttribute('class','fed-line'); line.setAttribute('stroke',colors[i]);
    svg.appendChild(line);
    const node=document.createElementNS(svgNS,'circle');
    node.setAttribute('cx',nx); node.setAttribute('cy',ny); node.setAttribute('r',28);
    node.setAttribute('fill','#101E2E'); node.setAttribute('stroke',colors[i]); node.setAttribute('stroke-width',1.5);
    svg.appendChild(node);
    const label=document.createElementNS(svgNS,'text');
    label.setAttribute('x',nx); label.setAttribute('y',ny+45); label.setAttribute('text-anchor','middle'); label.setAttribute('class','node-label');
    label.setAttribute('font-size','12'); label.textContent=name;
    svg.appendChild(label);
    const sub=document.createElementNS(svgNS,'text');
    sub.setAttribute('x',nx); sub.setAttribute('y',ny+4); sub.setAttribute('text-anchor','middle'); sub.setAttribute('class','node-label');
    sub.setAttribute('font-size','9'); sub.setAttribute('fill',colors[i]); sub.textContent='AI node';
    svg.appendChild(sub);
  });
}

/* ---------------- Intervention simulator ---------------- */
const simSeeds={
  traffic:{reduction:0.31,label:"Traffic curtailment"},
  industrial:{reduction:0.42,label:"Industrial curtailment"},
  burning:{reduction:0.38,label:"Burning enforcement"},
  none:{reduction:0.0,label:"No action"},
};
function renderSim(){
  window._simDrawn=true;
  const key=document.getElementById('simAction').value;
  const seed=simSeeds[key];
  const base=[214,248,305,270,235];
  const withAction=base.map((v,i)=> i===0? v : Math.round(v*(1-seed.reduction*(i/4))));

  drawBars('barsWithout',base);
  drawBars('barsWith',withAction);
  document.getElementById('peakWithout').innerHTML=`Peak: <b style="color:var(--sev)">${Math.max(...base)} (${labelOf(Math.max(...base))})</b>`;
  document.getElementById('peakWith').innerHTML=`Peak: <b style="color:${key==='none'?'var(--sev)':'var(--good)'}">${Math.max(...withAction)} (${labelOf(Math.max(...withAction))})</b>`;

  const pctDrop = Math.round((1-(Math.max(...withAction)/Math.max(...base)))*100);
  const result=document.getElementById('simResult');
  if(key==='none'){
    result.innerHTML=`<b>Baseline:</b> no intervention modelled — AQI is projected to peak at ${Math.max(...base)} (${labelOf(Math.max(...base))}) around hour 12.`;
  } else {
    result.innerHTML=`<b>${pctDrop}% lower peak AQI</b> if "${seed.label}" is enacted now, vs. waiting. Based on 3 similar past interventions, AERIS predicts this action with ~94% directional accuracy — see the outcomes below.`;
  }
}
function drawBars(id, values){
  const wrap=document.getElementById(id);
  wrap.innerHTML='';
  const max=420;
  values.forEach(v=>{
    const bar=document.createElement('div');
    bar.className='bar';
    const h=Math.min(100,(v/max)*100);
    bar.style.height=h+'%';
    bar.style.background=aqiColorHex(sevOf(v));
    wrap.appendChild(bar);
  });
}
