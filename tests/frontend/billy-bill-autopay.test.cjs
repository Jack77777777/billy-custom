const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { test } = require('node:test')
const { JSDOM } = require('jsdom')

const frontend = path.join(__dirname, '../../custom_components/bill_tracker/frontend')
const read = (name) => fs.readFileSync(path.join(frontend, name), 'utf8')
const withoutImports = (name) => read(name)
  .replace(/^import '[^']+'\n/gm, '')
  .replace(/^import\s*\{[\s\S]*?\}\s*from\s*'[^']+'\s*/gm, '')
  .replace(/^export /gm, '')

function fixture(t, language = 'en') {
  const dom = new JSDOM('<!doctype html>', { runScripts: 'outside-only', url: 'https://ha.example/billy' })
  t.after(() => dom.window.close())
  dom.window.confirm = () => true
  dom.window.console.info = () => {}
  dom.window.eval([withoutImports('billy-extra-i18n.js'), withoutImports('bill-tracker-i18n.js'), withoutImports('billy-panel.js'),
    withoutImports('billy-widgets.js'), withoutImports('bill-tracker-card-impl.js')].join('\n'))
  const base = { enabled: true, interval_months: 1, color: '#03a9f4', placeholder: { enabled: false }, default_split: [] }
  const power = { ...base, id: 'power', name: 'Power' }
  const water = { ...base, id: 'water', name: 'Water', default_autopay: true, default_autopay_joint: true }
  const bill = (extra) => ({ category_id: 'power', category: 'Power', amount: 40, paid_year: 2026, paid_month: 10, year: 2026, month: 10,
    period_start_year: 2026, period_start_month: 10, period_end_year: 2026, period_end_month: 10, paid: false,
    payment_status: 'unpaid', reimbursement_status: 'none', split: [], ...extra })
  const data = {
    categories: [power, water], active_categories: [power, water], payers: [], default_split: [],
    houses: [{ id: 'home', name: 'Home' }], default_house_id: 'home', recurring_expenses: [],
    expenses: [
      bill({ id: 'plain', due_date: '2026-10-20' }),
      bill({ id: 'scheduled', category_id: 'water', category: 'Water', due_date: '2026-10-25', payment_status: 'scheduled', scheduled_autopay_date: '2026-10-25', scheduled_autopay_joint: true }),
      bill({ id: 'paid', due_date: '2026-10-05', paid: true, payment_status: 'paid', payment_date: '2026-10-05' }),
      bill({ id: 'placeholder', category_id: 'water', category: 'Water', is_placeholder: true }),
    ],
  }
  const calls = []
  const hass = { language, config: { currency: 'EUR' }, callWS: async (request) => { calls.push(JSON.parse(JSON.stringify(request))); return request.type === 'bill_tracker/list' ? data : {} } }
  const element = (tag) => {
    const node = dom.window.document.createElement(tag)
    node._data = data
    node._hass = hass
    node._render()
    node._load = async () => {}
    return node
  }
  const change = (input) => input.dispatchEvent(new dom.window.Event('change', { bubbles: true }))
  const click = (input) => { input.click() }
  return { dom, data, calls, element, change, click }
}

const openForm = (f, id = null) => {
  const bills = f.element('billy-bills')
  bills._openBill(id)
  return { bills, form: bills.shadowRoot.querySelector('#bill-form') }
}
const submit = (bills, form) => bills._submitBill({ preventDefault() {}, currentTarget: form }, () => {})

test('a new bill starts with the bill type default and follows type changes', (t) => {
  const f = fixture(t)
  const { form } = openForm(f)
  assert.equal(form.elements.category_id.value, 'power')
  assert.equal(form.elements.autopay.checked, false)
  assert.equal(form.elements.autopay_joint.disabled, true)
  form.elements.category_id.value = 'water'
  f.change(form.elements.category_id)
  assert.equal(form.elements.autopay.checked, true, 'type "Water" pays automatically')
  assert.equal(form.elements.autopay_joint.checked, true)
  assert.equal(form.elements.autopay_joint.disabled, false)
  assert.equal(form.elements.due_date.required, true, 'a due date is needed for automatic payment')
  form.elements.category_id.value = 'power'
  f.change(form.elements.category_id)
  assert.equal(form.elements.autopay.checked, false)
  assert.equal(form.elements.due_date.required, false)
})

