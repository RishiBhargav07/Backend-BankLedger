
const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendEmail(to, subject, html) {

    const { data, error } = await resend.emails.send({
        from: 'Acme <onboarding@resend.dev>',
        to: [to],
        subject: subject,
        html: html
    });

    if (error) {
        throw new Error(error.message);
    }

    return data;
}

async function sendRegistrationEmail(to, username) {
    const subject = 'Welcome to Our Service!';
    const html = `<h1>Welcome, ${username}!</h1><p>Thank you for registering with our service.</p>`;
    return sendEmail(to, subject, html);
}

async function sendTransactionEmail(userEmail, name, amount, toAccount){
    const subject = 'Transaction Successful';
    const html = `<h1>Transaction Successful</h1><p>Dear ${name}, your transaction of $${amount} to account ${toAccount} has been completed successfully.</p>`;
    const text = `Dear ${name}, your transaction of $${amount} to account ${toAccount} has been completed successfully.`;
    return sendEmail(userEmail, subject, html, text);
}

async function sendTransactionFailureEmail(userEmail, name, amount, toAccount){
    const subject = 'Transaction Failed';
    const html = `<h1>Transaction Failed</h1><p>Dear ${name}, your transaction of $${amount} to account ${toAccount} has failed. Please try again.</p>`;
    const text = `Dear ${name}, your transaction of $${amount} to account ${toAccount} has failed. Please try again.`;
    return sendEmail(userEmail, subject, html, text);
}


module.exports = { sendEmail, sendRegistrationEmail, sendTransactionEmail, sendTransactionFailureEmail };
