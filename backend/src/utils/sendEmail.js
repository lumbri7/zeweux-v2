const sgMail = require("@sendgrid/mail");

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

async function sendEmail({ to, subject, text, html }) {
  try {
    await sgMail.send({
      to,
      from: {
        email: "support@zeweux.com",
        name: "Zeweux",
      },
      subject,
      text,
      html,
    });
  } catch (error) {
    console.error("SendGrid error:", error.response?.body || error.message);
    throw new Error("Email failed");
  }
}

module.exports = sendEmail;