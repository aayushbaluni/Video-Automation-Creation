#!/usr/bin/env tsx
/**
 * Email Service Test Script
 * 
 * Tests SMTP configuration and email sending functionality.
 * 
 * Usage:
 *   npx tsx src/scripts/test-email.ts
 *   npx tsx src/scripts/test-email.ts --to your@email.com
 *   npx tsx src/scripts/test-email.ts --type verification
 *   npx tsx src/scripts/test-email.ts --type reset
 *   npx tsx src/scripts/test-email.ts --type custom --subject "Test" --body "Hello!"
 */

import { config as dotenvConfig } from 'dotenv';
dotenvConfig();

import nodemailer from 'nodemailer';
import chalk from 'chalk';

// Parse command line arguments
const args = process.argv.slice(2);
const getArg = (name: string): string | undefined => {
  const index = args.indexOf(`--${name}`);
  return index !== -1 ? args[index + 1] : undefined;
};

const targetEmail = getArg('to') || process.env['SMTP_USER'] || 'test@example.com';
const emailType = getArg('type') || 'basic';
const customSubject = getArg('subject');
const customBody = getArg('body');

// Configuration
const smtpConfig = {
  host: process.env['SMTP_HOST'],
  port: parseInt(process.env['SMTP_PORT'] || '587', 10),
  secure: process.env['SMTP_SECURE'] === 'true',
  user: process.env['SMTP_USER'],
  pass: process.env['SMTP_PASS'],
  from: process.env['EMAIL_FROM'] || 'Video Automation <noreply@example.com>',
};

const appUrl = process.env['APP_URL'] || 'http://localhost:3000';

console.log(chalk.cyan('\n═══════════════════════════════════════════'));
console.log(chalk.cyan('       📧 Email Service Test Script'));
console.log(chalk.cyan('═══════════════════════════════════════════\n'));

// Step 1: Check configuration
console.log(chalk.yellow('Step 1: Checking SMTP Configuration...\n'));

const configStatus = {
  host: smtpConfig.host ? chalk.green('✓') : chalk.red('✗'),
  port: smtpConfig.port ? chalk.green('✓') : chalk.red('✗'),
  user: smtpConfig.user ? chalk.green('✓') : chalk.red('✗'),
  pass: smtpConfig.pass ? chalk.green('✓') : chalk.red('✗'),
  from: smtpConfig.from ? chalk.green('✓') : chalk.red('✗'),
};

console.log(`  ${configStatus.host} SMTP_HOST: ${smtpConfig.host || chalk.red('Not set')}`);
console.log(`  ${configStatus.port} SMTP_PORT: ${smtpConfig.port}`);
console.log(`  ${chalk.green('✓')} SMTP_SECURE: ${smtpConfig.secure}`);
console.log(`  ${configStatus.user} SMTP_USER: ${smtpConfig.user ? smtpConfig.user.substring(0, 5) + '***' : chalk.red('Not set')}`);
console.log(`  ${configStatus.pass} SMTP_PASS: ${smtpConfig.pass ? '***' + smtpConfig.pass.slice(-4) : chalk.red('Not set')}`);
console.log(`  ${configStatus.from} EMAIL_FROM: ${smtpConfig.from}`);
console.log(`  ${chalk.green('✓')} APP_URL: ${appUrl}`);

// Check if all required config is present
const missingConfig = [];
if (!smtpConfig.host) missingConfig.push('SMTP_HOST');
if (!smtpConfig.user) missingConfig.push('SMTP_USER');
if (!smtpConfig.pass) missingConfig.push('SMTP_PASS');

if (missingConfig.length > 0) {
  console.log(chalk.red(`\n❌ Missing required configuration: ${missingConfig.join(', ')}`));
  console.log(chalk.yellow('\nTo configure SMTP, add these to your .env file:\n'));
  console.log(chalk.gray(`  SMTP_HOST=smtp.gmail.com`));
  console.log(chalk.gray(`  SMTP_PORT=587`));
  console.log(chalk.gray(`  SMTP_SECURE=false`));
  console.log(chalk.gray(`  SMTP_USER=your-email@gmail.com`));
  console.log(chalk.gray(`  SMTP_PASS=your-app-password`));
  console.log(chalk.gray(`  EMAIL_FROM=Your App <noreply@yourdomain.com>`));
  console.log(chalk.yellow('\nFor Gmail, use an App Password (not your regular password):'));
  console.log(chalk.gray('  https://support.google.com/accounts/answer/185833\n'));
  process.exit(1);
}

// Step 2: Create transporter and verify connection
console.log(chalk.yellow('\nStep 2: Testing SMTP Connection...\n'));

const transporter = nodemailer.createTransport({
  host: smtpConfig.host,
  port: smtpConfig.port,
  secure: smtpConfig.secure,
  auth: {
    user: smtpConfig.user,
    pass: smtpConfig.pass,
  },
});

