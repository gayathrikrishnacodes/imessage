import express from "express";
import { getUsersForSidebar,getMessage,getConversationsForSidebar } from "../controllers/message.controller";
import {protectRoute} from "../middleware/auth.middleware.js";
import { upload } from "../middleware/upload.middleware.js";

const router= express.Router();
router.use(protectRoute);

router.get("/users",getUsersForSidebar)
router.get("/conversations",getConversationsForSidebar)
router.get("/:id",getMessage);
router.post("/send/:id",upload.single("media") , sendMessage);
//todo:show this in frontend


export default router;
