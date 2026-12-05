/* ==========================================================================
   VISA LONDRINA - SISTEMA DE VIGILÂNCIA SANITÁRIA
   Lógica principal do sistema web (desktop tela cheia + responsivo no celular)
   ========================================================================== */

const state = {
  isOnline: true,
  currentUser: {
    username: 'ana.santos',
    name: 'Ana Santos',
    role: 'Agente Sanitário',
    mat: '47821'
  },
  establishments: [
    {
      id: 1,
      name: 'Restaurante Bom Sabor',
      address: 'Rua das Flores, 142 — Centro',
      risk: 'Risco Alto',
      riskLevel: 'high',
      category: 'Alimentação',
      lastInspection: '12/03/2026'
    },
    {
      id: 2,
      name: 'Farmácia São João',
      address: 'Av. Brasil, 890 — Jardim América',
      risk: 'Risco Baixo',
      riskLevel: 'low',
      category: 'Farmácia',
      lastInspection: '05/07/2026'
    },
    {
      id: 3,
      name: 'Salão Beleza Total',
      address: 'Rua Paraná, 55 — Bela Vista',
      risk: 'Risco Baixo',
      riskLevel: 'low',
      category: 'Serviços',
      lastInspection: '—'
    },
    {
      id: 4,
      name: 'Hospital Evangélico de Londrina',
      address: 'Av. Bandeirantes, 500 — Ipiranga',
      risk: 'Risco Alto',
      riskLevel: 'high',
      category: 'Hospitalar',
      lastInspection: '10/01/2026'
    }
  ],
  checklists: {
    'Alimentos': [
      { id: 1, category: 'HIGIENE', title: 'Manipuladores com uniforme completo e limpo' },
      { id: 2, category: 'HIGIENE', title: 'Lavagem de mãos com sabão e água corrente' },
      { id: 3, category: 'ALIMENTOS', title: 'Alimentos armazenados adequadamente (temperatura)' },
      { id: 4, category: 'ALIMENTOS', title: 'Ausência de alimentos vencidos ou deteriorados' },
      { id: 5, category: 'ALIMENTOS', title: 'Matérias-primas identificadas com data de validade' },
      { id: 6, category: 'INSTALAÇÕES', title: 'Piso, parede e teto limpos e sem rachaduras' },
      { id: 7, category: 'INSTALAÇÕES', title: 'Ventilação e iluminação adequadas' },
      { id: 8, category: 'INSTALAÇÕES', title: 'Controle integrado de vetores e pragas' },
      { id: 9, category: 'DOCUMENTAÇÃO', title: 'Manual de Boas Práticas disponível' },
      { id: 10, category: 'DOCUMENTAÇÃO', title: 'Registro de higienização dos reservatórios de água' }
    ],
    'Farmácia': [
      { id: 101, category: 'CONDIÇÕES GERAIS', title: 'Presença do Farmacêutico Responsável Técnico' },
      { id: 102, category: 'CONDIÇÕES GERAIS', title: 'Armazenamento de medicamentos controlados em armário trancado' },
      { id: 103, category: 'ESTRUTURA', title: 'Temperatura e umidade monitoradas e registradas' },
      { id: 104, category: 'ESTRUTURA', title: 'Local limpo e organizado sem umidade ou mofo' },
      { id: 105, category: 'DOCUMENTAÇÃO', title: 'Licença Sanitária visível ao público' }
    ],
    'Serviços': [
      { id: 201, category: 'HIGIENIZAÇÃO', title: 'Esterilização de instrumentos metálicos em autoclave' },
      { id: 202, category: 'HIGIENIZAÇÃO', title: 'Uso de lâminas e materiais descartáveis por cliente' },
      { id: 203, category: 'ESTRUTURA', title: 'Descarte adequado de resíduos perfurocortantes' },
      { id: 204, category: 'DOCUMENTAÇÃO', title: 'Procedimentos operacionais padronizados afixados' }
    ],
    'Hospitalar': [
      { id: 301, category: 'BIOSSEGURANÇA', title: 'Central de Material e Esterilização em pleno funcionamento' },
      { id: 302, category: 'BIOSSEGURANÇA', title: 'Plano de Gerenciamento de Resíduos de Serviços de Saúde (PGRSS)' },
      { id: 303, category: 'LEITOS', title: 'Higienização e desinfecção periódica de leitos UTI' },
      { id: 304, category: 'EQUIPAMENTOS', title: 'Manutenção preventiva de ventiladores pulmonares' }
    ]
  },
  selectedEstablishment: null,
  selectedChecklistType: 'Alimentos',
  activeInspection: {
    establishment: null,
    startTime: '',
    startDate: '',
    gps: '-23.3103, -51.1628',
    agent: '',
    answers: {},
    signature: null,
    responsibleName: '',
    responsibleDoc: ''
  },
  activeModalItemId: null,
  motivoIrregularSelecionado: null,
  mediaStream: null,
  syncQueue: []
};

