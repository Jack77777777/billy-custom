const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { test } = require('node:test')
const { JSDOM } = require('jsdom')

const frontend = path.join(__dirname, '../../custom_components/bill_tracker/frontend')
const read = (name) => fs.readFileSync(path.join(frontend, name), 'utf8')
const stripImports = (name) => read(name)
  .replace(/^import '[^']+'\n/gm, '')
  .replace(/^import\s*\{[\s\S]*?\}\s*from\s*'[^']+'\s*/gm, '')
  .replace(/^export /gm, '')

const baseData = () => ({
  currency: 'EUR',
  default_account_id: 'a1',
  payers: [{ id: 'p1', name: 'Serkan' }, { id: 'p2', name: 'Luisa' }],
  accounts: [
    { id: 'a1', name: 'Bankkonto Serkan', account_type: 'checking', opening_date: '2026-01-01', opening_balance: -836.67, payer_id: 'p1', balance_adjustments: [] },
    { id: 'a2', name: 'Bankkonto Luisa', account_type: 'checking', opening_date: '2026-01-01', opening_balance: 208.19, payer_id: 'p2', balance_adjustments: [] },
  ],
  internal_transfers: [],
  account_balances: {
    configured: true, as_of: '2026-11-29', total: 5924.47, default_account_id: 'a1',
    accounts: [
      { id: 'a1', name: 'Bankkonto Serkan', account_type: 'checking', opening_date: '2026-01-01', opening_balance: -836.67, payer_id: 'p1', is_default: true, balance: 5842.65, income: 6973, expenses: 0, manual_income: 0, manual_expenses: 293.68, month: { income: 3500, expenses: 120.5, manual_income: 0, manual_expenses: 30 } },
      { id: 'a2', name: 'Bankkonto Luisa', account_type: 'checking', opening_date: '2026-01-01', opening_balance: 208.19, payer_id: 'p2', is_default: false, balance: 81.82, income: 0, expenses: 0, manual_income: 0, manual_expenses: 126.37, month: { income: 0, expenses: 0, manual_income: 0, manual_expenses: 0 } },
    ],
  },
  expenses: [], incomes: [], recurring_expenses: [], recurring_payments: [],
})

function accountsFixture(t, options = {}) {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', url: 'https://ha.local/billy' })
  t.after(() => dom.window.close())
  dom.window.eval(read('billy-accounts.js'))
  const calls = []
  const hass = {
    language: options.language || 'en', locale: { language: options.language || 'en' },
    connection: { subscribeEvents: async () => () => {} },
    async callWS(message) { calls.push(message); return baseData() },
  }
  const element = dom.window.document.createElement('billy-accounts')
  element.setAttribute('mode', 'dashboard')
  dom.window.document.body.append(element)
  element.hass = hass
  element.data = options.data || baseData()
  return { dom, element, calls, root: element.shadowRoot }
}

test('dashboard mode builds the same account tiles as the Accounts tab', (t) => {
  const { root, element } = accountsFixture(t)
  assert.equal(root.querySelectorAll('.account-card').length, 3, 'two accounts plus the combined tile')
  const first = root.querySelector('.account-card').textContent
  assert.match(first, /Bankkonto Serkan/)
  assert.match(first, /Serkan/)
  assert.doesNotMatch(first, /Opening balance/, 'the Overview shows month figures, no opening balance')
  assert.match(first, /Confirmed income/)
  assert.match(first, /3[.,]500/, 'income of this month')
  assert.match(first, /120[.,]50/, 'bills of this month')
  assert.match(first, /30[.,]00 .*Manual expense/s, 'manual expense of this month')
  assert.match(first, /5[.,]842[.,]65/, 'the big number stays the current balance')
  assert.match(root.querySelector('.period-note').textContent, /this month/i)
  assert.match(first, /Paid bills/)
  assert.ok(root.querySelector('.account-card.combined'))
  assert.match(root.querySelector('.account-card.combined').textContent, /5[.,]924[.,]47/)
  assert.ok(element.shadowRoot.querySelector('.account-card ha-icon[icon="mdi:star"]'), 'default account star')
})

test('dashboard mode offers transfer and balance editing but no navigation or account management', (t) => {
  const { root } = accountsFixture(t)
  assert.equal(root.querySelectorAll('[data-adjust-balance]').length, 2, 'one Edit current balance per account')
  assert.ok(root.querySelector('[data-add-transfer]'), 'Record a transfer')
  for (const selector of ['[data-manage-accounts]', '[data-add-account]', '[data-edit-account]', '[data-delete-account]', '[data-default-account]', '[data-filter-outgoing]', '.history', '.account-expenses']) {
    assert.equal(root.querySelector(selector), null, selector)
  }
  assert.doesNotMatch(root.textContent, /Manage accounts/)
})

test('transfer button is hidden with fewer than two accounts', (t) => {
  const data = baseData()
  data.accounts = data.accounts.slice(0, 1)
  data.account_balances.accounts = data.account_balances.accounts.slice(0, 1)
  const { root } = accountsFixture(t, { data })
  assert.equal(root.querySelector('[data-add-transfer]'), null)
  assert.equal(root.querySelectorAll('[data-adjust-balance]').length, 1)
})

test('dashboard mode neither loads data nor subscribes on its own', (t) => {
  const { calls } = accountsFixture(t)
  assert.equal(calls.length, 0)
})

