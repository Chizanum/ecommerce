import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: parseInt(process.env.SMTP_PORT || '587') === 465,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

console.log('--- Email Configuration Test ---');
console.log('Host:', process.env.SMTP_HOST || 'smtp.gmail.com');
console.log('User:', process.env.SMTP_USER);
console.log('--- Testing Connection ... ---');

transporter.verify(function (error, success) {
    if (error) {
        console.error('❌ Connection failed:', error.message);
        if (error.message.includes('Invalid login') && process.env.SMTP_HOST?.includes('gmail')) {
            console.log('\n💡 TIP: For Gmail, you MUST use an "App Password", not your regular account password.');
        }
    } else {
        console.log('✅ Server is ready to take our messages');

        // Try sending a real test email
        const mailOptions = {
            from: `"Test" <${process.env.SMTP_USER}>`,
            to: process.env.ADMIN_EMAIL || process.env.SMTP_USER,
            subject: "Verification Test Email",
            text: "If you see this, Nodemailer is working correctly!",
        };

        transporter.sendMail(mailOptions, (err, info) => {
            if (err) {
                console.error('❌ Failed to send test email:', err.message);
            } else {
                console.log('✅ Test email sent successfully! Message ID:', info.messageId);
            }
            process.exit(0);
        });
    }
});
