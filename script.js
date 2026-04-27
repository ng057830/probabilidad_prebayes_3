// Navegación de pestañas
function switchTab(tab) {
  document.querySelectorAll('.toggle-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));
  event.target.classList.add('active');
  document.getElementById('view-' + tab).classList.add('active');
}

// Variables de Estado
let stats = { total: 0, A: 0, B: 0, C: 0 };
let isRunning = false;

// Referencias al DOM
const ui = {
  total: document.getElementById('total-count'),
  totalRefs: document.querySelectorAll('.total-ref'),
  d1: document.getElementById('d1'),
  d2: document.getElementById('d2'),
  d3: document.getElementById('d3'),
  d4: document.getElementById('d4'),
  d5: document.getElementById('d5'),
  btnRun: document.getElementById('btn-run'),
  stageText: document.getElementById('stage-text'),
  
  A: { pct: document.getElementById('pct-A'), bar: document.getElementById('bar-A'), count: document.getElementById('count-A'), pool: document.getElementById('pool-A'), card: document.getElementById('card-A'), colorClass: 'flash-blue', colorHex: 'var(--primary)' },
  B: { pct: document.getElementById('pct-B'), bar: document.getElementById('bar-B'), count: document.getElementById('count-B'), pool: document.getElementById('pool-B'), card: document.getElementById('card-B'), colorClass: 'flash-green', colorHex: 'var(--success)' },
  C: { pct: document.getElementById('pct-C'), bar: document.getElementById('bar-C'), count: document.getElementById('count-C'), pool: document.getElementById('pool-C'), card: document.getElementById('card-C'), colorClass: 'flash-warning', colorHex: 'var(--warning)' }
};

// Agregar miniaturas (historial)
function addMiniFicha(pool, numberStr, bgColor) {
  const el = document.createElement('div');
  el.className = 'mini-ficha';
  el.style.backgroundColor = bgColor;
  el.textContent = numberStr;
  pool.appendChild(el);
  
  if(pool.children.length > 20) pool.removeChild(pool.firstChild);
}

// Efecto visual tipo Flash
function highlightCard(evKey, delay) {
  const el = ui[evKey];
  el.card.classList.add(el.colorClass);
  setTimeout(() => {
    el.card.classList.remove(el.colorClass);
  }, delay * 0.8);
}

// Refrescar estadísticas en pantalla
function updateUI() {
  ui.total.textContent = stats.total;
  
  // Actualizar referencias del denominador en todas las tarjetas
  ui.totalRefs.forEach(ref => ref.textContent = stats.total);

  if(stats.total === 0) return;

  ['A', 'B', 'C'].forEach(ev => {
    // Actualizar contadores crudos (Casos Favorables)
    ui[ev].count.textContent = stats[ev];

    // Actualizar porcentajes y barras
    const p = (stats[ev] / stats.total) * 100;
    ui[ev].pct.textContent = p.toFixed(2) + '%';
    ui[ev].bar.style.width = p + '%';
  });
}

// Generador aleatorio de dígitos (0 al 9)
function getRandomDigit() {
  return Math.floor(Math.random() * 10); 
}

// Generar boleto de 5 cifras
function generateTicket() {
  const arr = [getRandomDigit(), getRandomDigit(), getRandomDigit(), getRandomDigit(), getRandomDigit()];
  return { 
    arr: arr,
    str: arr.join('') // String para mostrar en mini-fichas (ej: "04523")
  };
}

// Extracción y evaluación
function extractToken(animate = true, animDelay = 500) {
  const ticket = generateTicket();
  stats.total++;

  // Render y Animación
  if(animate) {
    for(let i=1; i<=5; i++) {
      const domElement = ui['d'+i];
      domElement.textContent = ticket.arr[i-1];
      domElement.style.color = '#1e293b'; 
      domElement.style.borderColor = '#94a3b8';
      
      domElement.classList.remove('anim-pop');
      void domElement.offsetWidth; 
      domElement.classList.add('anim-pop');
    }
  }

  const [d1, d2, d3, d4, d5] = ticket.arr;

  // Evaluador de Reglas
  if (d1 === 7) { 
    stats.A++; 
    if(animate) { highlightCard('A', animDelay); addMiniFicha(ui.A.pool, ticket.str, ui.A.colorHex); }
  }
  
  if (d1 === 7 && d5 % 2 === 0) { 
    stats.B++; 
    if(animate) { highlightCard('B', animDelay); addMiniFicha(ui.B.pool, ticket.str, ui.B.colorHex); }
  }
  
  if (ticket.arr.includes(5)) { 
    stats.C++; 
    if(animate) { highlightCard('C', animDelay); addMiniFicha(ui.C.pool, ticket.str, ui.C.colorHex); }
  }
}

// Control del botón de Ejecución
document.getElementById('btn-run').addEventListener('click', () => {
  const amount = parseInt(document.getElementById('amount').value);
  ui.btnRun.disabled = true;
  ui.btnRun.textContent = "⚙️ Simulando...";
  ui.stageText.textContent = "Generando Boleto...";
  isRunning = true;

  let speed;
  if(amount === 1) speed = 800;
  else if(amount === 10) speed = 350;
  else if(amount === 50) speed = 150;
  else if(amount === 100) speed = 100;
  else speed = 0; 

  if (amount === 1000) {
    setTimeout(() => { 
      for(let i=0; i<1000; i++){ extractToken(false); }
      
      // Renderizar el último manualmente sin animación costosa
      const last = generateTicket();
      for(let i=1; i<=5; i++) {
        const domElement = ui['d'+i];
        domElement.textContent = last.arr[i-1];
        domElement.style.color = '#1e293b'; domElement.style.borderColor = '#94a3b8';
      }
      finishSimulation();
    }, 100);
    return;
  }

  let count = 0;
  const interval = setInterval(() => {
    extractToken(true, speed);
    updateUI();
    count++;
    if (count >= amount) {
      clearInterval(interval);
      finishSimulation();
    }
  }, speed);
});

function finishSimulation() {
  updateUI();
  ui.btnRun.disabled = false;
  ui.btnRun.textContent = "▶ Extraer Boleto";
  ui.stageText.textContent = "Número de Rifa Generado";
  isRunning = false;
}

// Botón Reset
document.getElementById('btn-reset').addEventListener('click', () => {
  if(isRunning) return;
  stats = { total: 0, A: 0, B: 0, C: 0 };
  
  for(let i=1; i<=5; i++) {
    const domElement = ui['d'+i];
    domElement.textContent = '?'; 
    domElement.style.color = '#cbd5e1'; 
    domElement.style.borderColor = '#e2e8f0';
  }

  ['A','B','C'].forEach(k => {
    ui[k].pct.textContent = '0.00%';
    ui[k].bar.style.width = '0%';
    ui[k].count.textContent = '0';
    ui[k].pool.innerHTML = '';
    ui[k].card.classList.remove(ui[k].colorClass);
  });
  
  ui.total.textContent = '0';
  ui.totalRefs.forEach(ref => ref.textContent = '0');
});