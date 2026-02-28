#!/usr/bin/env node
/**
 * Production Deployment Audit
 * Checks all components needed for full production deployment
 */

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://psrwffktymytghdhpdmd.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseServiceRoleKey) {
  console.error('❌ SUPABASE_SERVICE_ROLE_KEY not set');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function audit() {
  console.log('╔═══════════════════════════════════════════════════╗');
  console.log('║   PRODUCTION DEPLOYMENT AUDIT                     ║');
  console.log('╚═══════════════════════════════════════════════════╝\n');

  const results = {
    ready: [],
    needsAttention: [],
    critical: []
  };

  // 1. Check auth configuration
  console.log('1️⃣  AUTHENTICATION\n');
  try {
    const { data: authConfig } = await supabase.auth.getSession();
    console.log('   ✅ Supabase Auth accessible');
    results.ready.push('Supabase Auth connection');
  } catch (e) {
    console.log('   ❌ Auth error:', e.message);
    results.critical.push('Auth connection failed');
  }

  // 2. Check database tables
  console.log('\n2️⃣  DATABASE\n');
  const tables = ['profiles', 'workspaces', 'workspace_members', 'subscriptions', 'stripe_customers', 'audit_log'];
  for (const table of tables) {
    const { count, error } = await supabase.from(table).select('*', { count: 'exact', head: true });
    if (error) {
      console.log(`   ❌ ${table}: ${error.message}`);
      results.critical.push(`Table ${table} missing or inaccessible`);
    } else {
      console.log(`   ✅ ${table}: accessible`);
      results.ready.push(`Table: ${table}`);
    }
  }

  // 3. Check Stripe configuration
  console.log('\n3️⃣  STRIPE PAYMENTS\n');
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      console.log('   ⚠️  STRIPE_SECRET_KEY not set, skipping Stripe check');
      results.needsAttention.push('Stripe API key not configured');
    } else {
      const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
      const products = await stripe.products.list({ limit: 1 });
      console.log('   ✅ Stripe API connection working');
      console.log(`   📦 ${products.data.length} products found`);
      results.ready.push('Stripe API connection');
    }
  } catch (e) {
    console.log('   ⚠️  Stripe:', e.message);
    results.needsAttention.push('Stripe configuration');
  }

  // 4. Check Resend email
  console.log('\n4️⃣  EMAIL (Resend)\n');
  try {
    if (!process.env.RESEND_API_KEY) {
      console.log('   ⚠️  RESEND_API_KEY not set, skipping email check');
      results.needsAttention.push('Resend API key not configured');
    } else {
      const response = await fetch('https://api.resend.com/domains', {
        headers: { 'Authorization': `Bearer ${process.env.RESEND_API_KEY}` }
      });
      const domains = await response.json();
      if (domains.data) {
        console.log(`   ✅ Resend API working`);
        console.log(`   📧 ${domains.data.length} domains configured`);
        domains.data.forEach(d => console.log(`      - ${d.name} (${d.status})`));
        results.ready.push('Resend email API');
      }
    }
  } catch (e) {
    console.log('   ⚠️  Resend:', e.message);
    results.needsAttention.push('Email configuration');
  }

  // 5. Check environment variables
  console.log('\n5️⃣  ENVIRONMENT VARIABLES\n');
  const requiredEnv = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
    'STRIPE_SECRET_KEY',
    'STRIPE_WEBHOOK_SECRET',
    'RESEND_API_KEY'
  ];
  
  requiredEnv.forEach(env => {
    if (process.env[env]) {
      console.log(`   ✅ ${env}: set`);
      results.ready.push(`Env: ${env}`);
    } else {
      console.log(`   ⚠️  ${env}: NOT SET (may use defaults)`);
      results.needsAttention.push(`Missing env: ${env}`);
    }
  });

  // Summary
  console.log('\n╔═══════════════════════════════════════════════════╗');
  console.log('║   AUDIT SUMMARY                                   ║');
  console.log('╚═══════════════════════════════════════════════════╝\n');
  
  console.log(`✅ Ready (${results.ready.length}):`);
  results.ready.forEach(r => console.log(`   • ${r}`));
  
  if (results.needsAttention.length > 0) {
    console.log(`\n⚠️  Needs Attention (${results.needsAttention.length}):`);
    results.needsAttention.forEach(r => console.log(`   • ${r}`));
  }
  
  if (results.critical.length > 0) {
    console.log(`\n❌ Critical (${results.critical.length}):`);
    results.critical.forEach(r => console.log(`   • ${r}`));
  }

  console.log('\n📋 RECOMMENDATIONS:');
  console.log('\n1. For production deployment:');
  console.log('   • Re-enable email confirmation in Supabase');
  console.log('   • Configure Stripe webhook for production URL');
  console.log('   • Set up verified email domain (gigdiary.pro)');
  console.log('   • Add production environment variables to Vercel');
  console.log('\n2. Testing required:');
  console.log('   • Sign up flow with email confirmation');
  console.log('   • OAuth login (Google, etc.)');
  console.log('   • Stripe checkout and subscription');
  console.log('   • Password reset flow');
}

audit();
