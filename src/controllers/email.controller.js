
const { sendEmail } = require('../services/email.service');

async function sendEmailController(req, res) {

    try {
        const { to, subject, message } = req.body;

        if (!to || !subject || !message) {
            return res.status(400).json({
                message: 'Please provide to, subject and message'
            });
        }

        const result = await sendEmail(
            to,
            subject,
            `<h2>${message}</h2>`
        );

        return res.status(200).json({
            message: 'Email sent successfully',
            emailId: result.id
        });

    } catch (error) {

        console.error('Email sending error:', error);

        return res.status(500).json({
            message: 'Failed to send email',
            error: error.message
        });
    }
}

module.exports = { sendEmailController };
