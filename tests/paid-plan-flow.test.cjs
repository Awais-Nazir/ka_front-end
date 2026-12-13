const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { runInNewContext } = require('node:vm')
const ts = require('typescript')
const React = require('react')

function compile(file, imports = {}, globals = {}) {
  const source = readFileSync(join(__dirname, '..', file), 'utf8')
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  })
  const exports = {}
  runInNewContext(outputText, {
    exports,
    require: name => Object.hasOwn(imports, name) ? imports[name] : require(name),
    ...globals,
  }, { filename: file })
  return exports
}
const flow = compile('lib/paid-plan-flow.ts')

test('only known paid plans can enter the signup/payment flow', () => {
  for (const plan of ['starter', 'pro', 'business']) assert.equal(flow.parsePaidPlan(plan), plan)
  for (const value of [null, undefined, '', [], ['pro'], 'trial', 'free', 'constructor', '__proto__', 'toString', 'https://example.com', '//example.com', 'pro&redirect_url=https://example.com']) {
    assert.equal(flow.parsePaidPlan(value), null)
  }
})

test('all plans survive signup, existing-account sign-in and reloadable payment URLs', () => {
  for (const plan of ['starter', 'pro', 'business']) {
    const register = flow.planAuthHref('register', plan)
    assert.equal(register, `/auth/register?plan=${plan}`)
    const remembered = flow.parsePaidPlan(new URL(register, 'https://app.saswares.com').searchParams.get('plan'))
    const login = flow.planAuthHref('login', remembered)
    assert.equal(login, `/auth/login?plan=${plan}`)
    const signedInPlan = flow.parsePaidPlan(new URL(login, 'https://app.saswares.com').searchParams.get('plan'))
    assert.equal(flow.planPaymentHref(signedInPlan), `/dashboard/upgrade?plan=${plan}`)
  }
  assert.equal(flow.planAuthHref('register', null), '/auth/register')
  assert.equal(flow.planAuthHref('login', null), '/auth/login')
})

test('quotes use current catalogue values and reject missing or invalid prices', () => {
  const catalogue = { plans: { pro: { price_pkr: 7200, questions: 3200 } } }
  const quote = flow.readPlanQuote(catalogue, 'pro')
  assert.equal(quote.price_pkr, 7200)
  assert.equal(quote.questions, 3200)
  assert.equal(flow.readPlanQuote(catalogue, 'starter'), null)
  for (const price of [0, -10, Infinity, NaN, '6999', 1.5]) {
    assert.equal(flow.readPlanQuote({ plans: { pro: { price_pkr: price, questions: 3000 } } }, 'pro'), null)
  }
  assert.equal(flow.readPlanQuote(null, 'pro'), null)
})

test('payment email carries the chosen plan and live quote', () => {
  const href = flow.planPaymentEmail('business', { price_pkr: 14999, questions: 8000 }, 'support@saswares.com')
  const url = new URL(href)
  assert.equal(url.pathname, 'support@saswares.com')
  assert.equal(url.searchParams.get('subject'), 'Folio Business payment details')
  assert.match(url.searchParams.get('body'), /14,999 PKR for 30 days, 8,000 AI questions/)
  assert.match(url.searchParams.get('body'), /account email/)
})

test('Clerk keeps the chosen plan across sign-up/sign-in switches and OAuth return URLs', () => {
  const clerk = { SignIn: () => null, SignUp: () => null }
  const { ClerkForm } = compile('components/auth/clerk-form.tsx', { '@clerk/react': clerk, '@/lib/paid-plan-flow': flow })
  for (const plan of ['starter', 'pro', 'business']) {
    for (const register of [true, false]) {
      const tree = ClerkForm({ register, selectedPlan: plan })
      const form = tree.props.children[1]
      assert.equal(form.type, register ? clerk.SignUp : clerk.SignIn)
      assert.equal(form.props.forceRedirectUrl, `/dashboard/upgrade?plan=${plan}`)
      assert.equal(form.props[register ? 'signInUrl' : 'signUpUrl'], `/auth/${register ? 'login' : 'register'}?plan=${plan}`)
      assert.equal(form.props[register ? 'signInForceRedirectUrl' : 'signUpForceRedirectUrl'], `/dashboard/upgrade?plan=${plan}`)
    }
  }
  const ordinary = ClerkForm({ register: true }).props.children[1]
  assert.equal(ordinary.props.forceRedirectUrl, undefined)
  assert.equal(ordinary.props.fallbackRedirectUrl, '/dashboard/chatbot')
})

