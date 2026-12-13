import { verifySupabaseConnectivity } from '../src/services/supabaseClient.ts'

const status = await verifySupabaseConnectivity(process.env)
console.log(`Supabase Auth connectivity: ${status}`)
if (status !== 'reachable') process.exitCode = 1
