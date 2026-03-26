import nodemailer from "nodemailer";

// Using process.env directly since it's already loaded in server.js
const sendEmail = async (to, subject, html, mock = false) => {
  if (mock || process.env.NODE_ENV === "test") {
    console.log("📧 MOCK EMAIL SENT");
    console.log(`To: ${to} | Subject: ${subject}`);
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      host: "smtp.gmail.com",
      port: 587,
      secure: false, // Use TLS
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS // Your App Password
      }
    });

    const info = await transporter.sendMail({
      from: `"Eventify" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    });

    console.log("✅ Email sent: %s", info.messageId);
    return info;
  } catch (error) {
    console.error("❌ Email Error:", error.message);
    // We don't want to crash the whole app if an email fails
    // but we should throw it so the controller can handle it
    throw new Error("Could not send email notification.");
  }
};

export default sendEmail;