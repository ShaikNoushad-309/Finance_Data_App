import {body,query,param} from "express-validator";

export const createTransactionValidator = [
    body("amount").notEmpty().isNumeric().isFloat({gt:0}).withMessage("Amount must be a positive number"),
        body("type").trim().isIn(["income","expense"]).withMessage("Type must be either 'income' or 'expense'"),
        // body("date").trim().notEmpty().isISO8601().withMessage("Date must be in ISO 8601 format"),
         body("category").trim().notEmpty().isIn(["sales","purchase","salary","other","maintenance","clientPayments"])
             .withMessage("Category must be either 'sales','purchase','salary','other','maintenance','clientPayments'"),
        body("description").trim().notEmpty().isString().withMessage("Description must be a string")
    ];

export const getTransactionsValidator = [
    query("from")
        .optional()
        .isISO8601({ strict: true, strictSeparator: true })
        .withMessage("'from' must be a valid date (YYYY-MM-DD)")
        .toDate(),

    query("to")
        .optional()
        .isISO8601({ strict: true, strictSeparator: true })
        .withMessage("'to' must be a valid date (YYYY-MM-DD)")
        .toDate()
        .custom((to, { req }) => {
            if (req.query.from && to < new Date(req.query.from)) {
                throw new Error("'to' must be after 'from'");
            }
            return true;
        }),

    query("type")
        .optional()
        .isIn(["income", "expense"])
        .withMessage("'type' must be either 'income' or 'expense'"),

    query("category")
        .optional()
        .isString()
        .withMessage("'category' must be a string")
        .trim()
        .notEmpty()
        .withMessage("'category' cannot be empty")
        .isIn(["sales","purchase","salary","other","maintenance","clientPayments"])
        .withMessage("Category must be either 'sales','purchase','salary','other','maintenance','clientPayments'"),

    query("sort")
        .optional()
        .isString()
        .withMessage("'sort' must be a string")
        .matches(/^-?(createdAt|amount|type|category)$/)
        .withMessage("'sort' must be one of: createdAt, amount, type, category (prefix '-' for descending)"),
    ]

export const updateTransactionValidator = [
    body("amount").optional().notEmpty().isNumeric().isFloat({gt:0}).withMessage("Amount must be a positive number"),
    body("type").optional().trim().isIn(["income","expense"]).withMessage("Type must be either 'income' or 'expense'"),
    body("category").optional().trim().notEmpty().isIn(["sales","purchase","salary","other","maintenance","clientPayments"])
        .withMessage("Category must be either 'sales','purchase','salary','other','maintenance','clientPayments'"),
    body("description").optional().trim().notEmpty().isString().withMessage("Description must be a string"),
    body("Id").trim().notEmpty().isString().withMessage("Id must be a string")
];

export const deleteTransactionValidator = [
    param("transactionId")
        .notEmpty().withMessage("Transaction ID is required")
        .isMongoId().withMessage("Invalid Transaction ID format"),
];

export const delete_Toggle_User = [
    param("userId")
        .notEmpty().withMessage("Transaction ID is required")
        .isMongoId().withMessage("Invalid Transaction ID format"),
];

export const categoryWiseTotalValidator = [
    query("type")
        .isIn(["income", "expense"])
        .withMessage("'type' must be either 'income' or 'expense'"),

    query("category")
        .isString()
        .withMessage("'category' must be a string")
        .trim()
        .notEmpty()
        .withMessage("'category' cannot be empty")
        .isIn(["sales","purchase","salary","other","maintenance","clientPayments"])
        .withMessage("Category must be either 'sales','purchase','salary','other','maintenance','clientPayments'"),
];

export const searchValidator = [
    query("q")
        .notEmpty().withMessage("Search query is required")
        .isString().withMessage("Search query must be a string")
        .trim()
        .isLength({ min: 1, max: 100 }).withMessage("Search query must be between 1 and 100 characters")
];

