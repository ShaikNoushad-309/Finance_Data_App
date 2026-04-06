import { Router } from "express";
import {
    getTransactions,
    updateTransaction,
    createTransaction,
    deleteTransaction,
    searchTransactions
} from "../controllers/Transactions.js";
import authorize from "../middlewares/roleMiddleware.js";
import {
    createTransactionValidator, getTransactionsValidator,
    updateTransactionValidator, deleteTransactionValidator, searchValidator
} from "../services/transactionValidators.js";
import {validateRequest} from "../middlewares/validateRequest.js";

const router = Router();

router.get("/get", getTransactionsValidator,validateRequest,authorize("user","analyst","admin"),getTransactions);
router.post("/create-record",createTransactionValidator,validateRequest,authorize("admin"), createTransaction);
router.post("/update-record",updateTransactionValidator,validateRequest, authorize("admin"),updateTransaction);
router.delete("/delete/:transactionId",deleteTransactionValidator,validateRequest,authorize("admin"),deleteTransaction);

// ============ Implementing Search feature =============
router.get("/search",searchValidator,validateRequest,searchTransactions);

export default router;