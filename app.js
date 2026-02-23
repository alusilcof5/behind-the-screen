const ETHOS_CAT = {"Género / Mujer":38.1,"Raza / Etnia":25.2,"Religión":19.9,"Violencia directa":17.6,"LGBTQ+":14.1,"Discapacidad":13.4,"Origen nacional":6.5};
const ETHOS_DIST = {"0.0–0.2":474,"0.2–0.4":89,"0.4–0.6":77,"0.6–0.8":79,"0.8–1.0":279};
const JIGSAW_IDS = [
  {id:"Personas negras",tox:34.4},{id:"Personas blancas",tox:31.5},
  {id:"LGBTQ+",tox:29.6},{id:"Bisexual",tox:27.2},{id:"Musulmán/a",tox:26.9},
  {id:"Trans",tox:25.1},{id:"Judío/a",tox:21.5},{id:"Salud mental",tox:21.5},
  {id:"Latino/a",tox:21.4},{id:"Hombre",tox:18.2},{id:"Mujer",tox:16.7},
  {id:"Cristiano/a",tox:13.6},{id:"Asiático/a",tox:12.9},{id:"Baseline",tox:10.1}
];
const DHS_TOP = [
  {c:"Afganistán",v:80.1},{c:"Mali",v:76.5},{c:"Congo (RD)",v:76.3},
  {c:"Chad",v:72.2},{c:"Timor-Leste",v:72.1},{c:"Guinea",v:65.1},
  {c:"Congo",v:64.0},{c:"Marruecos",v:63.6},{c:"Burundi",v:62.7},
  {c:"Etiopía",v:60.3},{c:"Tanzania",v:59.4},{c:"Sierra Leone",v:58.8}
];
const EUROSTAT_DATA = [
  {n:"Finlandia",v:57.1},{n:"Suecia",v:52.5},{n:"Hungría",v:49.1},
  {n:"Dinamarca",v:47.5},{n:"Luxemburgo",v:45.4},{n:"Rumanía",v:42.2},
  {n:"Países Bajos",v:41.2},{n:"Irlanda",v:40.7},{n:"Eslovaquia",v:37.9},
  {n:"Grecia",v:36.5},{n:"Chipre",v:36.1},{n:"Austria",v:35.7},
  {n:"Francia",v:34.5},{n:"Estonia",v:33.1},{n:"EU-27 ⌀",v:30.7},
  {n:"España",v:28.2},{n:"Alemania",v:25.6},{n:"Portugal",v:19.7},
  {n:"Polonia",v:16.7},{n:"Bulgaria",v:11.9}
];

Chart.defaults.color='rgba(255,255,255,.75)';
Chart.defaults.font.family="'IBM Plex Mono',monospace";

let chart1Built=false,chart2Built=false,chart3Built=false;

function buildScrollChart1(){
  if(chart1Built)return; chart1Built=true;

  const canvas = document.getElementById('scrollChart1');
  if(!canvas) return;

  const ctx = canvas.getContext('2d');

  // Ajustar canvas al contenedor
  const container = canvas.parentElement;
  const W = container.offsetWidth || 500;
  const H = container.offsetHeight || 420;
  canvas.width = W;
  canvas.height = H;

  const cx = W * 0.42;
  const cy = H * 0.5;
  const maxR = Math.min(W * 0.38, H * 0.42);
  const GAP = 0.045;

  const labels = Object.keys(ETHOS_CAT);
  const values = Object.values(ETHOS_CAT);
  const colors = [
    '#E10600',   // Género / Mujer — rojo puro
    '#C04000',   // Raza / Etnia
    '#903000',   // Religión
    '#CFB218',   // Violencia directa — amarillo
    '#00897B',   // LGBTQ+
    '#00695C',   // Discapacidad
    '#004D40'    // Origen nacional
  ];

  const total = values.reduce((a,b) => a+b, 0);

  // ── Círculos concéntricos de fondo ──
  for(let i = 4; i >= 1; i--){
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * (i/4), 0, Math.PI*2);
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // ── Calcular y dibujar sectores ──
  let angle = -Math.PI / 2;

  labels.forEach((label, i) => {
    const slice = (values[i] / total) * Math.PI * 2;
    const startA = angle + GAP/2;
    const endA   = angle + slice - GAP/2;

    // Radio proporcional: el más grande (género) recibe maxR
    const r = i === 0
      ? maxR
      : maxR * (0.65 + (values[i] / values[0]) * 0.35);

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, startA, endA);
    ctx.closePath();

    ctx.shadowColor = colors[i];
    ctx.shadowBlur = 14;
    ctx.fillStyle = colors[i];
    ctx.fill();
    ctx.shadowBlur = 0;

    angle += slice;
  });

  // ── Leyenda derecha ──
  const legX = W * 0.70;
  const legStartY = cy - (labels.length * 26) / 2;

  labels.forEach((label, i) => {
    const y = legStartY + i * 26;

    // Punto
    ctx.beginPath();
    ctx.arc(legX, y, 5, 0, Math.PI*2);
    ctx.fillStyle = colors[i];
    ctx.shadowBlur = 0;
    ctx.fill();

    // Texto
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = '12px IBM Plex Mono, monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(label, legX + 14, y);
  });

  // ── Nota inferior ──
  ctx.fillStyle = 'rgba(0,209,178,0.6)';
  ctx.font = '11px IBM Plex Mono, monospace';
  ctx.textBaseline = 'bottom';
  ctx.textAlign = 'center';
  ctx.fillText(
    'N=998 comentarios · 43.4% clasificados como hate speech',
    cx, H - 8
  );
}

