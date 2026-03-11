const nodemailer = require('nodemailer');

const sendEmail = async (to, summaryText) => {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const mailOptions = {
    from: `"Sales Insight Automator" <${process.env.SMTP_USER}>`,
    to: to,
    subject: `AI Sales Summary Report`,
    text: `Here is the AI-generated summary of your recently uploaded sales data:\n\n${summaryText}`,
    html: `<h3>AI Sales Summary Report</h3><br/><p>${summaryText.replace(/\n/g, '<br/>')}</p>`,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: %s', info.messageId);
    return info;
  } catch (error) {
     throw new Error(`Email Delivery Error: ${error.message}`);
  }
};

module.exports = { sendEmail };
