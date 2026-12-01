(function (global) {
  'use strict';

  function clients(ctx) {
    const { state, icon, money, esc, heading, metric } = ctx;
    const activeClients = state.clients.filter(client => state.orders.some(order => order.clientId === client.id && order.status !== 'completed')).length;
    const totalSales = state.orders.reduce((sum, order) => sum + order.total, 0);
    return heading('Clientes', 'Cada relacionamento, com todo o histórico em um só lugar.', `<button class="btn btn-primary" data-action="new-client">${icon('plus')} Novo cliente</button>`) +
      `<div class="metrics">${metric('Clientes cadastrados', state.clients.length, 'users', 'Sua carteira de relacionamentos')}${metric('Clientes com pedidos ativos', activeClients, 'package', 'Pedidos em andamento')}${metric('Vendas da carteira', money(totalSales), 'wallet', 'Total dos pedidos cadastrados')}${metric('Segmentos atendidos', new Set(state.clients.map(client => client.segment)).size, 'building', 'Corporativo, eventos e esporte')}</div>
      <div class="grid-cards">${state.clients.map(client => {
        const orders = state.orders.filter(order => order.clientId === client.id);
        const total = orders.reduce((sum, order) => sum + order.total, 0);
        return `<article class="panel client-card">
          <div class="client-card-top"><span class="avatar" style="background:${esc(client.color)}">${esc(client.initials)}</span><div><h3>${esc(client.name)}</h3><p class="segment">${esc(client.segment)}</p></div></div>
          <p class="contact-line">${icon('users')} ${esc(client.contact || 'Contato não informado')}</p>
          <p class="contact-line">${icon('mail')} ${esc(client.email || 'E-mail não informado')}</p>
          <p class="contact-line">${icon('phone')} ${esc(client.phone || 'Telefone não informado')}</p>
          <div class="client-stats"><span>Pedidos<strong>${orders.length}</strong></span><span>Total em vendas<strong>${money(total)}</strong></span></div>
          <button class="text-button" data-action="client-history" data-id="${esc(client.id)}" style="margin-top:19px">Ver histórico de pedidos ${icon('chevron')}</button>
        </article>`;
      }).join('')}</div>`;
  }

  function stock(ctx) {
    const { state, icon, money, esc, heading, metric } = ctx;
    const low = state.stock.filter(item => item.quantity < item.min);
    const stockValue = state.stock.reduce((sum, item) => sum + item.quantity * item.cost, 0);
    const categories = new Set(state.stock.map(item => item.category)).size;
    return heading('Estoque', 'Materiais disponíveis para transformar suas ideias em produto.', '') +
      `<div class="metrics">${metric('Materiais cadastrados', state.stock.length, 'box', 'Matérias-primas e acabamentos')}${metric('Itens para reposição', low.length, 'clock', 'Abaixo do estoque mínimo')}${metric('Valor em estoque', money(stockValue), 'wallet', 'Quantidade × custo cadastrado')}${metric('Categorias', categories, 'package', 'Materiais organizados por uso')}</div>
      ${low.length ? `<div class="overview-note">${icon('info')} <span><strong>${low.length} ${low.length === 1 ? 'material precisa' : 'materiais precisam'} de reposição.</strong> Registre o recebimento para atualizar a disponibilidade.</span></div>` : ''}
      <section class="panel"><div class="toolbar"><h2 style="font-size:16px">Materiais e insumos</h2><label class="search-field" for="stock-search">${icon('search')}<input id="stock-search" data-search="stock" type="search" placeholder="Buscar material…" aria-label="Buscar material no estoque"></label></div>
      <div class="table-wrap"><table class="full-table"><thead><tr><th>Material</th><th>Categoria</th><th>Disponível</th><th>Mínimo</th><th>Custo unitário</th><th>Situação</th><th>Ação</th></tr></thead><tbody id="stock-rows">${state.stock.map(item => `<tr data-stock-name="${esc((item.name + ' ' + item.category).toLocaleLowerCase('pt-BR'))}">
        <td><div class="cell-client"><span class="stock-swatch" style="background:${esc(item.color)}">${icon('box')}</span><strong>${esc(item.name)}</strong></div></td><td class="muted">${esc(item.category)}</td><td class="num ${item.quantity < item.min ? 'low-stock' : ''}"><strong>${item.quantity.toLocaleString('pt-BR')} ${esc(item.unit)}</strong></td><td class="muted num">${item.min.toLocaleString('pt-BR')} ${esc(item.unit)}</td><td class="num">${money(item.cost)}</td><td><span class="badge ${item.quantity < item.min ? 'review' : 'approved'}">${item.quantity < item.min ? 'Repor estoque' : 'Disponível'}</span></td><td><button class="btn btn-sm" data-action="stock-add" data-id="${esc(item.id)}">${icon('plus')} Entrada</button></td></tr>`).join('')}</tbody></table></div>
      <div class="table-foot"><span>${state.stock.length} materiais cadastrados</span><span>Atualização a cada entrada registrada</span></div></section>`;
  }

  function suppliers(ctx) {
    const { state, icon, money, esc, heading, metric } = ctx;
    const activeOrders = state.orders.filter(order => order.supplierId && order.status !== 'completed');
    const production = activeOrders.filter(order => ['production', 'quality'].includes(order.status));
    return heading('Fornecedores', 'Uma rede de parceiros conectada à sua produção.', '') +
      `<div class="metrics">${metric('Parceiros cadastrados', state.suppliers.length, 'truck', 'Fabricantes e fornecedores')}${metric('Pedidos com parceiros', activeOrders.length, 'package', 'Pedidos ativos encaminhados')}${metric('Pares em produção', production.reduce((sum, order) => sum + order.quantity, 0).toLocaleString('pt-BR'), 'box', 'Produção e controle de qualidade')}${metric('Volume dos pedidos ativos', money(activeOrders.reduce((sum, order) => sum + order.total, 0)), 'wallet', 'Valor de venda dos pedidos vinculados')}</div>
      <div class="grid-cards">${state.suppliers.map(supplier => {
        const orders = activeOrders.filter(order => order.supplierId === supplier.id);
        return `<article class="panel client-card"><div class="client-card-top"><span class="avatar" style="background:#eceaf6;color:#8582a8">${icon('building')}</span><div><h3>${esc(supplier.name)}</h3><p class="segment">${esc(supplier.specialty)}</p></div></div>
          <p class="contact-line">${icon('users')} ${esc(supplier.contact)}</p><p class="contact-line">${icon('mail')} ${esc(supplier.email)}</p><p class="contact-line">${icon('phone')} ${esc(supplier.phone)}</p>
          <div class="client-stats"><span>Pedidos ativos<strong>${orders.length}</strong></span><span>Prazo de referência<strong style="font-size:13px">${esc(supplier.leadTime)}</strong></span></div>
          <button class="text-button" data-action="supplier-orders" data-id="${esc(supplier.id)}" style="margin-top:19px">Ver pedidos vinculados ${icon('chevron')}</button></article>`;
      }).join('')}</div>
      <div class="overview-note purple" style="margin-top:23px">${icon('info')} <span>Os prazos de referência ajudam no planejamento. Consulte a data de entrega em cada ordem de serviço.</span></div>`;
  }

  function reports(ctx) {
    const { state, icon, money, esc, heading, metric } = ctx;
    const sales = state.orders.reduce((sum, order) => sum + order.total, 0);
    const received = state.orders.reduce((sum, order) => sum + order.paid, 0);
    const pending = sales - received;
    const completed = state.orders.filter(order => order.status === 'completed').length;
    const monthly = {};
    state.orders.forEach(order => {
      const key = String(order.created || '').slice(0, 7);
      if (/^\d{4}-\d{2}$/.test(key)) monthly[key] = (monthly[key] || 0) + order.total;
    });
    const months = Object.keys(monthly).sort();
    const maxMonth = Math.max(1, ...Object.values(monthly));
    const segmentValues = {};
    state.orders.forEach(order => {
      const client = state.clients.find(item => item.id === order.clientId);
      const segment = client ? client.segment : 'Não informado';
      segmentValues[segment] = (segmentValues[segment] || 0) + order.total;
    });
    const segments = Object.entries(segmentValues).sort((a, b) => b[1] - a[1]);
    const chartColors = ['#f39065', '#8288ae', '#b9c8bc', '#c7aad5', '#e5c989'];
    let offset = 0;
    const gradient = segments.map(([, value], index) => {
      const start = offset;
      offset += sales ? value / sales * 100 : 0;
      return chartColors[index % chartColors.length] + ' ' + start.toFixed(2) + '% ' + offset.toFixed(2) + '%';
    }).join(',');
    const monthLabel = key => new Intl.DateTimeFormat('pt-BR', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(key + '-01T12:00:00Z')).replace('.', '');
    return heading('Relatórios', 'Uma visão clara dos números que movimentam o seu negócio.', `<button class="btn" data-action="export-report">${icon('download')} Exportar relatório</button>`) +
      `<div class="metrics">${metric('Vendas registradas', money(sales), 'chart', state.orders.length + ' pedidos no histórico')}${metric('Total recebido', money(received), 'wallet', 'Pagamentos registrados nas OS')}${metric('Saldo a receber', money(pending), 'clock', 'Valor pendente dos pedidos')}${metric('Pedidos concluídos', completed, 'check', 'Entregas finalizadas')}</div>
      <div class="report-grid"><section class="panel"><div class="section-head"><div><h2>Vendas por mês</h2><p>Valor dos pedidos por data de criação</p></div><span class="badge">Histórico cadastrado</span></div>
      ${months.length ? `<div class="chart-area" role="img" aria-label="${esc(months.map(key => monthLabel(key) + ': ' + money(monthly[key])).join('; '))}">${months.map(key => `<div class="chart-bar" style="--height:${Math.max(4, monthly[key] / maxMonth * 82).toFixed(2)}%"><span>${money(monthly[key])}</span><small>${esc(monthLabel(key))}</small></div>`).join('')}</div><div class="report-spacer"></div>` : `<div class="empty-state">${icon('chart')}<h3>Seu histórico começa aqui</h3><p>Cadastre pedidos para acompanhar as vendas por mês.</p></div>`}
      </section><section class="panel"><div class="section-head"><div><h2>Vendas por segmento</h2><p>Participação no valor total dos pedidos</p></div></div>
      ${sales ? `<div class="donut" style="background:conic-gradient(${gradient})" role="img" aria-label="${esc(segments.map(([segment, value]) => segment + ': ' + (value / sales * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%').join('; '))}"></div><div class="donut-legend">${segments.map(([segment, value], index) => `<p><span><i class="legend-dot" style="background:${chartColors[index % chartColors.length]}"></i> ${esc(segment)}</span><strong>${(value / sales * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</strong></p>`).join('')}</div>` : `<div class="empty-state">${icon('chart')}<p>Sem vendas cadastradas.</p></div>`}</section></div>
      <section class="panel" style="margin-top:23px"><div class="section-head"><div><h2>Resumo por segmento</h2><p>Todos os valores consideram os pedidos cadastrados no protótipo.</p></div></div><div class="table-wrap"><table><thead><tr><th>Segmento</th><th>Pedidos</th><th>Vendas</th><th>Recebido</th><th>A receber</th></tr></thead><tbody>${segments.map(([segment, value]) => {
        const orders = state.orders.filter(order => { const client = state.clients.find(item => item.id === order.clientId); return (client ? client.segment : 'Não informado') === segment; });
        const paid = orders.reduce((sum, order) => sum + order.paid, 0);
        return `<tr><td><strong>${esc(segment)}</strong></td><td>${orders.length}</td><td class="num">${money(value)}</td><td class="num green">${money(paid)}</td><td class="num">${money(value - paid)}</td></tr>`;
      }).join('')}</tbody></table></div></section>`;
  }

  function settings(ctx) {
    const { state, icon, esc, heading } = ctx;
    const provider = state.settings.provider || 'demo';
    return heading('Configurações', 'Prepare o seu ambiente e as próximas conexões da operação.', '') +
      `<section class="panel settings-panel"><h3>Inteligência artificial</h3><p>Escolha o provedor desejado para a futura integração do Estúdio de IA. A demonstração funciona localmente com composições visuais simuladas.</p>
      <form id="settings-form"><div class="provider-options" role="group" aria-label="Provedor de inteligência artificial">
      <label class="provider-choice"><input type="radio" name="provider" value="demo" ${provider === 'demo' ? 'checked' : ''}><span>Demonstração<small>Disponível no protótipo</small></span></label>
      <label class="provider-choice"><input type="radio" name="provider" value="openai" ${['openai', 'gpt'].includes(provider) ? 'checked' : ''}><span>OpenAI / GPT<small>Integração a definir</small></span></label>
      <label class="provider-choice"><input type="radio" name="provider" value="anthropic" ${['anthropic', 'claude'].includes(provider) ? 'checked' : ''}><span>Anthropic / Claude<small>Integração a definir</small></span></label></div>
      <div class="form-grid"><label class="field">Modelo desejado<input name="model" value="${esc(state.settings.model || '')}" placeholder="Modelo a definir com o cliente" maxlength="120"><small>Preferência para a etapa de integração.</small></label><label class="field">Endpoint do backend<input name="endpoint" type="url" value="${esc(state.settings.endpoint || '')}" placeholder="https://seu-backend.com/api/design" maxlength="500"><small>Endereço do futuro serviço de integração.</small></label></div>
      <div class="overview-note purple" style="margin-top:24px">${icon('info')} <span>As preferências ficam salvas neste navegador. A conexão real requer um backend proxy com credenciais protegidas no servidor. Esta configuração não ativa chamadas à API.</span></div>
      <button class="btn btn-primary" type="submit">${icon('check')} Salvar preferências</button><p class="form-error" id="settings-error" role="alert"></p></form></section>
      <section class="panel settings-panel" style="margin-top:23px"><h3>Integrações da operação</h3><p>Recursos para avaliação técnica na próxima etapa do projeto.</p>
      <div class="integration-row"><div><h3>Bling</h3><p>Mapear cadastros, estoque e rotinas utilizados hoje para definir substituição ou integração.</p></div><span class="badge review">A avaliar</span></div>
      <div class="integration-row"><div><h3>Documentos fiscais</h3><p>Avaliar emissão de notas fiscais, requisitos tributários e serviços necessários.</p></div><span class="badge review">A avaliar</span></div>
      <div class="integration-row"><div><h3>Pagamentos e entregas</h3><p>Definir gateways, conciliação e transportadoras para a operação real.</p></div><span class="badge review">A avaliar</span></div></section>`;
  }

  global.SocksModules = { clients, stock, suppliers, reports, settings };
})(typeof window !== 'undefined' ? window : globalThis);
