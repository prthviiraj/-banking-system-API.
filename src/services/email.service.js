require('dotenv').config();
const nodemailer = require('nodemailer');

// transporter connect to SMTP servers and send emails on behalf of the user
// SMTP servers are responsible for sending and receiving emails. They act as a mail transfer agent (MTA) that routes emails to their intended recipients. When you send an email, it goes through your email client to the SMTP server, which then forwards it to the recipient's email server. The recipient's email server then delivers the email to their inbox.
// In this code, we are using the nodemailer package to create a transporter object that connects to the Gmail SMTP server using OAuth2 authentication.
// all this information is required to authenticate the transporter and allow it to send emails on behalf of the user.
const transporter = nodemailer.createTransport({ 
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration ie 
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});

// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    // sendMail method is used to send an email using the transporter object, we pass the email details such as the recipient's email address, subject, text, and html content of the email as parameters to the sendMail method. The sendMail method returns a promise that resolves with information about the sent email, such as the message ID and a preview URL for testing purposes.
    const info = await transporter.sendMail({
      from: `"banking-system" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

async function sendRegisterationEmail(userEmail, name){
  const subject = "Welcome to Banking System!";
  const text = `Dear ${name},\n\nThank you for registering with our banking system. We're excited to have you on board!\n\nBest regards,\nThe Banking System Team`;
  const html = `<p>Dear ${name},</p><p>Thank you for registering with our banking system. We're excited to have you on board!</p><p>Best regards,<br>The Banking System Team</p>`;
  
  await sendEmail(userEmail, subject, text, html); // Call the sendEmail function to send the registration email to the user. We pass the user's email address, the subject of the email, the plain text content, and the HTML content as parameters to the sendEmail function.
}

async function sendtransactionEmail(userEmail, name, amount, toAccount){
  const subject = "Transaction successfull";
  const text =  `Hello ${name},\n\nYour transaction of $${amount} to account ${toAccount} was successful.\n\nBest regards,\nThe Backend Ledger Team`; 
  const html =  `<p>Hello ${name},</p><p>Your transaction of $${amount} to account ${toAccount} was successful.</p><p>Best regards,<br>The Backend Ledger Team</p>`;

  await sendEmail(userEmail, subject, text, html);
}

async function sendTransactionFailureEmail(userEmail, name, amount, toAccount) {
    const subject = 'Transaction Failed';
    const text = `Hello ${name},\n\nWe regret to inform you that your transaction of $${amount} to account ${toAccount} has failed. Please try again later.\n\nBest regards,\nThe Backend Ledger Team`;
    const html = `<p>Hello ${name},</p><p>We regret to inform you that your transaction of $${amount} to account ${toAccount} has failed. Please try again later.</p><p>Best regards,<br>The Backend Ledger Team</p>`;

    await sendEmail(userEmail, subject, text, html);
}

module.exports = { 
  sendRegisterationEmail,
  sendtransactionEmail,
  sendTransactionFailureEmail
};