
// Tela 5 — Simulação 2: a própria tela se atualiza até a decisão do operador.

const machines = [
  { name: 'Máquina 01', role: 'Preparação', temp: 64.0, tempLim: 80, vib: 0.90, vibLim: 2.0, eff: 97, uptime: '4h 22m' },
  { name: 'Máquina 02', role: 'Processamento', temp: 71.0, tempLim: 80, vib: 1.10, vibLim: 2.0, eff: 98, uptime: '4h 22m' },
  { name: 'Máquina 03', role: 'Montagem', temp: 58.5, tempLim: 75, vib: 0.70, vibLim: 2.0, eff: 96, uptime: '4h 22m' },
  { name: 'Máquina 04', role: 'Finalização', temp: 49.0, tempLim: 70, vib: 0.50, vibLim: 1.5, eff: 99, uptime: '4h 22m' },
];

const original = machines.map(m => ({
  temp: m.temp,
  vib: m.vib,
  eff: m.eff
}));

const labels = {
  aguardando: 'Aguardando',
  rodando: 'Em operação',
  ok: 'Normal',
  alerta: 'Alerta preditivo',
  operando: 'Operando',
  anomalia: 'Anomalia'
};

const $ = (id) => document.getElementById(id);

let selected = 1;
let timers = [];
let running = false;
let anomaliaAtiva = false;