function buildScrollChart2(){
  if(chart2Built)return; chart2Built=true;
  const baseline=10.1;
  const ids=[...JIGSAW_IDS].reverse();
  new Chart(document.getElementById('scrollChart2'),{
    type:'bar',
    data:{
      labels:ids.map(d=>d.id),
      datasets:[
        {label:'Toxicidad (%)',data:ids.map(d=>d.tox),
         backgroundColor:ids.map(d=>d.tox>30?'rgba(225,6,0,.85)':d.tox>20?'rgba(225,6,0,.55)':'rgba(34,229,200,.4)'),
         borderColor:ids.map(d=>d.tox>30?'#E10600':d.tox>20?'#E10600':'#22E5C8'),
         borderWidth:1.5,borderRadius:2},
        {label:`Baseline ${baseline}%`,data:Array(ids.length).fill(baseline),type:'line',
         borderColor:'#FFFFFF',borderWidth:2,borderDash:[5,4],pointRadius:0,fill:false}
      ]
    },
    options:{indexAxis:'y',responsive:true,maintainAspectRatio:false,
      plugins:{legend:{position:'bottom',labels:{color:'#E0E0E0',padding:14,font:{size:12}}},
      tooltip:{callbacks:{label:ctx=>ctx.type==='line'?`Baseline: ${baseline}%`:`${ctx.parsed.x}%`}}},
      scales:{
        x:{min:0,max:40,grid:{color:'rgba(255,255,255,.08)'},ticks:{callback:v=>v+'%',color:'#E0E0E0',font:{size:11}},border:{display:false}},
        y:{grid:{display:false},ticks:{color:'#FFFFFF',font:{size:11}},border:{display:false}}
      }}
  });
}

function buildScrollChart3(){
  if(chart3Built)return; chart3Built=true;
  new Chart(document.getElementById('scrollChart3'),{
    type:'bar',
    data:{
      labels:Object.keys(ETHOS_DIST),
      datasets:[{
        label:'Nº comentarios',
        data:Object.values(ETHOS_DIST),
        backgroundColor:['rgba(34,229,200,.55)','rgba(255,179,0,.5)','rgba(255,107,53,.6)','rgba(225,6,0,.65)','rgba(225,6,0,.92)'],
        borderColor:['#22E5C8','#FFB300','#FF6B35','#E10600','#E10600'],
        borderWidth:2,borderRadius:4
      }]
    },
    options:{responsive:true,maintainAspectRatio:false,
      plugins:{legend:{display:false},
        tooltip:{callbacks:{label:ctx=>`${ctx.parsed.y} comentarios`}}},
      scales:{
        x:{grid:{display:false},ticks:{color:'#E0E0E0',font:{size:12}},border:{display:false}},
        y:{grid:{color:'rgba(255,255,255,.07)'},ticks:{color:'#E0E0E0',font:{size:12}},border:{display:false}}
      }}
  });
}

