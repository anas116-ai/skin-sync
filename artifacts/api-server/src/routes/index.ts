import { Router, type IRouter } from "express";
import healthRouter from "./health";
import skinRouter from "./skin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(skinRouter);

export default router;
