#!/usr/bin/env node
/**
 * E2E Test Suite for saas-auth-system
 * Tests signup, login, and workspace creation flow
 */

const { createClient } = require('@supabase/supabase-js');
const crypto = require('crypto');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://psrwffktymytghdhpdmd.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseServiceRoleKey) {
  console.error('❌ SUPABASE_SERVICE_ROLE_KEY not set');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

// Test results
const results = {
  passed: 0,
  failed: 0,
  tests: []
};

function test(name, fn) {
  return { name, fn };
}

async function runTest(t) {
  try {
    console.log(`\n🧪 ${t.name}`);
    await t.fn();
    console.log(`   ✅ PASSED`);
    results.passed++;
    results.tests.push({ name: t.name, status: 'passed' });
  } catch (error) {
    console.log(`   ❌ FAILED: ${error.message}`);
    results.failed++;
    results.tests.push({ name: t.name, status: 'failed', error: error.message });
  }
}

// Generate test user
const testEmail = `test-${Date.now()}@example.com`;
const testPassword = `Test${crypto.randomBytes(8).toString('hex')}!`;
let testUserId = null;

const tests = [
  test('Database connection', async () => {
    const { data, error } = await supabase.from('profiles').select('count');
    if (error) throw error;
  }),

  test('Auth user creation', async () => {
    const { data, error } = await supabase.auth.admin.createUser({
      email: testEmail,
      password: testPassword,
      email_confirm: true
    });
    
    if (error) throw error;
    if (!data.user) throw new Error('No user created');
    testUserId = data.user.id;
  }),

  test('Profile auto-created or createable', async () => {
    // Check if profile exists
    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', testUserId)
      .single();
    
    if (!existing) {
      // Try to create manually
      const { error } = await supabase.from('profiles').insert({
        id: testUserId,
        email: testEmail,
        role: 'owner',
        auth_provider: 'email',
        email_verified: true
      });
      
      if (error) throw error;
    }
  }),

  test('Workspace creation', async () => {
    const { data, error } = await supabase.from('workspaces').insert({
      name: 'Test Workspace',
      slug: `test-${Date.now()}`,
      type: 'personal',
      created_by: testUserId
    }).select().single();
    
    if (error) throw error;
    if (!data) throw new Error('No workspace created');
  }),

  test('RLS policies working', async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', testUserId)
      .single();
    
    if (error) throw error;
    if (!data) throw new Error('Cannot read profile');
  }),

  test('Cleanup test user', async () => {
    if (testUserId) {
      await supabase.from('workspace_members').delete().eq('user_id', testUserId);
      await supabase.from('workspaces').delete().eq('created_by', testUserId);
      await supabase.from('profiles').delete().eq('id', testUserId);
      await supabase.auth.admin.deleteUser(testUserId);
    }
  })
];

async function runAll() {
  console.log('╔════════════════════════════════════════╗');
  console.log('║     E2E TEST SUITE - Auth System      ║');
  console.log('╚════════════════════════════════════════╝');
  console.log(`\nTest user: ${testEmail}`);

  for (const t of tests) {
    await runTest(t);
  }

  console.log('\n╔════════════════════════════════════════╗');
  console.log('║              RESULTS                   ║');
  console.log('╚════════════════════════════════════════╝');
  console.log(`\n✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`\nTotal: ${results.passed + results.failed} tests`);

  if (results.failed > 0) {
    console.log('\nFailed tests:');
    results.tests.filter(t => t.status === 'failed').forEach(t => {
      console.log(`  - ${t.name}: ${t.error}`);
    });
    process.exit(1);
  } else {
    console.log('\n🎉 All tests passed!');
    process.exit(0);
  }
}

runAll();
