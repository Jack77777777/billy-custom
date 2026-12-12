// Lightweight user-defined accounts ledger. No bank APIs.
const ACCOUNT_TEXT = {
  en: {
    title: 'Accounts',
    intro: 'Manage your accounts and internal transfers without bank connections.',
    addAccount: 'Add account', editAccount: 'Edit account',
    accountName: 'Account name', accountType: 'Account type',
    payer: 'Owner (payer)', choosePayer: 'Select a payer',
    noPayers: 'Create a payer in Settings before adding an account.',
    defaultAccount: 'Default for new bills and income',
    setDefault: 'Set as default', deleteAccount: 'Delete account',
    confirmDeleteAccount: 'Delete this account? Accounts with linked transactions cannot be deleted.',
    checking: 'Checking', savings: 'Savings', cash: 'Cash',
    prepaid: 'Prepaid card', investment: 'Investments', other: 'Other',
    total: 'Combined balance',
    openingDate: 'Opening date',
    openingBalance: 'Opening balance',
    adjustBalance: 'Edit current balance', currentBalance: 'Current balance',
    adjustmentHelp: 'Set the desired current balance. The difference is recorded today as manual income or expense, without changing prior transactions.',
    adjustmentNote: 'Reason (optional)',
    adjustmentUnchanged: 'No change: no manual movement will be recorded.',
    adjustmentInPreview: 'Manual income to record: {amount}',
    adjustmentOutPreview: 'Manual expense to record: {amount}',
    manualIncome: 'Manual income',
    manualExpense: 'Manual expense',
    setOpening: 'Create your first account',
    editOpening: 'Edit account',
    setupHelp: 'Create as many accounts as you need. Give each a name, type, opening date and initial balance.',
    dateHelp: 'The opening amounts already include all transactions before this date.',
    scopeHelp: 'Balances include confirmed income, paid bills, completed transfers and manual balance corrections. Manual corrections do not change the actual bills, income history or spending reports. Scheduled expenses, unpaid bills, forecasts and reimbursements are excluded. Unassigned older movements use the migration default account.',
    transfer: 'Internal transfer',
    addTransfer: 'Record a transfer',
    direction: 'From account',
    to: 'To {name}',
    date: 'Transfer date',
    amount: 'Amount',
    note: 'Note (optional)',
    transferHelp: 'Moves money between any two accounts without creating income or expense.',
    accountNameExample: 'e.g. Joint account',
    period: 'Period', periodMonth: 'This month', periodYear: 'This year',
    periodLast12: 'Last 12 months', periodAll: 'Since account opening',
    monthFiguresNote: 'Income, bills and corrections this month',
    chartTitle: 'Paid bills, manual expenses and income',
    manualExpenses: 'Manual expenses',
    chartSeparate: 'Separate', chartGrouped: 'Grouped',
    chartEmpty: 'No paid bills, manual expenses or income in this period.',
    chartTapHint: 'Tap a bar to see the amounts.',
    history: 'Account movements',
    historyHelp: 'Transfers and manual income/expense corrections, listed by date.',
    empty: 'No transfers or manual movements recorded.',
    edit: 'Edit',
    remove: 'Delete',
    save: 'Save',
    cancel: 'Cancel',
    confirmRemove: 'Delete this transfer? Your balances will be recalculated.',
    incoming: 'Confirmed income',
    outgoing: 'Paid bills',
    asOf: 'Balance as of {date}',
    needsTwo: 'Create at least two accounts to record an internal transfer.',
    accountError: 'Unable to save this account.',
    manageAccounts: 'Manage accounts in Settings',
    filterOutgoing: 'Show outgoing movements from {name}',
    filterAccount: 'Filter by account',
    filterDirection: 'Direction',
    allAccounts: 'All accounts',
    allDirections: 'All directions',
    outgoingTransfers: 'Outgoing',
    incomingTransfers: 'Incoming',
    noMatches: 'No movements match these filters.',
    loading: 'Loading accounts…',
    accountExpenses: 'Expenses paid from {name}',
    accountExpensesHelp: 'Paid bills and recorded recurring payments. Transfers and manual balance corrections are listed separately below.',
    billExpense: 'Bill',
    recurringExpense: 'Recurring payment',
    noAccountExpenses: 'No paid expenses have been recorded for this account.',
    closeAccountExpenses: 'Close expense history',
    moreAccountExpenses: 'Show more expenses ({shown} of {total})',
  },
  it: {
    title: 'Conti',
    intro: 'Gestisci conti e giroconti liberamente, senza collegamenti bancari.',
    addAccount: 'Aggiungi conto', editAccount: 'Modifica conto',
    accountName: 'Nome del conto', accountType: 'Tipologia del conto',
    payer: 'Intestatario (pagatore)', choosePayer: 'Seleziona un pagatore',
    noPayers: 'Crea un pagatore nelle impostazioni prima di aggiungere un conto.',
    defaultAccount: 'Predefinito per nuove bollette ed entrate',
    setDefault: 'Imposta predefinito', deleteAccount: 'Elimina conto',
    confirmDeleteAccount: 'Eliminare il conto? I conti con movimenti associati non possono essere eliminati.',
    checking: 'Conto corrente', savings: 'Risparmio', cash: 'Contanti',
    prepaid: 'Carta prepagata', investment: 'Investimenti', other: 'Altro',
    total: 'Saldo complessivo',
    openingDate: 'Data saldo iniziale',
    openingBalance: 'Saldo iniziale',
    adjustBalance: 'Modifica saldo attuale', currentBalance: 'Saldo attuale',
    adjustmentHelp: 'Imposta il saldo corrente desiderato. La differenza viene registrata oggi come entrata o uscita manuale, senza alterare i movimenti precedenti.',
    adjustmentNote: 'Motivo (facoltativo)',
    adjustmentUnchanged: 'Saldo invariato: nessun movimento da registrare.',
    adjustmentInPreview: 'Entrata manuale da registrare: {amount}',
    adjustmentOutPreview: 'Uscita manuale da registrare: {amount}',
    manualIncome: 'Entrata manuale',
    manualExpense: 'Uscita manuale',
    setOpening: 'Crea il primo conto',
    editOpening: 'Modifica conto',
    setupHelp: 'Crea tutti i conti necessari indicando nome, tipologia, data e saldo iniziale.',
    dateHelp: 'I saldi iniziali comprendono già tutti i movimenti precedenti a questa data.',
    scopeHelp: 'Il saldo comprende entrate confermate, bollette pagate, giroconti completati e rettifiche manuali. Le rettifiche non modificano bollette, storico delle entrate o report delle spese. Ricorrenze previste, bollette non pagate, stime e rimborsi restano esclusi. I vecchi movimenti senza conto usano il predefinito della migrazione.',
    transfer: 'Giroconto',
    addTransfer: 'Registra giroconto',
    direction: 'Dal conto',
    to: 'Verso {name}',
    date: 'Data giroconto',
    amount: 'Importo',
    note: 'Nota (facoltativa)',
    transferHelp: 'Sposta denaro tra due conti qualsiasi senza generare entrate o spese.',
    history: 'Movimenti dei conti',
    historyHelp: 'Giroconti ed entrate/uscite manuali, ordinati per data.',
    empty: 'Nessun giroconto o movimento manuale registrato.',
    edit: 'Modifica',
    remove: 'Elimina',
    save: 'Salva',
    cancel: 'Annulla',
    confirmRemove: 'Eliminare il giroconto? I saldi saranno ricalcolati.',
    incoming: 'Entrate confermate',
    outgoing: 'Bollette pagate',
    asOf: 'Saldo al {date}',
    needsTwo: 'Crea almeno due conti per registrare un giroconto.',
    accountError: 'Impossibile salvare il conto.',
    manageAccounts: 'Gestisci conti nelle Impostazioni',
    filterOutgoing: 'Mostra i movimenti in uscita da {name}',
    filterAccount: 'Filtra per conto',
    filterDirection: 'Direzione',
    allAccounts: 'Tutti i conti',
    allDirections: 'Tutte le direzioni',
    outgoingTransfers: 'In uscita',
    incomingTransfers: 'In entrata',
    noMatches: 'Nessun movimento corrisponde ai filtri.',
    loading: 'Caricamento conti…',
    accountExpenses: 'Spese pagate da {name}',
    accountExpensesHelp: 'Bollette pagate e pagamenti ricorrenti registrati. Giroconti e rettifiche manuali sono riportati separatamente sotto.',
    billExpense: 'Bolletta',
    recurringExpense: 'Pagamento ricorrente',
    noAccountExpenses: 'Nessuna spesa pagata registrata per questo conto.',
    closeAccountExpenses: 'Chiudi lo storico spese',
    moreAccountExpenses: 'Mostra altre spese ({shown} di {total})',
  },
}
const ACCOUNT_OWNER_TEXT = {
  es: { payer: 'Titular (pagador)', choosePayer: 'Selecciona un pagador', noPayers: 'Crea primero un pagador en Ajustes.',
    manageAccounts: 'Gestionar cuentas en Ajustes', filterOutgoing: 'Ver transferencias salientes de {name}',
    filterAccount: 'Filtrar por cuenta', filterDirection: 'Dirección', allAccounts: 'Todas las cuentas',
    allDirections: 'Todas las direcciones', outgoingTransfers: 'Salientes', incomingTransfers: 'Entrantes',
    noMatches: 'No hay transferencias con estos filtros.', loading: 'Cargando cuentas…' },
  fr: { payer: 'Titulaire (payeur)', choosePayer: 'Sélectionnez un payeur', noPayers: 'Créez un payeur dans les paramètres avant d’ajouter un compte.',
    manageAccounts: 'Gérer les comptes dans les paramètres', filterOutgoing: 'Afficher les virements sortants de {name}',
    filterAccount: 'Filtrer par compte', filterDirection: 'Direction', allAccounts: 'Tous les comptes',
    allDirections: 'Toutes les directions', outgoingTransfers: 'Sortants', incomingTransfers: 'Entrants',
    noMatches: 'Aucun virement ne correspond aux filtres.', loading: 'Chargement des comptes…' },
  de: { payer: 'Inhaber (Zahler)', choosePayer: 'Zahler auswählen', noPayers: 'Erstellen Sie zuerst einen Zahler in den Einstellungen.',
    manageAccounts: 'Konten in Einstellungen verwalten', filterOutgoing: 'Ausgehende Überweisungen von {name} anzeigen',
    filterAccount: 'Nach Konto filtern', filterDirection: 'Richtung', allAccounts: 'Alle Konten',
    allDirections: 'Alle Richtungen', outgoingTransfers: 'Ausgehend', incomingTransfers: 'Eingehend',
    noMatches: 'Keine passenden Überweisungen.', loading: 'Konten werden geladen…' },
  pt: { payer: 'Titular (pagador)', choosePayer: 'Selecione um pagador', noPayers: 'Crie primeiro um pagador nas Definições.',
    manageAccounts: 'Gerir contas nas Definições', filterOutgoing: 'Ver transferências de saída de {name}',
    filterAccount: 'Filtrar por conta', filterDirection: 'Direção', allAccounts: 'Todas as contas',
    allDirections: 'Todas as direções', outgoingTransfers: 'Saída', incomingTransfers: 'Entrada',
    noMatches: 'Nenhuma transferência corresponde aos filtros.', loading: 'A carregar contas…' },
}
Object.assign(ACCOUNT_OWNER_TEXT.es, {
  accountExpenses: 'Gastos pagados desde {name}',
  accountExpensesHelp: 'Facturas pagadas y pagos recurrentes registrados. Las transferencias y los ajustes manuales aparecen por separado.',
  billExpense: 'Factura', recurringExpense: 'Pago recurrente',
  noAccountExpenses: 'No hay gastos pagados para esta cuenta.',
  closeAccountExpenses: 'Cerrar historial de gastos',
  moreAccountExpenses: 'Mostrar más gastos ({shown} de {total})',
})
Object.assign(ACCOUNT_OWNER_TEXT.fr, {
  accountExpenses: 'Dépenses payées depuis {name}',
  accountExpensesHelp: 'Factures payées et paiements récurrents enregistrés. Virements et ajustements manuels sont affichés séparément.',
  billExpense: 'Facture', recurringExpense: 'Paiement récurrent',
  noAccountExpenses: 'Aucune dépense payée pour ce compte.',
  closeAccountExpenses: 'Fermer l’historique des dépenses',
  moreAccountExpenses: 'Afficher plus de dépenses ({shown} sur {total})',
})
Object.assign(ACCOUNT_OWNER_TEXT.de, {
  accountExpenses: 'Bezahlte Ausgaben von {name}',
  accountExpensesHelp: 'Bezahlte Rechnungen und erfasste wiederkehrende Zahlungen. Umbuchungen und manuelle Korrekturen stehen separat.',
  billExpense: 'Rechnung', recurringExpense: 'Wiederkehrende Zahlung',
  noAccountExpenses: 'Für dieses Konto sind keine bezahlten Ausgaben erfasst.',
  closeAccountExpenses: 'Ausgabenverlauf schließen',
  moreAccountExpenses: 'Weitere Ausgaben anzeigen ({shown} von {total})',
})
Object.assign(ACCOUNT_OWNER_TEXT.de, {
  title: 'Konten',
  intro: 'Verwalten Sie Ihre Konten und internen Umbuchungen ohne Bankanbindung.',
  addAccount: 'Konto hinzufügen', editAccount: 'Konto bearbeiten',
  accountName: 'Kontoname', accountType: 'Kontotyp',
  defaultAccount: 'Standard für neue Rechnungen und Einnahmen',
  setDefault: 'Als Standard festlegen', deleteAccount: 'Konto löschen',
  confirmDeleteAccount: 'Dieses Konto löschen? Konten mit verknüpften Buchungen können nicht gelöscht werden.',
  checking: 'Girokonto', savings: 'Sparkonto', cash: 'Bargeld',
  prepaid: 'Prepaid-Karte', investment: 'Geldanlagen', other: 'Sonstiges',
  total: 'Gesamtsaldo',
  openingDate: 'Eröffnungsdatum',
  openingBalance: 'Anfangssaldo',
  adjustBalance: 'Aktuellen Saldo bearbeiten', currentBalance: 'Aktueller Saldo',
  adjustmentHelp: 'Legen Sie den gewünschten aktuellen Saldo fest. Die Differenz wird heute als manuelle Einnahme oder Ausgabe erfasst, ohne frühere Buchungen zu ändern.',
  adjustmentNote: 'Grund (optional)',
  adjustmentUnchanged: 'Keine Änderung: Es wird keine manuelle Buchung erfasst.',
  adjustmentInPreview: 'Manuelle Einnahme, die erfasst wird: {amount}',
  adjustmentOutPreview: 'Manuelle Ausgabe, die erfasst wird: {amount}',
  manualIncome: 'Manuelle Einnahme',
  manualExpense: 'Manuelle Ausgabe',
  setOpening: 'Erstes Konto anlegen',
  editOpening: 'Konto bearbeiten',
  setupHelp: 'Legen Sie beliebig viele Konten an. Vergeben Sie jeweils Name, Typ, Eröffnungsdatum und Anfangssaldo.',
  dateHelp: 'Die Anfangssalden enthalten bereits alle Buchungen vor diesem Datum.',
  scopeHelp: 'Salden enthalten bestätigte Einnahmen, bezahlte Rechnungen, abgeschlossene Umbuchungen und manuelle Saldokorrekturen. Manuelle Korrekturen ändern weder die tatsächlichen Rechnungen noch den Einnahmenverlauf oder die Ausgabenberichte. Geplante Ausgaben, offene Rechnungen, Prognosen und Erstattungen sind ausgeschlossen. Ältere, nicht zugeordnete Buchungen nutzen das Standardkonto der Migration.',
  transfer: 'Umbuchung',
  addTransfer: 'Umbuchung erfassen',
  direction: 'Von Konto',
  to: 'Nach {name}',
  date: 'Umbuchungsdatum',
  amount: 'Betrag',
  note: 'Notiz (optional)',
  transferHelp: 'Bewegt Geld zwischen zwei beliebigen Konten, ohne Einnahmen oder Ausgaben zu erzeugen.',
  history: 'Kontobewegungen',
  historyHelp: 'Umbuchungen und manuelle Einnahmen/Ausgaben, nach Datum sortiert.',
  empty: 'Keine Umbuchungen oder manuellen Bewegungen erfasst.',
  edit: 'Bearbeiten',
  remove: 'Löschen',
  save: 'Speichern',
  cancel: 'Abbrechen',
  confirmRemove: 'Diese Umbuchung löschen? Ihre Salden werden neu berechnet.',
  incoming: 'Bestätigte Einnahmen',
  outgoing: 'Bezahlte Rechnungen',
  asOf: 'Saldo zum {date}',
  needsTwo: 'Legen Sie mindestens zwei Konten an, um eine interne Umbuchung zu erfassen.',
  accountError: 'Dieses Konto konnte nicht gespeichert werden.',
  accountNameExample: 'z. B. Gemeinschaftskonto',
  period: 'Zeitraum', periodMonth: 'Dieser Monat', periodYear: 'Dieses Jahr',
  periodLast12: 'Letzte 12 Monate', periodAll: 'Seit Kontoeröffnung',
  monthFiguresNote: 'Einnahmen, Rechnungen und Korrekturen diesen Monat',
  chartTitle: 'Bezahlte Rechnungen, manuelle Ausgaben und Einnahmen',
  manualExpenses: 'Manuelle Ausgaben',
  chartSeparate: 'Getrennt', chartGrouped: 'Gruppiert',
  chartEmpty: 'In diesem Zeitraum gibt es keine bezahlten Rechnungen, manuellen Ausgaben oder Einnahmen.',
  chartTapHint: 'Tippen Sie auf einen Balken, um die Beträge zu sehen.',
})
Object.assign(ACCOUNT_OWNER_TEXT.pt, {
  accountExpenses: 'Despesas pagas a partir de {name}',
  accountExpensesHelp: 'Faturas pagas e pagamentos recorrentes registados. Transferências e ajustes manuais aparecem separadamente.',
  billExpense: 'Fatura', recurringExpense: 'Pagamento recorrente',
  noAccountExpenses: 'Nenhuma despesa paga registada para esta conta.',
  closeAccountExpenses: 'Fechar histórico de despesas',
  moreAccountExpenses: 'Mostrar mais despesas ({shown} de {total})',
})
const e = (value) => String(value ?? '').replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;')

