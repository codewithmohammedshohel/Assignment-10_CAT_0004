import { Router } from "express";
import { chatWithAssistant } from "./ai.controller";

const router = Router();

router.post("/chat", chatWithAssistant);

export default router;
