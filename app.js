// ============================================================
// NEXSTORE — app.js
// CAMADA DE APRESENTAÇÃO (Front-end)
// Conecta a interface com a API NestJS em localhost:3000
// ============================================================

const API_URL = 'http://localhost:3000';

// Estado local da aplicação
const state = {
  produtos: [],
  carrinho: []   // [{ produtoId, quantidade }]
};

// ──────────────────────────────────────────
// NAVEGAÇÃO POR ABAS
// ──────────────────────────────────────────
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
  });
});

// ──────────────────────────────────────────
// UTILITÁRIOS
// ──────────────────────────────────────────
function formatBRL(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

function showResponse(blockId, data, isError = false) {
  const block = document.getElementById(blockId);
  block.className = `response-block show ${isError ? 'resp-error' : 'resp-success'}`;
  block.innerHTML = `
    <div class="resp-header">
      ${isError ? '✕ Erro na requisição' : '✓ Resposta da API — ' + API_URL}
    </div>
    <div class="resp-body">
      <pre>${JSON.stringify(data, null, 2)}</pre>
    </div>`;
}

function setLoading(gridId, msg = 'Carregando...') {
  const el = document.getElementById(gridId);
  if (el) el.innerHTML = `<div class="loading"><div class="spinner"></div> ${msg}</div>`;
}

function animateFlow(delay = 0) {
  const steps = ['flow-1', 'flow-2', 'flow-3'];
  steps.forEach(id => document.getElementById(id)?.classList.remove('active'));
  steps.forEach((id, i) => {
    setTimeout(() => document.getElementById(id)?.classList.add('active'), delay + i * 450);
  });
  setTimeout(() => {
    steps.forEach(id => document.getElementById(id)?.classList.remove('active'));
  }, delay + steps.length * 450 + 600);
}

// ──────────────────────────────────────────
// CAMADA DE APRESENTAÇÃO — Listar Produtos
// Chama: GET /produtos  →  Service.listarTodos()  →  Repository.buscarTodos()
// ──────────────────────────────────────────
async function listarProdutos() {
  setLoading('produtos-grid', 'Buscando produtos na API...');
  try {
    const res = await fetch(`${API_URL}/produtos`);
    const data = await res.json();

    if (!res.ok) throw data;

    state.produtos = data.dados || [];
    renderProdutos(state.produtos);
    renderStats(state.produtos);
    showResponse('resp-listar', data);
  } catch (err) {
    showResponse('resp-listar', err, true);
    document.getElementById('produtos-grid').innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">✕</span>
        <p>Não foi possível conectar à API.<br/>Certifique-se que o NestJS está rodando em <strong>localhost:3000</strong></p>
      </div>`;
  }
}

function renderProdutos(produtos) {
  const grid = document.getElementById('produtos-grid');
  if (!produtos.length) {
    grid.innerHTML = `<div class="empty-state"><span class="empty-icon">◈</span><p>Nenhum produto cadastrado</p></div>`;
    return;
  }

  grid.innerHTML = produtos.map(p => {
    const estoqueClass = p.estoque === 0 ? 'estoque-zero' : p.estoque < 5 ? 'estoque-baixo' : 'estoque-ok';
    const estoqueLabel = p.estoque === 0 ? '✕ Sem estoque' : p.estoque < 5 ? `⚠ Apenas ${p.estoque} restantes` : `✓ ${p.estoque} em estoque`;
    return `
      <div class="produto-card" style="animation-delay:${produtos.indexOf(p)*60}ms">
        <div class="produto-id">ID #${p.id}</div>
        <div class="produto-nome">${p.nome}</div>
        <div class="produto-preco">${formatBRL(p.preco)}</div>
        <div class="produto-estoque ${estoqueClass}">${estoqueLabel}</div>
        <button class="btn-card" onclick="adicionarAoCarrinhoRapido(${p.id})">+ Adicionar ao carrinho</button>
      </div>`;
  }).join('');
}

function renderStats(produtos) {
  if (!produtos.length) return;
  const precos = produtos.map(p => p.preco);
  document.getElementById('stat-total').textContent = produtos.length;
  document.getElementById('stat-min').textContent = formatBRL(Math.min(...precos));
  document.getElementById('stat-max').textContent = formatBRL(Math.max(...precos));
}

document.getElementById('btn-listar').addEventListener('click', listarProdutos);

// ──────────────────────────────────────────
// CAMADA DE APRESENTAÇÃO — Cadastrar Produto
// Chama: POST /produtos  →  Service.cadastrar()  →  Repository.salvar()
// ──────────────────────────────────────────
const inpNome    = document.getElementById('inp-nome');
const inpPreco   = document.getElementById('inp-preco');
const inpEstoque = document.getElementById('inp-estoque');
const previewEl  = document.getElementById('preview-json');

function atualizarPreview() {
  const obj = {
    nome:    inpNome.value.trim()   || '',
    preco:   parseFloat(inpPreco.value)   || 0,
    estoque: parseInt(inpEstoque.value)   || 0
  };
  previewEl.textContent = JSON.stringify(obj, null, 2);
}

[inpNome, inpPreco, inpEstoque].forEach(el => el.addEventListener('input', atualizarPreview));

document.getElementById('btn-cadastrar').addEventListener('click', async () => {
  const body = {
    nome:    inpNome.value.trim(),
    preco:   parseFloat(inpPreco.value),
    estoque: parseInt(inpEstoque.value)
  };

  animateFlow(0);

  try {
    const res = await fetch(`${API_URL}/produtos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();

    if (!res.ok) throw data;

    showResponse('resp-cadastrar', data);

    // Limpa o formulário após sucesso
    inpNome.value = '';
    inpPreco.value = '';
    inpEstoque.value = '';
    atualizarPreview();

    // Atualiza a lista de produtos em background
    state.produtos.push(data.dados);

  } catch (err) {
    showResponse('resp-cadastrar', err, true);
  }
});