test('Edit current balance opens in place and saves without navigating', async (t) => {
  const { dom, element, root, calls } = accountsFixture(t)
  const navigations = []
  dom.window.addEventListener('billy-navigate', (event) => navigations.push(event.detail))
  root.querySelector('[data-adjust-balance="a2"]').click()
  assert.equal(element.modalOpen, true)
  const form = root.querySelector('#accounts-modal form')
  assert.match(form.textContent, /Edit current balance/)
  form.querySelector('[name="balance"]').value = '100'
  form.querySelector('[name="note"]').value = 'Bargeld'
  form.dispatchEvent(new dom.window.Event('submit', { cancelable: true, bubbles: true }))
  await new Promise((resolve) => setTimeout(resolve, 0))
  const save = calls.find((call) => call.type === 'bill_tracker/accounts/adjust_balance')
  assert.deepEqual(JSON.parse(JSON.stringify(save)), { type: 'bill_tracker/accounts/adjust_balance', account_id: 'a2', balance: 100, note: 'Bargeld' })
  assert.equal(element.modalOpen, false, 'dialog closes after saving')
  assert.equal(navigations.length, 0)
})

test('Record a transfer opens in place and posts the transfer', async (t) => {
  const { dom, element, root, calls } = accountsFixture(t)
  root.querySelector('[data-add-transfer]').click()
  assert.equal(element.modalOpen, true)
  const form = root.querySelector('#accounts-modal form')
  form.querySelector('[name="from_account"]').value = 'a1'
  form.querySelector('[name="to_account"]').value = 'a2'
  form.querySelector('[name="amount"]').value = '50'
  form.dispatchEvent(new dom.window.Event('submit', { cancelable: true, bubbles: true }))
  await new Promise((resolve) => setTimeout(resolve, 0))
  const post = calls.find((call) => call.type === 'bill_tracker/accounts/transfer/add')
  assert.equal(post.from_account, 'a1')
  assert.equal(post.to_account, 'a2')
  assert.equal(post.amount, 50)
})

test('new data arriving while a dialog is open does not wipe the dialog and renders once it is closed', (t) => {
  const { element, root } = accountsFixture(t)
  root.querySelector('[data-adjust-balance="a1"]').click()
  root.querySelector('[name="balance"]').value = '123'
  const updated = baseData()
  updated.account_balances.accounts[0].balance = 999
  updated.account_balances.total = 1080.82
  element.data = updated
  assert.equal(element.modalOpen, true)
  assert.equal(root.querySelector('[name="balance"]').value, '123', 'typed value survives')
  let closed = 0
  element.addEventListener('billy-accounts-modal-closed', () => { closed += 1 })
  root.querySelector('[data-close]').click()
  assert.equal(closed, 1)
  assert.match(root.querySelector('.account-card').textContent, /999/, 'postponed data is applied after closing')
})

test('Accounts tab and Settings keep their own behaviour', (t) => {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', url: 'https://ha.local/billy' })
  t.after(() => dom.window.close())
  dom.window.eval(read('billy-accounts.js'))
  const hass = { language: 'en', locale: { language: 'en' }, connection: { subscribeEvents: async () => () => {} }, async callWS() { return baseData() } }
  const make = (mode) => {
    const element = dom.window.document.createElement('billy-accounts')
    if (mode) element.setAttribute('mode', mode)
    dom.window.document.body.append(element)
    element.hass = hass
    element.data = baseData()
    return element.shadowRoot
  }
  const tab = make('overview')
  assert.ok(tab.querySelector('[data-manage-accounts]'), 'Accounts tab keeps its link to Settings')
  assert.ok(tab.querySelector('[data-add-transfer]'))
  assert.equal(tab.querySelector('[data-adjust-balance]'), null)
  assert.ok(tab.querySelector('[data-filter-outgoing]'))
  const settings = make('settings')
  assert.equal(settings.querySelectorAll('[data-adjust-balance]').length, 2)
  assert.ok(settings.querySelector('[data-add-account]'))
  assert.equal(settings.querySelector('[data-add-transfer]'), null)
})

function dashboardFixture(t, language = 'en') {
  const dom = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only', url: 'https://ha.local/billy' })
  t.after(() => dom.window.close())
  dom.window.console.info = () => {}
  dom.window.eval([read('billy-accounts.js'), stripImports('billy-extra-i18n.js'), stripImports('bill-tracker-i18n.js'), stripImports('billy-panel.js')].join('\n'))
  const panel = dom.window.document.createElement('billy-dashboard')
  panel._hass = { language, locale: { language }, config: { currency: 'EUR' }, connection: {}, callWS: async () => baseData() }
  panel._data = {
    ...baseData(), houses: [], categories: [], active_categories: [], payers: baseData().payers, summary: {}, monthly: [], forecast: [], upcoming: [], debts: [],
    current_month_unpaid_bills: [{ id: 'b1', category: 'Strom', amount: 10.5, due_date: '2026-11-30' }],
    current_month_recurring: [],
  }
  dom.window.document.body.append(panel)
  return { dom, panel }
}

test('Overview embeds the account tiles, drops "Manage accounts" and keeps recent movements', (t) => {
  const { panel } = dashboardFixture(t)
  panel._render()
  const section = panel.shadowRoot.querySelector('.account-overview')
  const embedded = section.querySelector('billy-accounts[mode="dashboard"]')
  assert.ok(embedded)
  assert.equal(embedded.shadowRoot.querySelectorAll('.account-card').length, 3)
  assert.equal(section.querySelector('[data-nav="accounts"]'), null)
  assert.doesNotMatch(section.textContent, /Manage accounts|Konten verwalten/)
  assert.ok(section.querySelector('.account-recent-movements'))
})