async function testConnection(): Promise<boolean> {
  try {
    await transporter.verify();
    console.log(chalk.green('  ✓ SMTP connection verified successfully!\n'));
    return true;
  } catch (error: any) {
    console.log(chalk.red('  ✗ SMTP connection failed!\n'));
    console.log(chalk.red(`  Error: ${error.message}\n`));
    
    // Provide helpful hints based on common errors
    if (error.message.includes('ECONNREFUSED')) {
      console.log(chalk.yellow('  Hint: Check if SMTP_HOST and SMTP_PORT are correct.'));
    } else if (error.message.includes('authentication')) {
      console.log(chalk.yellow('  Hint: Check your SMTP_USER and SMTP_PASS credentials.'));
      console.log(chalk.yellow('  For Gmail, make sure you\'re using an App Password.'));
    } else if (error.message.includes('ETIMEDOUT')) {
      console.log(chalk.yellow('  Hint: Connection timed out. Check your firewall settings.'));
    }
    
    return false;
  }
}

// Email templates
function getVerificationEmail(token: string): { subject: string; html: string; text: string } {
  const verifyUrl = `${appUrl}/verify-email?token=${token}`;
  
  return {
    subject: 'Verify Your Email - Video Automation',
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verify Your Email</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 28px;">🎬 Video Automation</h1>
  </div>
  
  <div style="background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
    <h2 style="color: #1f2937; margin-top: 0;">Verify Your Email Address</h2>
    
    <p>Thanks for signing up! Please click the button below to verify your email address:</p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="${verifyUrl}" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 14px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
        Verify Email Address
      </a>
    </div>
    
    <p style="color: #6b7280; font-size: 14px;">Or copy and paste this link in your browser:</p>
    <p style="background: #e5e7eb; padding: 10px; border-radius: 5px; word-break: break-all; font-size: 12px;">
      ${verifyUrl}
    </p>
    
    <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
      This link will expire in 24 hours. If you didn't create an account, you can safely ignore this email.
    </p>
  </div>
  
  <div style="text-align: center; padding: 20px; color: #9ca3af; font-size: 12px;">
    <p>© 2026 Video Automation. All rights reserved.</p>
  </div>
</body>
</html>
    `,
    text: `
Verify Your Email Address

Thanks for signing up for Video Automation!

Please verify your email by visiting this link:
${verifyUrl}

This link will expire in 24 hours.

If you didn't create an account, you can safely ignore this email.

© 2026 Video Automation
    `.trim(),
  };
}

function getPasswordResetEmail(token: string): { subject: string; html: string; text: string } {
  const resetUrl = `${appUrl}/reset-password?token=${token}`;
  
  return {
    subject: 'Reset Your Password - Video Automation',
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your Password</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 28px;">🔐 Password Reset</h1>
  </div>
  
  <div style="background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
    <h2 style="color: #1f2937; margin-top: 0;">Reset Your Password</h2>
    
    <p>We received a request to reset your password. Click the button below to create a new password:</p>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="${resetUrl}" style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 14px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
        Reset Password
      </a>
    </div>
    
    <p style="color: #6b7280; font-size: 14px;">Or copy and paste this link in your browser:</p>
    <p style="background: #e5e7eb; padding: 10px; border-radius: 5px; word-break: break-all; font-size: 12px;">
      ${resetUrl}
    </p>
    
    <div style="background: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 15px; margin-top: 20px;">
      <p style="color: #92400e; margin: 0; font-size: 14px;">
        ⚠️ This link will expire in 1 hour. If you didn't request a password reset, please ignore this email or contact support if you have concerns.
      </p>
    </div>
  </div>
  
  <div style="text-align: center; padding: 20px; color: #9ca3af; font-size: 12px;">
    <p>© 2026 Video Automation. All rights reserved.</p>
  </div>
</body>
</html>
    `,
    text: `
Reset Your Password

We received a request to reset your password for Video Automation.

Reset your password by visiting this link:
${resetUrl}

This link will expire in 1 hour.

If you didn't request a password reset, please ignore this email.

© 2026 Video Automation
    `.trim(),
  };
}

