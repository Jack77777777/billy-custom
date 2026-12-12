const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { test } = require('node:test')
const { JSDOM } = require('jsdom')

const frontend = path.join(__dirname, '../../custom_components/bill_tracker/frontend')
const read = (name) => fs.readFileSync(path.join(frontend, name), 'utf8')
const stripped = (name) => read(name)
  .replace(/^import '[^']+'\n/gm, '')
  .replace(/^import\s*\{[\s\S]*?\}\s*from\s*'[^']+'\s*/gm, '')
  .replace(/^export /gm, '')

// Module-level constants are not reachable from outside, so expose them after loading.
function dictionaries(files, names) {
  const dom = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only', url: 'https://ha.local/' })
  dom.window.console.info = () => {}
  const expose = `;window.__out = {${names.map((name) => `${name}: (typeof ${name} !== 'undefined' ? ${name} : null)`).join(',')}}`
  dom.window.eval(files.map(stripped).join('\n') + expose)
  const result = JSON.parse(JSON.stringify(dom.window.__out))
  dom.window.close()
  return result
}

const panel = dictionaries(['billy-extra-i18n.js', 'bill-tracker-i18n.js', 'billy-accounts.js', 'billy-panel.js'], ['TEXT'])
const income = dictionaries(['billy-extra-i18n.js', 'bill-tracker-i18n.js', 'billy-accounts.js', 'billy-income.js'], ['TRANSLATIONS'])
const parser = dictionaries(['billy-extra-i18n.js', 'bill-tracker-i18n.js', 'billy-parser-manager.js'], ['TEXT'])
const history = dictionaries(['billy-reimbursement-history.js'], ['HISTORY_TEXT'])

const missingGerman = (dictionary) =>
  Object.keys(dictionary.en).filter((key) => typeof dictionary.en[key] === 'string' && dictionary.de?.[key] === undefined)

test('German is complete: no English fallback in the panel, the income tab or the parser tab', () => {
  assert.deepEqual(missingGerman(panel.TEXT), [])
  assert.deepEqual(missingGerman(income.TRANSLATIONS), [])
  assert.deepEqual(missingGerman(parser.TEXT), [])
  assert.deepEqual(missingGerman(history.HISTORY_TEXT), [])
})

test('the Reimbursement history page picks German (it used to know only English and Italian)', () => {
  const dom = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only', url: 'https://ha.local/' })
  dom.window.eval(read('billy-reimbursement-history.js') + ';window.__lang = [historyLanguage({ language: "de" }), historyLanguage({ language: "de-DE" }), historyLanguage({ language: "it" }), historyLanguage({ language: "pt" }), historyLanguage({ language: "xx" })].join(","); window.__t = ht({ language: "de" }, "title") + "|" + ht({ language: "pt" }, "title")')
  assert.equal(dom.window.__lang, 'de,de,it,en,en')
  assert.equal(dom.window.__t, 'Erstattungsverlauf|Reimbursement history')
  assert.equal(history.HISTORY_TEXT.de.undo, 'Erstattung rückgängig machen')
  dom.window.close()
})

