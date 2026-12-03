import "server-only";
import mailer from "nodemailer";

const transporter = mailer.createTransport({
  host: process.env.STMP_HOST,
  port: process.env.STMP_PORT ? Number(process.env.STMP_PORT) : 587,
  secure: false,
  auth: {
    user: process.env.STMP_USER,
    pass: process.env.STMP_PASSWORD,
  },
});

export const sendMail = async (to: string, subject: string, html: string) => {
  await transporter.sendMail({
    from: process.env.STMP_USER,
    to,
    subject,
    html,
  });
};
