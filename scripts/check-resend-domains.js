const resendApiKey = 're_fmyZBwYD_YgPjNXvWrdsW8Kbxiy8wa6Q3';

async function checkResendDomains() {
  console.log('=== CHECKING RESEND DOMAIN STATUS ===\n');
  
  try {
    const response = await fetch('https://api.resend.com/domains', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json'
      }
    });
    
    const data = await response.json();
    
    if (data && data.data) {
      console.log('Your domains:');
      data.data.forEach(domain => {
        console.log(`\n📧 ${domain.name}`);
        console.log(`   Status: ${domain.status}`);
        console.log(`   Region: ${domain.region}`);
        console.log(`   ID: ${domain.id}`);
        
        if (domain.status !== 'verified') {
          console.log(`\n   ⚠️  DOMAIN NOT VERIFIED`);
          console.log(`   Required DNS records for ${domain.name}:`);
          
          if (domain.records) {
            domain.records.forEach(record => {
              console.log(`\n   ${record.type} Record:`);
              console.log(`     Name:  ${record.name}`);
              console.log(`     Value: ${record.value}`);
              console.log(`     Status: ${record.status}`);
              if (record.status !== 'valid') {
                console.log(`     ❌ NEEDS FIX`);
              }
            });
          }
        }
      });
    } else {
      console.log('No domains found or error:', data);
    }
  } catch (e) {
    console.log('Error:', e.message);
  }
  
  console.log('\n=== SOLUTIONS ===');
  console.log('\nOption 1: Fix DNS Records');
  console.log('Add the missing DNS records shown above to your domain registrar.');
  console.log('Go to: https://resend.com/domains → Click on gigdiary.pro');
  
  console.log('\nOption 2: Use Test Domain (Quick Fix)');
  console.log('In Supabase SMTP settings, change sender email to:');
  console.log('  onboarding@resend.dev');
  console.log('This works immediately without domain verification.');
  
  console.log('\nOption 3: Create New Domain');
  console.log('Go to https://resend.com/domains and add domain again.');
}

checkResendDomains();
