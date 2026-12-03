export const welcomeEmailTemplate = (name: string) => {
    return `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h1 style="color: #4CAF50;">Welcome to Our Platform, ${name}!</h1>
        <p>Thank you for registering with us. We're excited to have you on board!</p>
        <p>To get started, please verify your email address by clicking the link below:</p>
        <a href="https://your-platform.com/verify-email" style="display: inline-block; padding: 10px 20px; background-color: #4CAF50; color: #fff; text-decoration: none; border-radius: 5px;">Verify Email</a>
        <p>If you did not create an account, please ignore this email.</p>
        <p>Best regards,<br/>The Team</p>
    </div>
    `;
}