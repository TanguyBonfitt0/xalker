import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://iawvllcshcsnrgoohajm.supabase.co'
const supabaseAnonKey = 'sb_publishable_qo4EGauk5FdDr0ybVVL8gw_tGdQvRG8'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)