// ──────────────────────────────────────────
// CAMADA DE APRESENTAÇÃO — Carrinho / Compra
// Chama: POST /produtos/compra  →  Service.calcularTotalCompra()  →  Repository.buscarPorId()
// ──────────────────────────────────────────
function renderCarrinho() {
  const list = document.getElementById('carrinho-list');
  const jsonEl = document.getElementById('carrinho-json-preview');

  if (!state.carrinho.length) {
    list.innerHTML = `<div class="empty-state small"><span>Nenhum item adicionado</span></div>`;
    jsonEl.textContent = `{ "itens": [] }`;
    return;
  }

  list.innerHTML = state.carrinho.map((item, i) => `
    <div class="carrinho-item">
      <div class="carrinho-item-info">
        <span class="carrinho-item-label">Produto ID #${item.produtoId}</span>
        <span class="carrinho-item-sub">Quantidade: ${item.quantidade}</span>
      </div>
      <button class="btn-remove" onclick="removerItem(${i})" title="Remover">✕</button>
    </div>`).join('');

  jsonEl.textContent = JSON.stringify({ itens: state.carrinho }, null, 2);
}

function removerItem(index) {
  state.carrinho.splice(index, 1);
  renderCarrinho();
}

function adicionarAoCarrinhoRapido(produtoId) {
  // Verifica se produto já está no carrinho
  const existente = state.carrinho.find(i => i.produtoId === produtoId);
  if (existente) {
    existente.quantidade += 1;
  } else {
    state.carrinho.push({ produtoId, quantidade: 1 });
  }
  renderCarrinho();

  // Navega para a aba do carrinho
  document.querySelector('[data-tab="compra"]').click();
}

document.getElementById('btn-add-item').addEventListener('click', () => {
  const produtoId  = parseInt(document.getElementById('inp-prod-id').value);
  const quantidade = parseInt(document.getElementById('inp-qtd').value);

  if (!produtoId || produtoId < 1) { alert('Informe um ID de produto válido.'); return; }
  if (!quantidade || quantidade < 1) { alert('A quantidade deve ser pelo menos 1.'); return; }

  const existente = state.carrinho.find(i => i.produtoId === produtoId);
  if (existente) {
    existente.quantidade += quantidade;
  } else {
    state.carrinho.push({ produtoId, quantidade });
  }

  renderCarrinho();

  document.getElementById('inp-prod-id').value = '';
  document.getElementById('inp-qtd').value = '1';
});

document.getElementById('btn-limpar-carrinho').addEventListener('click', () => {
  state.carrinho = [];
  renderCarrinho();
  document.getElementById('resp-compra').className = 'response-block';
  document.getElementById('resultado-compra').style.display = 'none';
});

document.getElementById('btn-calcular').addEventListener('click', async () => {
  if (!state.carrinho.length) { alert('Adicione pelo menos um item ao carrinho.'); return; }

  const body = { itens: state.carrinho };

  try {
    const res = await fetch(`${API_URL}/produtos/compra`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();

    if (!res.ok) throw data;

    showResponse('resp-compra', data);
    renderResultado(data);

  } catch (err) {
    showResponse('resp-compra', err, true);
    document.getElementById('resultado-compra').style.display = 'none';
  }
});

function renderResultado(data) {
  const box = document.getElementById('resultado-compra');
  const detalhes = document.getElementById('resultado-detalhes');
  const totalEl  = document.getElementById('resultado-total');

  box.style.display = 'block';

  detalhes.innerHTML = (data.detalhes || []).map(item => `
    <div class="resultado-detalhe">
      <span class="detalhe-nome">
        ${item.produto} <span style="color:var(--text3)">× ${item.quantidade}</span>
      </span>
      <span class="detalhe-valor">${formatBRL(item.subtotal)}</span>
    </div>`).join('');

  const temDesconto = data.desconto_aplicado;
  totalEl.innerHTML = `
    <span class="total-label">
      Total
      ${temDesconto ? `<span class="desconto-badge">−10% aplicado</span>` : ''}
    </span>
    <span class="total-valor">${formatBRL(data.total)}</span>`;
}

// ──────────────────────────────────────────
// INICIALIZAÇÃO
// ──────────────────────────────────────────
atualizarPreview();
listarProdutos();   // Carrega produtos ao abrir a página
