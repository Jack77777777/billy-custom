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
      { id: 'a1', name: 'Bankkonto Serkan', account_type: 'checking', opening_date: '2026-01-01', opening_balance: -836.67, payer_id: 'p1', is_default: true, balance: 5842.65, income: 6973, expenses: 0, manual_income: 0, manual_expenses: 293.68 },
      { id: 'a2', name: 'Bankkonto Luisa', account_type: 'checking', opening_date: '2026-01-01', opening_balance: 208.19, payer_id: 'p2', is_default: false, balance: 81.82, income: 0, expenses: 0, manual_income: 0, manual_expenses: 126.37 },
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
  assert.match(first, /Opening balance/)
  assert.match(first, /Confirmed income/)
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
  for (const expected of ['Umbuchung erfassen', 'Aktuellen Saldo bearbeiten', 'Gesamtsaldo', 'Girokonto', 'Anfangssaldo',
    'Bestätigte Einnahmen', 'Bezahlte Rechnungen', 'Manuelle Ausgabe', 'Saldo zum 2026-11-29', 'Inhaber (Zahler)']) {
    assert.ok(text.includes(expected), expected)
  }
  assert.doesNotMatch(text, /Record a transfer|Edit current balance|Combined balance|Opening balance|Confirmed income|Paid bills/)
  // Every English key must have its own German text (no silent English fallback).
  const source = read('billy-accounts.js')
  const english = source.slice(source.indexOf('  en: {'), source.indexOf('  it: {'))
  const keys = [...english.matchAll(/(\w+): '/g)].map((match) => match[1])
  assert.ok(keys.length > 50)
  const en = accountsFixture(t, { language: 'en' }).element
  const untranslated = keys.filter((key) => element._t(key) === en._t(key))
  assert.deepEqual(untranslated.length ? untranslated : [], [])
})
