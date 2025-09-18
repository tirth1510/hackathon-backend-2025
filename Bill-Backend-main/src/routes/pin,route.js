import express from "express";
import { createMasterKey, checkPin, resetPin } from "../controllers/mpin.controller.js";
import { verifyAccessToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: MasterKey
 *   description: Master key management
 */

/**
 * @swagger
 * /masterkey/create:
 *   post:
 *     summary: Create a master key
 *     tags: [MasterKey]
 *     security:
 *       - bearerAuth: []       # optional, if using JWT
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *                 example: "64f123abc1234567890abcde"
 *               pin:
 *                 type: string
 *                 example: "123456"
 *               access:
 *                 type: boolean
 *                 example: true
 *               status:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Master key created
 *       401:
 *         description: Unauthorized
 */
router.post("/create", verifyAccessToken, createMasterKey);
/**
 * @swagger
 * /masterkey/check:
 *   post:
 *     summary: Check PIN
 *     tags: [MasterKey]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *                 example: "64f123abc1234567890abcde"
 *               pin:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Access granted
 *       401:
 *         description: Invalid PIN
 */
router.post("/check", checkPin);

/**
 * @swagger
 * /masterkey/reset:
 *   post:
 *     summary: Reset PIN
 *     tags: [MasterKey]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *                 example: "64f123abc1234567890abcde"
 *               newPin:
 *                 type: string
 *                 example: "654321"
 *     responses:
 *       200:
 *         description: PIN reset successfully
 *       404:
 *         description: User or master key not found
 */
router.post("/reset", resetPin);

export default router;