test('auth route pages reject invalid or repeated plan parameters in both auth modes', async () => {
  for (const clerkEnabled of [true, false]) {
    for (const [file, exported, component] of [
      ['app/auth/register/[[...sign-up]]/page.tsx', 'RegisterPage', 'RegisterForm'],
      ['app/auth/login/[[...sign-in]]/page.tsx', 'LoginPage', 'LoginForm'],
    ]) {
      const pages = compile(file, {
        '@/components/auth/clerk-form': { ClerkForm: () => null },
        '@/components/auth/register-form': { RegisterForm: () => null },
        '@/components/auth/login-form': { LoginForm: () => null },
        '@/lib/auth-mode': { clerkEnabled }, '@/lib/paid-plan-flow': flow,
      })
      for (const [value, expected] of [['pro', 'pro'], [['starter', 'business'], null], ['//example.com', null]]) {
        const element = await pages.default({ searchParams: Promise.resolve({ plan: value }) })
        assert.equal(element.props.selectedPlan, expected, `${exported} / ${component}`)
      }
    }
  }
})

function paymentPage(fetch) {
  return compile('app/dashboard/upgrade/page.tsx', {
    'next/link': { default: () => null },
    '@/components/dashboard/page-header': { BackLink: () => null, PageHeader: () => null, dashboardCard: 'card', dashboardPage: 'page' },
    '@/components/ui/button': { Button: () => null },
    '@/components/dashboard/demo-payment-details': { DemoPaymentDetails: () => null },
    '@/lib/api': { API_BASE_URL: 'https://api.example.test/api/v1' },
    '@/lib/folio-contact': { upgradeRequestLink: () => 'mailto:support@saswares.com' },
    '@/lib/paid-plan-flow': flow,
  }, { fetch, AbortSignal, process: { env: {} } }).default
}
function elements(node) {
  if (Array.isArray(node)) return node.flatMap(elements)
  if (!React.isValidElement(node)) return []
  return [node, ...elements(node.props.children)]
}
function text(node) {
  if (Array.isArray(node)) return node.map(text).join(' ')
  if (React.isValidElement(node)) return text(node.props.children)
  return typeof node === 'string' || typeof node === 'number' ? String(node) : ''
}
test('post-auth payment page shows live details for the chosen plan only', async () => {
  const page = paymentPage(async (url, options) => {
    assert.equal(url, 'https://api.example.test/api/v1/product-info')
    assert.equal(options.cache, 'no-store')
    return { ok: true, json: async () => ({ plans: { pro: { price_pkr: 7200, questions: 3200 } }, support_email: 'billing@example.test' }) }
  })
  const tree = await page({ searchParams: Promise.resolve({ plan: 'pro' }) })
  assert(elements(tree).some(el => el.props.title === 'Payment details for Pro'))
  assert.match(text(tree), /7,200/)
  assert.match(text(tree), /3,200/)
  assert(elements(tree).some(el => el.props.plan === 'pro'))
  assert.match(text(tree), /No payment is collected/)
})

test('a catalogue failure preserves the plan and offers retry without inventing a price', async () => {
  const page = paymentPage(async () => { throw Error('offline') })
  const tree = await page({ searchParams: Promise.resolve({ plan: 'business' }) })
  assert(elements(tree).some(el => el.props.role === 'alert'))
  assert(elements(tree).some(el => el.props.href === '/dashboard/upgrade?plan=business'))
  assert.match(text(tree), /selection is still saved/)
  assert.doesNotMatch(text(tree), /14,999/)
})

test('invalid payment plan leaves the existing generic upgrade flow intact', async () => {
  const page = paymentPage(async () => { assert.fail('Unknown plans must not fetch a quote') })
  const tree = await page({ searchParams: Promise.resolve({ plan: '//example.com' }) })
  assert(elements(tree).some(el => el.props.title === 'Request an upgrade'))
})