test('"Unpaid this month" shows only the sum, without the "still open" caption', (t) => {
  const { panel } = dashboardFixture(t, 'de')
  panel._render()
  const total = panel.shadowRoot.querySelector('.month-open-total')
  assert.ok(total)
  assert.match(total.textContent, /10,50/)
  assert.doesNotMatch(total.textContent, /noch offen/)
  assert.equal(total.querySelector('span'), null)
})

test('Overview does not rebuild while a dialog is open and catches up after it closes', (t) => {
  const { panel } = dashboardFixture(t)
  panel._render()
  const embedded = panel.shadowRoot.querySelector('billy-accounts[mode="dashboard"]')
  embedded.shadowRoot.querySelector('[data-add-transfer]').click()
  assert.equal(embedded.modalOpen, true)
  panel._data = { ...panel._data, current_month_unpaid_bills: [{ id: 'b2', category: 'Wasser', amount: 99, due_date: '2026-11-30' }] }
  panel._render()
  assert.equal(panel.shadowRoot.querySelector('billy-accounts[mode="dashboard"]'), embedded, 'same element, dialog intact')
  assert.equal(embedded.modalOpen, true)
  embedded.shadowRoot.querySelector('[data-close]').click()
  assert.notEqual(panel.shadowRoot.querySelector('billy-accounts[mode="dashboard"]'), embedded, 'page re-rendered after closing')
  assert.match(panel.shadowRoot.querySelector('.month-open-total').textContent, /99/)
})