new Chart(document.getElementById('dhsBarChart'),{
  type:'bar',
  data:{
    labels:DHS_TOP.map(d=>d.c),
    datasets:[
      {label:'% justifica IPV',data:DHS_TOP.map(d=>d.v),
       backgroundColor:DHS_TOP.map(d=>d.v>70?'rgba(225,6,0,.92)':d.v>60?'rgba(225,6,0,.68)':'rgba(225,6,0,.46)'),
       borderColor:'#E10600',borderWidth:1.5,borderRadius:3},
      {label:'Media global: 37.8%',data:Array(DHS_TOP.length).fill(37.8),
       type:'line',borderColor:'#22E5C8',borderWidth:2,borderDash:[6,4],pointRadius:0,fill:false}
    ]
  },
  options:{
    indexAxis:'y',responsive:true,maintainAspectRatio:false,
    plugins:{
      legend:{position:'bottom',labels:{color:'#E0E0E0',padding:20,font:{size:13}}},
      tooltip:{callbacks:{label:ctx=>ctx.type==='line'?`Media: 37.8%`:`${ctx.parsed.x}%`}}
    },
    scales:{
      x:{min:0,max:90,grid:{color:'rgba(255,255,255,.07)'},ticks:{callback:v=>v+'%',color:'#E0E0E0',font:{size:13}},border:{display:false}},
      y:{grid:{display:false},ticks:{color:'#FFFFFF',font:{size:13}},border:{display:false}}
    }
  }
});

new Chart(document.getElementById('eurostatBarChart'),{
  type:'bar',
  data:{
    labels:EUROSTAT_DATA.map(d=>d.n),
    datasets:[
      {label:'% ha sufrido violencia',data:EUROSTAT_DATA.map(d=>d.v),
       backgroundColor:EUROSTAT_DATA.map(d=>d.n==='EU-27 ⌀'?'rgba(34,229,200,.8)':d.v>45?'rgba(225,6,0,.9)':d.v>30?'rgba(225,6,0,.6)':'rgba(225,6,0,.35)'),
       borderColor:EUROSTAT_DATA.map(d=>d.n==='EU-27 ⌀'?'#22E5C8':'#E10600'),
       borderWidth:2,borderRadius:3},
      {label:'Media EU-27: 30.7%',data:Array(EUROSTAT_DATA.length).fill(30.7),
       type:'line',borderColor:'rgba(255,255,255,.8)',borderWidth:2,borderDash:[6,4],pointRadius:0,fill:false}
    ]
  },
  options:{
    responsive:true,maintainAspectRatio:false,
    plugins:{
      legend:{position:'bottom',labels:{color:'#E0E0E0',padding:20,font:{size:13}}},
      tooltip:{callbacks:{label:ctx=>ctx.type==='line'?`Media EU-27: 30.7%`:`${ctx.parsed.y}% han sufrido violencia`}}
    },
    scales:{
      x:{grid:{color:'rgba(255,255,255,.06)'},ticks:{color:'#E0E0E0',font:{size:12},maxRotation:40},border:{display:false}},
      y:{min:0,max:65,grid:{color:'rgba(255,255,255,.06)'},ticks:{callback:v=>v+'%',color:'#E0E0E0',font:{size:13}},border:{display:false}}
    }
  }
});

/* ════════════
   LEAFLET MAP 
═══════════════ */
const ipvData = {
  "Afghanistan":80.1,"Mali":76.5,"Congo, Dem. Rep.":76.3,"Chad":72.2,
  "Timor-Leste":72.1,"Eritrea":69.4,"Guinea":65.1,"Republic of Congo":64.0,
  "Morocco":63.6,"Burundi":62.7,"Ethiopia":60.3,"Tanzania":59.4,
  "Sierra Leone":58.8,"Gambia":57.6,"Niger":57.5,"Tajikistan":55.7,
  "Gabon":55.0,"Uganda":53.4,"Myanmar":53.0,"Ivory Coast":50.6,
  "Zambia":49.8,"Rwanda":47.2,"Bolivia":46.2,"Nigeria":45.6,
  "Egypt":44.9,"Senegal":44.3,"Cambodia":43.8,"Zimbabwe":42.1,
  "Ghana":41.5,"Pakistan":40.8,"Bangladesh":40.2,"Indonesia":39.1,
  "Kenya":38.4,"India":37.2,"Mozambique":36.9,"Honduras":35.4,
  "Guatemala":34.2,"Peru":33.7,"Colombia":32.1,"Brazil":31.8,
  "Philippines":30.4,"Vietnam":29.6,"Mexico":28.9,"Ecuador":27.3,
  "South Africa":26.8,"Nepal":25.4,"Jordan":24.7,"Haiti":23.1,
  "Dominican Republic":22.6,"Malawi":21.8,"Lesotho":21.2,
  "Ukraine":2.5,"Kazakhstan":18.6,"Armenia":16.4,"Kyrgyzstan":18.9
};

function getColor(val){
  if(!val) return '#1A1A1A';
  if(val>70) return 'rgba(225,6,0,.95)';
  if(val>60) return 'rgba(225,6,0,.78)';
  if(val>50) return 'rgba(225,6,0,.62)';
  if(val>40) return 'rgba(225,6,0,.48)';
  if(val>30) return 'rgba(225,6,0,.35)';
  if(val>20) return 'rgba(225,6,0,.22)';
  return 'rgba(225,6,0,.12)';
}

