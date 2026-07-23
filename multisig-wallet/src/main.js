import './style.css'
import {
  APP_NAME,
  LOGIN,
  PASSWORD,
  SECRET_PHRASE,
  SIGNERS,
  REQUIRED_SIGNATURES,
  WALLET_ADDRESS,
} from './credentials.js'

const STORAGE_KEY = 'quorum-vault-state-v1'

const lockIcon = `
<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="M7 11V8a5 5 0 0 1 10 0v3" stroke="#7BC4A8" stroke-width="2" stroke-linecap="round"/>
  <rect x="5" y="11" width="14" height="10" rx="2" stroke="#E8F2F0" stroke-width="2"/>
  <circle cx="12" cy="16" r="1.5" fill="#E8B86D"/>
</svg>`

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return {
    loggedIn: false,
    balance: 12.5842,
    revealPhrase: false,
    txs: [
      {
        id: 'tx-1',
        to: '0xPartner…9f2a',
        amount: 0.5,
        note: 'Team payout',
        signatures: ['owner'],
        status: 'pending',
      },
    ],
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

let state = loadState()

function uid() {
  return `tx-${Date.now().toString(36)}`
}

function formatEth(n) {
  return `${Number(n).toFixed(4)} ETH`
}

function renderLogin() {
  const app = document.querySelector('#app')
  app.innerHTML = `
    <div class="screen">
      <div class="login-shell">
        <div class="brand-mark">
          <div class="brand-icon">${lockIcon}</div>
          <h1 class="brand-name">${APP_NAME}</h1>
          <p class="brand-tag">2-of-3 multi-signature vault. Sign once. Co-signers confirm.</p>
        </div>
        <form class="panel" id="login-form">
          <div class="field">
            <label for="login">Login</label>
            <input id="login" name="login" autocomplete="username" placeholder="Your login" required />
          </div>
          <div class="field">
            <label for="password">Password</label>
            <input id="password" name="password" type="password" autocomplete="current-password" placeholder="Your password" required />
          </div>
          <p class="error" id="login-error"></p>
          <button class="btn btn-primary" type="submit">Open vault</button>
        </form>
      </div>
    </div>
  `

  document.querySelector('#login-form').addEventListener('submit', (e) => {
    e.preventDefault()
    const login = document.querySelector('#login').value.trim()
    const password = document.querySelector('#password').value
    const err = document.querySelector('#login-error')
    if (login === LOGIN && password === PASSWORD) {
      state.loggedIn = true
      saveState(state)
      renderApp()
    } else {
      err.textContent = 'Wrong login or password.'
    }
  })
}

function renderApp() {
  const app = document.querySelector('#app')
  const pending = state.txs.filter((t) => t.status === 'pending')
  const completed = state.txs.filter((t) => t.status === 'completed')

  app.innerHTML = `
    <div class="app-shell">
      <header class="topbar">
        <div class="topbar-brand">
          <div class="mini-icon">${lockIcon}</div>
          <div>
            <h1>${APP_NAME}</h1>
            <span>2-of-3 multi-sig · ${LOGIN}</span>
          </div>
        </div>
        <button class="btn btn-ghost btn-sm" type="button" id="logout-btn">Log out</button>
      </header>

      <section class="hero-balance">
        <p class="hero-label">Vault balance</p>
        <p class="hero-amount">${formatEth(state.balance)}</p>
        <div class="hero-meta">
          <span>Address <code>${WALLET_ADDRESS}</code></span>
          <span>Needs ${REQUIRED_SIGNATURES} of ${SIGNERS.length} signatures</span>
        </div>
      </section>

      <div class="grid grid-2">
        <section class="panel">
          <h2 class="section-title">Propose transfer</h2>
          <p class="section-sub">Create a spend. It executes only after ${REQUIRED_SIGNATURES} signers approve.</p>
          <form id="propose-form">
            <div class="form-row">
              <div class="field" style="margin:0">
                <label for="to">To address</label>
                <input id="to" name="to" placeholder="0x…" required />
              </div>
              <div class="field" style="margin:0">
                <label for="amount">Amount (ETH)</label>
                <input id="amount" name="amount" type="number" min="0.0001" step="0.0001" placeholder="0.10" required />
              </div>
            </div>
            <div class="field" style="margin-top:0.85rem">
              <label for="note">Note</label>
              <input id="note" name="note" placeholder="What is this for?" />
            </div>
            <button class="btn btn-primary" type="submit">Create proposal</button>
          </form>
        </section>

        <section class="panel">
          <h2 class="section-title">Signers</h2>
          <p class="section-sub">Any ${REQUIRED_SIGNATURES} of these keys can release funds.</p>
          <div class="signers">
            ${SIGNERS.map(
              (s) => `
              <div class="signer">
                <div>
                  <strong>${s.name}</strong>
                  <small>${s.role}</small>
                </div>
                <span class="badge">${s.id === 'owner' ? 'You' : 'Key'}</span>
              </div>`
            ).join('')}
          </div>
        </section>
      </div>

      <section class="panel" style="margin-top:1rem">
        <h2 class="section-title">Pending approvals</h2>
        <p class="section-sub">Sign as a co-signer to move a proposal toward execution.</p>
        <div class="tx-list" id="pending-list">
          ${
            pending.length === 0
              ? '<p class="empty">No pending transfers.</p>'
              : pending.map(renderTx).join('')
          }
        </div>
      </section>

      <section class="panel" style="margin-top:1rem">
        <h2 class="section-title">Completed</h2>
        <div class="tx-list">
          ${
            completed.length === 0
              ? '<p class="empty">Nothing sent yet.</p>'
              : completed
                  .map(
                    (t) => `
            <div class="tx">
              <div class="tx-head">
                <div>
                  <h3>${formatEth(t.amount)} → ${escapeHtml(t.to)}</h3>
                  <p>${escapeHtml(t.note || 'Transfer')} · signed by ${t.signatures.join(', ')}</p>
                </div>
                <span class="badge badge-ok">Sent</span>
              </div>
            </div>`
                  )
                  .join('')
          }
        </div>
      </section>

      <section class="panel" style="margin-top:1rem">
        <h2 class="section-title">Secret phrase</h2>
        <p class="section-sub">Your 12-word recovery phrase for this demo vault.</p>
        <button class="btn btn-ghost btn-sm" type="button" id="reveal-btn">
          ${state.revealPhrase ? 'Hide phrase' : 'Show phrase'}
        </button>
        <div class="secret-box ${state.revealPhrase ? '' : 'hidden'}" id="secret-box">${SECRET_PHRASE}</div>
      </section>
    </div>
  `

  document.querySelector('#logout-btn').addEventListener('click', () => {
    state.loggedIn = false
    saveState(state)
    renderLogin()
  })

  document.querySelector('#reveal-btn').addEventListener('click', () => {
    state.revealPhrase = !state.revealPhrase
    saveState(state)
    renderApp()
  })

  document.querySelector('#propose-form').addEventListener('submit', (e) => {
    e.preventDefault()
    const to = document.querySelector('#to').value.trim()
    const amount = Number(document.querySelector('#amount').value)
    const note = document.querySelector('#note').value.trim()
    if (!to || !(amount > 0) || amount > state.balance) {
      alert(amount > state.balance ? 'Not enough balance.' : 'Enter a valid address and amount.')
      return
    }
    state.txs.unshift({
      id: uid(),
      to,
      amount,
      note,
      signatures: ['owner'],
      status: 'pending',
    })
    saveState(state)
    renderApp()
  })

  app.querySelectorAll('[data-sign]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const { txId, signerId } = btn.dataset
      const tx = state.txs.find((t) => t.id === txId)
      if (!tx || tx.status !== 'pending') return
      if (!tx.signatures.includes(signerId)) {
        tx.signatures.push(signerId)
      }
      if (tx.signatures.length >= REQUIRED_SIGNATURES) {
        tx.status = 'completed'
        state.balance = Math.max(0, Number((state.balance - tx.amount).toFixed(4)))
      }
      saveState(state)
      renderApp()
    })
  })
}

function renderTx(tx) {
  const missing = SIGNERS.filter((s) => !tx.signatures.includes(s.id))
  const pct = Math.min(100, (tx.signatures.length / REQUIRED_SIGNATURES) * 100)
  return `
    <div class="tx">
      <div class="tx-head">
        <div>
          <h3>${formatEth(tx.amount)} → ${escapeHtml(tx.to)}</h3>
          <p>${escapeHtml(tx.note || 'Transfer')}</p>
        </div>
        <span class="badge">${tx.signatures.length}/${REQUIRED_SIGNATURES} signed</span>
      </div>
      <div class="progress">
        Approvals
        <div class="progress-bar"><span style="width:${pct}%"></span></div>
      </div>
      <div class="tx-actions">
        ${missing
          .map(
            (s) => `
          <button class="btn btn-accent btn-sm" type="button" data-sign data-tx-id="${tx.id}" data-signer-id="${s.id}">
            Sign as ${escapeHtml(s.name)}
          </button>`
          )
          .join('')}
      </div>
    </div>
  `
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function boot() {
  document.title = APP_NAME
  if (state.loggedIn) renderApp()
  else renderLogin()
}

boot()
