import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

const {
  GTH_TEST_API_URL: origin,
  GTH_TEST_PUBLIC_KEY: publicKey,
  GTH_TEST_ADMIN_KEY: adminKey,
} = process.env
assert(
  origin === 'http://127.0.0.1:56321' || origin === 'http://127.0.0.1:56330',
  'Use the isolated GTH loopback API URL',
)
assert(publicKey && adminKey, 'Use keys from the running local GTH stack')

const clients = []
function localClient(key) {
  const client = createClient(origin, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch(input, options) {
        const url = new URL(input instanceof Request ? input.url : input)
        assert(url.origin === origin, 'Request must target the local GTH API')
        return fetch(input, {
          ...options,
          redirect: 'error',
          signal: AbortSignal.timeout(10_000),
        })
      },
    },
  })
  clients.push(client)
  return client
}

function expectSuccess(result, operation) {
  assert(
    !result.error,
    operation +
      ' failed (' +
      (result.error?.code || result.status || 'unknown') +
      ')',
  )
  return result.data
}

function expectDenial(result, code, operation) {
  assert(
    result.error?.code === code,
    operation + ' must be denied with ' + code,
  )
}

const admin = localClient(adminKey)
const guest = localClient(publicKey)
const ids = []
const password = randomUUID() + 'Aa1!'
const run = randomUUID()

async function provisionCustomer(label) {
  const email = `gth-${label}-${run}@example.test`
  const { user } = expectSuccess(
    await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { role: 'administrator' },
    }),
    'Create fictional customer',
  )
  ids.push(user.id)
  const client = localClient(publicKey)
  const signedIn = expectSuccess(
    await client.auth.signInWithPassword({ email, password }),
    'Email sign-in',
  )
  assert(
    signedIn.session?.access_token && signedIn.user.id === user.id,
    'Auth issued the expected session',
  )
  const identity = expectSuccess(
    await client.auth.getUser(),
    'Server-side token validation',
  )
  assert(
    identity.user.id === user.id,
    'Token resolved to the expected identity',
  )

  expectSuccess(
    await client.rpc('provision_my_account', { display_name: label }),
    'Provision customer defaults',
  )
  expectSuccess(
    await admin.from('policy_acceptances').insert({
      user_id: user.id,
      policy_code: 'terms',
      policy_version: 'test',
    }),
    'Provision policy acceptance',
  )
  return { client, id: user.id }
}

try {
  expectDenial(
    await guest.auth.signUp({
      email: `gth-signup-${run}@example.test`,
      password,
    }),
    'signup_disabled',
    'Public signup',
  )
  expectDenial(
    await guest.auth.signInAnonymously(),
    'anonymous_provider_disabled',
    'Anonymous authentication',
  )
  expectDenial(
    await guest.from('customer_profiles').select('user_id'),
    '42501',
    'Anonymous profile access',
  )

  const first = await provisionCustomer('first')
  const second = await provisionCustomer('second')
  for (const [owner, other] of [
    [first, second],
    [second, first],
  ]) {
    for (const table of [
      'customer_profiles',
      'customer_account_status',
      'user_preferences',
      'policy_acceptances',
    ]) {
      const rows = expectSuccess(
        await owner.client.from(table).select('user_id'),
        'Read ' + table,
      )
      assert(
        rows.length === 1 && rows[0].user_id === owner.id,
        'Only the owner row is visible in ' + table,
      )
    }

    const profiles = owner.client.from('customer_profiles')
    const preferences = owner.client.from('user_preferences')
    const profile = expectSuccess(
      await profiles
        .update({ display_name: 'Updated' })
        .eq('user_id', owner.id)
        .select('display_name')
        .single(),
      'Update own display name',
    )
    assert(profile.display_name === 'Updated')
    const preference = expectSuccess(
      await preferences
        .update({ theme: 'dark' })
        .eq('user_id', owner.id)
        .select('theme')
        .single(),
      'Update own theme',
    )
    assert(preference.theme === 'dark')
    const otherRows = expectSuccess(
      await owner.client
        .from('user_preferences')
        .update({ theme: 'light' })
        .eq('user_id', other.id)
        .select('user_id'),
      'Cross-customer update isolation',
    )
    assert(
      otherRows.length === 0,
      'No other customer preference can be changed',
    )

    expectDenial(
      await owner.client
        .from('customer_profiles')
        .update({ user_id: other.id })
        .eq('user_id', owner.id),
      '42501',
      'Changing profile ownership',
    )
    expectDenial(
      await owner.client
        .from('customer_account_status')
        .update({ status: 'active' })
        .eq('user_id', owner.id),
      '42501',
      'Changing own account status',
    )
    expectDenial(
      await owner.client.from('policy_acceptances').insert({
        user_id: owner.id,
        policy_code: 'terms',
        policy_version: 'forged',
      }),
      '42501',
      'Writing an untrusted policy acceptance',
    )

    expectDenial(
      await owner.client.schema('gth_private').from('user_roles').insert({
        user_id: owner.id,
        role_code: 'administrator',
      }),
      'PGRST106',
      'Access to private role assignments',
    )
    expectDenial(
      await owner.client
        .schema('gth_private')
        .from('audit_events')
        .insert({ action: 'forged' }),
      'PGRST106',
      'Access to private audit writes',
    )
    expectDenial(
      await owner.client
        .schema('gth_private')
        .from('audit_events')
        .select('id'),
      'PGRST106',
      'Access to private audit reads',
    )
  }
  expectDenial(
    await admin.schema('gth_private').from('audit_events').select('id'),
    'PGRST106',
    'Data API schema isolation for the service role',
  )
} catch (error) {
  console.error(
    error instanceof assert.AssertionError
      ? error.message
      : 'Unexpected local test failure',
  )
  process.exitCode = 1
} finally {
  for (const id of ids) {
    try {
      expectSuccess(
        await admin.auth.admin.deleteUser(id),
        'Delete fictional customer',
      )
    } catch {
      console.error('Could not clean up a fictional test identity')
      process.exitCode = 1
    }
  }
  await Promise.all(clients.map((client) => client.realtime.disconnect()))
}
if (!process.exitCode)
  console.log('Local Auth and PostgREST security checks passed.')
