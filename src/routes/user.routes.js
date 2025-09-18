import express from "express";
import { googleLogin, logout, getUser } from "../controllers/user.controller.js";
import { verifyAccessToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

/**
 * @swagger
 * /auth/google-login:
 *   post:
 *     summary: Google OAuth login
 *     tags:
 *       - auth
 *     operationId: googleLogin   # 👈 add this line
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *             properties:
 *               token:
 *                 type: string
 *                 description: Google OAuth token from frontend
 *     responses:
 *       200:
 *         description: Login successful, returns user object and sets cookies
 *       400:
 *         description: Token is required
 *       500:
 *         description: Server error
 */
router.post("/google-login", googleLogin);


/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Logs the user out and clears cookies
 *     tags:
 *       - auth
 *     security:
 *       - cookieAuth: []   # Require accessToken cookie
 *     responses:
 *       200:
 *         description: Logged out successfully
 *       401:
 *         description: No access token or invalid token
 *       500:
 *         description: Server error
 */
router.post("/logout", verifyAccessToken, logout);

/**
 * @swagger
 * /auth/user:
 *   get:
 *     summary: Get currently logged-in user
 *     description: Returns the logged-in user's information based on the access token stored in an HTTP-only cookie.
 *     tags:
 *       - auth
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved user
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     googleId:
 *                       type: string
 *                     name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     profilePicture:
 *                       type: string
 *                       nullable: true
 *                     isVerified:
 *                       type: boolean
 *                     role:
 *                       type: string
 *                     masterkey:
 *                       type: object
 *                       properties:
 *                         status:
 *                           type: boolean
 *                         access:
 *                           type: boolean
 *                         pin:
 *                           type: string
 *                           nullable: true
 *       401:
 *         description: No access token found
 *       403:
 *         description: Invalid or expired token
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.get("/user", verifyAccessToken, getUser);

export default router;
