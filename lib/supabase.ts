
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://fbgcgxdqpikplqykauya.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_2m56D28hlHjvnhdbewEmsA_Tb4ouxxs';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