const map = L.map('world-map', {
  center:[20,10], zoom:2,
  zoomControl:true,
  attributionControl:false
});

L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',{
  attribution:'© CartoDB',maxZoom:18
}).addTo(map);

const topCountries = [
  {name:"Afganistán",lat:33.9,lng:67.7,val:80.1},
  {name:"Mali",lat:17.0,lng:-4.0,val:76.5},
  {name:"Congo (RD)",lat:-4.0,lng:21.7,val:76.3},
  {name:"Chad",lat:15.5,lng:18.7,val:72.2},
  {name:"Timor-Leste",lat:-8.9,lng:125.7,val:72.1},
  {name:"Guinea",lat:11.0,lng:-10.9,val:65.1},
  {name:"Nigeria",lat:9.1,lng:8.7,val:45.6},
  {name:"India",lat:20.6,lng:79.0,val:37.2},
  {name:"México",lat:23.6,lng:-102.6,val:28.9},
  {name:"Brasil",lat:-14.2,lng:-51.9,val:31.8},
  {name:"Egipto",lat:26.8,lng:30.8,val:44.9},
  {name:"Pakistán",lat:30.4,lng:69.3,val:40.8},
  {name:"Indonesia",lat:-0.8,lng:113.9,val:39.1},
  {name:"Etiopía",lat:9.1,lng:40.5,val:60.3},
  {name:"Tanzania",lat:-6.4,lng:34.9,val:59.4},
  {name:"Uganda",lat:1.4,lng:32.3,val:53.4},
  {name:"Burundi",lat:-3.4,lng:29.9,val:62.7},
  {name:"Marruecos",lat:31.8,lng:-7.1,val:63.6},
  {name:"Colombia",lat:4.6,lng:-74.1,val:32.1},
  {name:"Bolivia",lat:-16.3,lng:-63.6,val:46.2},
  {name:"Bangladesh",lat:23.7,lng:90.4,val:40.2},
  {name:"Ucrania",lat:48.4,lng:31.2,val:2.5},
  {name:"España",lat:40.4,lng:-3.7,val:28.2},
  {name:"Finlandia",lat:61.9,lng:25.7,val:57.1},
];

topCountries.forEach(c=>{
  const radius = Math.max(8, Math.min(24, c.val/3.5));
  const color = getColor(c.val);
  const circle = L.circleMarker([c.lat,c.lng],{
    radius: radius,
    fillColor: color,
    color: c.val > 50 ? '#E10600' : 'rgba(225,6,0,.5)',
    weight: 1.5,
    opacity: 1,
    fillOpacity: 0.85
  }).addTo(map);

  circle.bindTooltip(`
    <div style="font-family:'IBM Plex Mono',monospace;font-size:12px;line-height:1.6;color:#FFF;">
      <strong style="color:#E10600;font-size:14px;">${c.name}</strong><br>
      <span style="color:#00D1B2;font-size:20px;font-family:'Bebas Neue',sans-serif;">${c.val}%</span><br>
      <span style="color:rgba(255,255,255,.6);font-size:10px;">mujeres 15–24 que justifican IPV</span><br>
      <span style="color:rgba(255,255,255,.4);font-size:9px;letter-spacing:.1em;">DHS · World Bank</span>
    </div>`,
    {className:'map-tooltip-custom', permanent:false, offset:[10,-10]}
  );
});

L.circleMarker([40.4,-3.7],{radius:10,fillColor:'rgba(0,209,178,.6)',color:'#00D1B2',weight:1.5,opacity:1,fillOpacity:.7})
  .bindTooltip('<div style="font-family:monospace;font-size:12px;color:#FFF;"><strong style="color:#00D1B2">España / EU-27</strong><br><span style="color:#00D1B2;font-size:18px;font-family:\'Bebas Neue\'">30.7%</span><br><span style="font-size:9px;color:rgba(255,255,255,.5)">violencia física/sexual (Eurostat 2021)</span></div>',
    {className:'map-tooltip-custom',permanent:false,offset:[10,-10]})
  .addTo(map);

const steps = document.querySelectorAll('.step');
const panels = document.querySelectorAll('.viz-panel');
const stickyContainer = document.querySelector('.sticky-container');
let currentStep = 0;

function showPanel(idx){
  panels.forEach((p,i)=>{
    p.style.display = i===idx ? 'block' : 'none';
    p.style.opacity = i===idx ? '1' : '0';
  });
  if(idx===1) buildScrollChart1();
  if(idx===2) buildScrollChart2();
  if(idx===3) buildScrollChart3();
}

