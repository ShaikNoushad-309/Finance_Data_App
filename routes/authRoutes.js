import { Router } from "express";
import {register,login,logout,verifyEmail,
 sentVerificationOTP,sentResetOTP,resetPassword,isAuthenticated} from "../controllers/AuthControllers.js";
import isAuth from "../middlewares/authMiddleware.js";
import {
 myRegisterValidator,
 loginValidator, verifyEmailValidator, sentResetOTPValidator, resetPasswordValidator
} from "../services/AuthValidators.js";
import {validateRequest} from "../middlewares/validateRequest.js";

const router = Router();

router.post("/register",myRegisterValidator,validateRequest, register);
router.post("/login",loginValidator,validateRequest, login);
router.delete("/logout", logout);
router.post("/sent-verification-otp",isAuth, sentVerificationOTP);
router.post("/verify-email", verifyEmailValidator,validateRequest,isAuth,verifyEmail);
router.post("/sent-reset-otp",sentResetOTPValidator,validateRequest,isAuth, sentResetOTP);
router.post("/reset-password",resetPasswordValidator,validateRequest,isAuth, resetPassword);
router.get("/is-auth", isAuth,isAuthenticated);




export default router;