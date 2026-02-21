require("dotenv").config();
const sendEmail = require("./src/utils/sendEmail");

(async () => {
  await sendEmail({
    to: "lumbrinitin@gmail.com",
    subject: "Zeweux Test Email",
    text: "Sengrid kaam kar rha hai bhai ab isko implement kar 🚀",
    html: "<h1>SendGrid is working 🚀</h1>",
  });

  console.log("Email sent successfully");
})();