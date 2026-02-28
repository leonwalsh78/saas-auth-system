const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://psrwffktymytghdhpdmd.supabase.co';
const supabaseServiceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBzcndmZmt0eW15dGdoZGhwZG1kIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MTY2Nzk5OCwiZXhwIjoyMDg3MjQzOTk4fQ.SFhxmVPl-4yVkO67sPqxLUBHcPHK9IWCBrP-1s5R9Co';

const resendApiKey = 're_fmyZBwYD_YgPjNXvWrdsW8Kbxiy8wa6Q3';

async function checkEmailConfig() {
  console.log('=== EMAIL CONFIGURATION CHECK ===\n');
  
  // Check Resend API key is valid
  console.log('1. Testing Resend API key...');
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'onboarding@resend.dev',
        to: 'delivered@resend.dev',
        subject: 'Test',
        text: 'Test'
      })
    });
    
    if (response.status === 200 || response.status === 201) {
      console.log('   ✅ Resend API key is valid');
    } else if (response.status === 422) {
      console.log('   ⚠️  Resend API key works but domain not verified (expected for test)');
    } else {
      const data = await response.json();
      console.log('   ❌ Resend API issue:', data);
    }
  } catch (e) {
    console.log('   ❌ Resend API error:', e.message);
  }

  console.log('\n2. SUPABASE SMTP CONFIGURATION REQUIRED:');
  console.log('   Go to: https://supabase.com/dashboard/project/psrwffktymytghdhpdmd/settings/auth');
  console.log('\n   Required settings:');
  console.log('   ┌─────────────────────────────────────┐');
  console.log('   │ Enable Custom SMTP:       [x] ON   │');
  console.log('   │ Host: smtp.resend.com              │');
  console.log('   │ Port: 587                          │');
  console.log('   │ Username: resend                   │');
  console.log('   │ Password: re_fmyZBwYD_... (API key)│');
  console.log('   │ Sender name: Gig Diary             │');
  console.log('   │ Sender email: noreply@gigdiary.pro │');
  console.log('   └─────────────────────────────────────┘');

  console.log('\n3. RESEND DOMAIN SETUP:');
  console.log('   Go to: https://resend.com/domains');
  console.log('   - Add and verify gigdiary.pro domain');
  console.log('   - Or use onboarding@resend.dev for testing');

  console.log('\n4. FOR IMMEDIATE TESTING:');
  console.log('   You can send a test email via Resend API directly:');
  console.log(`   curl -X POST https://api.resend.com/emails \\
     -H 'Authorization: Bearer ${resendApiKey}' \\
     -H 'Content-Type: application/json' \\
     -d '{
       "from": "onboarding@resend.dev",
       "to": "your-email@example.com",
       "subject": "Test from Gig Diary",
       "text": "This is a test email"
     }'`);
}

checkEmailConfig();
