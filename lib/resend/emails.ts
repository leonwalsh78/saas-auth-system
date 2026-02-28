import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'noreply@gigdiary.pro'
export const FROM_NAME = process.env.RESEND_FROM_NAME || 'Gig Diary'

/**
 * Send confirmation email directly via Resend
 * Bypasses Supabase SMTP limitations
 */
export async function sendConfirmationEmail(
  to: string,
  confirmationUrl: string,
  userName?: string
) {
  try {
    const { data, error } = await resend.emails.send({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to: [to],
      subject: 'Confirm your email - Gig Diary',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Welcome to Gig Diary!</h2>
          
          <p>Hi ${userName || there},</p>
          
          <p>Thanks for signing up. Please confirm your email address to get started:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${confirmationUrl}" 
               style="background-color: #0070f3; color: white; padding: 12px 24px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;">
              Confirm Email Address
            </a>
          </div>
          
          <p>Or copy and paste this URL into your browser:</p>
          <p style="word-break: break-all; color: #666;">${confirmationUrl}</p>
          
          <p>This link will expire in 24 hours.</p>
          
          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;" />
          
          <p style="color: #999; font-size: 12px;">
            If you didn't create an account, you can safely ignore this email.
          </p>
        </div>
      `,
      text: `
Welcome to Gig Diary!

Hi ${userName || there},

Thanks for signing up. Please confirm your email address:

${confirmationUrl}

This link will expire in 24 hours.

If you didn't create an account, you can safely ignore this email.
      `
    })

    if (error) {
      console.error('Failed to send confirmation email:', error)
      return { success: false, error }
    }

    console.log('Confirmation email sent:', data?.id)
    return { success: true, messageId: data?.id }
  } catch (error) {
    console.error('Error sending confirmation email:', error)
    return { success: false, error }
  }
}

/**
 * Send password reset email
 */
export async function sendPasswordResetEmail(
  to: string,
  resetUrl: string
) {
  try {
    const { data, error } = await resend.emails.send({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to: [to],
      subject: 'Reset your password - Gig Diary',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Reset Your Password</h2>
          
          <p>We received a request to reset your password.</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" 
               style="background-color: #0070f3; color: white; padding: 12px 24px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;">
              Reset Password
            </a>
          </div>
          
          <p>Or copy and paste this URL:</p>
          <p style="word-break: break-all; color: #666;">${resetUrl}</p>
          
          <p>This link will expire in 1 hour.</p>
          
          <p style="color: #999;">
            If you didn't request this, you can safely ignore this email.
          </p>
        </div>
      `,
      text: `
Reset Your Password

We received a request to reset your password.

${resetUrl}

This link will expire in 1 hour.

If you didn't request this, you can safely ignore this email.
      `
    })

    if (error) {
      console.error('Failed to send password reset email:', error)
      return { success: false, error }
    }

    return { success: true, messageId: data?.id }
  } catch (error) {
    console.error('Error sending password reset email:', error)
    return { success: false, error }
  }
}

/**
 * Send magic link email
 */
export async function sendMagicLinkEmail(
  to: string,
  magicLinkUrl: string
) {
  try {
    const { data, error } = await resend.emails.send({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to: [to],
      subject: 'Your magic link - Gig Diary',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Sign in to Gig Diary</h2>
          
          <p>Click the button below to sign in instantly:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${magicLinkUrl}" 
               style="background-color: #0070f3; color: white; padding: 12px 24px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;">
              Sign In
            </a>
          </div>
          
          <p>Or copy and paste this URL:</p>
          <p style="word-break: break-all; color: #666;">${magicLinkUrl}</p>
          
          <p>This link will expire in 1 hour.</p>
          
          <p style="color: #999;">
            If you didn't request this, you can safely ignore this email.
          </p>
        </div>
      `,
      text: `
Sign in to Gig Diary

Click the link below to sign in instantly:

${magicLinkUrl}

This link will expire in 1 hour.

If you didn't request this, you can safely ignore this email.
      `
    })

    if (error) {
      console.error('Failed to send magic link email:', error)
      return { success: false, error }
    }

    return { success: true, messageId: data?.id }
  } catch (error) {
    console.error('Error sending magic link email:', error)
    return { success: false, error }
  }
}
