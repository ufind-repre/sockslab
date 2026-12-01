'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Exercise the application event handlers without dependencies. This small DOM
// harness checks workflow state and generated markup; browser QA covers layout,
// native form validation, focus management, and real DOM/SVG rendering.
function createApp() {
  const nodes = new Map();
  const handlers = new Map();
  const windowHandlers = new Map();
  const timers = new Map();
  const storage = new Map();
  let timerId = 0;

  function node(selector) {
    if (!nodes.has(selector)) {
      const classes = new Set();
      nodes.set(selector, {
        innerHTML: '', textContent: '', value: '', open: false,
        disabled: false, style: {}, scrollTop: 0, scrollHeight: 100,
        classList: {
          add: name => classes.add(name),
          remove: name => classes.delete(name),
          toggle: (name, active) => active ? classes.add(name) : classes.delete(name)
        },
        showModal() { this.open = true; },
        close() { this.open = false; },
        focus() {}, scrollIntoView() {}, addEventListener() {},
        getBoundingClientRect: () => ({ left: 0, right: 100, top: 0, bottom: 100 })
      });
    }
    return nodes.get(selector);
  }

  const context = {
    document: {
      activeElement: null,
      querySelector: node,
      querySelectorAll: () => [],
      addEventListener: (name, handler) => handlers.set(name, handler),
      createElement: () => ({ click() {} })
    },
    localStorage: {
      getItem: key => storage.get(key) || null,
      setItem: (key, value) => storage.set(key, value)
    },
    location: { hash: '' },
    addEventListener: (name, handler) => windowHandlers.set(name, handler),
    scrollTo() {},
    setTimeout: (callback, delay) => {
      timers.set(++timerId, { callback, delay });
      return timerId;
    },
    clearTimeout: id => timers.delete(id),
    FormData: class { constructor(form) { return form.values; } },
    Blob: class {},
    URL: { createObjectURL: () => 'blob:test', revokeObjectURL() {} }
  };
  context.window = context;
  vm.createContext(context);
  for (const filename of ['data.js', 'modules.js', 'app.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', filename), 'utf8'), context, { filename });
  }

  return {
    store: context.SocksStore,
    node,
    route(name) {
      context.location.hash = '#' + name;
      windowHandlers.get('hashchange')();
    },
    click(action, id, value) {
      handlers.get('click')({ target: { closest: () => ({ dataset: { action, id, value } }) } });
    },
    submit(id, values) {
      handlers.get('submit')({ target: { id, values: Object.entries(values) }, preventDefault() {} });
    },
    finishGeneration() {
      const entry = [...timers.entries()].find(([, item]) => item.delay === 850);
      assert.ok(entry, 'a concept generation must be pending');
      timers.delete(entry[0]);
      entry[1].callback();
    }
  };
}

test('a remaining cent stays collectible and is not shown as fully paid', () => {
  const app = createApp();
  const order = app.store.getState().orders.find(item => item.id === '1048');
  app.store.recordPayment(order.id, 3734.99);
  app.route('finance');
  let firstRow = app.node('#main').innerHTML.match(/<tbody>([\s\S]*?)<\/tbody>/)[1].split('</tr>')[0];
  assert.equal(order.paid, 7469.99);
  assert.match(firstRow, /99% entrada recebida/);
  assert.match(firstRow, /data-action="payment" data-id="1048"/);
  assert.doesNotMatch(firstRow, /100% quitado/);

  app.submit('payment-form', { orderId: order.id, amount: '0.01', method: 'Pix' });
  firstRow = app.node('#main').innerHTML.match(/<tbody>([\s\S]*?)<\/tbody>/)[1].split('</tr>')[0];
  assert.equal(order.paid, order.total);
  assert.match(firstRow, /100% quitado/);
  assert.doesNotMatch(firstRow, /data-action="payment"/);
});

test('production art remains approved and rejected replacement creates no orphan designs', () => {
  const app = createApp();
  const state = app.store.getState();
  app.route('studio');
  app.click('design-detail', 'd1');
  app.click('edit-design', 'd1');
  app.click('save-design');
  assert.doesNotMatch(app.node('#modal').innerHTML, /option value="1048"/);

  // Also check the submit guard independently of the filtered select options.
  for (let attempt = 0; attempt < 2; attempt++) {
    app.submit('design-form', { name: 'Run Together variation', orderId: '1048', status: 'draft' });
    assert.equal(state.designs.length, 4);
    assert.match(app.node('#form-error').textContent, /apenas na biblioteca/);
  }
  assert.equal(state.orders.find(item => item.id === '1048').designId, 'd1');
  assert.equal(state.designs.find(item => item.id === 'd1').status, 'approved');

  app.submit('design-form', { name: 'Run Together variation', orderId: '', status: 'draft' });
  assert.equal(state.designs.length, 5);
  assert.equal(state.designs[0].orderId, '');
  assert.equal(state.designs[0].version, 3);
  assert.equal(state.orders.find(item => item.id === '1048').designId, 'd1');
});

