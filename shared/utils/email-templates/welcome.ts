export const welcomeEmailTemplate = (name: string, email: string) => {
  return `
<body style="margin: 0; padding: 0; background-color: #F4F7FB; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0F172A;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F4F7FB; padding: 40px 16px;">
    <tr>
      <td align="center">
        <!-- Main Card Container -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 580px; background-color: #FFFFFF; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(15, 23, 42, 0.06); border: 1px solid #E2E8F0;">
          
          <!-- Dark Navy Header Banner -->
          <tr>
            <td style="background-color: #FFFFFF; padding: 36px 40px; text-align: left;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td>
                    <!-- Brand Wordmark -->
                    <div style="font-size: 26px; font-weight: 800; letter-spacing: 1px; color: #000000; line-height: 1;">
                      <img src="${process.env.BASEURL}/clinio-logo.svg" alt="Clinio Logo" style="width: 32px; height: 32px; vertical-align: middle; margin-right: 8px;">
                    </div>
                  </td>
                  <td align="right" style="vertical-align: middle;">
                    <span style="display: inline-block; background-color: rgba(255,255,255,0.08); color: #E2E8F0; font-size: 11px; font-weight: 600; padding: 6px 12px; border-radius: 20px; border: 1px solid rgba(255,255,255,0.12);">
                      NEW ACCOUNT
                    </span>
                  </td>
                </tr>
              </table>
              <h1 style="margin: 28px 0 8px 0; font-size: 24px; font-weight: 700; color: #FFFFFF; line-height: 1.3;">
                Caring for Your Health,<br>When It Matters Most
              </h1>
              <p style="margin: 0; font-size: 14px; color: #94A3B8; line-height: 1.5;">
                Your Clinio workspace is ready. Streamline appointments, patient records, and clinic operations in one place.
              </p>
            </td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td style="padding: 36px 40px;">
              <p style="margin: 0 0 16px 0; font-size: 16px; font-weight: 600; color: #0F172A;">
                Welcome aboard, ${name}!
              </p>
              <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.6; color: #475569;">
                Thank you for joining <strong>Clinio</strong>. Your account has been created and you can now manage bookings, track appointment statuses, and coordinate with your medical team seamlessly.
              </p>

              <!-- Feature Highlights Box (Matches Dashboard Stat Cards) -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; margin-bottom: 28px;">
                <tr>
                  <td style="padding: 20px 24px;">
                    <div style="font-size: 11px; font-weight: 700; letter-spacing: 1px; color: #1E40AF; text-transform: uppercase; margin-bottom: 12px;">
                      What you can do right away
                    </div>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size: 14px; color: #334155;">
                      <tr>
                        <td style="padding: 6px 0;">
                          <span style="color: #F97316; font-weight: bold; margin-right: 8px;">&#9679;</span> Schedule &amp; filter patient appointments in real time
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 6px 0;">
                          <span style="color: #2563EB; font-weight: bold; margin-right: 8px;">&#9679;</span> Track booked, completed, and cancelled visits at a glance
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 6px 0;">
                          <span style="color: #16A34A; font-weight: bold; margin-right: 8px;">&#9679;</span> Assign doctors and manage daily clinic schedules
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Primary Orange CTA Button -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center">
                    <a href="${process.env.BASEURL}/appointments" style="display: inline-block; background-color: #F97316; color: #FFFFFF; font-size: 14px; font-weight: 700; letter-spacing: 0.8px; text-transform: uppercase; text-decoration: none; padding: 15px 36px; border-radius: 8px;">
                      Go to Dashboard
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 28px 0 0 0; font-size: 13px; line-height: 1.5; color: #64748B; text-align: center;">
                Signed up with <span style="color: #0F172A; font-weight: 600;">${email}</span>. Need assistance? Reply to this email or contact <a href="mailto:${process.env.SUPPORT_EMAIL}" style="color: #2563EB; text-decoration: none;">Contact Support</a>.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #F8FAFC; padding: 20px 40px; border-top: 1px solid #E2E8F0; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #94A3B8;">
                &copy; 2026 Clinio — Clinic &amp; Software. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;
};