test('every text key the code asks for exists, so no raw key is ever shown', () => {
  const used = (file, pattern) => [...new Set([...read(file).matchAll(pattern)].map((match) => match[1]))]
  const unknown = (keys, dictionary) => keys.filter((key) => dictionary.en[key] === undefined)
  assert.deepEqual(unknown(used('billy-panel.js', /\b_t\('([A-Za-z0-9_]+)'/g), panel.TEXT), [])
  assert.deepEqual(unknown(used('billy-income.js', /\b_t\('([A-Za-z0-9_]+)'/g), income.TRANSLATIONS), [])
  assert.deepEqual(unknown(used('billy-parser-manager.js', /\b(?:_t|t)\('([A-Za-z0-9_]+)'/g), parser.TEXT), [])
})

test('the texts reported as English are German now', () => {
  const de = panel.TEXT.de
  assert.equal(de.incomeMonth, 'In diesem Monat erhaltene Einnahmen')
  assert.equal(de.incomeExpected, 'In diesem Monat noch erwartete Einnahmen')
  assert.equal(de.reimbursementArchive, 'Erstattungsverlauf')
  assert.equal(income.TRANSLATIONS.de.recurring, 'Wiederkehrende Einnahmen')
  assert.equal(income.TRANSLATIONS.de.categories, 'Einnahmekategorien')
  assert.equal(income.TRANSLATIONS.de.rulesSubtitle, 'Verwalten Sie wiederkehrende Einnahmenpläne und geschätzte künftige Zahlungseingänge.')
  assert.equal(income.TRANSLATIONS.de.search, 'Einnahmen suchen…')
  assert.equal(income.TRANSLATIONS.de.previous, 'Zurück')
  assert.equal(income.TRANSLATIONS.de.next, 'Weiter')
})

async function renderIncome(mode) {
  const dom = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only', url: 'https://ha.local/billy' })
  dom.window.eval(read('billy-accounts.js') + '\n' + stripped('billy-income.js'))
  const snapshot = {
    currency: 'EUR', default_account_id: 'a1',
    accounts: [{ id: 'a1', name: 'Giro', account_type: 'checking', opening_date: '2026-01-01', opening_balance: 0 }],
    income_categories: [{ id: 'salary', name: 'Salary', color: '#116655' }],
    income_summary: { month_received: 0, month_pending: 2000, year_received: 0 },
    incomes: [{ id: 'oct', description: 'Gehalt', category_id: 'salary', expected_date: '2026-10-27', estimated_amount: 2000, actual_amount: null, received_date: null, received: false, rule_id: 'r', note: '', account_id: 'a1' }],
    income_rules: [{ id: 'r', name: 'Gehalt', category_id: 'salary', estimated_amount: 2000, start_date: '2026-01-27', end_date: null, interval_months: 1, amount_mode: 'average3', active: true, note: '', account_id: 'a1' }],
  }
  const element = dom.window.document.createElement('billy-income')
  element.setAttribute('mode', mode)
  dom.window.document.body.appendChild(element)
  element.hass = { language: 'de', locale: { language: 'de' }, config: { currency: 'EUR' }, connection: { async subscribeEvents() { return () => {} } }, async callWS() { return snapshot } }
  await new Promise((resolve) => setTimeout(resolve, 30))
  const root = element.shadowRoot
  const result = { text: root.querySelector('.shell').textContent.replace(/\s+/g, ' '), placeholders: [...root.querySelectorAll('[placeholder]')].map((node) => node.getAttribute('placeholder')) }
  dom.window.close()
  return result
}

test('the Income tab renders in German, including search field and paging', async () => {
  const entries = await renderIncome('entries')
  for (const expected of ['Einnahme hinzufügen', 'Einnahmekategorien', 'Diesen Monat erwartet', 'Zurück', 'Weiter', 'Erwartet', 'Bearbeiten', 'Löschen']) {
    assert.ok(entries.text.includes(expected), expected)
  }
  assert.deepEqual(entries.placeholders, ['Einnahmen suchen…'])
  assert.doesNotMatch(entries.text, /Previous|Next|Add income|Income categories|Recurring income|Edit|Delete/)
  const rules = await renderIncome('rules')
  assert.ok(rules.text.includes('Wiederkehrende Einnahmen'))
  assert.ok(rules.text.includes('Verwalten Sie wiederkehrende Einnahmenpläne'))
  assert.doesNotMatch(rules.text, /Manage recurring income|Recurring income/)
})

// ---------------------------------------------------------------- Overview: automatic payment hint
function dashboard(t) {
  const dom = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only', url: 'https://ha.local/billy' })
  t.after(() => dom.window.close())
  dom.window.console.info = () => {}
  dom.window.eval([read('billy-accounts.js'), stripped('billy-extra-i18n.js'), stripped('bill-tracker-i18n.js'), stripped('billy-panel.js')].join('\n'))
  const panel = dom.window.document.createElement('billy-dashboard')
  panel._hass = { language: 'de', locale: { language: 'de' }, config: { currency: 'EUR' }, connection: {}, callWS: async () => ({}) }
  panel._data = {
    currency: 'EUR', houses: [], categories: [], active_categories: [], payers: [], summary: {}, monthly: [], forecast: [], upcoming: [], debts: [],
    expenses: [], incomes: [], accounts: [], internal_transfers: [], recurring_payments: [], recurring_expenses: [],
    account_balances: { configured: false, accounts: [], total: null },
    current_month_unpaid_bills: [
      { id: 'b1', category: 'Internet', amount: 10, due_date: '2026-12-03', provider: 'Telekom', autopay: true },
      { id: 'b2', category: 'Strom', amount: 20, due_date: '2026-12-05', provider: '', autopay: true },
      { id: 'b3', category: 'Wasser', amount: 30, due_date: '2026-12-07', provider: 'Stadtwerke', autopay: false },
    ],
    current_month_recurring: [
      { id: 'r1', name: 'Netflix', amount: 12, due_date: '2026-12-09', autopay: true },
      { id: 'r2', name: 'Fitness', amount: 25, due_date: '2026-12-10', autopay: false },
    ],
  }
  dom.window.document.body.append(panel)
  panel._render()
  return [...panel.shadowRoot.querySelectorAll('.breakdown-panel .compact-row small')].map((node) => node.textContent)
}

test('Overview marks bills and recurring charges that pay themselves on the due date', (t) => {
  const lines = dashboard(t)
  assert.equal(lines.length, 5)
  assert.match(lines[0], /^Fällig: .*2026 · Telekom · Automatische Zahlung$/)
  assert.match(lines[1], /^Fällig: .*2026 · Automatische Zahlung$/, 'without a provider the hint follows the due date')
  assert.doesNotMatch(lines[2], /Automatische Zahlung/, 'manual bill: no hint')
  assert.match(lines[3], /^Wiederkehrende Ausgaben · Fällig: .* · .*Automatische Zahlung$/)
  assert.doesNotMatch(lines[4], /Automatische Zahlung/)
})
