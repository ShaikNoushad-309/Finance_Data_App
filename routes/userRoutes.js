import { Router } from "express";
import authorize from "../middlewares/roleMiddleware.js";
import {
    getUsers,
    toggleAccount,
    deleteUser,
    getDeletedUsers,
    getInActiveUsers,
    getActiveUsers, recoverUser, updateUserRole
} from "../controllers/UserControllers.js";
import {delete_Toggle_User} from "../services/transactionValidators.js";
import {validateRequest} from "../middlewares/validateRequest.js";

const router = Router();

router.get("/get", authorize("admin"),getUsers);
router.get("/get-deleted", authorize("admin"),getDeletedUsers);
router.get("/get-active", authorize("admin"),getActiveUsers);
router.get("/get-inactive", authorize("admin"),getInActiveUsers);
router.patch("/toggle-user/:userId",delete_Toggle_User,validateRequest,authorize("admin"), toggleAccount);
router.delete("/del-user/:userId",delete_Toggle_User, validateRequest,authorize("admin"),deleteUser);
router.patch("/recover-user/:userId",delete_Toggle_User, validateRequest,authorize("admin"),recoverUser);
router.patch("/update-user-role/:userId",delete_Toggle_User, validateRequest,authorize("admin"),updateUserRole);

export default router;