const MOTIVOS_IRREGULARIDADE = {
  higiene: 'Falta de Higiene',
  vencido: 'Produto Vencido',
  estrutura: 'Rachadura / Mofo'
};

function calcularNivelRisco(qtdIrregulares) {
  if (qtdIrregulares >= 5) return { label: 'RISCO ALTÍSSIMO', classe: 'risco-altissimo' };
  if (qtdIrregulares === 4) return { label: 'RISCO ALTO', classe: 'risco-alto' };
  if (qtdIrregulares === 3) return { label: 'RISCO MODERADO', classe: 'risco-moderado' };
  if (qtdIrregulares === 2) return { label: 'ATENTO A RISCO', classe: 'risco-atento' };
  if (qtdIrregulares === 1) return { label: 'RISCO BAIXO', classe: 'risco-baixo' };
  return { label: 'SEM IRREGULARIDADES', classe: 'risco-nenhum' };
}

function contarIrregulares() {
  return Object.values(state.activeInspection.answers).filter((a) => a.status === 'irregular' && a.motivo).length;
}

const sampleEvidences = {
  higiene: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MDAiIGhlaWdodD0iMjUwIiB2aWV3Qm94PSIwIDAgNDAwIDI1MCI+PHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSIyNTAiIGZpbGw9IiMxZTI5M2IiIHJ4PSIxMiIvPjxjaXJjbGUgY3g9IjIwMCIgY3k9IjEwMCIgcj0iNDUiIGZpbGw9IiNlZjQ0NDQiIG9wYWNpdHk9IjAuMyIvPjx0ZXh0IHg9IjIwMCIgeT0iMTA1IiBmaWxsPSIjZWY0NDQ0IiBmb250LXNpemU9IjI4IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiI+44OgPC90ZXh0Pjx0ZXh0IHg9IjIwMCIgeT0iMTYwIiBmaWxsPSIjZmZmZmZmIiBmb250LXNpemU9IjE4IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LXdlaWdodD0iYm9sZCIgZm9udC1mYW1pbHk9InNhbnMtc2VyaWYiPkZBTFRBIERFIFVOSUZPUk1FIC8gSElHSUVORTwvdGV4dD48dGV4dCB4PSIyMDAiIHk9IjE5MCIgZmlsbD0iIzk0YTNiOCIgZm9udC1zaXplPSIxMyIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9InNhbnMtc2VyaWYiPkV2aWTDqm5jaWEgRm90b2dyw6FmaWNhIOKAlCBWaXNhIExvbmRyaW5hPC90ZXh0Pjwvc3ZnPg==',
  vencido: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MDAiIGhlaWdodD0iMjUwIiB2aWV3Qm94PSIwIDAgNDAwIDI1MCI+PHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSIyNTAiIGZpbGw9IiM3ZjFkMWQiIHJ4PSIxMiIvPjx0ZXh0IHg9IjIwMCIgeT0iOTAiIGZpbGw9IiNmZmZmZmYiIGZvbnQtc2l6ZT0iMzYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIj7wn5moPC90ZXh0Pjx0ZXh0IHg9IjIwMCIgeT0iMTUwIiBmaWxsPSIjZmZmZmZmIiBmb250LXNpemU9IjIwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LXdlaWdodD0iYm9sZCIgZm9udC1mYW1pbHk9InNhbnMtc2VyaWYiPkFMSU1FTlRPIEZPUkEgREEgVkFMSURBREU8L3RleHQ+PHRleHQgeD0iMjAwIiB5PSIxODUiIGZpbGw9IiNmY2E1YTUiIGZvbnQtc2l6ZT0iMTQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIj5WZW5jaW1lbnRvOiAxMi8wMS8yMDI1PC90ZXh0Pjwvc3ZnPg==',
  estrutura: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MDAiIGhlaWdodD0iMjUwIiB2aWV3Qm94PSIwIDAgNDAwIDI1MCI+PHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSIyNTAiIGZpbGw9IiMzMzQxNTUiIHJ4PSIxMiIvPjxwYXRoIGQ9Ik0gNTAgNjAgUSAxODAgMjEwIDM1MCAyMDAiIHN0cm9rZT0iI2VmNDQ0NCIgc3Ryb2tlLXdpZHRoPSI2IiBmaWxsPSJub25lIi8+PHRleHQgeD0iMjAwIiB5PSIxMTAiIGZpbGw9IiNmZmZmZmYiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtd2VpZ2h0PSJib2xkIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiI+UkFDSEFEVVJBIC8gSU5GSUxUUkHDh0FPIFBBUkVERTwvdGV4dD48dGV4dCB4PSIyMDAiIHk9IjE0NSIgZmlsbD0iI2NiZDVlMSIgZm9udC1zaXplPSIxMyIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9InNhbnMtc2VyaWYiPlJlZ2lzdHJvIFTDqWNuaWNvIFNhbml0w6FyaW88L3RleHQ+PC9zdmc+'
};