function updateScrollytelling(){
  const containerTop = stickyContainer.getBoundingClientRect().top;
  const containerH = stickyContainer.offsetHeight;
  const viewH = window.innerHeight;
  const progress = Math.max(0, Math.min(1, -containerTop/(containerH - viewH)));
  const stepIdx = Math.min(steps.length-1, Math.floor(progress * steps.length));

  if(stepIdx !== currentStep){
    currentStep = stepIdx;
    steps.forEach((s,i)=>{
      s.classList.toggle('active', i===stepIdx);
    });
    showPanel(stepIdx);
  }
}

let biasAnimated = false;
function animateBiasBars(){
  if(biasAnimated) return;
  const bars = document.querySelectorAll('#biasContainer .bias-bar');
  bars.forEach(b=>{
    b.style.width='0%';
  });
  setTimeout(()=>{
    bars.forEach(b=>{
      b.style.width = b.dataset.pct + '%';
    });
  }, 100);
  biasAnimated=true;
}

const reveals = document.querySelectorAll('.reveal');
const revealObs = new IntersectionObserver(entries=>{
  entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('on');});
},{threshold:0.1});
reveals.forEach(el=>revealObs.observe(el));

const biasObs = new IntersectionObserver(entries=>{
  if(entries[0].isIntersecting) animateBiasBars();
},{threshold:0.3});
const biasSection = document.getElementById('biasContainer');
if(biasSection) biasObs.observe(biasSection);

const progressBar = document.getElementById('progress');
window.addEventListener('scroll',()=>{
  const docH = document.documentElement.scrollHeight - window.innerHeight;
  const pct = (window.scrollY/docH)*100;
  progressBar.style.width = pct + '%';
  updateScrollytelling();
},{ passive:true });

showPanel(0);

(function() {
  const canvas = document.getElementById('wordCloudCanvas');
  const ctx = canvas.getContext('2d');

  const phrases = [
    'no mereces trabajar aquí',
    'vuelve a la cocina',
    'las mujeres no sirven para código',
    'tu PR será rechazado',
    'impostura. seguro la hizo un hombre',
    'típica mujer en tech',
    'no eres bienvenida',
    'abandona el sector',
    'eres un cupo, no un mérito',
    'deja el código para los hombres',
    'seguro tienes ayuda',
    'no encajas aquí',
    'vete a otro campo',
    'las mujeres no programan',
    'fraude',
    'no eres suficiente',
    'diversity hire',
  ];

  let words = [];
  let W, H;

  function resize() {
    const section = document.getElementById('immersiveSection');
    const rect = section.getBoundingClientRect();
    W = rect.width;
    H = rect.height || section.offsetHeight;
    canvas.width = W;
    canvas.height = H;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
  }

  function randomWord() {
    const text = phrases[Math.floor(Math.random() * phrases.length)];
    const fontSize = 13 + Math.random() * 9; // 13–22px
    const x = Math.random() * W;
    const y = Math.random() * H * 0.85 + H * 0.03;
    const duration = 4000 + Math.random() * 5000; // 4–9s
    const delay = Math.random() * 3000;
    return {
      text,
      x,
      y,
      fontSize,
      startTime: performance.now() + delay,
      duration,
      
      peakOpacity: 0.72 + Math.random() * 0.16,
    };
  }

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  }

  function init() {
    words = [];
   
    for (let i = 0; i < 28; i++) {
      const w = randomWord();
      w.startTime = performance.now() + Math.random() * 6000;
      words.push(w);
    }
  }

  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const elapsed = now - w.startTime;

      if (elapsed < 0) continue; 

      const progress = elapsed / w.duration; 

      if (progress >= 1) {
       
        words[i] = randomWord();
        continue;
      }

      
      let opacity;
      if (progress < 0.2) {
        opacity = easeInOut(progress / 0.2) * w.peakOpacity;
      } else if (progress > 0.8) {
        opacity = easeInOut((1 - progress) / 0.2) * w.peakOpacity;
      } else {
        opacity = w.peakOpacity;
      }

    
      const drift = elapsed * 0.006;

      ctx.font = `${w.fontSize}px 'Courier New', monospace`;

      
      ctx.shadowColor = `rgba(225,6,0,${opacity * 0.7})`;
      ctx.shadowBlur = 10;
      ctx.fillStyle = `rgba(255,255,255,${opacity})`;
      ctx.fillText(w.text, w.x, w.y - drift);
      ctx.shadowBlur = 0;
    }

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => { resize(); });
  resize();
  init();
  requestAnimationFrame(draw);
})();