function localToday() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

class BillyAccounts extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
    this._data = null
    this._hass = null
    this._error = ''
    this._mode = 'full'
    this._transferAccount = 'all'
    this._transferDirection = 'all'
    this._selectedAccount = null
    this._expenseVisibleCount = 25
    this._unsubscribe = null
    this._subscribing = false
    this._subscriptionToken = 0
    this._loading = false
    this._reloadPending = false
    this._period = 'all'
    this._chartAccount = 'all'
    this._chartMode = 'separate'
    this._report = null
    this._reportToken = 0
    this._chartSelected = null
  }
  static get observedAttributes() { return ['mode'] }
  attributeChangedCallback(name, previous, next) {
    if (name !== 'mode' || previous === next) return
    this._mode = ['overview', 'settings', 'dashboard'].includes(next) ? next : 'full'
    if (this._data) this._render()
  }
  set hass(value) {
    const previousConnection = this._hass?.connection
    this._hass = value
    // Embedded in the Overview: the parent owns loading and refreshing.
    if (this._mode === 'dashboard') return
    if (!this.isConnected) return
    if (previousConnection !== value?.connection) {
      this._unsubscribeEvents()
      this._subscribe()
      this._load()
    } else if (!this._data && !this._loading && !this._error) this._load()
  }
  set data(value) { this._data = value; this._render(); this._loadReport() }
  connectedCallback() {
    if (this._mode === 'dashboard') {
      if (this._data) this._render()
      return
    }
    this._subscribe()
    if (!this._data) this._load()
    else this._render()
  }
  get modalOpen() {
    const modal = this.shadowRoot?.getElementById('accounts-modal')
    return Boolean(modal && !modal.hidden)
  }
  disconnectedCallback() { this._unsubscribeEvents() }
  _unsubscribeEvents() {
    this._subscriptionToken++
    this._subscribing = false
    this._unsubscribe?.()
    this._unsubscribe = null
  }
  async _subscribe() {
    const connection = this._hass?.connection
    if (!this.isConnected || !connection?.subscribeEvents || this._unsubscribe || this._subscribing) return
    const token = ++this._subscriptionToken
    this._subscribing = true
    try {
      const unsubscribe = await connection.subscribeEvents(() => {
        if (this.isConnected && this._hass?.connection === connection) this._load()
      }, 'bill_tracker_updated')
      if (token === this._subscriptionToken && this.isConnected && this._hass?.connection === connection) {
        this._unsubscribe = unsubscribe
      } else unsubscribe?.()
    } catch (_error) {
      // A failed subscription does not prevent a direct data refresh.
    } finally {
      if (token === this._subscriptionToken) this._subscribing = false
    }
  }
  async _load() {
    if (!this._hass) return
    if (this._loading) {
      this._reloadPending = true
      return
    }
    this._loading = true
    const hass = this._hass
    const connection = hass.connection
    try {
      const result = await hass.callWS({ type: 'bill_tracker/list', forecast_months: 12 })
      if (this._hass?.connection === connection) {
        this._error = ''
        this.data = result
      }
    } catch (error) {
      if (this._hass?.connection === connection) {
        this._error = error?.message || String(error)
        this._render()
      }
    } finally {
      this._loading = false
      if (this._reloadPending || this._hass?.connection !== connection) {
        this._reloadPending = false
        this._load()
      }
    }
  }
  _goToSettings() {
    this.dispatchEvent(new CustomEvent('billy-navigate', {
      bubbles: true, composed: true, detail: { view: 'settings', section: 'accounts' },
    }))
  }
  _t(key, replacements = {}) {
    const language = String(this._hass?.language || 'en').split('-')[0].toLowerCase()
    let result = (ACCOUNT_TEXT[language] || ACCOUNT_OWNER_TEXT[language] || ACCOUNT_TEXT.en)[key] || ACCOUNT_TEXT.en[key] || key
    for (const [name, value] of Object.entries(replacements)) result = result.replaceAll(`{${name}}`, String(value))
    return result
  }
  _money(amount) {
    try {
      return new Intl.NumberFormat(this._hass?.locale?.language || 'en', {
        style: 'currency', currency: this._data?.currency || 'EUR',
      }).format(Number(amount || 0))
    } catch (_error) {
      return `${Number(amount || 0).toFixed(2)} ${this._data?.currency || 'EUR'}`
    }
  }
  async _request(payload) {
    if (!this._hass) return false
    try {
      await this._hass.callWS(payload)
      this._error = ''
    } catch (error) {
      this._error = error?.message || String(error)
      const modal = this.shadowRoot.getElementById('accounts-modal')
      if (modal && !modal.hidden) {
        const form = modal.querySelector('form')
        let notice = modal.querySelector('[data-form-error]')
        if (!notice && form) {
          notice = this.ownerDocument.createElement('p')
          notice.setAttribute('data-form-error', '')
          notice.className = 'error'
          notice.setAttribute('role', 'alert')
          form.prepend(notice)
        }
        if (notice) notice.textContent = this._error
      } else {
        this._render()
      }
      return false
    }
    // A successful write must not be retried just because the follow-up
    // snapshot fails. Repeated transfer writes would duplicate money moves.
    try {
      const refreshed = await this._hass.callWS({ type: 'bill_tracker/list', forecast_months: 12 })
      this.data = refreshed
    } catch (error) {
      this._error = error?.message || String(error)
      this._render()
    }
    return true
  }
  async _loadReport() {
    if (this._mode !== 'overview' || !this._hass || !this._data?.account_balances?.configured) return
    const token = ++this._reportToken
    const payload = { type: 'bill_tracker/accounts/report', period: this._period }
    if (this._chartAccount !== 'all') payload.account_id = this._chartAccount
    try {
      const report = await this._hass.callWS(payload)
      if (token !== this._reportToken || !Array.isArray(report?.series)) return
      this._report = report
    } catch (_error) {
      if (token !== this._reportToken) return
      this._report = null
    }
    this._render()
  }
  _breakdown(values) {
    if (!values) return '<span>…</span>'
    return [
      `<span>+${e(this._money(values.income))} · ${e(this._t('incoming'))}</span>`,
      `<span>−${e(this._money(values.expenses))} · ${e(this._t('outgoing'))}</span>`,
      values.manual_income ? `<span>+${e(this._money(values.manual_income))} · ${e(this._t('manualIncome'))}</span>` : '',
      values.manual_expenses ? `<span>−${e(this._money(values.manual_expenses))} · ${e(this._t('manualExpense'))}</span>` : '',
    ].join('')
  }
  _bucketLabel(key, granularity) {
    const locale = this._hass?.locale?.language || this._hass?.language || 'en'
    const year = Number(key.slice(0, 4))
    const month = Number(key.slice(5, 7)) - 1
    if (granularity === 'month') {
      return new Date(year, month, 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' })
    }
    return new Date(year, month, Number(key.slice(8, 10))).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })
  }
  _chartDetail(report) {
    const row = (report.series || []).find(item => item.key === this._chartSelected)
    if (!row) return `<p class="chart-detail hint">${e(this._t('chartTapHint'))}</p>`
    return `<div class="chart-detail" role="status">
      <strong>${e(this._bucketLabel(row.key, report.granularity))}</strong>
      <span><i class="swatch bills"></i>${e(this._t('outgoing'))}: <b>${e(this._money(row.expenses))}</b></span>
      <span><i class="swatch manual"></i>${e(this._t('manualExpenses'))}: <b>${e(this._money(row.manual_expenses))}</b></span>
      <span><i class="swatch income"></i>${e(this._t('incoming'))}: <b>${e(this._money(row.income))}</b></span>
    </div>`
  }
  _chartSection(rows) {
    const report = this._report
    const ready = report && report.period === this._period &&
      (report.account_id || 'all') === this._chartAccount
    return `<section class="account-chart">
      <div class="chart-head">
        <h3>${e(this._t('chartTitle'))}</h3>
        <div class="chart-controls">
          <select id="chart-account" aria-label="${e(this._t('filterAccount'))}">
            <option value="all">${e(this._t('allAccounts'))}</option>
            ${rows.map(row => `<option value="${e(row.id)}" ${this._chartAccount === row.id ? 'selected' : ''}>${e(row.name)}</option>`).join('')}
          </select>
          <div class="chart-mode" role="group">
            ${['separate', 'stacked'].map(mode => `<button type="button" data-chart-mode="${mode}" class="${this._chartMode === mode ? 'active' : ''}" aria-pressed="${this._chartMode === mode}">${e(this._t(mode === 'separate' ? 'chartSeparate' : 'chartGrouped'))}</button>`).join('')}
          </div>
        </div>
      </div>
      ${ready ? `<small class="chart-range">${e(report.start)} – ${e(report.end)}</small>${this._chartSvg(report)}
        ${this._chartDetail(report)}
        <div class="chart-legend">
          <span><i class="swatch bills"></i>${e(this._t('outgoing'))}</span>
          <span><i class="swatch manual"></i>${e(this._t('manualExpenses'))}</span>
          <span><i class="swatch income"></i>${e(this._t('incoming'))}</span>
        </div>` : `<div class="empty">${e(this._t('loading'))}</div>`}
    </section>`
  }
  _chartSvg(report) {
    const rows = report.series || []
    const separate = this._chartMode !== 'stacked'
    const bills = (row) => Number(row.expenses || 0)
    const manual = (row) => Number(row.manual_expenses || 0)
    const income = (row) => Number(row.income || 0)
    const barTop = (row) => (separate ? Math.max(bills(row), manual(row)) : bills(row) + manual(row))
    const maxValue = Math.max(0, ...rows.map(row => Math.max(barTop(row), income(row))))
    if (!rows.length || maxValue <= 0) return `<div class="empty">${e(this._t('chartEmpty'))}</div>`
    const locale = this._hass?.locale?.language || this._hass?.language || 'en'
    const width = 640
    const height = 260
    const left = 58
    const right = 12
    const top = 14
    const bottom = 34
    const plotW = width - left - right
    const plotH = height - top - bottom
    const rawStep = maxValue / 4
    const magnitude = 10 ** Math.floor(Math.log10(rawStep))
    const norm = rawStep / magnitude
    const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * magnitude
    const niceMax = step * Math.ceil(maxValue / step - 1e-9)
    const ticks = []
    for (let value = 0; value <= niceMax + step / 2; value += step) ticks.push(Math.round(value * 100) / 100)
    const y = (value) => top + plotH - (value / niceMax) * plotH
    const slot = plotW / rows.length
    const group = Math.min(slot * 0.72, 46)
    const compact = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 })
    const monthly = report.granularity === 'month'
    const longRange = monthly && rows.length > 12
    const stride = Math.max(1, Math.ceil(rows.length / (monthly ? 6 : 8)))
    const label = (row) => {
      if (!monthly) return String(Number(row.key.slice(8)))
      const [year, month] = row.key.split('-').map(Number)
      return new Date(year, month - 1, 1).toLocaleDateString(locale, longRange || rows.length > 6
        ? { month: 'short', year: '2-digit' } : { month: 'short' })
    }
    const full = (row) => this._bucketLabel(row.key, report.granularity)
    const bar = (cls, x, value, base, w) => {
      const h = Math.max(value > 0 ? 1 : 0, (value / niceMax) * plotH)
      return value > 0 ? `<rect class="bar ${cls}" x="${(x).toFixed(1)}" y="${(base - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="1.5"></rect>` : ''
    }
    const baseline = top + plotH
    const points = []
    const columns = rows.map((row, index) => {
      const cx = left + slot * (index + 0.5)
      let shapes
      if (separate) {
        const w = group / 2
        shapes = bar('bills', cx - w, bills(row), baseline, w - 0.5) + bar('manual', cx + 0.5, manual(row), baseline, w - 0.5)
      } else {
        const w = group * 0.8
        const billsHeight = (bills(row) / niceMax) * plotH
        shapes = bar('bills', cx - w / 2, bills(row), baseline, w) + bar('manual', cx - w / 2, manual(row), baseline - billsHeight, w)
      }
      points.push(`${cx.toFixed(1)},${y(income(row)).toFixed(1)}`)
      const tip = `${full(row)}\n${this._t('outgoing')}: ${this._money(bills(row))}\n${this._t('manualExpenses')}: ${this._money(manual(row))}\n${this._t('incoming')}: ${this._money(income(row))}`
      const selected = this._chartSelected === row.key
      return `<g>${selected ? `<rect class="sel" x="${(cx - slot / 2).toFixed(1)}" y="${top}" width="${slot.toFixed(1)}" height="${plotH}" rx="3"></rect>` : ''}${shapes}<rect class="hit" data-chart-key="${e(row.key)}" tabindex="0" role="button" aria-pressed="${selected}" aria-label="${e(full(row))}" x="${(cx - slot / 2).toFixed(1)}" y="${top}" width="${slot.toFixed(1)}" height="${plotH}" fill="transparent"><title>${e(tip)}</title></rect>${index % stride === 0 ? `<text class="tick" x="${cx.toFixed(1)}" y="${height - 12}" text-anchor="middle">${e(label(row))}</text>` : ''}</g>`
    })
    const dots = rows.length <= 31 ? rows.map((row, index) => `<circle class="dot" cx="${(left + slot * (index + 0.5)).toFixed(1)}" cy="${y(income(row)).toFixed(1)}" r="3"></circle>`).join('') : ''
    const aria = `${this._t('chartTitle')}: ${report.start} – ${report.end}`
    return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${e(aria)}" preserveAspectRatio="xMidYMid meet">
      ${ticks.map(value => `<line class="grid" x1="${left}" x2="${width - right}" y1="${y(value).toFixed(1)}" y2="${y(value).toFixed(1)}"></line><text class="tick" x="${left - 8}" y="${(y(value) + 4).toFixed(1)}" text-anchor="end">${e(compact.format(value))}</text>`).join('')}
      ${columns.join('')}
      <polyline class="income-line" points="${points.join(' ')}" fill="none"></polyline>${dots}
    </svg>`
  }
  _transferRow(record) {
    const names = Object.fromEntries((this._data?.accounts || []).map((row) => [row.id, row.name]))
    return `<article class="transfer-row">
      <span class="transfer-icon"><ha-icon icon="mdi:swap-horizontal"></ha-icon></span>
      <div class="transfer-main">
        <strong>${e(names[record.from_account] || record.from_account)} → ${e(names[record.to_account] || record.to_account)}</strong>
        <small>${e(record.transfer_date)}${record.note ? ' · ' + e(record.note) : ''}</small>
      </div>
      <strong class="transfer-amount">${e(this._money(record.amount))}</strong>
      <div class="actions">
        <button type="button" data-edit-transfer="${e(record.id)}">${e(this._t('edit'))}</button>
        <button type="button" class="danger" data-delete-transfer="${e(record.id)}">${e(this._t('remove'))}</button>
      </div>
    </article>`
  }
  _manualRow(movement) {
    const record = movement.record
    const incoming = Number(record.amount) > 0
    return `<article class="transfer-row manual-row">
      <span class="transfer-icon"><ha-icon icon="mdi:${incoming ? 'plus-circle-outline' : 'minus-circle-outline'}"></ha-icon></span>
      <div class="transfer-main">
        <strong>${e(this._t(incoming ? 'manualIncome' : 'manualExpense'))} · ${e(movement.accountName)}</strong>
        <small>${e(record.date)}${record.note ? ' · ' + e(record.note) : ''}</small>
      </div>
      <strong class="transfer-amount">${incoming ? '+' : '−'}${e(this._money(Math.abs(record.amount)))}</strong>
    </article>`
  }
  _accountExpenses(accountId) {
    if (!accountId) return []
    const defaultId = this._data?.default_account_id
    const bills = (this._data?.expenses || [])
      .filter(row => row.paid && !row.is_placeholder &&
        (row.account_id || defaultId) === accountId)
      .map(row => ({
        kind: 'bill', id: row.id,
        name: [row.category, row.provider].filter(Boolean).join(' · '),
        date: row.payment_date ||
          (row.paid_year && row.paid_month
            ? `${row.paid_year}-${String(row.paid_month).padStart(2, '0')}` : ''),
        amount: Number(row.amount || 0),
      }))
    const names = Object.fromEntries((this._data?.recurring_expenses || [])
      .map(row => [row.id, row.name]))
    const recurring = (this._data?.recurring_payments || [])
      .filter(row => !row.already_recorded && row.account_id === accountId)
      .map(row => ({
        kind: 'recurring', id: row.recurring_id, dueDate: row.due_date,
        name: names[row.recurring_id] || row.recurring_id,
        date: row.payment_date || row.due_date || '',
        amount: Number(row.amount || 0),
      }))
    return [...bills, ...recurring].sort((a, b) =>
      b.date.localeCompare(a.date) || String(a.id).localeCompare(String(b.id)))
  }
  _navigateExpense(row) {
    this.dispatchEvent(new CustomEvent('billy-navigate', {
      bubbles: true, composed: true,
      detail: row.kind === 'bill'
        ? { view: 'bills', billId: row.id }
        : { view: 'recurring', recurringId: row.id, dueDate: row.dueDate },
    }))
  }
  _render() {
    if (!this._data) {
      this.shadowRoot.textContent = this._error || this._t('loading')
      return
    }
    if (this.modalOpen) {
      this._renderPending = true
      return
    }
    this._renderPending = false
    const balances = this._data.account_balances || {}
    const rows = balances.accounts || []
    const configured = rows.length > 0
    const history = [
      ...(this._data.internal_transfers || []).map(record => ({
        kind: 'transfer', record, date: record.transfer_date,
      })),
      ...(this._data.accounts || []).flatMap(account =>
        (account.balance_adjustments || []).map(record => ({
          kind: 'manual', record, date: record.date,
          accountId: account.id, accountName: account.name,
        }))),
    ].sort((a, b) => b.date.localeCompare(a.date))
    const dashboard = this._mode === 'dashboard'
    const manage = this._mode !== 'overview' && !dashboard
    const transfers = this._mode !== 'settings'
    const showDetails = transfers && !dashboard
    const overview = this._mode === 'overview'
    if (this._chartAccount !== 'all' && !rows.some(row => row.id === this._chartAccount)) {
      this._chartAccount = 'all'
      this._report = null
    }
    // Tiles show month figures on the Overview, the chosen period in the Accounts tab.
    const report = overview && this._report?.period === this._period ? this._report : null
    const reportById = Object.fromEntries((report?.accounts || []).map(item => [item.id, item]))
    const figures = (row) => {
      if (dashboard) return row.month || null
      if (overview && this._period !== 'all') return reportById[row.id] || null
      return row
    }
    const showOpening = !dashboard && !(overview && this._period !== 'all')
    if (this._transferAccount !== 'all' && !rows.some(row => row.id === this._transferAccount)) {
      this._transferAccount = 'all'
      this._transferDirection = 'all'
    }
    if (this._selectedAccount && !rows.some(row => row.id === this._selectedAccount)) {
      this._selectedAccount = null
    }
    const selectedAccount = rows.find(row => row.id === this._selectedAccount)
    const accountExpenses = this._accountExpenses(this._selectedAccount)
    const visibleExpenses = accountExpenses.slice(0, this._expenseVisibleCount)
    const filteredHistory = history.filter(row => {
      if (this._transferAccount === 'all') return true
      if (row.kind === 'manual') {
        if (row.accountId !== this._transferAccount) return false
        if (this._transferDirection === 'outgoing') return row.record.amount < 0
        if (this._transferDirection === 'incoming') return row.record.amount > 0
        return true
      }
      if (this._transferDirection === 'outgoing') return row.record.from_account === this._transferAccount
      if (this._transferDirection === 'incoming') return row.record.to_account === this._transferAccount
      return row.record.from_account === this._transferAccount || row.record.to_account === this._transferAccount
    })
    const payerNames = Object.fromEntries((this._data.payers || []).map((payer) => [payer.id, payer.name]))
    this.shadowRoot.innerHTML = `<style>${this._styles()}</style>
      <div class="account-page">
        ${this._error ? `<div class="error" role="alert">${e(this._error)}</div>` : ''}
        <div class="header ${dashboard ? 'dashboard-toolbar' : ''}">
          ${dashboard ? `<p class="period-note">${e(this._t('monthFiguresNote'))}</p>` : `<div><h2>${e(this._t('title'))}</h2><p>${e(this._t('intro'))}</p></div>`}
          <div class="actions">
            ${dashboard ? '' : manage ? `<button type="button" class="primary" data-add-account ${!(this._data.payers || []).length ? 'disabled' : ''}>${e(this._t('addAccount'))}</button>` : `<button type="button" data-manage-accounts>${e(this._t('manageAccounts'))}</button>`}
            ${transfers && rows.length >= 2 ? `<button type="button" class="primary" data-add-transfer>${e(this._t('addTransfer'))}</button>` : ''}
          </div>
        </div>
        ${!(this._data.payers || []).length ? `<p class="hint">${e(this._t('noPayers'))}</p>` : ''}
        ${configured ? `
          ${overview ? `<div class="period-bar"><label>${e(this._t('period'))}
            <select id="account-period">
              ${['month', 'year', 'last12', 'all'].map(key => `<option value="${key}" ${this._period === key ? 'selected' : ''}>${e(this._t({ month: 'periodMonth', year: 'periodYear', last12: 'periodLast12', all: 'periodAll' }[key]))}</option>`).join('')}
            </select></label></div>` : ''}
          <div class="account-cards">
            ${rows.map((row) => `<article class="account-card ${!manage && !dashboard ? 'selectable' : ''} ${this._selectedAccount === row.id ? 'selected' : ''}" ${!manage && !dashboard ? `data-filter-outgoing="${e(row.id)}" role="button" tabindex="0" aria-label="${e(this._t('accountExpenses', { name: row.name }))}"` : ''}>
              <div class="account-label">
                <ha-icon icon="mdi:wallet-outline"></ha-icon>
                <span>${e(row.name)}</span>
                ${row.is_default ? `<ha-icon icon="mdi:star" title="${e(this._t('defaultAccount'))}"></ha-icon>` : ''}
              </div>
              <small>${e(this._t(row.account_type))} · ${e(row.opening_date)}</small>
              <small>${e(this._t('payer'))}: ${e(payerNames[row.payer_id] || row.payer_id || '')}</small>
              <strong class="account-balance">${e(this._money(row.balance))}</strong>
              ${showOpening ? `<small>${e(this._t('openingBalance'))}: ${e(this._money(row.opening_balance))}</small>` : ''}
              <div class="account-breakdown">${this._breakdown(figures(row))}</div>
              ${dashboard ? `<div class="actions account-actions">
                <button data-adjust-balance="${e(row.id)}">${e(this._t('adjustBalance'))}</button>
              </div>` : ''}
              ${manage ? `<div class="actions account-actions">
                <button data-edit-account="${e(row.id)}">${e(this._t('edit'))}</button>
                <button data-adjust-balance="${e(row.id)}">${e(this._t('adjustBalance'))}</button>
                ${!row.is_default ? `<button data-default-account="${e(row.id)}">${e(this._t('setDefault'))}</button>` : ''}
                <button class="danger" data-delete-account="${e(row.id)}">${e(this._t('remove'))}</button>
              </div>` : ''}
            </article>`).join('')}
            <article class="account-card combined">
              <div class="account-label"><ha-icon icon="mdi:cash-multiple"></ha-icon>
                <span>${e(this._t('total'))}</span></div>
              <strong class="account-balance">${e(this._money(balances.total))}</strong>
              <small>${e(this._t('asOf', { date: balances.as_of }))}</small>
            </article>
          </div>
          ${overview ? this._chartSection(rows) : ''}
          ${dashboard ? '' : `<p class="hint">${e(this._t('scopeHelp'))}</p>`}
          ${showDetails && selectedAccount ? `<section class="account-expenses" id="account-expenses">
            <div class="history-head">
              <div><h3>${e(this._t('accountExpenses', { name: selectedAccount.name }))}</h3>
                <p class="hint">${e(this._t('accountExpensesHelp'))}</p></div>
              <button type="button" data-close-account-expenses>${e(this._t('closeAccountExpenses'))}</button>
            </div>
            ${visibleExpenses.length ? visibleExpenses.map((row, index) => `
              <article class="transfer-row expense-row">
                <span class="transfer-icon"><ha-icon icon="mdi:${row.kind === 'bill' ? 'receipt-text-outline' : 'calendar-check-outline'}"></ha-icon></span>
                <div class="transfer-main"><strong>${e(row.name || this._t(row.kind === 'bill' ? 'billExpense' : 'recurringExpense'))}</strong>
                  <small>${e(this._t(row.kind === 'bill' ? 'billExpense' : 'recurringExpense'))} · ${e(row.date)}</small></div>
                <strong class="transfer-amount">−${e(this._money(row.amount))}</strong>
                <div class="actions"><button type="button" data-edit-account-expense="${index}">${e(this._t('edit'))}</button></div>
              </article>`).join('') : `<div class="empty">${e(this._t('noAccountExpenses'))}</div>`}
            ${accountExpenses.length > visibleExpenses.length ? `<button type="button" data-more-account-expenses>${e(this._t('moreAccountExpenses', { shown: visibleExpenses.length, total: accountExpenses.length }))}</button>` : ''}
          </section>` : ''}
          ${showDetails && rows.length < 2 ? `<p class="hint">${e(this._t('needsTwo'))}</p>` : ''}
          ${showDetails ? `<section class="history">
            <div class="history-head"><h3>${e(this._t('history'))}</h3>
              <span class="hint">${e(this._t('historyHelp'))}</span></div>
            <div class="transfer-filters">
              <label>${e(this._t('filterAccount'))}
                <select id="transfer-account">
                  <option value="all">${e(this._t('allAccounts'))}</option>
                  ${rows.map(row => `<option value="${e(row.id)}" ${this._transferAccount === row.id ? 'selected' : ''}>${e(row.name)}</option>`).join('')}
                </select>
              </label>
              <label>${e(this._t('filterDirection'))}
                <select id="transfer-direction" ${this._transferAccount === 'all' ? 'disabled' : ''}>
                  <option value="all" ${this._transferDirection === 'all' ? 'selected' : ''}>${e(this._t('allDirections'))}</option>
                  <option value="outgoing" ${this._transferDirection === 'outgoing' ? 'selected' : ''}>${e(this._t('outgoingTransfers'))}</option>
                  <option value="incoming" ${this._transferDirection === 'incoming' ? 'selected' : ''}>${e(this._t('incomingTransfers'))}</option>
                </select>
              </label>
            </div>
            ${filteredHistory.length ? filteredHistory.map(row =>
              row.kind === 'manual' ? this._manualRow(row) : this._transferRow(row.record)).join('')
              : `<div class="empty">${e(this._t(history.length ? 'noMatches' : 'empty'))}</div>`}
          </section>` : ''}
        ` : `<div class="setup">
          <ha-icon icon="mdi:bank-outline"></ha-icon><h3>${e(this._t('setOpening'))}</h3>
          <p>${e(this._t('setupHelp'))}</p>
          ${manage ? `<button type="button" class="primary" data-create-first ${!(this._data.payers || []).length ? 'disabled' : ''}>${e(this._t('setOpening'))}</button>` : `<button type="button" class="primary" data-manage-accounts>${e(this._t('manageAccounts'))}</button>`}
        </div>`}
        <div class="modal" id="accounts-modal" hidden>
          <div class="backdrop"></div><div class="dialog" id="accounts-dialog"></div>
        </div>
      </div>`
    for (const button of this.shadowRoot.querySelectorAll('[data-add-account], [data-create-first]')) {
      button.addEventListener('click', () => this._openAccount())
    }
    this.shadowRoot.querySelectorAll('[data-manage-accounts]').forEach(button =>
      button.addEventListener('click', () => this._goToSettings()))
    this.shadowRoot.querySelectorAll('[data-filter-outgoing]').forEach(card => {
      const activate = () => {
        if (this._selectedAccount !== card.dataset.filterOutgoing)
          this._expenseVisibleCount = 25
        this._transferAccount = card.dataset.filterOutgoing
        this._transferDirection = 'outgoing'
        this._selectedAccount = card.dataset.filterOutgoing
        this._render()
        this.shadowRoot.getElementById('account-expenses')
          ?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
      }
      card.addEventListener('click', activate)
      card.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        activate()
      })
    })
    this.shadowRoot.querySelector('[data-close-account-expenses]')?.addEventListener('click', () => {
      this._selectedAccount = null
      this._render()
    })
    this.shadowRoot.querySelector('[data-more-account-expenses]')?.addEventListener('click', () => {
      this._expenseVisibleCount += 25
      this._render()
    })
    this.shadowRoot.querySelectorAll('[data-edit-account-expense]').forEach(button =>
      button.addEventListener('click', () =>
        this._navigateExpense(accountExpenses[Number(button.dataset.editAccountExpense)])))
    this.shadowRoot.getElementById('transfer-account')?.addEventListener('change', event => {
      this._transferAccount = event.target.value
      if (this._transferAccount === 'all') this._transferDirection = 'all'
      this._render()
    })
    this.shadowRoot.getElementById('transfer-direction')?.addEventListener('change', event => {
      this._transferDirection = event.target.value
      this._render()
    })
    for (const button of this.shadowRoot.querySelectorAll('[data-edit-account]')) {
      button.addEventListener('click', () => this._openAccount(button.dataset.editAccount))
    }
    for (const button of this.shadowRoot.querySelectorAll('[data-adjust-balance]')) {
      button.addEventListener('click', () => this._openBalanceAdjustment(button.dataset.adjustBalance))
    }
    for (const button of this.shadowRoot.querySelectorAll('[data-default-account]')) {
      button.addEventListener('click', () => this._request({
        type: 'bill_tracker/accounts/default', account_id: button.dataset.defaultAccount,
      }))
    }
    for (const button of this.shadowRoot.querySelectorAll('[data-delete-account]')) {
      button.addEventListener('click', async () => {
        if (window.confirm(this._t('confirmDeleteAccount'))) {
          await this._request({
            type: 'bill_tracker/accounts/delete', account_id: button.dataset.deleteAccount,
          })
        }
      })
    }
    this.shadowRoot.querySelector('[data-add-transfer]')?.addEventListener('click', () => this._openTransfer())
    this.shadowRoot.getElementById('account-period')?.addEventListener('change', event => {
      this._period = event.target.value
      this._report = null
      this._chartSelected = null
      this._render()
      this._loadReport()
    })
    this.shadowRoot.getElementById('chart-account')?.addEventListener('change', event => {
      this._chartAccount = event.target.value
      this._report = null
      this._chartSelected = null
      this._render()
      this._loadReport()
    })
    this.shadowRoot.querySelectorAll('[data-chart-key]').forEach(column => {
      const toggle = () => {
        const key = column.dataset.chartKey
        this._chartSelected = this._chartSelected === key ? null : key
        this._render()
      }
      column.addEventListener('click', toggle)
      column.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        toggle()
      })
    })
    this.shadowRoot.querySelectorAll('[data-chart-mode]').forEach(button =>
      button.addEventListener('click', () => {
        this._chartMode = button.dataset.chartMode
        this._render()
      }))
    this.shadowRoot.querySelectorAll('[data-edit-transfer]').forEach((button) =>
      button.addEventListener('click', () => this._openTransfer(button.dataset.editTransfer)))
    this.shadowRoot.querySelectorAll('[data-delete-transfer]').forEach((button) =>
      button.addEventListener('click', async () => {
        if (!window.confirm(this._t('confirmRemove'))) return
        await this._request({
          type: 'bill_tracker/accounts/transfer/delete', transfer_id: button.dataset.deleteTransfer,
        })
      }))
  }
  _modal(markup, onSave) {
    const modal = this.shadowRoot.getElementById('accounts-modal')
    if (!modal) return
    modal.querySelector('#accounts-dialog').innerHTML = markup
    modal.hidden = false
    const close = () => this._closeModal(modal)
    modal.querySelector('.backdrop').onclick = close
    modal.querySelector('[data-close]')?.addEventListener('click', close)
    modal.querySelector('form')?.addEventListener('submit', async (event) => {
      event.preventDefault()
      if (await onSave(new FormData(event.currentTarget))) close()
    })
    return modal
  }
  _closeModal(modal) {
    modal.hidden = true
    // Data that arrived while the dialog was open is applied now.
    if (this._renderPending) this._render()
    this.dispatchEvent(new CustomEvent('billy-accounts-modal-closed', { bubbles: true, composed: true }))
  }
  _openAccount(id = null) {
    const row = (this._data?.accounts || []).find((item) => item.id === id)
    const payers = this._data?.payers || []
    if (!payers.length) return
    this._modal(`<form>
      <h2>${e(this._t(row ? 'editAccount' : 'addAccount'))}</h2>
      <p class="hint">${e(this._t('dateHelp'))}</p>
      <div class="fields">
        <label>${e(this._t('accountName'))}
          <input name="name" maxlength="90" required value="${e(row?.name || '')}" placeholder="${e(this._t('accountNameExample'))}"></label>
        <label>${e(this._t('payer'))}
          <select name="payer_id" required>
            ${row ? '' : `<option value="" selected disabled>${e(this._t('choosePayer'))}</option>`}
            ${payers.map((payer) =>
              `<option value="${e(payer.id)}" ${payer.id === row?.payer_id ? 'selected' : ''}>${e(payer.name)}</option>`).join('')}
          </select></label>
        <label>${e(this._t('accountType'))}
          <input name="account_type" maxlength="50" required list="account-types" value="${e(row?.account_type || 'checking')}">
          <datalist id="account-types">
            ${['checking', 'savings', 'cash', 'prepaid', 'investment', 'other'].map((kind) =>
              `<option value="${kind}" label="${e(this._t(kind))}"></option>`).join('')}
          </datalist>
        </label>
        <label>${e(this._t('openingDate'))}
          <input name="opening_date" type="date" max="${localToday()}" required value="${e(row?.opening_date || localToday())}"></label>
        <label>${e(this._t('openingBalance'))}
          <input name="opening_balance" type="number" step="0.01" required value="${e(row?.opening_balance ?? 0)}"></label>
        <label class="wide check"><input name="make_default" type="checkbox" ${!this._data?.accounts?.length || row?.id === this._data?.default_account_id ? 'checked' : ''}>
          ${e(this._t('defaultAccount'))}</label>
      </div>
      <div class="modal-actions"><button type="button" data-close>${e(this._t('cancel'))}</button>
        <button type="submit" class="primary">${e(this._t('save'))}</button></div>
    </form>`, (data) => this._request({
      type: row ? 'bill_tracker/accounts/update' : 'bill_tracker/accounts/add',
      ...(row ? { account_id: row.id } : {}),
      name: String(data.get('name') || '').trim(),
      payer_id: String(data.get('payer_id') || ''),
      account_type: String(data.get('account_type') || '').trim(),
      opening_date: String(data.get('opening_date') || ''),
      opening_balance: Number(data.get('opening_balance')),
      make_default: data.get('make_default') === 'on',
    }))
  }
  _openBalanceAdjustment(id) {
    const account = (this._data?.account_balances?.accounts || []).find(row => row.id === id)
    if (!account || account.balance == null) return
    const modal = this._modal(`<form>
      <h2>${e(this._t('adjustBalance'))} — ${e(account.name)}</h2>
      <p class="hint">${e(this._t('adjustmentHelp'))}</p>
      <div class="fields">
        <label>${e(this._t('currentBalance'))}
          <input name="balance" type="number" step="0.01" required value="${e(account.balance)}"></label>
        <label class="wide">${e(this._t('adjustmentNote'))}
          <textarea name="note" maxlength="500" rows="2"></textarea></label>
      </div>
      <p class="hint" role="status" data-adjustment-preview></p>
      <div class="modal-actions"><button type="button" data-close>${e(this._t('cancel'))}</button>
        <button type="submit" class="primary">${e(this._t('save'))}</button></div>
    </form>`, data => this._request({
      type: 'bill_tracker/accounts/adjust_balance', account_id: id,
      balance: Number(data.get('balance')), note: String(data.get('note') || ''),
    }))
    const balanceInput = modal?.querySelector('[name="balance"]')
    const preview = modal?.querySelector('[data-adjustment-preview]')
    if (!balanceInput || !preview) return
    const updatePreview = () => {
      const balance = Number(balanceInput.value)
      if (!balanceInput.value.trim() || !Number.isFinite(balance)) {
        preview.textContent = ''
        return
      }
      const cents = Math.round(balance * 100) - Math.round(account.balance * 100)
      preview.textContent = !cents ? this._t('adjustmentUnchanged') : this._t(
        cents > 0 ? 'adjustmentInPreview' : 'adjustmentOutPreview',
        { amount: this._money(Math.abs(cents) / 100) },
      )
    }
    balanceInput.addEventListener('input', updatePreview)
    updatePreview()
  }
  _openTransfer(id = null) {
    const accounts = this._data?.accounts || []
    if (accounts.length < 2) return
    const row = (this._data?.internal_transfers || []).find((item) => item.id === id)
    const initial = row?.from_account || this._data?.default_account_id || accounts[0].id
    const other = accounts.find((account) => account.id !== initial)?.id
    const destination = row?.to_account || other
    const options = (selected) => accounts.map((account) =>
      `<option value="${e(account.id)}" ${account.id === selected ? 'selected' : ''}>${e(account.name)}</option>`
    ).join('')
    const modal = this._modal(`<form>
      <h2>${e(this._t('transfer'))}</h2>
      <p class="hint">${e(this._t('transferHelp'))}</p>
      <div class="fields">
        <label>${e(this._t('direction'))}
          <select name="from_account" required>${options(initial)}</select>
        </label>
        <label>${e(this._t('transfer'))}
          <select name="to_account" required>${options(destination)}</select></label>
        <label>${e(this._t('amount'))}<input name="amount" type="number" min="0.01" step="0.01" required value="${e(row?.amount ?? '')}"></label>
        <label>${e(this._t('date'))}<input name="transfer_date" type="date" max="${localToday()}" required value="${e(row?.transfer_date || localToday())}"></label>
        <label class="wide">${e(this._t('note'))}<textarea name="note" rows="3" maxlength="500">${e(row?.note || '')}</textarea></label>
      </div>
      <div class="modal-actions"><button type="button" data-close>${e(this._t('cancel'))}</button>
        <button type="submit" class="primary">${e(this._t('save'))}</button></div>
    </form>`, async (data) => {
      return this._request({
        type: row ? 'bill_tracker/accounts/transfer/update' : 'bill_tracker/accounts/transfer/add',
        ...(row ? { transfer_id: row.id } : {}),
        from_account: String(data.get('from_account') || ''),
        to_account: String(data.get('to_account') || ''),
        amount: Number(data.get('amount')),
        transfer_date: String(data.get('transfer_date') || ''),
        note: String(data.get('note') || ''),
      })
    })
    modal?.querySelector('[name="from_account"]')?.addEventListener('change', (event) => {
      const target = modal.querySelector('[name="to_account"]')
      if (target.value === event.currentTarget.value)
        target.value = accounts.find((account) => account.id !== event.currentTarget.value)?.id || ''
    })
  }
  _styles() {
    return `
      :host{display:block;color:var(--primary-text-color);font:inherit}*{box-sizing:border-box}
      h2{font-size:21px;margin:0 0 5px}h3{font-size:16px;margin:0 0 7px}
      p{margin:0}.header{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}
      .header p,.hint{color:var(--secondary-text-color);font-size:12px;line-height:1.6}
      .account-page{display:flex;flex-direction:column;gap:16px}
      button{appearance:none;border:1px solid var(--divider-color);border-radius:9px;padding:9px 12px;font:inherit;font-weight:600;cursor:pointer;color:var(--primary-text-color);background:var(--card-background-color)}
      .primary{background:var(--primary-color);color:white;border-color:var(--primary-color)}
      .danger{color:var(--error-color,#d32f2f)}
      .actions{display:flex;gap:8px;flex-wrap:wrap}
      .account-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
      .account-card{background:var(--secondary-background-color);border:1px solid var(--divider-color);border-radius:14px;padding:20px;display:flex;flex-direction:column;gap:12px;min-width:0}
      .account-card.combined{background:color-mix(in srgb,var(--primary-color) 8%,var(--card-background-color))}
      .account-label{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:650}
      .account-label ha-icon{--mdc-icon-size:21px;color:var(--primary-color)}
      .account-balance{font-size:clamp(21px,2.3vw,29px);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
      .account-card small{color:var(--secondary-text-color);font-size:12px}
      .account-breakdown{display:flex;flex-direction:column;gap:5px;font-size:11px;color:var(--secondary-text-color)}
      .history,.account-expenses{background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:13px;padding:15px}
      .account-expenses{scroll-margin-top:110px}
      .history-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px}
      .account-card.selectable{cursor:pointer;transition:border-color .15s ease,background-color .15s ease}
      .account-card.selectable:hover,.account-card.selectable:focus-visible{border-color:var(--primary-color);outline:2px solid transparent;background:color-mix(in srgb,var(--primary-color) 6%,var(--secondary-background-color))}
      .account-card.selected{border-color:var(--primary-color);box-shadow:inset 0 0 0 1px var(--primary-color)}
      .transfer-filters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-bottom:16px}
      .transfer-filters label{display:flex;flex-direction:column;gap:6px;font-size:12px;color:var(--secondary-text-color)}
      .transfer-filters select{font:inherit;color:var(--primary-text-color);background:var(--secondary-background-color);border:1px solid var(--divider-color);border-radius:9px;padding:9px 11px;width:100%;min-width:0}
      .transfer-row{border-top:1px solid var(--divider-color);display:grid;grid-template-columns:34px minmax(160px,1fr) auto auto;align-items:center;gap:12px;padding:13px 0}
      .transfer-row:first-of-type{border-top:0}.transfer-icon{border-radius:50%;background:color-mix(in srgb,var(--primary-color) 10%,transparent);color:var(--primary-color);width:31px;height:31px;display:grid;place-items:center}
      .transfer-icon ha-icon{--mdc-icon-size:19px}.transfer-main{display:flex;flex-direction:column;gap:5px;min-width:0}
      .transfer-main strong{font-size:13px}.transfer-main small{font-size:11px;color:var(--secondary-text-color);overflow-wrap:anywhere}
      .transfer-amount{font-size:15px;white-space:nowrap}.empty{padding:35px 15px;text-align:center;color:var(--secondary-text-color)}
      .setup{background:var(--secondary-background-color);border:1px solid var(--divider-color);border-radius:13px;padding:35px 20px;text-align:center;display:flex;align-items:center;flex-direction:column;gap:13px}
      .setup ha-icon{--mdc-icon-size:44px;color:var(--primary-color)}.setup p{max-width:570px;color:var(--secondary-text-color);font-size:14px;line-height:1.65}
      .dashboard-toolbar{justify-content:space-between;align-items:center}.period-note{margin:0;font-size:12px;color:var(--secondary-text-color)}.period-bar{display:flex;justify-content:flex-end;margin:0 0 12px}.period-bar label{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--secondary-text-color)}.account-chart{margin:18px 0 6px;padding:14px 16px;border:1px solid var(--divider-color);border-radius:14px;background:var(--card-background-color)}.chart-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px}.chart-head h3{margin:0;font-size:15px}.chart-controls{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.chart-mode{display:inline-flex;border:1px solid var(--divider-color);border-radius:10px;overflow:hidden}.chart-mode button{border:0;border-radius:0;background:transparent;padding:6px 12px;font-size:12px}.chart-mode button.active{background:color-mix(in srgb,var(--primary-color) 16%,transparent);color:var(--primary-color);font-weight:600}.chart-range{display:block;margin:6px 0 2px;color:var(--secondary-text-color)}.chart{width:100%;height:auto;display:block;overflow:visible}.chart .hit{cursor:pointer;-webkit-tap-highlight-color:transparent;outline:none}.chart .hit:focus-visible{stroke:var(--primary-color);stroke-width:1.5}.chart .sel{fill:color-mix(in srgb,var(--primary-color) 14%,transparent)}.chart-detail{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;margin-top:8px;padding:10px 12px;border:1px solid var(--divider-color);border-radius:10px;font-size:13px}.chart-detail strong{flex:0 0 100%}.chart-detail span{display:inline-flex;align-items:center;gap:6px}.chart-detail.hint{display:block;border-style:dashed;color:var(--secondary-text-color);font-size:12px;margin-bottom:0}.chart .grid{stroke:var(--divider-color);stroke-width:1}.chart .tick{fill:var(--secondary-text-color);font-size:11px}.chart .bar.bills,.swatch.bills{fill:var(--primary-color);background:var(--primary-color)}.chart .bar.manual,.swatch.manual{fill:var(--warning-color,#ffa600);background:var(--warning-color,#ffa600)}.chart .income-line{stroke:var(--success-color,#43a047);stroke-width:2.2;stroke-linejoin:round;stroke-linecap:round}.chart .dot{fill:var(--success-color,#43a047)}.chart-legend{display:flex;flex-wrap:wrap;gap:14px;margin-top:8px;font-size:12px;color:var(--secondary-text-color)}.chart-legend span{display:inline-flex;align-items:center;gap:6px}.swatch{display:inline-block;width:12px;height:12px;border-radius:3px}.swatch.income{height:3px;border-radius:2px;background:var(--success-color,#43a047)}
      .modal[hidden]{display:none}.modal{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;padding:16px}
      .backdrop{position:absolute;inset:0;background:rgba(0,0,0,.55)}
      .dialog{position:relative;z-index:1;background:var(--card-background-color);border-radius:14px;width:min(650px,100%);max-height:90vh;overflow:auto;padding:24px;box-shadow:0 20px 60px rgba(0,0,0,.28)}
      .fields{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:17px}
      .fields label{display:flex;flex-direction:column;gap:7px;font-size:12px;color:var(--secondary-text-color)}
      .fields input,.fields select,.fields textarea{font:inherit;color:var(--primary-text-color);background:var(--secondary-background-color);border:1px solid var(--divider-color);border-radius:9px;padding:9px 11px;min-height:42px;width:100%;min-width:0}
      .fields .wide{grid-column:1/-1}.transfer-target{font-size:13px;padding:12px;border-radius:9px;background:var(--secondary-background-color);color:var(--primary-text-color)}
      .modal-actions{display:flex;gap:8px;justify-content:flex-end;margin-top:20px}
      .error{border-radius:9px;border:1px solid var(--error-color,#d32f2f);padding:13px;color:var(--error-color,#d32f2f)}
      @media(max-width:900px){.account-cards{grid-template-columns:repeat(2,minmax(0,1fr))}.account-card.combined{grid-column:1/-1}}
      @media(max-width:700px){.account-cards{grid-template-columns:1fr}.account-card.combined{grid-column:auto}.transfer-filters{grid-template-columns:1fr}.transfer-row{grid-template-columns:32px minmax(0,1fr)}.transfer-amount,.transfer-row .actions{grid-column:2}.fields{grid-template-columns:1fr}.fields .wide{grid-column:auto}.dialog{padding:17px}.header .actions{width:100%}}
    `
  }
}
if (!customElements.get('billy-accounts')) customElements.define('billy-accounts', BillyAccounts)