// Renderiza as máquinas na tela
function render() {
  const pipe = $('pipeline');
  pipe.innerHTML = '';

  machines.forEach((m, i) => {
    if (i > 0) {
      const l = document.createElement('div');
      l.className = 'link';
      l.id = 'link' + i;
      pipe.appendChild(l);
    }

    const el = document.createElement('div');

    el.className = 'machine' + (i === selected ? ' selected' : '');
    el.id = 'm' + i;
    el.dataset.state = 'aguardando';

    el.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <use href="#gear"/>
      </svg>

      <strong>${m.name}</strong>

      <div class="state">
        <span class="dot"></span>
        <span>${labels.aguardando}</span>
      </div>
    `;

    el.onclick = () => select(i);

    pipe.appendChild(el);
  });

  select(selected);
}

// Atualiza o estado de uma máquina
function setState(i, s) {
  const el = $('m' + i);

  el.dataset.state = s;
  el.querySelector('.state span:last-child').textContent = labels[s];

  if (i === selected) {
    updateDetail();
  }
}

// Seleciona uma máquina
function select(i) {
  // Impede a seleção depois que a simulação começa
  if (running) return;

  selected = i;

  document.querySelectorAll('.machine').forEach((el, k) => {
    el.classList.toggle('selected', k === i);
  });

  updateDetail();
}

// Atualiza o painel de detalhes
function updateDetail() {
  const m = machines[selected];
  const st = $('m' + selected).dataset.state;

  $('d-title').textContent = `${m.name} — ${m.role}`;
  $('d-status').textContent = labels[st];

  const dot = $('d-dot');

  dot.style.background = {
    aguardando: '',
    rodando: '#8e51ff',
    ok: '#5bca6d',
    alerta: '#f5a524',
    operando: '#a78bfa',
    anomalia: '#ef4444'
  }[st];

  dot.style.boxShadow = {
    operando: '0 0 0 5px rgba(139,92,246,.30)',
    anomalia: '0 0 0 5px rgba(239,68,68,.25)'
  }[st] || '';

  $('d-status').parentElement.classList.toggle(
    'is-anomalia',
    st === 'anomalia'
  );

  $('eff').classList.toggle('baixa', m.eff < 80);

  if (anomaliaAtiva) {
    $('aviso').hidden = st !== 'anomalia';
  }

  // Temperatura
  $('temp-v').textContent = m.temp.toFixed(1) + '°C';
  $('temp-b').style.width = Math.min(100, m.temp) + '%';
  $('temp-l').textContent = 'Limite: ' + m.tempLim + '°C';

  // Vibração
  $('vib-v').textContent = m.vib.toFixed(2) + ' mm/s';
  $('vib-b').style.width = Math.min(100, m.vib / 4 * 100) + '%';
  $('vib-l').textContent = 'Limite: ' + m.vibLim.toFixed(1) + ' mm/s';

  // Eficiência e tempo de operação
  $('eff').textContent = m.eff + '%';
  $('uptime').textContent = m.uptime;
}

// Atualiza os indicadores de uma máquina
function setMetrics(i, temp, vib, eff) {
  Object.assign(machines[i], {
    temp,
    vib,
    eff
  });

  if (i === selected) {
    updateDetail();
  }
}

// Adiciona um evento à linha do tempo
function log(time, text, erro) {
  $('empty').style.display = 'none';

  const li = document.createElement('li');

  if (erro) {
    li.className = 'erro';
  }

  li.classList.add('reveal');

  li.innerHTML = `
    <time>${time}</time>
    <span>${text}</span>
  `;

  $('events').appendChild(li);
}

// Executa uma função depois de determinado tempo
function later(ms, fn) {
  timers.push(setTimeout(fn, ms));
}

// Faz um elemento escondido aparecer devagar
function revelar(el, atraso = 0) {
  el.hidden = false;
  el.style.setProperty('--d', atraso + 's');
  el.classList.add('reveal');
}

// Inicia a simulação BZU
function anomalia() {
  if (running) return;

  // Guarda a máquina que o usuário selecionou
  const maquinaAlvo = selected;
  const maquina = machines[maquinaAlvo];

  running = true;

  $('start').disabled = true;
  $('app').classList.add('running');

  // Bloqueia os cliques em todas as máquinas
  document.querySelectorAll('.machine').forEach(el => {
    el.style.pointerEvents = 'none';
    el.style.cursor = 'default';
  });

  // Mantém selecionada a máquina escolhida pelo usuário
  document.querySelectorAll('.machine').forEach((el, i) => {
    el.classList.toggle('selected', i === maquinaAlvo);
  });

  updateDetail();

  $('cta-wrap').classList.add('sai');

  later(400, () => {
    $('cta-wrap').hidden = true;
  });

  // 1. Todas as máquinas passam a operar
  [0, 1, 2, 3].forEach((i) => {
    later(300 + i * 150, () => {
      setState(i, 'operando');
    });
  });

  later(1000, () => {
    log('10:00', 'Monitoramento BZU ativo');
  });

  // 2. O sensor detecta a anomalia na máquina selecionada
  later(2000, () => {
    anomaliaAtiva = true;

    setState(maquinaAlvo, 'anomalia');

    const badge = document.createElement('span');
    badge.className = 'alert-badge reveal';
    badge.textContent = '!';

    $('m' + maquinaAlvo).appendChild(badge);

    setMetrics(maquinaAlvo, 77.5, 2.01, 61);

    $('gear-box').hidden = true;

    revelar($('chip'));
    revelar($('aviso'), .2);

    const lead = $('lead');

    lead.textContent =
      `Sensor detectou anomalia na ${maquina.name}. A máquina ainda está operando — você ainda tem tempo para agir.`;

    lead.style.maxWidth = 'none';

    lead.classList.remove('reveal');
    void lead.offsetWidth;

    lead.style.setProperty('--d', '0s');
    lead.classList.add('reveal');

    $('eyebrow').textContent =
      'Simulação de linha de produção — sensores IoT conectados';

    revelar($('reset2'), .2);
  });

  later(2400, () => {
    log(
      '10:08',
      `Sensor detecta anomalia — ${maquina.name}`,
      true
    );
  });

  // 3. Aparece o painel de decisão e suas três opções
  later(3200, () => {
    revelar($('decisao'));

    ['opt1', 'opt2', 'opt3'].forEach((id, k) => {
      revelar($(id), .3 + k * .2);
    });

    $('decisao').scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  });
}

// Evento do botão de iniciar
$('start').onclick = anomalia;

// Renderização inicial
render();
