const resendApiKey = 're_fmyZBwYD_YgPjNXvWrdsW8Kbxiy8wa6Q3';

// Update this with YOUR email address
const YOUR_EMAIL = 'your-email@example.com';

async function sendTestEmail() {
  if (YOUR_EMAIL === 'your-email@example.com') {
    console.log('❌ Please edit this file and set YOUR_EMAIL to your actual email address');
    return;
  }
  
  console.log(`Sending test email to ${YOUR_EMAIL}...\n`);
  
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'Gig Diary <noreply@gigdiary.pro>',
        to: YOUR_EMAIL,
        subject: 'Test Email from Gig Diary',
        html: `
          <h2>Test Email</h2>
          <p>This confirms Resend is working with your gigdiary.pro domain.</p>
          <p>If you received this, your domain is properly configured.</p>
          <p>— Gig Diary</p>
        `
      })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Test email sent successfully!');
      console.log('Email ID:', data.id);
      console.log('\nCheck your inbox (and spam folder).');
    } else {
      console.log('❌ Failed to send:', data);
    }
  } catch (e) {
    console.log('Error:', e.message);
  }
}

sendTestEmail();
