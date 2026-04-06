import { Router } from "express";
import authorize from "../middlewares/roleMiddleware.js";
import {validateRequest} from "../middlewares/validateRequest.js";
import {
    getNetBalance,
    getTotalExpenses,
    getTotalIncome,
    categoryWiseTotal, recentActivity, monthlyTrends
} from "../controllers/dashboardHandlers.js";
import {categoryWiseTotalValidator} from "../services/transactionValidators.js";

const router = Router();

router.get("/total-income", getTotalIncome );
router.get("/total-expenses", getTotalExpenses);
router.get("/netbalance", getNetBalance);
router.get("/recent", recentActivity);
// ====  Protected routes ===========
router.get("/catwise-bal",authorize("analyst","admin"), categoryWiseTotal);
router.get("/trends", authorize("analyst","admin"),monthlyTrends);

// router.get("/get-active", authorize("admin"),getActiveUsers);
// router.get("/get-inactive", authorize("admin"),getInActiveUsers);
// router.patch("/toggle-user/:userId",delete_Toggle_User,validateRequest,authorize("admin"), toggleAccount);
// router.delete("/del-user/:userId",delete_Toggle_User, validateRequest,authorize("admin"),deleteUser);
// router.patch("/recover-user/:userId",delete_Toggle_User, validateRequest,authorize("admin"),recoverUser);

export default router;