document.addEventListener('DOMContentLoaded', () => {
  initSignaturePad();
  loadSyncQueueFromStorage();
  initMenuMobile();
  atualizarBadgeConexao();

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.activeInspection.gps = `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
      },
      () => {
        state.activeInspection.gps = '-23.3103, -51.1628';
      }
    );
  }

  // Detecta queda real de conexão (útil no celular em campo)
  window.addEventListener('online', () => {
    state.isOnline = true;
    atualizarBadgeConexao();
    if (state.syncQueue.length > 0) {
      alert(`Conexão restabelecida! ${state.syncQueue.length} vistoria(s) pendente(s) podem ser sincronizadas.`);
    }
  });
  window.addEventListener('offline', () => {
    state.isOnline = false;
    atualizarBadgeConexao();
  });
});

function initMenuMobile() {
  const btn = document.getElementById('btn-menu-mobile');
  const menu = document.getElementById('menu-principal');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    menu.classList.toggle('open');
  });

  menu.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => menu.classList.remove('open'));
  });
}

function atualizarBadgeConexao() {
  const badge = document.getElementById('header-conn-badge');
  const banner = document.getElementById('banner-offline');
  if (!badge) return;

  if (state.isOnline) {
    badge.className = 'badge-status-online';
    badge.textContent = '● ONLINE';
    if (banner) banner.classList.add('hidden');
  } else {
    badge.className = 'badge-status-offline';
    badge.textContent = '● OFFLINE';
    if (banner) banner.classList.remove('hidden');
  }
}

function navegarPara(screenId) {
  document.querySelectorAll('.secao-app').forEach((screen) => screen.classList.remove('active'));
  const target = document.getElementById(screenId);
  if (target) {
    target.classList.add('active');
    window.scrollTo(0, 0);
  }

  document.querySelectorAll('.nav-link').forEach((link) => link.classList.remove('active'));
  if (screenId === 'screen-login') {
    const loginLink = document.querySelector('.nav-link[onclick*="screen-login"]');
    if (loginLink) loginLink.classList.add('active');
  } else if (screenId === 'screen-list') {
    const listLink = document.querySelector('.nav-link[onclick*="screen-list"]');
    if (listLink) listLink.classList.add('active');
  }
}

function fazerLogin() {
  const username = document.getElementById('username').value || 'ana.santos';
  state.currentUser.username = username;
  state.currentUser.name = username === 'marcos.lima' ? 'Marcos Lima' : 'Ana Santos';
  state.currentUser.role = username === 'marcos.lima' ? 'Supervisora' : 'Agente Sanitário';

  const userTag = document.getElementById('header-user-tag');
  if (userTag) {
    userTag.textContent = `👤 ${state.currentUser.name}`;
    userTag.classList.remove('hidden');
  }

  renderEstabelecimentos();
  navegarPara('screen-list');
}

function loginRapido(username, role) {
  document.getElementById('username').value = username;
  state.currentUser.username = username;
  state.currentUser.name = username === 'ana.santos' ? 'Ana Santos' : 'Marcos Lima';
  state.currentUser.role = role;

  const userTag = document.getElementById('header-user-tag');
  if (userTag) {
    userTag.textContent = `👤 ${state.currentUser.name}`;
    userTag.classList.remove('hidden');
  }

  renderEstabelecimentos();
  navegarPara('screen-list');
}

function voltarAoLogin() {
  const userTag = document.getElementById('header-user-tag');
  if (userTag) userTag.classList.add('hidden');
  navegarPara('screen-login');
}

function renderEstabelecimentos(filtered = null) {
  const container = document.getElementById('container-estabelecimentos');
  const items = filtered || state.establishments;
  if (!container) return;

  const contador = document.getElementById('contador-rota-texto');
  if (contador) contador.textContent = `${items.length} locais agendados`;

  container.innerHTML = items.map((est) => {
    const riskClass = est.riskLevel === 'high' ? 'badge-risco-alto' : 'badge-risco-baixo';
    return `
      <div class="card-est" onclick="selecionarEstabelecimento(${est.id})">
        <div class="top-card-est">
          <h3>${est.name}</h3>
          <span class="badge ${riskClass}">${est.risk}</span>
        </div>
        <p class="endereco-est">${est.address}</p>
        <div class="rodape-card-est">
          <span class="badge badge-categoria">${est.category}</span>
          <span>Última vistoria: <strong>${est.lastInspection}</strong></span>
        </div>
      </div>
    `;
  }).join('');
}

function filtrarEstabelecimentos() {
  const query = document.getElementById('input-busca').value.toLowerCase();
  const filtered = state.establishments.filter((e) =>
    e.name.toLowerCase().includes(query) ||
    e.category.toLowerCase().includes(query) ||
    e.address.toLowerCase().includes(query)
  );
  renderEstabelecimentos(filtered);
}

function selecionarEstabelecimento(id) {
  const est = state.establishments.find((e) => e.id === id);
  if (!est) return;

  state.selectedEstablishment = est;
  state.selectedChecklistType =
    est.category === 'Farmácia' ? 'Farmácia' :
    est.category === 'Serviços' ? 'Serviços' :
    est.category === 'Hospitalar' ? 'Hospitalar' : 'Alimentos';

  document.getElementById('det-nome').textContent = est.name;
  document.getElementById('det-endereco').textContent = est.address;
  document.getElementById('det-risco').textContent = est.risk;
  document.getElementById('det-risco').className = `badge ${est.riskLevel === 'high' ? 'badge-risco-alto' : 'badge-risco-baixo'}`;
  document.getElementById('det-categoria').textContent = est.category;

  const now = new Date();
  const dateStr = now.toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  document.getElementById('det-horario').textContent = timeStr;
  document.getElementById('det-data').textContent = dateStr;
  document.getElementById('det-gps').textContent = state.activeInspection.gps;
  document.getElementById('det-fiscal').textContent = `${state.currentUser.name} — Mat. ${state.currentUser.mat}`;

  selecionarTipoChecklist(state.selectedChecklistType);
  navegarPara('screen-details');
}

function selecionarTipoChecklist(type) {
  state.selectedChecklistType = type;
  document.querySelectorAll('.btn-tipo-checklist').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-type') === type);
  });
}

function iniciarExecucaoChecklist() {
  const est = state.selectedEstablishment;
  if (!est) return;

  state.activeInspection = {
    id: `VISA-2026-${Date.now().toString().slice(-5)}`,
    establishment: est,
    checklistType: state.selectedChecklistType,
    startTime: document.getElementById('det-horario').textContent,
    startDate: document.getElementById('det-data').textContent,
    gps: document.getElementById('det-gps').textContent,
    agent: `${state.currentUser.name} — Mat. ${state.currentUser.mat}`,
    answers: {},
    signature: null,
    responsibleName: '',
    responsibleDoc: ''
  };

  document.getElementById('chk-header-nome').textContent = est.name;
  renderItensChecklist();
  atualizarProgressoChecklist();
  navegarPara('screen-checklist');
}

function renderItensChecklist() {
  const container = document.getElementById('container-itens-checklist');
  const items = state.checklists[state.selectedChecklistType] || state.checklists['Alimentos'];
  if (!container) return;

  const categories = {};
  items.forEach((item) => {
    if (!categories[item.category]) categories[item.category] = [];
    categories[item.category].push(item);
  });

  let html = '';
  for (const cat in categories) {
    html += `<div class="categoria-titulo">${cat}</div>`;
    categories[cat].forEach((item) => {
      const answer = state.activeInspection.answers[item.id] || {};
      const isConforme = answer.status === 'conforme';
      const isIrregular = answer.status === 'irregular';
      const cardClass = isIrregular
        ? 'card-item-chk has-irregularity'
        : isConforme
          ? 'card-item-chk is-conforme'
          : 'card-item-chk';

      const motivoLabel = answer.motivo ? (MOTIVOS_IRREGULARIDADE[answer.motivo] || answer.motivo) : '';

      html += `
        <div class="${cardClass}" id="chk-card-${item.id}">
          <div class="texto-item-chk">${item.title}</div>
          <div class="grupo-botoes-chk">
            <button class="btn-chk btn-chk-conforme ${isConforme ? 'selected' : ''}" onclick="definirStatusItem(${item.id}, 'conforme')">
              ✓ Conforme
            </button>
            <button class="btn-chk btn-chk-irregular ${isIrregular ? 'selected' : ''}" onclick="definirStatusItem(${item.id}, 'irregular')">
              ✕ Irregular
            </button>
            ${isIrregular ? `
              <button class="btn-camera-anexo ${answer.photo ? 'tem-foto' : ''}" onclick="abrirModalIrregularidade(${item.id})" title="Registrar fotos e observações">
                📷 ${answer.photo ? '1' : '+'}
              </button>
            ` : ''}
          </div>
          ${isIrregular && answer.motivo ? `
            <div class="badge-evidencia" onclick="abrirModalIrregularidade(${item.id})">
              ${answer.photo ? `<img src="${answer.photo}" class="thumb-evidencia" alt="Foto">` : ''}
              <span><strong>${motivoLabel}</strong>${answer.obs ? ` — ${answer.obs}` : ''}</span>
            </div>
          ` : ''}
        </div>
      `;
    });
  }

  container.innerHTML = html;
}

function definirStatusItem(itemId, status) {
  if (!state.activeInspection.answers[itemId]) {
    state.activeInspection.answers[itemId] = { status: '', photo: '', obs: '', motivo: '' };
  }

  if (status === 'conforme') {
    state.activeInspection.answers[itemId] = { status: 'conforme', photo: '', obs: '', motivo: '' };
    renderItensChecklist();
    atualizarProgressoChecklist();
    return;
  }

  if (status === 'irregular') {
    // Só confirma irregular após escolher uma condição no modal
    abrirModalIrregularidade(itemId);
  }
}

function atualizarProgressoChecklist() {
  const items = state.checklists[state.selectedChecklistType] || [];
  const total = items.length;
  const answeredCount = Object.keys(state.activeInspection.answers).filter(
    (k) => {
      const a = state.activeInspection.answers[k];
      return a.status === 'conforme' || (a.status === 'irregular' && a.motivo);
    }
  ).length;
  const irregularCount = contarIrregulares();
  const nivel = calcularNivelRisco(irregularCount);
  const percent = total > 0 ? Math.round((answeredCount / total) * 100) : 0;
  const remaining = total - answeredCount;

  document.getElementById('chk-progress-count').textContent = `${answeredCount}/${total} itens verificados`;
  document.getElementById('chk-progress-percent').textContent = `${percent}%`;
  document.getElementById('chk-progress-fill').style.width = `${percent}%`;

  const irregularText = document.getElementById('chk-progress-irregular');
  if (irregularCount > 0) {
    irregularText.classList.remove('hidden');
    irregularText.textContent = `${irregularCount} irregular`;
  } else {
    irregularText.classList.add('hidden');
  }

  const nivelEl = document.getElementById('chk-nivel-risco');
  if (nivelEl) {
    if (irregularCount > 0) {
      nivelEl.classList.remove('hidden');
      nivelEl.className = `badge-nivel-risco ${nivel.classe}`;
      nivelEl.textContent = nivel.label;
    } else {
      nivelEl.classList.add('hidden');
    }
  }

  const finishBtn = document.getElementById('btn-finalizar-checklist');
  if (remaining === 0) {
    finishBtn.disabled = false;
    finishBtn.className = 'btn btn-primario btn-bloco btn-lg';
    finishBtn.textContent = 'Avance para Assinatura Final ➔';
  } else {
    finishBtn.disabled = true;
    finishBtn.className = 'btn btn-desabilitado btn-bloco btn-lg';
    finishBtn.textContent = `Preencha todos os itens (${remaining} restantes)`;
  }
}

function confirmarSairChecklist() {
  if (confirm('Deseja realmente sair da vistoria em andamento? O progresso atual será mantido.')) {
    navegarPara('screen-details');
  }
}

function abrirModalIrregularidade(itemId) {
  state.activeModalItemId = itemId;
  const items = state.checklists[state.selectedChecklistType];
  const item = items.find((i) => i.id === itemId);
  if (!item) return;

  document.getElementById('modal-item-title').textContent = item.title;

  const current = state.activeInspection.answers[itemId] || { photo: '', obs: '', motivo: '' };
  document.getElementById('modal-obs-text').value = current.obs || '';
  state.motivoIrregularSelecionado = current.motivo || null;
  atualizarChipsMotivo();

  const imgElem = document.getElementById('modal-photo-img');
  const placeholder = document.getElementById('modal-photo-placeholder');
  const video = document.getElementById('webcam-video');

  video.classList.add('hidden');
  pararStreamCamera();

  if (current.photo) {
    imgElem.src = current.photo;
    imgElem.classList.remove('hidden');
    placeholder.classList.add('hidden');
  } else {
    imgElem.classList.add('hidden');
    placeholder.classList.remove('hidden');
  }

  document.getElementById('modal-irregularity').classList.remove('hidden');
}

function fecharModalIrregularidade() {
  const itemId = state.activeModalItemId;
  // Se fechou sem escolher condição, não mantém como irregular
  if (itemId && state.activeInspection.answers[itemId]) {
    const ans = state.activeInspection.answers[itemId];
    if (ans.status === 'irregular' && !ans.motivo) {
      delete state.activeInspection.answers[itemId];
      renderItensChecklist();
      atualizarProgressoChecklist();
    }
  }

  state.motivoIrregularSelecionado = null;
  pararStreamCamera();
  document.getElementById('modal-irregularity').classList.add('hidden');
}

function atualizarChipsMotivo() {
  document.querySelectorAll('.chip-motivo').forEach((chip) => {
    chip.classList.toggle('selected', chip.getAttribute('data-motivo') === state.motivoIrregularSelecionado);
  });
}

function selecionarMotivoIrregularidade(tipo) {
  state.motivoIrregularSelecionado = tipo;
  atualizarChipsMotivo();
  carregarFotoExemplo(tipo);
}

async function abrirStreamCamera() {
  const video = document.getElementById('webcam-video');
  const placeholder = document.getElementById('modal-photo-placeholder');
  const imgElem = document.getElementById('modal-photo-img');
  const btnCam = document.getElementById('btn-toggle-camera');

  if (state.mediaStream) {
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctxLocal = canvas.getContext('2d');
    ctxLocal.drawImage(video, 0, 0, canvas.width, canvas.height);
    const photoData = canvas.toDataURL('image/jpeg');

    imgElem.src = photoData;
    imgElem.classList.remove('hidden');
    video.classList.add('hidden');
    pararStreamCamera();
    btnCam.innerHTML = '📷 Abrir Câmera';
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    state.mediaStream = stream;
    video.srcObject = stream;
    video.classList.remove('hidden');
    placeholder.classList.add('hidden');
    imgElem.classList.add('hidden');
    btnCam.innerHTML = '📸 Capturar Foto';
  } catch (err) {
    alert('Não foi possível acessar a câmera. Use a Galeria ou os exemplos rápidos.');
  }
}

function pararStreamCamera() {
  if (state.mediaStream) {
    state.mediaStream.getTracks().forEach((track) => track.stop());
    state.mediaStream = null;
  }
  const btnCam = document.getElementById('btn-toggle-camera');
  if (btnCam) btnCam.innerHTML = '📷 Abrir Câmera';
}

function acionarUploadGaleria() {
  document.getElementById('input-gallery-file').click();
}

function processarUploadGaleria(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (evt) {
    const photoData = evt.target.result;
    document.getElementById('modal-photo-img').src = photoData;
    document.getElementById('modal-photo-img').classList.remove('hidden');
    document.getElementById('modal-photo-placeholder').classList.add('hidden');
    document.getElementById('webcam-video').classList.add('hidden');
    pararStreamCamera();
  };
  reader.readAsDataURL(file);
}

function carregarFotoExemplo(type) {
  const photoData = sampleEvidences[type];
  if (!photoData) return;

  document.getElementById('modal-photo-img').src = photoData;
  document.getElementById('modal-photo-img').classList.remove('hidden');
  document.getElementById('modal-photo-placeholder').classList.add('hidden');
  document.getElementById('webcam-video').classList.add('hidden');
  pararStreamCamera();
}

function salvarIrregularidade() {
  const itemId = state.activeModalItemId;
  if (!itemId) return;

  if (!state.motivoIrregularSelecionado) {
    alert('Selecione uma condição da irregularidade (ex.: Falta de Higiene) antes de salvar.');
    return;
  }

  const obs = document.getElementById('modal-obs-text').value;
  const imgElem = document.getElementById('modal-photo-img');
  const photo = !imgElem.classList.contains('hidden') ? imgElem.src : '';

  state.activeInspection.answers[itemId] = {
    status: 'irregular',
    photo,
    obs,
    motivo: state.motivoIrregularSelecionado
  };

  state.motivoIrregularSelecionado = null;
  pararStreamCamera();
  document.getElementById('modal-irregularity').classList.add('hidden');
  renderItensChecklist();
  atualizarProgressoChecklist();
}

let canvas, ctx, isSigning = false;

function initSignaturePad() {
  canvas = document.getElementById('signature-pad');
  if (!canvas) return;

  ctx = canvas.getContext('2d');
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';

  const startDrawing = (e) => {
    isSigning = true;
    document.getElementById('sig-placeholder').style.display = 'none';
    const pos = getCanvasPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const draw = (e) => {
    if (!isSigning) return;
    const pos = getCanvasPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    isSigning = false;
  };

  canvas.addEventListener('mousedown', startDrawing);
  canvas.addEventListener('mousemove', draw);
  canvas.addEventListener('mouseup', stopDrawing);
  canvas.addEventListener('mouseleave', stopDrawing);

  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    startDrawing(e.touches[0]);
  }, { passive: false });
  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    draw(e.touches[0]);
  }, { passive: false });
  canvas.addEventListener('touchend', stopDrawing);
}

function getCanvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (evt.clientX - rect.left) * scaleX,
    y: (evt.clientY - rect.top) * scaleY
  };
}

function limparCanvasAssinatura() {
  if (ctx && canvas) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    document.getElementById('sig-placeholder').style.display = 'block';
  }
}

function apenasNumeros(event) {
  const tecla = event.key;
  if (tecla === 'Backspace' || tecla === 'Delete' || tecla === 'Tab' || tecla === 'ArrowLeft' || tecla === 'ArrowRight') {
    return true;
  }
  return /^[0-9]$/.test(tecla);
}

function formatarDocumento(input) {
  let digitos = input.value.replace(/\D/g, '').slice(0, 14);

  if (digitos.length <= 11) {
    // CPF: 000.000.000-00
    digitos = digitos.replace(/(\d{3})(\d)/, '$1.$2');
    digitos = digitos.replace(/(\d{3})(\d)/, '$1.$2');
    digitos = digitos.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  } else {
    // CNPJ: 00.000.000/0000-00
    digitos = digitos.replace(/^(\d{2})(\d)/, '$1.$2');
    digitos = digitos.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3');
    digitos = digitos.replace(/\.(\d{3})(\d)/, '.$1/$2');
    digitos = digitos.replace(/(\d{4})(\d)/, '$1-$2');
  }

  input.value = digitos;
}

function irParaAssinatura() {
  const answers = Object.values(state.activeInspection.answers);
  const conformes = answers.filter((a) => a.status === 'conforme').length;
  const irregulares = contarIrregulares();
  const photos = answers.filter((a) => a.photo).length;
  const nivel = calcularNivelRisco(irregulares);

  document.getElementById('sig-conforme-count').textContent = conformes;
  document.getElementById('sig-irregular-count').textContent = irregulares;
  document.getElementById('sig-photos-count').textContent = photos;

  const sigNivel = document.getElementById('sig-nivel-risco');
  if (sigNivel) {
    sigNivel.className = `badge-nivel-risco ${nivel.classe}`;
    sigNivel.textContent = nivel.label;
  }

  state.activeInspection.nivelRisco = nivel.label;
  state.activeInspection.qtdIrregulares = irregulares;

  limparCanvasAssinatura();
  navegarPara('screen-signature');
}

function concluirProcessoVistoria() {
  const respName = document.getElementById('resp-name').value.trim();
  const respDoc = document.getElementById('resp-doc').value.trim();

  if (!respName) {
    alert('Informe o nome completo do responsável presencial.');
    return;
  }

  const digitosDoc = respDoc.replace(/\D/g, '');
  if (digitosDoc.length !== 11 && digitosDoc.length !== 14) {
    alert('Informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido.');
    return;
  }

  const sigPlaceholder = document.getElementById('sig-placeholder');
  if (sigPlaceholder.style.display !== 'none') {
    alert('Recolha a assinatura digital no campo demarcado.');
    return;
  }

  const irregulares = contarIrregulares();
  const nivel = calcularNivelRisco(irregulares);

  state.activeInspection.responsibleName = respName;
  state.activeInspection.responsibleDoc = respDoc;
  state.activeInspection.signature = canvas.toDataURL();
  state.activeInspection.nivelRisco = nivel.label;
  state.activeInspection.qtdIrregulares = irregulares;
  // Até haver banco de dados, tudo fica salvo apenas no navegador
  state.activeInspection.synced = false;
  state.activeInspection.salvoLocalEm = new Date().toISOString();

  state.syncQueue.push(JSON.parse(JSON.stringify(state.activeInspection)));
  saveSyncQueueToStorage();
  alert(`Vistoria salva localmente no navegador.\nNível: ${nivel.label} (${irregulares} irregularidade(s)).\nQuando o banco de dados estiver disponível, esses registros poderão ser enviados.`);

  renderRelatorioOficial();
  navegarPara('screen-report');
}

function renderRelatorioOficial() {
  const insp = state.activeInspection;

  document.getElementById('rep-protocol').textContent = `PROTOCOLO: #${insp.id}`;
  document.getElementById('rep-est-name').textContent = insp.establishment.name;
  document.getElementById('rep-est-address').textContent = insp.establishment.address;
  document.getElementById('rep-est-risk').textContent = insp.establishment.risk;
  document.getElementById('rep-est-risk').className = `badge ${insp.establishment.riskLevel === 'high' ? 'badge-risco-alto' : 'badge-risco-baixo'}`;

  document.getElementById('rep-datetime').textContent = `${insp.startDate} — ${insp.startTime}`;
  document.getElementById('rep-gps').textContent = insp.gps;
  document.getElementById('rep-agent').textContent = insp.agent;

  const nivel = calcularNivelRisco(insp.qtdIrregulares || contarIrregulares());
  const repNivel = document.getElementById('rep-nivel-risco');
  if (repNivel) {
    repNivel.className = `badge-nivel-risco ${nivel.classe}`;
    repNivel.textContent = insp.nivelRisco || nivel.label;
  }

  const syncBadge = document.getElementById('rep-sync-status');
  syncBadge.className = 'badge-status-offline';
  syncBadge.textContent = 'Salvo Localmente (aguardando banco de dados)';

  const items = state.checklists[insp.checklistType] || [];
  const itemsContainer = document.getElementById('rep-items-list');
  itemsContainer.innerHTML = items.map((i) => {
    const ans = insp.answers[i.id] || {};
    const statusTag = ans.status === 'conforme'
      ? '<span class="texto-verde">✓ Conforme</span>'
      : ans.status === 'irregular'
        ? '<span class="texto-vermelho">✕ Irregular</span>'
        : '—';

    return `
      <div class="linha-item-relatorio">
        <span>${i.title}</span>
        <strong>${statusTag}</strong>
      </div>
    `;
  }).join('');

  const irregSection = document.getElementById('rep-irregularities-section');
  const evidContainer = document.getElementById('rep-evidences-list');
  const irregularItems = items.filter((i) => insp.answers[i.id] && insp.answers[i.id].status === 'irregular' && insp.answers[i.id].motivo);

  if (irregularItems.length === 0) {
    irregSection.style.display = 'none';
  } else {
    irregSection.style.display = 'block';
    evidContainer.innerHTML = irregularItems.map((i) => {
      const ans = insp.answers[i.id];
      const motivo = MOTIVOS_IRREGULARIDADE[ans.motivo] || ans.motivo || 'Não informado';
      return `
        <div style="background:#fff3f3; border:1px solid #fca5a5; padding:10px; border-radius:8px;">
          <strong style="color:#c62828;">⚠️ ${i.title}</strong>
          <p style="margin:4px 0;"><strong>Condição:</strong> ${motivo}</p>
          <p style="margin:4px 0;"><strong>Obs Técnica:</strong> ${ans.obs || 'Nenhuma observação informada.'}</p>
          ${ans.photo ? `<img src="${ans.photo}" style="max-width:100%; height:120px; object-fit:cover; border-radius:6px; margin-top:4px;" alt="Evidência">` : ''}
        </div>
      `;
    }).join('');
  }

  document.getElementById('rep-sig-img-box').innerHTML = `<img src="${insp.signature}" alt="Assinatura">`;
  document.getElementById('rep-resp-name').textContent = insp.responsibleName;
  document.getElementById('rep-agent-name').textContent = state.currentUser.name;
}

function saveSyncQueueToStorage() {
  localStorage.setItem('visa_londrina_queue', JSON.stringify(state.syncQueue));
  updateSyncCounterUI();
}

function loadSyncQueueFromStorage() {
  const data = localStorage.getItem('visa_londrina_queue');
  if (data) {
    try {
      state.syncQueue = JSON.parse(data);
    } catch (e) {
      state.syncQueue = [];
    }
  }
  updateSyncCounterUI();
}

function updateSyncCounterUI() {
  const el = document.getElementById('sync-count');
  if (el) el.textContent = state.syncQueue.length;
}

function abrirModalSync() {
  const container = document.getElementById('sync-queue-list');
  if (state.syncQueue.length === 0) {
    container.innerHTML = '<p style="text-align:center; color:#64748b; padding:20px;">Nenhuma vistoria salva localmente no momento.</p>';
  } else {
    container.innerHTML = state.syncQueue.map((item) => `
      <div class="card" style="margin-bottom:8px;">
        <strong>${item.establishment.name}</strong> (${item.checklistType})
        <br><small>${item.startDate} às ${item.startTime} • ${item.qtdIrregulares || 0} irregular(es)</small>
        <br><span class="badge-nivel-risco ${(calcularNivelRisco(item.qtdIrregulares || 0)).classe}">${item.nivelRisco || 'SEM IRREGULARIDADES'}</span>
      </div>
    `).join('');
  }
  document.getElementById('modal-sync-queue').classList.remove('hidden');
}

function fecharModalSync() {
  document.getElementById('modal-sync-queue').classList.add('hidden');
}

function sincronizarDadosOffline() {
  if (state.syncQueue.length === 0) {
    alert('Nenhuma vistoria salva localmente.');
    fecharModalSync();
    return;
  }

  alert(`Há ${state.syncQueue.length} vistoria(s) salva(s) localmente no navegador.\nO envio ficará disponível quando o banco de dados for configurado.`);
}
