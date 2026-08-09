"""
Sends password reset emails via SMTP (works with a free Gmail account +
an "app password" -- no paid email service needed).

Required environment variables (set these on Render/Cloud Run, not needed
for local dev unless you want to actually test email sending):
  SMTP_USER      -- your Gmail address, e.g. yourapp@gmail.com
  SMTP_PASSWORD  -- a Gmail "App Password" (NOT your normal Gmail password)
  FRONTEND_URL   -- your live frontend URL, e.g. https://your-site.netlify.app
                    (used to build the reset link in the email)

How to get a Gmail App Password:
  1. Turn on 2-Step Verification on the Gmail account: myaccount.google.com/security
  2. Go to myaccount.google.com/apppasswords
  3. Create an app password for "Mail" -> copy the 16-character code
  4. Use that code as SMTP_PASSWORD (not your real Gmail login password)
"""
import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart


def send_reset_email(to_email: str, reset_token: str) -> bool:
    smtp_user = os.environ.get("SMTP_USER")
    smtp_password = os.environ.get("SMTP_PASSWORD")
    frontend_url = os.environ.get("FRONTEND_URL", "http://localhost:5173")

    if not smtp_user or not smtp_password:
        # Email isn't configured -- fail loudly in logs so it's easy to notice,
        # but don't crash the request.
        print("WARNING: SMTP_USER/SMTP_PASSWORD not set -- reset email not sent.")
        return False

    reset_link = f"{frontend_url}/reset-password?token={reset_token}"

    msg = MIMEMultipart("alternative")
    msg["Subject"] = "Reset your SpendWise AI password"
    msg["From"] = smtp_user
    msg["To"] = to_email

    text = f"""Hi,

We received a request to reset your SpendWise AI password.

Click this link to set a new password (valid for 1 hour):
{reset_link}

If you didn't request this, you can safely ignore this email.
"""
    html = f"""
    <div style="font-family: sans-serif; max-width: 480px; margin: auto;">
      <h2 style="color:#1f6f54;">SpendWise AI</h2>
      <p>We received a request to reset your password.</p>
      <p>
        <a href="{reset_link}"
           style="background:#1f6f54; color:white; padding:10px 20px;
                  text-decoration:none; border-radius:8px; display:inline-block;">
          Reset Password
        </a>
      </p>
      <p style="color:#666; font-size:13px;">This link is valid for 1 hour. If you didn't request this, you can ignore this email.</p>
    </div>
    """

    msg.attach(MIMEText(text, "plain"))
    msg.attach(MIMEText(html, "html"))

    try:
        with smtplib.SMTP("smtp.gmail.com", 587) as server:
            server.starttls()
            server.login(smtp_user, smtp_password)
            server.sendmail(smtp_user, to_email, msg.as_string())
        return True
    except Exception as e:
        print(f"ERROR sending reset email: {e}")
        return False