test('German account texts are complete and shown on the Overview tiles and buttons', (t) => {
  const { root, element } = accountsFixture(t, { language: 'de' })
  const text = root.textContent
  for (const expected of ['Umbuchung erfassen', 'Aktuellen Saldo bearbeiten', 'Gesamtsaldo', 'Girokonto',
    'Einnahmen, Rechnungen und Korrekturen diesen Monat', 'Bestätigte Einnahmen', 'Bezahlte Rechnungen', 'Manuelle Ausgabe', 'Saldo zum 2026-11-29', 'Inhaber (Zahler)']) {
    assert.ok(text.includes(expected), expected)
  }
  assert.doesNotMatch(text, /Record a transfer|Edit current balance|Combined balance|Confirmed income|Paid bills|this month/)
  // Every English key must have its own German text (no silent English fallback).
  const source = read('billy-accounts.js')
  const english = source.slice(source.indexOf('  en: {'), source.indexOf('  it: {'))
  const keys = [...english.matchAll(/(\w+): '/g)].map((match) => match[1])
  assert.ok(keys.length > 50)
  const en = accountsFixture(t, { language: 'en' }).element
  const untranslated = keys.filter((key) => element._t(key) === en._t(key))
  assert.deepEqual(untranslated.length ? untranslated : [], [])
})


// ---------------------------------------------------------------- Accounts tab: period + chart
const monthReport = () => ({
  period: 'month', start: '2026-11-01', end: '2026-11-29', granularity: 'day', account_id: null,
  accounts: [
    { id: 'a1', income: 3500, expenses: 120.5, manual_income: 0, manual_expenses: 30 },
    { id: 'a2', income: 0, expenses: 0, manual_income: 5, manual_expenses: 0 },
  ],
  series: [
    { key: '2026-11-01', income: 3500, expenses: 0, manual_income: 0, manual_expenses: 0 },
    { key: '2026-11-02', income: 0, expenses: 100, manual_income: 0, manual_expenses: 30 },
    { key: '2026-11-03', income: 0, expenses: 20.5, manual_income: 0, manual_expenses: 0 },
  ],
})

function tabFixture(t, options = {}) {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', url: 'https://ha.local/billy' })
  t.after(() => dom.window.close())
  dom.window.eval(read('billy-accounts.js'))
  const calls = []
  const reports = options.reports || {}
  const hass = {
    language: options.language || 'en', locale: { language: options.language || 'en' },
    connection: { subscribeEvents: async () => () => {} },
    async callWS(message) {
      calls.push(JSON.parse(JSON.stringify(message)))
      if (message.type === 'bill_tracker/accounts/report') {
        if (options.fail) throw new Error('boom')
        const report = typeof reports === 'function' ? reports(message) : (reports[message.period] || monthReport())
        return report
      }
      return baseData()
    },
  }
  const element = dom.window.document.createElement('billy-accounts')
  element.setAttribute('mode', 'overview')
  dom.window.document.body.append(element)
  element.hass = hass
  element.data = baseData()
  const settle = () => new Promise((resolve) => setTimeout(resolve, 0))
  return { dom, element, calls, root: element.shadowRoot, settle }
}

const reportCalls = (calls) => calls.filter((call) => call.type === 'bill_tracker/accounts/report')
const choose = (dom, select, value) => {
  select.value = value
  select.dispatchEvent(new dom.window.Event('change', { bubbles: true }))
}

test('Accounts tab: period dropdown offers the four periods and defaults to since opening', async (t) => {
  const { root, calls, settle } = tabFixture(t, { language: 'de' })
  await settle()
  const select = root.getElementById ? root.getElementById('account-period') : root.querySelector('#account-period')
  assert.deepEqual([...select.options].map((option) => option.textContent.trim()),
    ['Dieser Monat', 'Dieses Jahr', 'Letzte 12 Monate', 'Seit Kontoeröffnung'])
  assert.equal(select.value, 'all')
  const first = root.querySelector('.account-card').textContent
  assert.match(first, /Anfangssaldo/, 'cumulative view keeps the opening balance')
  assert.match(first, /6[.,]973/, 'cumulative income')
  assert.equal(reportCalls(calls)[0].period, 'all', 'chart data is requested for the default period')
})

test('Accounts tab: choosing a period reloads tile figures and drops the opening balance', async (t) => {
  const { dom, root, calls, settle } = tabFixture(t)
  await settle()
  choose(dom, root.querySelector('#account-period'), 'month')
  assert.match(root.querySelector('.account-card').textContent, /…/, 'placeholder while the report loads')
  await settle()
  assert.equal(reportCalls(calls).at(-1).period, 'month')
  const first = root.querySelector('.account-card').textContent
  assert.doesNotMatch(first, /Opening balance/)
  assert.match(first, /3[.,]500/)
  assert.match(first, /120[.,]50/)
  assert.doesNotMatch(first, /6[.,]973/, 'cumulative figures are replaced')
  assert.match(first, /5[.,]842[.,]65/, 'the balance itself is always the current balance')
  const second = root.querySelectorAll('.account-card')[1].textContent
  assert.match(second, /5[.,]00 .*Manual income/s)
  choose(dom, root.querySelector('#account-period'), 'all')
  await settle()
  assert.match(root.querySelector('.account-card').textContent, /Opening balance/)
})

test('chart: bars for bills and manual expenses, income as a line, switchable grouping', async (t) => {
  const { dom, root, settle } = tabFixture(t)
  await settle()
  choose(dom, root.querySelector('#account-period'), 'month')
  await settle()
  const svg = root.querySelector('svg.chart')
  assert.ok(svg)
  assert.equal(svg.querySelectorAll('.bar.bills').length, 2, 'days with paid bills')
  assert.equal(svg.querySelectorAll('.bar.manual').length, 1, 'days with manual expenses')
  const line = svg.querySelector('polyline.income-line')
  assert.ok(line)
  assert.equal(line.getAttribute('points').trim().split(' ').length, 3, 'one income point per bucket')
  assert.match(svg.querySelector('title').textContent, /November 1, 2026/)
  assert.match(root.querySelector('.chart-legend').textContent, /Paid bills.*Manual expenses.*Confirmed income/s)
  // Grouped is the default: one stacked bar per day.
  assert.equal(root.querySelector('[data-chart-mode="stacked"]').classList.contains('active'), true)
  assert.equal(root.querySelector('[data-chart-mode="separate"]').classList.contains('active'), false)
  assert.deepEqual([...root.querySelectorAll('[data-chart-mode]')].map((button) => button.dataset.chartMode), ['stacked', 'separate'])
  const stackedBills = svg.querySelectorAll('.bar.bills')[0]
  const stackedManual = svg.querySelector('.bar.manual')
  assert.equal(stackedBills.getAttribute('x'), stackedManual.getAttribute('x'), 'grouped: one bar')
  assert.ok(Number(stackedManual.getAttribute('y')) < Number(stackedBills.getAttribute('y')), 'manual expenses stack on top of bills')
  root.querySelector('[data-chart-mode="separate"]').click()
  const separate = root.querySelector('svg.chart')
  const sideBills = separate.querySelectorAll('.bar.bills')[0]
  const sideManual = separate.querySelector('.bar.manual')
  assert.ok(Number(sideManual.getAttribute('x')) > Number(sideBills.getAttribute('x')), 'separate: side by side')
  assert.equal(root.querySelector('[data-chart-mode="separate"]').classList.contains('active'), true)
})

test('chart: account filter is sent to the backend and an empty period shows a hint', async (t) => {
  const { dom, root, calls, settle } = tabFixture(t, {
    reports: (message) => ({ ...monthReport(), period: message.period, account_id: message.account_id || null,
      series: message.account_id ? [{ key: '2026-11-01', income: 0, expenses: 0, manual_income: 0, manual_expenses: 0 }] : monthReport().series }),
  })
  await settle()
  choose(dom, root.querySelector('#chart-account'), 'a2')
  await settle()
  assert.equal(reportCalls(calls).at(-1).account_id, 'a2')
  assert.match(root.querySelector('.account-chart .empty').textContent, /No paid bills, manual expenses or income/)
})

test('chart: slow answers for an old selection never overwrite the newer one', async (t) => {
  const pending = []
  const { dom, root, element } = tabFixture(t, {
    reports: (message) => new Promise((resolve) => pending.push({ period: message.period, resolve })),
  })
  await new Promise((resolve) => setTimeout(resolve, 0))
  choose(dom, root.querySelector('#account-period'), 'year')
  choose(dom, root.querySelector('#account-period'), 'month')
  const answer = (period) => pending.filter((item) => item.period === period)
    .forEach((item) => item.resolve({ ...monthReport(), period }))
  answer('month')   // the newest selection is answered first ...
  await new Promise((resolve) => setTimeout(resolve, 0))
  answer('year')    // ... older, slower answers arrive afterwards
  answer('all')
  await new Promise((resolve) => setTimeout(resolve, 0))
  assert.equal(element._report.period, 'month')
  assert.match(root.querySelector('.account-card').textContent, /3[.,]500/)
})

test('chart: a failing report call keeps the page usable', async (t) => {
  const { dom, root, settle } = tabFixture(t, { fail: true })
  await settle()
  assert.ok(root.querySelector('.account-card'), 'tiles still render from the cumulative data')
  choose(dom, root.querySelector('#account-period'), 'month')
  await settle()
  assert.ok(root.querySelector('#account-period'))
  assert.match(root.querySelector('.account-chart .empty').textContent, /Loading/i)
})

test('only the Accounts tab loads reports and shows the period controls', async (t) => {
  const dash = accountsFixture(t)
  assert.equal(dash.root.querySelector('#account-period'), null)
  assert.equal(dash.root.querySelector('.account-chart'), null)
  assert.equal(reportCalls(dash.calls).length, 0)
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', url: 'https://ha.local/billy' })
  t.after(() => dom.window.close())
  dom.window.eval(read('billy-accounts.js'))
  const calls = []
  const hass = { language: 'en', locale: { language: 'en' }, connection: { subscribeEvents: async () => () => {} }, async callWS(m) { calls.push(m); return baseData() } }
  const settings = dom.window.document.createElement('billy-accounts')
  settings.setAttribute('mode', 'settings')
  dom.window.document.body.append(settings)
  settings.hass = hass
  settings.data = baseData()
  await new Promise((resolve) => setTimeout(resolve, 0))
  assert.equal(settings.shadowRoot.querySelector('.account-chart'), null)
  assert.equal(reportCalls(calls).length, 0)
})

test('The open total sits in the panel header on the same line as the title', (t) => {
  const { panel } = dashboardFixture(t)
  panel._render()
  const head = [...panel.shadowRoot.querySelectorAll('.panel-head')]
    .find((node) => node.querySelector('.month-open-total'))
  assert.ok(head, 'total is part of the header row')
  assert.match(head.querySelector('h2').textContent, /Unpaid this month|offen/i)
  assert.match(head.querySelector('.month-open-total').textContent, /10[.,]50/)
  assert.equal(panel.shadowRoot.querySelectorAll('.month-open-total').length, 1)
  const list = panel._dueThisMonth()
  assert.doesNotMatch(list, /month-open-total/, 'the list itself no longer repeats the total')
})

test('the "Unpaid this month" sum shares the title line and keeps its highlighted box', (t) => {
  const { panel } = dashboardFixture(t)
  panel._render()
  const head = [...panel.shadowRoot.querySelectorAll('.breakdown-panel .panel-head')]
    .find((node) => node.querySelector('.month-open-total'))
  assert.ok(head, 'the sum is part of the panel header')
  assert.match(head.querySelector('h2').textContent, /Unpaid this month/)
  assert.equal(panel.shadowRoot.querySelectorAll('.month-open-total').length, 1)
  assert.equal(head.parentElement.querySelector(':scope > .month-open-total'), null, 'not repeated above the list')
  const css = panel.shadowRoot.querySelector('style').textContent
  assert.match(css, /\.month-open-total,\.month-paid-total\{[^}]*background:color-mix/, 'highlighted background is kept')
})

test('"Unpaid this month" lists the provider after the due date, like the Bills tab', (t) => {
  const { panel } = dashboardFixture(t, 'de')
  panel._data = {
    ...panel._data,
    current_month_unpaid_bills: [
      { id: 'b1', category: 'Internet', amount: 10, due_date: '2026-12-03', provider: 'Telekom' },
      { id: 'b2', category: 'Strom', amount: 20, due_date: '2026-12-05', provider: '' },
      { id: 'b3', category: 'Wasser', amount: 30, due_date: '2026-12-07', provider: 'Stadtwerke', is_placeholder: true },
    ],
    current_month_recurring: [{ id: 'r1', name: 'Netflix', amount: 12, due_date: '2026-12-09' }],
  }
  panel._render()
  const lines = [...panel.shadowRoot.querySelectorAll('.breakdown-panel .compact-row small')].map((node) => node.textContent)
  assert.match(lines[0], /^Fällig: .*2026 · Telekom$/, 'provider follows the due date')
  assert.doesNotMatch(lines[1], /·/, 'no provider, nothing added')
  assert.match(lines[2], /^Vorläufige Rechnung.* · Fällig: .*2026 · Stadtwerke$/)
  assert.doesNotMatch(lines[3], /undefined|Telekom/)
  assert.match(lines[3], /^Wiederkehrende Ausgaben · Fällig:/)
})

test('chart: tapping a bar shows its amounts below the chart (works without hover, e.g. on a phone)', async (t) => {
  const { dom, root, settle } = tabFixture(t, { language: 'de' })
  await settle()
  choose(dom, root.querySelector('#account-period'), 'month')
  await settle()
  assert.match(root.querySelector('.chart-detail').textContent, /Tippen Sie auf einen Balken/)
  const columns = root.querySelectorAll('[data-chart-key]')
  assert.equal(columns.length, 3, 'one tappable column per day')
  columns[1].dispatchEvent(new dom.window.Event('click', { bubbles: true }))
  const detail = root.querySelector('.chart-detail')
  assert.match(detail.textContent, /2\. November 2026/)
  assert.match(detail.textContent, /Bezahlte Rechnungen: .*100[.,]00/)
  assert.match(detail.textContent, /Manuelle Ausgaben: .*30[.,]00/)
  assert.match(detail.textContent, /Bestätigte Einnahmen: .*0[.,]00/)
  assert.ok(root.querySelector('.chart .sel'), 'the tapped column is highlighted')
  assert.equal(root.querySelector('[data-chart-key="2026-11-02"]').getAttribute('aria-pressed'), 'true')
  root.querySelector('[data-chart-key="2026-11-01"]').dispatchEvent(new dom.window.Event('click', { bubbles: true }))
  assert.match(root.querySelector('.chart-detail').textContent, /1\. November 2026/)
  assert.match(root.querySelector('.chart-detail').textContent, /3[.,]500/)
  root.querySelector('[data-chart-key="2026-11-01"]').dispatchEvent(new dom.window.Event('click', { bubbles: true }))
  assert.match(root.querySelector('.chart-detail').textContent, /Tippen Sie auf einen Balken/, 'second tap closes the details')
})

test('chart: keyboard can select a column, a new period clears the selection', async (t) => {
  const { dom, root, settle } = tabFixture(t, { reports: (message) => ({ ...monthReport(), period: message.period }) })
  await settle()
  choose(dom, root.querySelector('#account-period'), 'month')
  await settle()
  const column = root.querySelector('[data-chart-key="2026-11-03"]')
  column.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  assert.match(root.querySelector('.chart-detail').textContent, /November 3, 2026/)
  choose(dom, root.querySelector('#account-period'), 'year')
  assert.match(root.querySelector('.chart-detail, .empty').textContent, /Loading|Tap a bar/i)
  await settle()
  assert.match(root.querySelector('.chart-detail').textContent, /Tap a bar/, 'no bar is selected after changing the period')
})

// ---------------------------------------------------------------- Overview chart: tap a month
function overviewWithChart(t, language = 'de', extra = {}) {
  const dom = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only', url: 'https://ha.local/billy' })
  t.after(() => dom.window.close())
  dom.window.console.info = () => {}
  dom.window.eval([read('billy-accounts.js'), stripImports('billy-extra-i18n.js'), stripImports('bill-tracker-i18n.js'), stripImports('billy-panel.js')].join('\n'))
  const panel = dom.window.document.createElement('billy-dashboard')
  // The dashboard loads its data on connect; hand back what the test prepared so that nothing is replaced.
  panel._hass = { language, locale: { language }, config: { currency: 'EUR' }, connection: {}, callWS: async () => panel._data }
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const pad = (n) => String(n).padStart(2, '0')
  panel._data = {
    currency: 'EUR', houses: [], payers: [], summary: {}, upcoming: [], debts: [], incomes: [], accounts: [], internal_transfers: [],
    account_balances: { configured: false, accounts: [], total: null },
    categories: [{ id: 'power', name: 'Power', color: '#e8684a' }, { id: 'water', name: 'Water', color: '#5b8ff9' }],
    active_categories: [{ id: 'power', name: 'Power', color: '#e8684a' }, { id: 'water', name: 'Water', color: '#5b8ff9' }],
    recurring_expenses: [{ id: 'r1', name: 'Netflix', color: '#9270ca' }],
    monthly: [{ key: `${year}-${pad(month)}`, categories: { Power: 100, Water: 40 } }],
    recurring_history: [{ id: 'r1', recurring_id: 'r1', name: 'Netflix', kind: 'subscription', color: '#9270ca', paid: true, payment_date: `${year}-${pad(month)}-03`, actual_amount: 20 }],
    forecast: [],
    expenses: [], current_month_unpaid_bills: [], current_month_recurring: [], recurring_payments: [],
    ...extra,
  }
  dom.window.document.body.append(panel)
  panel._render()
  return { dom, panel, key: `actual:${year}-${pad(month)}` }
}

test('Overview chart: tapping a month shows its amounts below the chart without rebuilding the chart', (t) => {
  const { dom, panel, key } = overviewWithChart(t)
  const root = panel.shadowRoot
  assert.match(root.querySelector('#chart-month-detail').textContent, /Tippen Sie auf einen Monat/)
  const column = root.querySelector(`[data-chart-month="${key}"]`)
  assert.ok(column, 'one tappable column per month')
  const svgBefore = root.querySelector('.chart-scroll svg')
  column.dispatchEvent(new dom.window.Event('click', { bubbles: true }))
  const detail = root.querySelector('#chart-month-detail').textContent
  assert.match(detail, /Gesamt: .*160[.,]00/)
  assert.match(detail, /Power.*100[.,]00/s)
  assert.match(detail, /Netflix.*20[.,]00/s)
  assert.ok(column.classList.contains('selected'))
  assert.equal(column.getAttribute('aria-pressed'), 'true')
  assert.equal(root.querySelector('.chart-scroll svg'), svgBefore, 'a scrolled chart stays where it is')
  column.dispatchEvent(new dom.window.Event('click', { bubbles: true }))
  assert.match(root.querySelector('#chart-month-detail').textContent, /Tippen Sie auf einen Monat/)
  assert.equal(column.classList.contains('selected'), false)
})

test('Overview chart: keyboard selects a month, income appears when the income line is on', (t) => {
  const { dom, panel, key } = overviewWithChart(t, 'en')
  panel._showIncomeLine = true
  panel._render()
  const root = panel.shadowRoot
  root.querySelector(`[data-chart-month="${key}"]`).dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  const detail = root.querySelector('#chart-month-detail').textContent
  assert.match(detail, /Total: .*160\.00/)
  assert.match(detail, /Income/)
})

test('Overview chart: the selected month survives a data refresh', (t) => {
  const { dom, panel, key } = overviewWithChart(t)
  panel.shadowRoot.querySelector(`[data-chart-month="${key}"]`).dispatchEvent(new dom.window.Event('click', { bubbles: true }))
  panel._render()
  assert.ok(panel.shadowRoot.querySelector(`[data-chart-month="${key}"]`).classList.contains('selected'))
  assert.match(panel.shadowRoot.querySelector('#chart-month-detail').textContent, /160[.,]00/)
})

// ---------------------------------------------------------------- Overview: paid this month
test('Overview: "Paid this month" lists this month\'s paid bills and recurring payments with their total', (t) => {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const thisMonth = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`
  const earlier = new Date(now.getFullYear(), now.getMonth() - 1, 15)
  const previous = `${earlier.getFullYear()}-${pad(earlier.getMonth() + 1)}-15`
  const bill = (id, category, amount, paidOn, extra = {}) => ({
    id, category, category_id: 'power', amount, provider: '', paid: Boolean(paidOn), payment_date: paidOn,
    year: Number((paidOn || thisMonth).slice(0, 4)), month: Number((paidOn || thisMonth).slice(5, 7)),
    paid_year: Number((paidOn || thisMonth).slice(0, 4)), paid_month: Number((paidOn || thisMonth).slice(5, 7)), ...extra,
  })
  const { panel } = overviewWithChart(t, 'de', {
    expenses: [
      bill('e1', 'Internet', 49.99, `${thisMonth}-05`, { provider: 'Telekom', category_id: 'internet' }),
      bill('e2', 'Strom', 80, `${thisMonth}-12`),
      bill('e3', 'Alt', 999, previous),
      bill('e4', 'Offen', 777, null),
      bill('e5', 'Platzhalter', 555, `${thisMonth}-06`, { is_placeholder: true }),
    ],
    recurring_payments: [
      { recurring_id: 'r1', due_date: `${thisMonth}-01`, payment_date: `${thisMonth}-09`, amount: 12.5 },
      { recurring_id: 'r1', due_date: `${thisMonth}-02`, payment_date: `${thisMonth}-10`, amount: 400, already_recorded: true },
      { recurring_id: 'r1', due_date: previous, payment_date: previous, amount: 321 },
    ],
  })
  const root = panel.shadowRoot
  assert.equal(root.querySelectorAll('.side-panels > .breakdown-panel').length, 2, 'open list and paid list share the side column')
  const paid = root.querySelector('.paid-panel')
  assert.match(paid.querySelector('h2').textContent, /Diesen Monat bezahlt/)
  assert.ok(paid.querySelector('.panel-head .month-paid-total'), 'the sum shares the title line, like "Unpaid this month"')
  assert.match(paid.querySelector('.month-paid-total').textContent, /142[.,]49/, '49.99 + 80 + 12.50')
  const rows = [...paid.querySelectorAll('.compact-row')]
  assert.equal(rows.length, 3, 'old, open, placeholder and already-linked payments are left out')
  assert.match(rows[0].textContent, /Power/, 'the label comes from the bill type')
  assert.match(rows[0].querySelector('small').textContent, /^Bezahlt: .*2\d{3}$/, 'newest first; without a provider only the date')
  assert.match(rows[1].querySelector('small').textContent, /^Wiederkehrende Ausgaben · Bezahlt:/)
  assert.match(rows[2].querySelector('small').textContent, /^Bezahlt: .*2\d{3} · Telekom$/)
  assert.equal(root.querySelectorAll('.month-open-total').length, 1, 'the open list keeps its own sum')
})

test('Overview: "Paid this month" shows a hint when nothing has been paid yet', (t) => {
  const { panel } = overviewWithChart(t, 'de')
  const paid = panel.shadowRoot.querySelector('.paid-panel')
  assert.match(paid.querySelector('.empty').textContent, /Diesen Monat wurde noch nichts bezahlt/)
  assert.match(paid.querySelector('.month-paid-total').textContent, /0,00/)
})

// ---------------------------------------------------------------- Overview chart: month folds
const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

function monthDetail(year, month, extra = {}) {
  const pad = (n) => String(n).padStart(2, '0')
  const day = (d) => `${year}-${pad(month)}-${pad(d)}`
  return {
    year, month, relation: 'current',
    paid: {
      total: 105,
      bills: [{ id: 'p1', category_id: 'power', category: 'Power', provider: 'EON', amount: 80, date: day(5), is_placeholder: false, autopay: false, estimate: false }],
      recurring: [{ id: 'gym:1', label: 'Gym', amount: 25, date: day(2) }],
    },
    open: {
      total: 833, estimated: false,
      bills: [{ id: 'o3', category_id: 'water', category: 'Water', provider: '', amount: 33, date: day(25), is_placeholder: false, autopay: true, estimate: false }],
      recurring: [{ id: 'mort:1', label: 'Mortgage', kind: 'recurring', amount: 800, date: day(15), autopay: true }],
    },
    capital: { available: 2454, accounts: [{ id: 'a', name: 'Giro', balance: 1000 }, { id: 'b', name: 'Spar', balance: 500 }], balance_total: 1500, expected_income: 2000, open_bills: 213, open_recurring: 800 },
    ...extra,
  }
}

async function openMonth(t, { language = 'de', detail, fail = false } = {}) {
  const f = overviewWithChart(t, language)
  const now = new Date()
  const calls = []
  f.panel._hass.callWS = async (message) => {
    if (message.type !== 'bill_tracker/overview/month') return f.panel._data
    calls.push(JSON.parse(JSON.stringify(message)))
    if (fail) throw new Error('boom')
    return detail || monthDetail(now.getFullYear(), now.getMonth() + 1)
  }
  const column = f.panel.shadowRoot.querySelector(`[data-chart-month="${f.key}"]`)
  column.dispatchEvent(new f.dom.window.Event('click', { bubbles: true }))
  await flush()
  return { ...f, calls, column, root: f.panel.shadowRoot }
}

test('Overview chart: a month shows three folds - total paid, total open, available capital', async (t) => {
  const { root, calls } = await openMonth(t)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].type, 'bill_tracker/overview/month')
  const now = new Date()
  assert.equal(calls[0].year, now.getFullYear())
  assert.equal(calls[0].month, now.getMonth() + 1)
  const folds = [...root.querySelectorAll('.cmd-fold')]
  assert.deepEqual(folds.map((fold) => fold.dataset.fold), ['paid', 'open', 'capital'])
  const titles = folds.map((fold) => fold.querySelector('summary').textContent.replace(/\s+/g, ' ').trim())
  assert.match(titles[0], /^Gesamt bezahlt\s*105,00/)
  assert.match(titles[1], /^Gesamt offen\s*833,00/)
  assert.match(titles[2], /^Verfügbares Kapital\s*2\.454,00/)
  assert.ok(folds.every((fold) => !fold.open), 'closed by default')
})

test('Overview chart: the paid fold lists this month\'s paid bills and recurring payments', async (t) => {
  const { root } = await openMonth(t)
  const text = root.querySelector('[data-fold="paid"]').textContent.replace(/\s+/g, ' ')
  assert.match(text, /Power.*Bezahlt: .* · EON.*80,00/)
  assert.match(text, /Gym.*Wiederkehrende Ausgaben · Bezahlt: .*25,00/)
})

test('Overview chart: the open fold lists open bills and recurring charges, marking automatic payments', async (t) => {
  const { root } = await openMonth(t)
  const text = root.querySelector('[data-fold="open"]').textContent.replace(/\s+/g, ' ')
  assert.match(text, /(Water|Wasser).*Fällig: .* · Automatische Zahlung.*33,00/)
  assert.match(text, /Mortgage.*Wiederkehrende Ausgaben · Fällig: .* · Automatische Zahlung.*800,00/)
  assert.doesNotMatch(text, /Prognose: geschätzte/, 'no forecast note for the current month')
})

test('Overview chart: the capital fold shows every account, the total and how the figure is made up', async (t) => {
  const { root } = await openMonth(t)
  const text = root.querySelector('[data-fold="capital"]').textContent.replace(/\s+/g, ' ')
  assert.match(text, /Giro.*1\.000,00/)
  assert.match(text, /Spar.*500,00/)
  assert.match(text, /Aktuelles Gesamtsaldo.*1\.500,00/)
  assert.match(text, /\+ .*2\.000,00/)
  assert.match(text, /− .*213,00/)
  assert.match(text, /− .*800,00/)
  assert.match(text, /Verfügbares Kapital.*2\.454,00/)
  assert.match(text, /Aktuelles Gesamtsaldo \+ erwartete Einnahmen/)
})

test('Overview chart: later months say that their open figures are a forecast', async (t) => {
  const now = new Date()
  const detail = monthDetail(now.getFullYear(), now.getMonth() + 1, {
    relation: 'future',
    open: { total: 950, estimated: true, bills: [{ id: 'forecast:Power', category_id: null, category: 'Power', provider: '', amount: 100, date: null, is_placeholder: false, autopay: false, estimate: true }], recurring: [] },
  })
  const { root } = await openMonth(t, { detail })
  const text = root.querySelector('[data-fold="open"]').textContent.replace(/\s+/g, ' ')
  assert.match(text, /Prognose: geschätzte Rechnungen plus die genauen wiederkehrenden Ausgaben/)
  assert.match(text, /Power.*Prognose.*100,00/)
})

test('Overview chart: empty months and missing accounts are handled', async (t) => {
  const now = new Date()
  const detail = monthDetail(now.getFullYear(), now.getMonth() + 1, {
    paid: { total: 0, bills: [], recurring: [] },
    open: { total: 0, estimated: false, bills: [], recurring: [] },
    capital: null,
  })
  const { root } = await openMonth(t, { detail })
  assert.deepEqual([...root.querySelectorAll('.cmd-fold')].map((fold) => fold.dataset.fold), ['paid', 'open'], 'no capital without accounts')
  assert.match(root.querySelector('[data-fold="paid"]').textContent, /In diesem Monat wurde noch nichts bezahlt/)
  assert.match(root.querySelector('[data-fold="open"]').textContent, /In diesem Monat ist nichts offen/)
})

test('Overview chart: a fold that is open stays open when the detail is rebuilt', async (t) => {
  const { dom, panel, root, key, column } = await openMonth(t)
  const capital = root.querySelector('[data-fold="capital"]')
  capital.open = true
  capital.dispatchEvent(new dom.window.Event('toggle'))
  panel._data = { ...panel._data }   // data refresh
  panel._render()
  await flush()
  assert.equal(panel.shadowRoot.querySelector('[data-fold="capital"]').open, true)
  assert.equal(panel.shadowRoot.querySelector('[data-fold="paid"]').open, false)
  assert.ok(panel.shadowRoot.querySelector(`[data-chart-month="${key}"]`).classList.contains('selected'))
  assert.ok(column)
})

test('Overview chart: refreshed data reloads the figures of the open month, an unchanged render does not', async (t) => {
  const { panel, calls } = await openMonth(t)
  assert.equal(calls.length, 1)
  panel._render()
  await flush()
  assert.equal(calls.length, 1, 'same data: no new request')
  panel._data = { ...panel._data }
  panel._render()
  await flush()
  assert.equal(calls.length, 2, 'new data: figures are fetched again')
})

test('Overview chart: a failing request leaves the chart detail usable without folds', async (t) => {
  const { root } = await openMonth(t, { fail: true })
  assert.equal(root.querySelector('.cmd-fold'), null)
  assert.match(root.querySelector('#chart-month-detail').textContent, /Gesamt: .*160,00/)
})

test('Overview chart: closing the month clears the folds', async (t) => {
  const { dom, root, column } = await openMonth(t)
  column.dispatchEvent(new dom.window.Event('click', { bubbles: true }))
  assert.equal(root.querySelector('.cmd-fold'), null)
  assert.match(root.querySelector('#chart-month-detail').textContent, /Tippen Sie auf einen Monat/)
})
