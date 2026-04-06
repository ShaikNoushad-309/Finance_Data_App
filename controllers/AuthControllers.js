import User from "../models/User.js";
import {generateToken} from "../services/generateToken.js";
import {sendWelcomeEmail,
        sendVerificationOTP,
        sendPassResetOTP,
        sendPassResetInfo} from "../services/emailServices.js";

export const register = async (req,res)=>{
    try{
    const {name,email,password,role} = req.body;
    console.log("Got post req at register");
    console.log("Req.body: ",req.body);
    if(!name || !email || !password || !role){
        return res.status(400).json({success:false,message:"Please enter all the fields"});
    }
        const existingUser = await User.findOne({email:email});
        if(existingUser){
            return res.status(400).json({success:false,message:"User already exists"});
        }
        const user = await User.create({name,email,password,role:role.toLowerCase()});
        const token = generateToken(res,user._id);

        res.cookie("token",token,{
            httpOnly:true,
            maxAge:7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
        });

        await sendWelcomeEmail(user);

        return  res.status(200).json({success:true,message:"User registered successfully"});
    }catch(err){
        return res.status(400).json({success:false,message:`Error while registering: ${err.message}`});
    }
}

export const login = async (req,res)=>{
    try{
         const {email,password} = req.body;
         console.log("Got post req at login");
         console.log("Req.body: ",req.body);

           if(!email || !password){
              return res.status(400).json({success:false,message:"Please enter all the fields"});
           }
        const existingUser = await User.findOne({email:email}).select("+password");
        console.log("Existing User: ",existingUser);
        if(!existingUser) {
            return res.status(400).json({success: false, message: "User not found,please register first"});
        }
        if(password !== existingUser.password){
            return res.status(400).json({success:false,message:"Invalid password"});
        }
        if(!existingUser.isActive || existingUser.deletedAt !== null){
            return (
                !existingUser.isActive ? (res.status(400).json({success:false,message:"Account is not active, please contact admin"}))
                :  res.status(400).json({success:false,message:"Account is deleted, please contact admin"})
            )
        }

        const token = generateToken(res,existingUser._id);

        res.cookie("token",token,{
            httpOnly:true,
            maxAge:7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
        });

        return  res.status(200).json({success:true,message:"Login Successful"});
    }catch(err){
        return res.status(400).json({success:false,message:`Error while logging in: ${err.message}`});
    }
}

export const logout = async (req,res)=>{
    console.log("Got post req at logout");
    try{
        res.clearCookie("token");
        return res.status(200).json({success:true,message:"Logout Successful"});
    }
    catch(err){
        return res.status(400).json({success:false,message:`Error while logging Out: ${err.message}`});
    }
}

// ====  I am assuming that the VerifyEmail and all below functions will only be called if the user is logged in
export const sentVerificationOTP = async (req,res)=>{
    console.log("Got post req at sentVerificationOTP");
    console.log("User: ",req.user);
    try{
    const {userId} = req.user;
        console.log("User id in sentVerificationOTP: ",userId);
    const user = await User.findById(userId);
        console.log("User in sentVerificationOTP: ",user);

    // const user = User.findById(req.user.userId);

    if(!user){
        return res.status(400).json({success:false,message:"User not found"});
    }
    if(user.isEmailVerified){
       return res.status(400).json({success:false,message:"Email already verified"});
    }
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    user.verificationOTP = otp;
    user.verificationOTPExpiry = (Date.now() + 24 * 60 * 60 *1000);
    await sendVerificationOTP(user.email,otp);
    user.save();
    res.status(200).json({success:true,message:"Email verification OTP sent to mail successfully"});
    }catch(err){
        return res.status(400).json({success:false,message:`Error while sending OTP from Auth Controller: ${err.message}`});
    }
}

export const verifyEmail = async (req,res)=>{
    try{
        console.log("Got post req at verifyEmail");
        const {userId} = req.user;
        const {otp} = req.body;

        console.log("User id in verifyEmail: ",userId);
        console.log("OTP in verifyEmail: ",otp);

        const user = await User.findById(userId);
        if(!user){
            return res.status(400).json({success:false,message:"User not found"});
        }
        if(otp !== user.verificationOTP){
            return res.status(400).json({success:false,message:"Invalid OTP,verify again "});
        }
        if(Date.now() > user.verificationOTPExpiry){
            return res.status(400).json({success:false,message:"OTP expired, please request a new OTP"});
        }

        user.isEmailVerified = true;
        user.verificationOTP = 0;
        user.verificationOTPExpiry = 0;
        user.save();
        return res.status(200).json({success:true,message:"Email verified successfully"});
    }
    catch(err){
        return res.status(400).json({success:false,message:`Error while logging Out: ${err.message}`});
    }
}

export const isAuthenticated = async (req,res)=>{
    console.log("Got get req at isAuthenticated");
    try{
        return res.json({success:true,message:"User is authenticated"});
    }catch (err){
        return  res.json({success:false,message:`Error while verifying email: ${err.message}`})
    }
}

export const sentResetOTP = async (req,res)=>{
    try {
        console.log("Got post req at sentResetOTP to change password");
        console.log("Req.body: ",req.body);
        const {email} = req.body;
        console.log("Email in req.body()",email);
        const user = await User.findOne({email});
        console.log("User in sentResetOTP",user);
        console.log("Email in sentResetOTP",user.email);
        if (!user) {
            return res.status(400).json({success: false, message: "User not found"});
        }

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        user.resetPasswordOTP = otp;
        user.resetPasswordOTPExpiry = (Date.now() + 10 * 60 * 1000);
        await sendPassResetOTP(user.email, otp);
        user.save();
        res.status(200).json({success: true, message: "Password reset OTP sent to mail successfully"});
    }catch(err){
        return res.status(400).json({success:false,message:`Error while sending OTP: ${err.message}`});
    }
}

export const resetPassword = async (req,res)=>{
    console.log("Got post req at changePassword");
    try {
        const { otp, newPassword} = req.body;
        const {userId} = req.user;
        if (!otp || !newPassword) {
            return res.status(400).json({success: false, message: "Please enter all the fields"});
        }
        const user = await User.findById(userId);
        if (!user) {
            return res.status(400).json({success: false, message: "User not found"});
        }
        if (user.resetPasswordOTP !== otp || user.resetPasswordOTP === 0) {
            return res.status(400).json({success: false, message: "Invalid OTP,verify and try again"});
        }
        if (Date.now() >  new Date(user.resetPasswordOTPExpiry).getTime()) {
            return res.status(400).json({success: false, message: "OTP expired, please request a new OTP"});
        }

        //  OTP matched as well as not expired, now we have to change the password to new password
        user.password = newPassword;
        user.resetPasswordOTP = 0;
        user.resetPasswordOTPExpiry = 0;
        await sendPassResetInfo(user);
        user.save();
        res.status(200).json({success: true, message: "Password changed successfully"});
    }catch(err){
        return res.status(400).json({success:false,message:`Error while changing password: ${err.message}`});
    }
}



