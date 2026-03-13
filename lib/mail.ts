import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST,
  port: parseInt(process.env.EMAIL_SERVER_PORT || "587"),
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
});

export const sendVerificationEmail = async (email: string, token: string) => {
  const confirmLink = `${process.env.NEXTAUTH_URL}/verify-email?token=${token}`;

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "Verify your account - Inventory Manager",
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background-color: #fbf8f8; border-radius: 2rem;">
        <div style="background-color: white; padding: 40px; border-radius: 2rem; border: 4px solid white; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);">
          <h2 style="color: #0c0607; font-weight: 900; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 24px; text-align: center;">Confirm your email</h2>
          <p style="color: #7a6f70; font-size: 16px; line-height: 1.6; margin-bottom: 32px; text-align: center;">Welcome to Inventory Manager! Please click the button below to verify your account and access your dashboard.</p>
          
          <div style="text-align: center; margin-bottom: 32px;">
            <a href="${confirmLink}" style="display: inline-block; background-color: #ae5d67; color: white; padding: 18px 36px; text-decoration: none; border-radius: 16px; font-weight: 900; text-transform: uppercase; font-size: 14px; letter-spacing: 0.2em; box-shadow: 0 10px 15px -3px rgba(174, 93, 103, 0.3);">Verify Account</a>
          </div>

          <div style="padding-top: 32px; border-top: 1px solid #e5dbdb;">
            <p style="color: #7a6f70; font-size: 12px; margin-bottom: 8px;">If the button above doesn't work, copy and paste this link into your browser:</p>
            <p style="color: #ae5d67; font-size: 12px; word-break: break-all; font-weight: bold;">${confirmLink}</p>
          </div>
        </div>
        <p style="color: #7a6f70; font-size: 10px; text-align: center; margin-top: 24px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.2em;">Inventory Manager / Security</p>
      </div>
    `,
  });
};
