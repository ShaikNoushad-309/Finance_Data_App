import {body} from "express-validator";

export const myRegisterValidator = [
    body("name")
        .notEmpty().withMessage("Name is required")
        .isString().withMessage("Name must be a string")
        .trim()
        .isLength({ min: 2, max: 50 }).withMessage("Name must be between 2 and 50 characters"),

    body("email")
        .notEmpty().withMessage("Email is required")
        .isEmail().withMessage("Invalid email format")
        .normalizeEmail(),

    body("password")
        .notEmpty().withMessage("Password is required")
        .isLength({ min: 6 }).withMessage("Password must be at least 6 characters")
        .matches(/[A-Z]/).withMessage("Password must contain at least one uppercase letter")
        .matches(/[0-9]/).withMessage("Password must contain at least one number")
        .matches(/[!@#$%^&*]/).withMessage("Password must contain at least one special character"),

    body("role")
        .notEmpty().withMessage("Role is required")
        .isIn(["user", "admin", "analyst"]).withMessage("Role must be one of: user, admin, analyst"),
]

export const loginValidator = [
    body("email")
        .notEmpty().withMessage("Email is required")
        .isEmail().withMessage("Invalid email format")
        .normalizeEmail(),

    body("password")
        .notEmpty().withMessage("Password is required")
        .isLength({ min: 6 }).withMessage("Password must be at least 6 characters")
        .matches(/[A-Z]/).withMessage("Password must contain at least one uppercase letter")
        .matches(/[0-9]/).withMessage("Password must contain at least one number")
        .matches(/[!@#$%^&*]/).withMessage("Password must contain at least one special character"),
];

export const verifyEmailValidator = [
    body("otp")
        .notEmpty().withMessage("otp is required")
        .isString().withMessage("otp must be a string")
        .trim()
        .isLength({ min: 6, max: 6 }).withMessage("otp must be 6 digits")
        .isNumeric().withMessage("OTP must contain only digits"),
];

export const sentResetOTPValidator = [
    body("email")
        .notEmpty().withMessage("Email is required")
        .isEmail().withMessage("Invalid email format")
        .normalizeEmail(),
]

export const resetPasswordValidator = [
    body("otp")
        .notEmpty().withMessage("otp is required")
        .isString().withMessage("otp must be a string")
        .trim()
        .isLength({ min: 6, max: 6 }).withMessage("otp must be 6 digits")
        .isNumeric().withMessage("OTP must contain only digits"),

    body("newPassword")
        .notEmpty().withMessage("Password is required")
        .isLength({ min: 6 }).withMessage("Password must be at least 6 characters")
        .matches(/[A-Z]/).withMessage("Password must contain at least one uppercase letter")
        .matches(/[0-9]/).withMessage("Password must contain at least one number")
        .matches(/[!@#$%^&*]/).withMessage("Password must contain at least one special character"),
];