function getBasicTestEmail(): { subject: string; html: string; text: string } {
  return {
    subject: '✅ Email Test Successful - Video Automation',
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Email Test</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 28px;">✅ Test Successful!</h1>
  </div>
  
  <div style="background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
    <h2 style="color: #1f2937; margin-top: 0;">Your Email Configuration is Working!</h2>
    
    <p>Congratulations! This test email confirms that your SMTP configuration is correctly set up.</p>
    
    <div style="background: #d1fae5; border: 1px solid #10b981; border-radius: 8px; padding: 15px; margin: 20px 0;">
      <h3 style="color: #065f46; margin: 0 0 10px 0;">Configuration Details:</h3>
      <ul style="color: #065f46; margin: 0; padding-left: 20px;">
        <li>SMTP Host: ${smtpConfig.host}</li>
        <li>SMTP Port: ${smtpConfig.port}</li>
        <li>Secure: ${smtpConfig.secure}</li>
        <li>From: ${smtpConfig.from}</li>
        <li>Test Time: ${new Date().toISOString()}</li>
      </ul>
    </div>
    
    <p>You can now use the following email features:</p>
    <ul>
      <li>✉️ User registration verification emails</li>
      <li>🔐 Password reset emails</li>
      <li>📊 Usage report emails</li>
    </ul>
  </div>
  
  <div style="text-align: center; padding: 20px; color: #9ca3af; font-size: 12px;">
    <p>© 2026 Video Automation. All rights reserved.</p>
  </div>
</body>
</html>
    `,
    text: `
✅ Email Test Successful!

Your email configuration is working correctly.

Configuration Details:
- SMTP Host: ${smtpConfig.host}
- SMTP Port: ${smtpConfig.port}
- Secure: ${smtpConfig.secure}
- From: ${smtpConfig.from}
- Test Time: ${new Date().toISOString()}

You can now use email features like:
- User registration verification
- Password reset emails
- Usage report emails

© 2026 Video Automation
    `.trim(),
  };
}

async function sendTestEmail(): Promise<void> {
  console.log(chalk.yellow('Step 3: Sending Test Email...\n'));
  console.log(`  Target email: ${chalk.cyan(targetEmail)}`);
  console.log(`  Email type: ${chalk.cyan(emailType)}\n`);
  
  let emailContent: { subject: string; html: string; text: string };
  
  switch (emailType) {
    case 'verification':
      console.log(chalk.gray('  Generating verification email template...\n'));
      emailContent = getVerificationEmail('test_verification_token_12345');
      break;
    
    case 'reset':
      console.log(chalk.gray('  Generating password reset email template...\n'));
      emailContent = getPasswordResetEmail('test_reset_token_67890');
      break;
    
    case 'custom':
      if (!customSubject || !customBody) {
        console.log(chalk.red('  ✗ Custom email requires --subject and --body arguments\n'));
        console.log(chalk.gray('  Example: npx tsx src/scripts/test-email.ts --type custom --subject "Hello" --body "World"\n'));
        process.exit(1);
      }
      emailContent = {
        subject: customSubject,
        html: `<html><body><p>${customBody}</p></body></html>`,
        text: customBody,
      };
      break;
    
    case 'basic':
    default:
      console.log(chalk.gray('  Generating basic test email...\n'));
      emailContent = getBasicTestEmail();
  }
  
  try {
    const info = await transporter.sendMail({
      from: smtpConfig.from,
      to: targetEmail,
      subject: emailContent.subject,
      text: emailContent.text,
      html: emailContent.html,
    });
    
    console.log(chalk.green('  ✓ Email sent successfully!\n'));
    console.log(`  Message ID: ${chalk.cyan(info.messageId)}`);
    console.log(`  Response: ${chalk.gray(info.response)}`);
    
    if (info.accepted.length > 0) {
      console.log(`  Accepted: ${chalk.green(info.accepted.join(', '))}`);
    }
    if (info.rejected.length > 0) {
      console.log(`  Rejected: ${chalk.red(info.rejected.join(', '))}`);
    }
    
    console.log(chalk.green('\n═══════════════════════════════════════════'));
    console.log(chalk.green('       ✅ All Tests Passed Successfully!'));
    console.log(chalk.green('═══════════════════════════════════════════\n'));
    
    console.log(chalk.cyan('Next steps:'));
    console.log(chalk.gray('  1. Check your inbox for the test email'));
    console.log(chalk.gray('  2. If not in inbox, check spam/junk folder'));
    console.log(chalk.gray('  3. Start the API server: npm run dev:api'));
    console.log(chalk.gray('  4. Register a user to test the full flow\n'));
    
  } catch (error: any) {
    console.log(chalk.red('  ✗ Failed to send email!\n'));
    console.log(chalk.red(`  Error: ${error.message}\n`));
    
    if (error.message.includes('Invalid login')) {
      console.log(chalk.yellow('  Hint: Your SMTP credentials are incorrect.'));
    } else if (error.message.includes('recipient')) {
      console.log(chalk.yellow('  Hint: The recipient email address may be invalid.'));
    }
    
    process.exit(1);
  }
}

// Main execution
async function main(): Promise<void> {
  const connectionOk = await testConnection();
  
  if (!connectionOk) {
    console.log(chalk.red('\n❌ Cannot proceed without SMTP connection.\n'));
    process.exit(1);
  }
  
  await sendTestEmail();
}

main().catch((error) => {
  console.error(chalk.red('\n❌ Unexpected error:'), error);
  process.exit(1);
});