test('ticking "provider paid" switches automatic payment off and disables it', (t) => {
  const f = fixture(t)
  const { form } = openForm(f)
  form.elements.category_id.value = 'water'
  f.change(form.elements.category_id)
  assert.equal(form.elements.autopay.checked, true)
  form.elements.paid.checked = true
  f.change(form.elements.paid)
  assert.equal(form.elements.autopay.checked, false)
  assert.equal(form.elements.autopay.disabled, true)
  assert.equal(form.elements.autopay_joint.disabled, true)
  form.elements.paid.checked = false
  f.change(form.elements.paid)
  assert.equal(form.elements.autopay.disabled, false)
})

test('editing: the checkbox shows what is scheduled; paid bills cannot be scheduled', (t) => {
  const f = fixture(t)
  let { form } = openForm(f, 'scheduled')
  assert.equal(form.elements.autopay.checked, true)
  assert.equal(form.elements.autopay_joint.checked, true)
  ;({ form } = openForm(f, 'plain'))
  assert.equal(form.elements.autopay.checked, false, 'a type default never changes an existing bill')
  ;({ form } = openForm(f, 'paid'))
  assert.equal(form.elements.autopay.checked, false)
  assert.equal(form.elements.autopay.disabled, true)
})

test('a monthly placeholder being filled in starts with its type default', (t) => {
  const f = fixture(t)
  const { form } = openForm(f, 'placeholder')
  assert.equal(form.elements.autopay.checked, true)
})

test('saving a new bill sends the autopay choice together with the due date', async (t) => {
  const f = fixture(t)
  const { bills, form } = openForm(f)
  form.elements.amount.value = '55'
  form.elements.due_date.value = '2026-10-28'
  form.elements.autopay.checked = true
  f.change(form.elements.autopay)
  await submit(bills, form)
  const add = f.calls.find((call) => call.type === 'bill_tracker/add')
  assert.equal(add.autopay, true)
  assert.equal(add.autopay_joint, false)
  assert.equal(add.due_date, '2026-10-28')
})

test('joint settlement is only sent together with automatic payment', async (t) => {
  const f = fixture(t)
  const { bills, form } = openForm(f)
  form.elements.category_id.value = 'water'
  f.change(form.elements.category_id)
  form.elements.amount.value = '10'
  form.elements.due_date.value = '2026-10-28'
  await submit(bills, form)
  let add = f.calls.find((call) => call.type === 'bill_tracker/add')
  assert.deepEqual([add.autopay, add.autopay_joint], [true, true])
  f.calls.length = 0
  const second = openForm(f)
  second.form.elements.category_id.value = 'water'
  f.change(second.form.elements.category_id)
  second.form.elements.autopay.checked = false
  f.change(second.form.elements.autopay)
  second.form.elements.amount.value = '10'
  await submit(second.bills, second.form)
  add = f.calls.find((call) => call.type === 'bill_tracker/add')
  assert.deepEqual([add.autopay, add.autopay_joint], [false, false])
})

test('automatic payment without a due date is refused before anything is sent', async (t) => {
  const f = fixture(t)
  const { bills, form } = openForm(f)
  form.elements.category_id.value = 'water'
  f.change(form.elements.category_id)
  form.elements.amount.value = '10'
  await submit(bills, form)
  assert.equal(f.calls.some((call) => call.type === 'bill_tracker/add'), false)
  assert.match(form.elements.due_date.validationMessage, /due date/i)
  form.elements.due_date.value = '2026-10-30'
  form.elements.due_date.dispatchEvent(new f.dom.window.Event('input', { bubbles: true }))
  assert.equal(form.elements.due_date.validationMessage, '')
})

test('unticking automatic payment on an existing bill is saved as an explicit off', async (t) => {
  const f = fixture(t)
  const { bills, form } = openForm(f, 'scheduled')
  form.elements.autopay.checked = false
  f.change(form.elements.autopay)
  await submit(bills, form)
  const update = f.calls.find((call) => call.type === 'bill_tracker/update')
  assert.equal(update.expense_id, 'scheduled')
  assert.deepEqual([update.autopay, update.autopay_joint], [false, false])
})

test('bill form texts are available in German', (t) => {
  const f = fixture(t, 'de')
  const { form } = openForm(f)
  const text = form.textContent
  assert.ok(text.includes('Am Fälligkeitsdatum automatisch als bezahlt markieren'))
  assert.ok(text.includes('Erstattung vom gemeinsamen Konto ebenfalls als erledigt markieren'))
})

