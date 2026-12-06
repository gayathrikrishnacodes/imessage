 import express from 'express';
 import {checkAuth} from "../controllers/auth.controller.js";
import { protectRoute } from '../middleware/auth.middleware.js';
 const router= expreaa.Router();

 router.get("/check", protecttRoute, checkAuth);

 export default router;
