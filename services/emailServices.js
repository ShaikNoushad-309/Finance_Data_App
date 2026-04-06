import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

export const transporter = nodemailer.createTransport({
    host: "smtp-relay.brevo.com",
    port: 465,
    secure: true, // true for 465, false for 587
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PSWD,
    },
});

export const sendWelcomeEmail = async (user)=>{
    console.log("Sending welcome email upon registration");
    await transporter.sendMail({
        from:process.env.SENDER_EMAIL,
        to:user.email,
        subject:"Welcome to Finance Data Management App",
        html:`<h2>Welcome to the Finance Data Management App. Your account has been created with email id: ${user.email}</h2>`
    });
}

export const sendPassResetOTP = async (recipient,otp)=>{
    console.log("Sending password reset otp");

    transporter.verify((error, success) => {
        if (error) {
            console.log('❌ Brevo SMTP Error:', error);
        } else {
            console.log('✅ Brevo SMTP is ready');
        }
    });
    console.log("Recipient: ",recipient," OTP: ",otp,"");
    await transporter.sendMail({
        from:process.env.SENDER_EMAIL,
        to:recipient,
        subject:"OTP for password reset",
        html:`<h1>Hello User, greeting from Finance Data Management App</h1>
             <h2>The below is the otp to reset your password: ${otp}</h2>
             <h3>The otp will expire in 10 minutes</h3>
             <p>If you did not request this, ignore this email.</p>`
    });
}

export const sendVerificationOTP = async (recipient,otp)=>{
    console.log("Sending verification otp");

    transporter.verify((error, success) => {
        if (error) {
            console.log('❌ Brevo SMTP Error:', error);
        } else {
            console.log('✅ Brevo SMTP is ready');
        }
    });
    console.log("Recipient: ",recipient," OTP: ",otp,"");
    try {
        await transporter.sendMail({
            from: process.env.SENDER_EMAIL,
            to: recipient,
            subject: "OTP for Email Verification",
            html: `<h1>Hello User, greeting from Finance Data Management App</h1>
              <h2>The below is the otp to verify your email: ${otp}</h2>
                <h3>The otp will expire in 24 hours.</h3>
             <p>If you did not request this, ignore this email.</p> `
        });
    }catch(err){
        console.log("Error while sending verification otp in email services: ",err);
    }
}

export const sendPassResetInfo = async (user)=>{
    await transporter.sendMail({
        from:process.env.SENDER_EMAIL,
        to:user.email,
        subject:"Password reset Success",
        html:`<h1>Hello User, greeting from Finance Data Management App</h1>
              <h2>You have successfully changed your password.</h2>
             <p>If you did not request this, ignore this email.</p> `
    });
}