// ----------------------------------------------------------------- bill types (Settings)
const openType = (f, id = null) => {
  const settings = f.element('billy-settings')
  settings._openCategory(id)
  return { settings, form: settings.shadowRoot.querySelector('#category-form') }
}

test('bill type form offers the default and only enables the joint option with it', async (t) => {
  const f = fixture(t)
  const { settings, form } = openType(f)
  assert.equal(form.elements.default_autopay.checked, false)
  assert.equal(form.elements.default_autopay_joint.disabled, true)
  form.elements.default_autopay.checked = true
  f.change(form.elements.default_autopay)
  assert.equal(form.elements.default_autopay_joint.disabled, false)
  form.elements.default_autopay_joint.checked = true
  form.elements.name.value = 'Phone'
  await settings._saveCategory({ preventDefault() {}, currentTarget: form }, null)
  const add = f.calls.find((call) => call.type === 'bill_tracker/category/add')
  assert.deepEqual([add.default_autopay, add.default_autopay_joint], [true, true])
  f.change(form.elements.default_autopay)
  form.elements.default_autopay.checked = false
  f.change(form.elements.default_autopay)
  assert.equal(form.elements.default_autopay_joint.checked, false)
  assert.equal(form.elements.default_autopay_joint.disabled, true)
})

test('editing a bill type shows and updates its stored default', async (t) => {
  const f = fixture(t)
  const { settings, form } = openType(f, 'water')
  assert.equal(form.elements.default_autopay.checked, true)
  assert.equal(form.elements.default_autopay_joint.checked, true)
  form.elements.default_autopay.checked = false
  f.change(form.elements.default_autopay)
  await settings._saveCategory({ preventDefault() {}, currentTarget: form }, 'water')
  const update = f.calls.find((call) => call.type === 'bill_tracker/category/update')
  assert.deepEqual([update.default_autopay, update.default_autopay_joint], [false, false])
})

test('the bill type list marks types that pay automatically, in English and German', (t) => {
  for (const [language, badge] of [['en', 'Automatic payment'], ['de', 'Automatische Zahlung']]) {
    const f = fixture(t, language)
    const settings = f.element('billy-settings')
    settings._section = 'categories'
    settings._render()
    const rows = [...settings.shadowRoot.querySelectorAll('.item-row')]
    // Names are translated per language, so identify the rows by their bill type id.
    const water = rows.find((row) => row.querySelector('[data-edit-category="water"]'))
    const power = rows.find((row) => row.querySelector('[data-edit-category="power"]'))
    assert.ok(water.textContent.includes(badge), language)
    assert.ok(!power.textContent.includes(badge), language)
  }
})

// ---------------------------------------------------------------- bill type: leave out of estimates
test('a new bill is left out of the estimates when its bill type is, and follows type changes', (t) => {
  const f = fixture(t)
  f.data.categories[0].exclude_from_estimates = true // Power
  const { form } = openForm(f)
  assert.equal(form.elements.category_id.value, 'power')
  assert.equal(form.elements.exclude_from_estimates.checked, true, 'starts ticked for an excluded type')
  form.elements.category_id.value = 'water'
  f.change(form.elements.category_id)
  assert.equal(form.elements.exclude_from_estimates.checked, false, 'a type that is not excluded clears it')
  form.elements.category_id.value = 'power'
  f.change(form.elements.category_id)
  assert.equal(form.elements.exclude_from_estimates.checked, true)
})

test('a bill type that is not excluded leaves the box empty for new bills', (t) => {
  const f = fixture(t)
  const { form } = openForm(f)
  assert.equal(form.elements.exclude_from_estimates.checked, false)
})

test('an existing bill keeps its own choice, whatever its type says', (t) => {
  const f = fixture(t)
  f.data.categories[0].exclude_from_estimates = true
  const { form } = openForm(f, 'plain')
  assert.equal(form.elements.exclude_from_estimates.checked, false, 'old bills are not changed behind your back')
  f.data.expenses.find((row) => row.id === 'plain').exclude_from_estimates = true
  f.data.categories[0].exclude_from_estimates = false
  assert.equal(openForm(f, 'plain').form.elements.exclude_from_estimates.checked, true)
})

test('saving a new bill of an excluded type sends the exclusion', async (t) => {
  const f = fixture(t)
  f.data.categories[0].exclude_from_estimates = true
  const { bills, form } = openForm(f)
  form.elements.amount.value = '30'
  await submit(bills, form)
  const sent = f.calls.find((call) => call.type === 'bill_tracker/add')
  assert.equal(sent.exclude_from_estimates, true)
})
