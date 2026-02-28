const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://psrwffktymytghdhpdmd.supabase.co';
const supabaseServiceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBzcndmZmt0eW15dGdoZGhwZG1kIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MTY2Nzk5OCwiZXhwIjoyMDg3MjQzOTk4fQ.SFhxmVPl-4yVkO67sPqxLUBHcPHK9IWCBrP-1s5R9Co';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function diagnose() {
  console.log('🔍 Diagnosing profile creation issue...\n');

  // Check if we can query auth.users via service role
  console.log('1. Testing auth admin access...');
  const { data: testUser, error: testError } = await supabase.auth.admin.listUsers();
  if (testError) {
    console.log('   ❌ Auth admin error:', testError.message);
  } else {
    console.log('   ✅ Auth admin access OK, users found:', testUser.users.length);
  }

  // List profiles
  console.log('\n2. Current profiles...');
  const { data: profiles, error: profileError } = await supabase
    .from('profiles')
    .select('*');
  if (profileError) {
    console.log('   ❌ Error:', profileError.message);
  } else {
    console.log('   Found', profiles.length, 'profiles');
    profiles.forEach(p => console.log('   -', p.email, `(id: ${p.id.slice(0,8)}...)`));
  }

  // Check FK constraint
  console.log('\n3. Checking profiles table constraints...');
  const { data: constraints, error: constraintError } = await supabase
    .from('information_schema.table_constraints')
    .select('constraint_name, constraint_type')
    .eq('table_name', 'profiles')
    .eq('table_schema', 'public');
  
  if (constraintError) {
    console.log('   ❌ Error:', constraintError.message);
  } else {
    console.log('   Constraints:', constraints.map(c => c.constraint_name).join(', '));
  }

  console.log('\n📋 Next steps:');
  console.log('   1. Run the SQL check in Supabase Dashboard:');
  console.log('      https://supabase.com/dashboard/project/psrwffktymytghdhpdmd/sql');
  console.log('\n   2. Or try creating a test user via API to see detailed error');
}

diagnose();
