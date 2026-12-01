(function (global) {
  'use strict';

  const STORAGE_KEY = 'sockslab.prototype.v1';
  const STATUSES = ['briefing', 'artwork', 'approval', 'production', 'quality', 'shipping', 'completed'];
  const listeners = new Set();
  const clone = value => JSON.parse(JSON.stringify(value));
  const now = () => new Date().toISOString();
  const round = value => Math.round((value + Number.EPSILON) * 100) / 100;
  const text = value => String(value == null ? '' : value).trim();
  const initials = value => text(value).split(/\s+/).slice(0, 2).map(part => part[0] || '').join('').toUpperCase();

  const seed = {
    schema: 1,
    orders: [
      { id: '1048', clientId: 'c1', client: 'Run Club São Paulo', project: 'Coleção Run Together', quantity: 300, unitPrice: 24.9, total: 7470, paid: 3735, status: 'production', due: '2026-12-08', created: '2026-11-20', product: 'Meia esportiva cano médio', material: 'Poliamida Premium', colors: ['#512638', '#e8e568', '#f9f8f4'], designId: 'd1', supplierId: 's1', notes: 'Grade: 100 P, 150 M e 50 G. Embalagem individual.' },
      { id: '1047', clientId: 'c2', client: 'Café Aurora', project: 'Kit de boas-vindas', quantity: 150, unitPrice: 21.9, total: 3285, paid: 1642.5, status: 'approval', due: '2026-12-12', created: '2026-11-23', product: 'Meia casual cano alto', material: 'Algodão Premium', colors: ['#9b502d', '#f2e5d0', '#493c32'], designId: 'd2', supplierId: 's2', notes: 'Cliente solicita versão com logo menor no cano.' },
      { id: '1046', clientId: 'c3', client: 'Move Running', project: 'Night Run 2026', quantity: 500, unitPrice: 19.8, total: 9900, paid: 4950, status: 'artwork', due: '2026-12-18', created: '2026-11-24', product: 'Meia esportiva cano médio', material: 'Poliamida Premium', colors: ['#282b35', '#b9ef70', '#ffffff'], designId: 'd3', supplierId: 's1', notes: 'Inspirar a arte no percurso noturno da corrida.' },
      { id: '1045', clientId: 'c4', client: 'Nexo Tecnologia', project: 'Presente de fim de ano', quantity: 200, unitPrice: 22.5, total: 4500, paid: 4500, status: 'quality', due: '2026-12-05', created: '2026-11-16', product: 'Meia casual cano alto', material: 'Algodão Premium', colors: ['#596bc0', '#eff1fc', '#212646'], designId: 'd4', supplierId: 's2', notes: 'Separar em caixas com 25 pares.' },
      { id: '1044', clientId: 'c5', client: 'Serra Trail', project: 'Desafio da Montanha', quantity: 400, unitPrice: 25, total: 10000, paid: 5000, status: 'shipping', due: '2026-12-03', created: '2026-11-12', product: 'Meia esportiva cano alto', material: 'Poliamida Premium', colors: ['#315a4b', '#c6d1aa', '#f3eedf'], designId: '', supplierId: 's1', notes: 'Transportadora: coleta agendada para 02/12.' },
      { id: '1043', clientId: 'c6', client: 'Studio Forma', project: 'Coleção Movimento', quantity: 120, unitPrice: 26.5, total: 3180, paid: 0, status: 'briefing', due: '2026-12-22', created: '2026-11-28', product: 'Meia esportiva cano médio', material: 'Algodão Premium', colors: ['#c88f9f', '#f1e2e7', '#612c40'], designId: '', supplierId: 's3', notes: 'Aguardando envio da identidade visual.' },
      { id: '1042', clientId: 'c1', client: 'Run Club São Paulo', project: 'Treinão de novembro', quantity: 180, unitPrice: 24.9, total: 4482, paid: 4482, status: 'completed', due: '2026-11-27', created: '2026-11-04', product: 'Meia esportiva cano médio', material: 'Poliamida Premium', colors: ['#512638', '#e8e568', '#f9f8f4'], designId: '', supplierId: 's1', notes: 'Pedido entregue. Cliente aprovou o acabamento.' },
      { id: '1041', clientId: 'c2', client: 'Café Aurora', project: 'Coleção Baristas', quantity: 100, unitPrice: 21.9, total: 2190, paid: 2190, status: 'completed', due: '2026-11-25', created: '2026-11-02', product: 'Meia casual cano alto', material: 'Algodão Premium', colors: ['#9b502d', '#f2e5d0', '#493c32'], designId: '', supplierId: 's2', notes: 'Pedido entregue e quitado.' }
    ],
    clients: [
      { id: 'c1', name: 'Run Club São Paulo', contact: 'Marina Costa', email: 'marina@runclub.example', phone: '(11) 99900-1201', segment: 'Equipe esportiva', initials: 'RC', color: '#e4ebdf' },
      { id: 'c2', name: 'Café Aurora', contact: 'Lucas Almeida', email: 'lucas@cafeaurora.example', phone: '(11) 99900-1202', segment: 'Corporativo', initials: 'CA', color: '#f2e4d9' },
      { id: 'c3', name: 'Move Running', contact: 'Beatriz Santos', email: 'beatriz@moverunning.example', phone: '(11) 99900-1203', segment: 'Evento', initials: 'MR', color: '#e7e3f4' },
      { id: 'c4', name: 'Nexo Tecnologia', contact: 'Rafael Lima', email: 'rafael@nexo.example', phone: '(11) 99900-1204', segment: 'Corporativo', initials: 'NT', color: '#e0e8f6' },
      { id: 'c5', name: 'Serra Trail', contact: 'Camila Rocha', email: 'camila@serratrail.example', phone: '(11) 99900-1205', segment: 'Evento', initials: 'ST', color: '#e0ece7' },
      { id: 'c6', name: 'Studio Forma', contact: 'Ana Martins', email: 'ana@studioforma.example', phone: '(11) 99900-1206', segment: 'Equipe esportiva', initials: 'SF', color: '#f1e0e7' }
    ],
    designs: [
      { id: 'd1', name: 'Run Together', client: 'Run Club São Paulo', orderId: '1048', prompt: 'Meia para equipe de corrida, vinho com detalhes verde-lima, ondas e tipografia RUN.', palette: ['#512638', '#e8e568', '#f9f8f4'], pattern: 'wave', status: 'approved', version: 2, created: '2026-11-22' },
      { id: 'd2', name: 'Café, todos os dias', client: 'Café Aurora', orderId: '1047', prompt: 'Meia casual creme com detalhes terracota e desenho geométrico inspirado em grãos de café.', palette: ['#9b502d', '#f2e5d0', '#493c32'], pattern: 'stripe', status: 'review', version: 1, created: '2026-11-25' },
      { id: 'd3', name: 'Night Run', client: 'Move Running', orderId: '1046', prompt: 'Meia esportiva escura com verde neon, padrão pixelado para corrida noturna.', palette: ['#282b35', '#b9ef70', '#ffffff'], pattern: 'pixel', status: 'draft', version: 1, created: '2026-11-28' },
      { id: 'd4', name: 'Conexões Nexo', client: 'Nexo Tecnologia', orderId: '1045', prompt: 'Meia azul com detalhes claros, faixas que representam conexão e movimento.', palette: ['#596bc0', '#eff1fc', '#212646'], pattern: 'stripe', status: 'approved', version: 3, created: '2026-11-18' }
    ],
    stock: [
      { id: 'm1', name: 'Fio de poliamida branco', category: 'Matéria-prima', unit: 'kg', quantity: 86, min: 30, cost: 48.5, color: '#f8f7f2' },
      { id: 'm2', name: 'Fio de poliamida vinho', category: 'Matéria-prima', unit: 'kg', quantity: 18, min: 25, cost: 52.9, color: '#512638' },
      { id: 'm3', name: 'Fio de algodão natural', category: 'Matéria-prima', unit: 'kg', quantity: 64, min: 20, cost: 38.4, color: '#e8dfcb' },
      { id: 'm4', name: 'Fio de poliamida verde-lima', category: 'Matéria-prima', unit: 'kg', quantity: 12, min: 15, cost: 54.9, color: '#c9dc71' },
      { id: 'm5', name: 'Embalagem individual', category: 'Embalagem', unit: 'un', quantity: 2450, min: 1000, cost: 0.65, color: '#e6e6e6' },
      { id: 'm6', name: 'Etiqueta Socks Lab', category: 'Acabamento', unit: 'un', quantity: 3200, min: 800, cost: 0.28, color: '#372b33' }
    ],
    suppliers: [
      { id: 's1', name: 'Trama Esportiva', specialty: 'Meias técnicas em poliamida', contact: 'Paulo Ribeiro', email: 'paulo@trama.example', phone: '(11) 99900-1301', leadTime: '15 dias úteis', activeOrders: 3 },
      { id: 's2', name: 'Fios & Formas', specialty: 'Meias casuais em algodão', contact: 'Juliana Melo', email: 'juliana@fiosformas.example', phone: '(11) 99900-1302', leadTime: '12 dias úteis', activeOrders: 2 },
      { id: 's3', name: 'Malharia Horizonte', specialty: 'Acabamento e pequenos lotes', contact: 'André Souza', email: 'andre@horizonte.example', phone: '(11) 99900-1303', leadTime: '10 dias úteis', activeOrders: 1 }
    ],
    settings: { provider: 'demo', model: '', endpoint: '' },
    activities: [
      { id: 'a4', text: 'Arte Run Together aprovada para a OS #1048.', time: '2026-12-01T10:42:00-03:00', type: 'design' },
      { id: 'a3', text: 'Entrada de R$ 3.735,00 registrada na OS #1048.', time: '2026-12-01T09:30:00-03:00', type: 'payment' },
      { id: 'a2', text: 'OS #1045 avançou para controle de qualidade.', time: '2026-12-01T09:10:00-03:00', type: 'order' },
      { id: 'a1', text: 'Novo briefing recebido de Studio Forma.', time: '2026-11-30T16:25:00-03:00', type: 'order' }
    ]
  };

  function load() {
    try {
      const data = JSON.parse(global.localStorage.getItem(STORAGE_KEY));
      if (data && data.schema === 1 && ['orders', 'clients', 'designs', 'stock', 'suppliers', 'activities'].every(key => Array.isArray(data[key]))) {
        data.settings = Object.assign({}, seed.settings, data.settings || {});
        return data;
      }
    } catch (_) { /* File previews and private browsers can deny storage. */ }
    return clone(seed);
  }

  let state = load();

  function save() {
    try { global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) { /* Keep the session usable when storage is unavailable. */ }
    listeners.forEach(listener => { try { listener(state); } catch (_) { /* One UI listener must not cancel a successful write. */ } });
    return state;
  }

  function activity(message, type) {
    state.activities.unshift({ id: 'a' + Date.now() + Math.floor(Math.random() * 1000), text: message, time: now(), type: type || 'order' });
    state.activities = state.activities.slice(0, 60);
  }

  function nextId(collection, prefix, minimum) {
    return (prefix || '') + (Math.max(minimum || 0, ...collection.map(item => Number(String(item.id).replace(/\D/g, '')) || 0)) + 1);
  }

  function requireValue(value, label) {
    const result = text(value);
    if (!result) throw new Error('Informe ' + label + '.');
    return result;
  }

  function numeric(value, label, min, integer) {
    const result = Number(value);
    if (value === '' || value == null || !Number.isFinite(result) || result < min || (integer && !Number.isInteger(result))) {
      throw new Error(label + (integer ? ' deve ser um número inteiro' : ' deve ser um número válido') + ' maior ou igual a ' + min + '.');
    }
    return result;
  }

  function find(collection, id, label) {
    const item = collection.find(entry => entry.id === String(id));
    if (!item) throw new Error(label + ' não encontrado.');
    return item;
  }

  function validateOrder(order) {
    order.project = requireValue(order.project, 'o nome do projeto');
    order.client = requireValue(order.client, 'o cliente');
    order.quantity = numeric(order.quantity, 'A quantidade', 1, true);
    order.unitPrice = round(numeric(order.unitPrice, 'O preço unitário', 0.01));
    order.total = round(order.quantity * order.unitPrice);
    order.paid = round(numeric(order.paid, 'O valor recebido', 0));
    if (order.paid > order.total) throw new Error('O valor recebido não pode exceder o total do pedido.');
    if (!STATUSES.includes(order.status)) throw new Error('Etapa do pedido inválida.');
    if (order.due && (!/^\d{4}-\d{2}-\d{2}$/.test(order.due) || Number.isNaN(Date.parse(order.due + 'T12:00:00Z')) || new Date(order.due + 'T12:00:00Z').toISOString().slice(0, 10) !== order.due)) throw new Error('Informe uma data de entrega válida.');
    if (order.designId) find(state.designs, order.designId, 'Design');
    if (order.status === 'production') {
      if (order.paid < round(order.total / 2)) throw new Error('Registre a entrada de pelo menos 50% antes de iniciar a produção.');
      if (order.designId && find(state.designs, order.designId, 'Design').status !== 'approved') throw new Error('A arte precisa estar aprovada antes de iniciar a produção.');
    }
    return order;
  }

  function createOrder(input) {
    input = input || {};
    const client = input.clientId ? find(state.clients, input.clientId, 'Cliente') : null;
    const order = validateOrder(Object.assign({ id: nextId(state.orders, '', 1048), clientId: client ? client.id : '', client: client ? client.name : '', project: '', quantity: 30, unitPrice: 24.9, paid: 0, status: 'briefing', due: '', created: now().slice(0, 10), product: 'Meia esportiva cano médio', material: 'Poliamida Premium', colors: ['#512638', '#e8e568', '#f9f8f4'], designId: '', supplierId: '', notes: '' }, input, { id: nextId(state.orders, '', 1048), client: client ? client.name : text(input.client) }));
    if (order.designId && find(state.designs, order.designId, 'Design').orderId) throw new Error('Esta arte já está vinculada a outro pedido.');
    state.orders.unshift(order);
    if (order.designId) find(state.designs, order.designId, 'Design').orderId = order.id;
    activity('OS #' + order.id + ' criada para ' + order.client + '.', 'order');
    save();
    return order;
  }

  function updateOrder(id, patch) {
    const current = find(state.orders, id, 'Pedido');
    const safePatch = Object.assign({}, patch || {});
    delete safePatch.id;
    if (safePatch.clientId) safePatch.client = find(state.clients, safePatch.clientId, 'Cliente').name;
    const updated = validateOrder(Object.assign({}, current, safePatch));
    if (updated.designId) {
      const design = find(state.designs, updated.designId, 'Design');
      if (design.orderId && design.orderId !== current.id) throw new Error('Esta arte já está vinculada à OS #' + design.orderId + '.');
    }
    if (current.designId && current.designId !== updated.designId) {
      const old = state.designs.find(design => design.id === current.designId);
      if (old && old.orderId === current.id) old.orderId = '';
    }
    Object.assign(current, updated);
    if (current.designId) find(state.designs, current.designId, 'Design').orderId = current.id;
    activity('OS #' + current.id + ' atualizada: ' + current.project + '.', 'order');
    save();
    return current;
  }

  function recordPayment(id, amount) {
    const order = find(state.orders, id, 'Pedido');
    const payment = round(numeric(amount, 'O pagamento', 0.01));
    const balance = round(order.total - order.paid);
    if (payment > balance) throw new Error('O pagamento excede o saldo pendente de R$ ' + balance.toFixed(2).replace('.', ',') + '.');
    order.paid = round(order.paid + payment);
    activity('Pagamento de ' + payment.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) + ' registrado na OS #' + order.id + '.', 'payment');
    save();
    return order;
  }

  function createClient(input) {
    input = input || {};
    const name = requireValue(input.name, 'o nome do cliente');
    if (state.clients.some(client => client.name.toLocaleLowerCase() === name.toLocaleLowerCase())) throw new Error('Já existe um cliente com esse nome.');
    const email = text(input.email);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Informe um e-mail válido.');
    const client = { id: nextId(state.clients, 'c'), name, contact: text(input.contact), email, phone: text(input.phone), segment: text(input.segment) || 'Corporativo', initials: initials(name), color: text(input.color) || '#e7e3f0' };
    state.clients.unshift(client);
    activity('Cliente ' + client.name + ' cadastrado.', 'client');
    save();
    return client;
  }

  function validateDesign(design) {
    design.name = requireValue(design.name, 'o nome do design');
    if (!['draft', 'review', 'approved'].includes(design.status)) throw new Error('Status da arte inválido.');
    if (!['wave', 'stripe', 'pixel'].includes(design.pattern)) throw new Error('Padrão de arte inválido.');
    if (!Array.isArray(design.palette) || design.palette.length < 2 || !design.palette.every(color => /^#[0-9a-f]{6}$/i.test(color))) throw new Error('Escolha pelo menos duas cores válidas para a paleta.');
    design.version = numeric(design.version, 'A versão', 1, true);
    if (design.orderId) find(state.orders, design.orderId, 'Pedido');
    return design;
  }

  function createDesign(input) {
    input = input || {};
    const design = validateDesign(Object.assign({ id: nextId(state.designs, 'd'), name: 'Novo design', client: '', orderId: '', prompt: '', palette: ['#512638', '#e8e568', '#f9f8f4'], pattern: 'wave', status: 'draft', version: 1, created: now().slice(0, 10) }, input, { id: nextId(state.designs, 'd') }));
    const order = design.orderId ? find(state.orders, design.orderId, 'Pedido') : null;
    if (order && order.designId) throw new Error('Esta OS já possui uma arte. Desvincule a arte atual antes de vincular outra.');
    state.designs.unshift(design);
    if (order) { order.designId = design.id; design.client = order.client; }
    activity('Design ' + design.name + ' criado.', 'design');
    save();
    return design;
  }

  function updateDesign(id, patch) {
    const current = find(state.designs, id, 'Design');
    const safePatch = Object.assign({}, patch || {});
    delete safePatch.id;
    const updated = validateDesign(Object.assign({}, current, safePatch));
    const order = updated.orderId ? find(state.orders, updated.orderId, 'Pedido') : null;
    if (order && order.designId && order.designId !== current.id) throw new Error('Esta OS já possui outra arte vinculada.');
    if (current.orderId && current.orderId !== updated.orderId) {
      const old = state.orders.find(item => item.id === current.orderId);
      if (old && old.designId === current.id) old.designId = '';
    }
    Object.assign(current, updated);
    if (order) { order.designId = current.id; current.client = order.client; }
    activity('Design ' + current.name + (current.status === 'approved' ? ' aprovado.' : ' atualizado.'), 'design');
    save();
    return current;
  }

  function addStock(id, quantity) {
    const item = find(state.stock, id, 'Material');
    const amount = numeric(quantity, 'A entrada de estoque', 0.01);
    if (item.unit === 'un' && !Number.isInteger(amount)) throw new Error('Informe uma quantidade inteira para unidades.');
    item.quantity = round(item.quantity + amount);
    activity('Entrada de ' + amount + ' ' + item.unit + ' de ' + item.name + '.', 'stock');
    save();
    return item;
  }

  function saveSettings(patch) {
    patch = patch || {};
    const safe = {};
    ['provider', 'model', 'endpoint'].forEach(key => { if (Object.prototype.hasOwnProperty.call(patch, key)) safe[key] = text(patch[key]); });
    if (safe.provider && !['demo', 'openai', 'anthropic', 'gpt', 'claude'].includes(safe.provider)) throw new Error('Provedor de IA inválido.');
    if (safe.endpoint && !/^https?:\/\//i.test(safe.endpoint)) throw new Error('O endpoint precisa começar com http:// ou https://.');
    Object.assign(state.settings, safe);
    save();
    return state.settings;
  }

  global.SocksStore = {
    getState: () => state,
    save,
    reset: () => { state = clone(seed); save(); return state; },
    createOrder,
    updateOrder,
    recordPayment,
    createClient,
    createDesign,
    updateDesign,
    addStock,
    saveSettings,
    subscribe: listener => { if (typeof listener !== 'function') throw new Error('Informe uma função de atualização.'); listeners.add(listener); return () => listeners.delete(listener); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