test('a conversational variation preserves its origin and can replace preproduction art', () => {
  const app = createApp();
  const state = app.store.getState();
  const previous = state.designs.find(item => item.id === 'd2');
  app.route('studio');
  app.click('design-detail', previous.id);
  app.click('edit-design', previous.id);
  app.submit('chat-form', { prompt: 'Use azul e verde com detalhes em pixel art.' });

  app.click('save-design');
  assert.equal(app.node('#modal').open, false, 'saving waits for generation to finish');
  app.click('edit-design', 'd3');
  app.finishGeneration();
  app.click('save-design');
  assert.match(app.node('#modal').innerHTML, /option value="1047" selected/);

  app.submit('design-form', { name: 'Café Aurora · variação azul', orderId: '1047', status: 'review' });
  const design = state.designs[0];
  const order = state.orders.find(item => item.id === '1047');
  assert.equal(state.designs.length, 5);
  assert.equal(design.version, 2);
  assert.equal(design.pattern, 'pixel');
  assert.deepEqual(Array.from(design.palette).slice(0, 2), ['#3e527d', '#b9d66a']);
  assert.equal(design.orderId, order.id);
  assert.equal(order.designId, design.id);
  assert.equal(previous.orderId, '');
  assert.equal(previous.version, 1, 'the previous version remains available');
});

test('quote to delivery follows art approval and 50/50 payment requirements', () => {
  const app = createApp();
  const state = app.store.getState();
  app.submit('quote-form', {
    clientId: 'c1', project: 'Fluxo completo', quantity: '30', unitPrice: '20',
    due: '2026-12-28', material: 'Poliamida Premium', supplierId: 's1', notes: 'Teste de fluxo'
  });
  const quote = state.quotes[0];
  assert.equal(quote.total, 600);
  app.click('confirm-quote', quote.id);
  const order = state.orders[0];
  assert.equal(quote.orderId, order.id);
  assert.equal(order.total, 600);
  assert.equal(order.status, 'briefing');
  app.click('confirm-quote', quote.id);
  assert.equal(state.orders.length, 9, 'conversion cannot create a duplicate OS');

  app.submit('design-form', { name: 'Arte do projeto', orderId: order.id, status: 'review' });
  const design = state.designs[0];
  app.click('advance-order', order.id, 'artwork');
  app.click('advance-order', order.id, 'approval');
  app.click('advance-order', order.id, 'production');
  assert.equal(order.status, 'approval', 'production waits for the 50% entry');
  app.submit('payment-form', { orderId: order.id, amount: '300', method: 'Pix' });
  app.click('advance-order', order.id, 'production');
  assert.equal(order.status, 'approval', 'production also waits for art approval');
  app.click('approve-design', design.id);
  app.click('advance-order', order.id, 'production');
  assert.equal(order.status, 'production');
  app.click('advance-order', order.id, 'quality');
  app.click('advance-order', order.id, 'shipping');
  assert.equal(order.status, 'quality', 'shipping waits for the remaining balance');
  app.submit('payment-form', { orderId: order.id, amount: '301', method: 'Pix' });
  assert.equal(order.paid, 300, 'payments cannot exceed the balance');
  app.submit('payment-form', { orderId: order.id, amount: '300', method: 'Pix' });
  app.click('advance-order', order.id, 'shipping');
  app.click('advance-order', order.id, 'completed');
  assert.equal(order.paid, order.total);
  assert.equal(order.status, 'completed');
});

test('all secondary modules render with live order data', () => {
  const app = createApp();
  for (const route of ['clients', 'stock', 'suppliers', 'reports', 'settings']) {
    app.route(route);
    const html = app.node('#main').innerHTML;
    assert.match(html, /<h1>/, route + ' has a page heading');
    assert.doesNotMatch(html, /undefined|NaN/, route + ' renders valid values');
  }
});
