const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://psrwffktymytghdhpdmd.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBzcndmZmt0eW15dGdoZGhwZG1kIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MTY2Nzk5OCwiZXhwIjoyMDg3MjQzOTk4fQ.SFhxmVPl-4yVkO67sPqxLUBHcPHK9IWCBrP-1s5R9Co';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function checkTrigger() {
  // Query to check if trigger exists
  const { data, error } = await supabase.rpc('check_trigger_exists', {}, {
    head: false,
  }).catch(() => ({ data: null, error: { message: 'Function not found, querying directly' } }));

  if (error) {
    // Try raw SQL via the REST API
    const response = await fetch(`${supabaseUrl}/rest/v1/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': supabaseServiceRoleKey,
        'Authorization': `Bearer ${supabaseServiceRoleKey}`,
        'Prefer': 'params=single-object'
      },
      body: JSON.stringify({
        query: `
          SELECT tgname, tgrelid::regclass
          FROM pg_trigger
          WHERE tgrelid = 'auth.users'::regclass
          AND tgname LIKE '%user%';
        `
      })
    }).catch(e => ({ ok: false, statusText: e.message }));

    console.log('Trigger check via REST:', response.statusText || 'completed');
  }

  // List all profiles and auth users to see state
  console.log('\n📊 Current Database State:');
  
  const { data: profiles, error: pError } = await supabase
    .from('profiles')
    .select('id, email, created_at');
  
  console.log('Profiles:', profiles || pError?.message);

  console.log('\n⚠️  To properly check triggers, run this SQL in Supabase Dashboard:');
  console.log('```sql');
  console.log('SELECT tgname, tgrelid::regclass');
  console.log('FROM pg_trigger');
  console.log('WHERE tgrelid = \'auth.users\'::regclass');
  console.log('AND tgname LIKE \'%user%\';');
  console.log('```');
}

checkTrigger();
