const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};
const get_OTP_HTML = (otp) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <title>OTP Verification</title>
  </head>
  <body style="margin:0; padding:0; background-color:#f4f4f4; font-family:Arial, sans-serif;">
    
    <table align="center" width="100%" cellpadding="0" cellspacing="0" style="padding:20px;">
      <tr>
        <td>
          <table align="center" width="500" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:10px; overflow:hidden; box-shadow:0 4px 10px rgba(0,0,0,0.1);">
            
            <!-- Header -->
            <tr>
              <td style="background:#4CAF50; padding:20px; text-align:center; color:white; font-size:24px; font-weight:bold;">
                Verify Your Account
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding:30px; text-align:center; color:#333;">
                <h2 style="margin-bottom:10px;">Your OTP Code</h2>
                <p style="font-size:16px; margin-bottom:20px;">
                  Use the following One-Time Password to complete your verification.
                </p>

                <!-- OTP Box -->
                <div style="font-size:32px; font-weight:bold; letter-spacing:5px; color:#4CAF50; margin:20px 0;">
                  ${otp}
                </div>

                <p style="font-size:14px; color:#777;">
                  This OTP is valid for 5 minutes. Do not share it with anyone.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background:#f4f4f4; padding:15px; text-align:center; font-size:12px; color:#999;">
                If you didn’t request this, you can safely ignore this email.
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

module.exports = { generateOTP, get_OTP_HTML };
