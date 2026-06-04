import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

export async function sendMatchEmail(
  toEmail: string,
  toFirstName: string,
  matchFirstName: string,
  matchContactEmail: string,
  matchPhone: string | null
) {
  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: toEmail,
    subject: '🂡 You have a new Bridge Partner match!',
    text: `Hi ${toFirstName},

Great news — you and ${matchFirstName} have both expressed interest in each other on Bridge Partner Finder!

Here are ${matchFirstName}'s contact details:
- Email: ${matchContactEmail}
- Phone: ${matchPhone || 'Not provided'}

Why not reach out and arrange a game?

Good luck at the table,
The Bridge Partner Finder Team`,
  })
}
