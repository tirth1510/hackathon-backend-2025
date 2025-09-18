import express from "express";
import { createBill, getAllBills, getPaymentMethodStatsWithPercentage } from "../controllers/bill.controller.js";
import { verifyAccessToken } from "../middlewares/auth.middleware.js";
import Bill from "../models/bill.model.js";
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Bills
 *   description: Bill management APIs
 */

/**
 * @swagger
 * /bill/create-bill:
 *   post:
 *     summary: Create a new bill using barcode, barcodenumber, or itemName + gram
 *     tags: [Bills]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - customerName
 *               - paymentMethod
 *               - items
 *             properties:
 *               customerName:
 *                 type: string
 *                 example: "Amit Kumar"
 *               paymentMethod:
 *                 type: string
 *                 enum: [Cash, Card, UPI]
 *                 example: "UPI"
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     barcode:
 *                       type: string
 *                       example: "BC-9b3112db"
 *                     barcodenumber:
 *                       type: string
 *                       example: "8899038550"
 *                     itemName:
 *                       type: string
 *                       example: "Chocolate Bar"
 *                     gram:
 *                       type: number
 *                       example: 100
 *                     quantity:
 *                       type: integer
 *                       example: 2
 *                   description: "Provide either barcode/barcodenumber OR itemName + gram. Quantity is required."
 *     responses:
 *       201:
 *         description: Bill created successfully
 *       400:
 *         description: Invalid request or insufficient stock
 *       404:
 *         description: Product or variant not found
 *       500:
 *         description: Server error
 */
router.post("/create-bill", createBill);



router.get("/invoices",verifyAccessToken, getAllBills);

router.get("/payment-stats", getPaymentMethodStatsWithPercentage);

router.get("/stats/payment-method", async (req, res) => {
  try {
    const { period = "all" } = req.query;

    let matchStage = {};

    // Build date filter
    if (period !== "all") {
      const now = new Date();
      let startDate;

      if (period === "week") {
        // Get start of current week (Sunday)
        const day = now.getDay();
        startDate = new Date(now);
        startDate.setDate(now.getDate() - day);
        startDate.setHours(0, 0, 0, 0);
      } else if (period === "month") {
        // Start of current month
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      } else if (period === "year") {
        // Start of current year
        startDate = new Date(now.getFullYear(), 0, 1);
      }

      if (startDate) {
        matchStage = { createdAt: { $gte: startDate } };
      }
    }

    const stats = await Bill.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: "$paymentMethod",
          count: { $sum: 1 },
          totalAmount: { $sum: "$totalAmount" }
        }
      },
      { $sort: { totalAmount: -1 } }
    ]);

    res.json({ period, stats });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});



// routes/bill.routes.js

router.get("/stats/sales-trend", async (req, res) => {
  try {
    const { range } = req.query; // "day" | "week" | "month" | "year" | "all"
    const now = new Date();
    let startDate;

    switch (range) {
      case "day":
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case "week":
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 7);
        break;
      case "month":
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case "year":
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        startDate = null; // all-time
    }

    const matchStage = startDate ? { createdAt: { $gte: startDate } } : {};

    const stats = await Bill.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
            day: { $dayOfMonth: "$createdAt" },
          },
          totalSales: { $sum: "$totalAmount" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 } },
    ]);

    const formatted = stats.map((s) => ({
      date: `${s._id.year}-${String(s._id.month).padStart(2, "0")}-${String(
        s._id.day
      ).padStart(2, "0")}`,
      totalSales: s.totalSales,
    }));

    res.json({ stats: formatted });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.get("/stats/top-items", async (req, res) => {
  try {
    const { period } = req.query;

    const now = new Date();
    let matchDate = {};

    // Build date filter based on period
    if (period === "day") {
      matchDate = { createdAt: { $gte: new Date(now.setHours(0, 0, 0, 0)) } };
    } else if (period === "week") {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      matchDate = { createdAt: { $gte: weekAgo } };
    } else if (period === "month") {
      matchDate = { createdAt: { $gte: new Date(now.getFullYear(), now.getMonth(), 1) } };
    } else if (period === "year") {
      matchDate = { createdAt: { $gte: new Date(now.getFullYear(), 0, 1) } };
    }
    // if period === "all", matchDate stays {}

    const items = await Bill.aggregate([
      { $match: matchDate },
      { $unwind: "$items" },
      { 
        $group: {
          _id: "$items.barcode",
          itemName: { $first: "$items.itemName" },
          price: { $first: { $ifNull: ["$items.price", 0] } },
          gramPerUnit: { $first: { $ifNull: ["$items.gram", 0] } },
          quantitySold: { $sum: "$items.quantity" },
          totalRevenue: { $sum: { $multiply: ["$items.quantity", { $ifNull: ["$items.price", 0] }] } }
        }
      },
      { $sort: { quantitySold: -1 } },
      { $limit: 5 }
    ]);

    res.json({ items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.get("/stats/items-report", async (req, res) => {
  try {
    const { period, from, to } = req.query;

    const now = new Date();
    let matchDate = {};

    switch (period) {
      case "day":
        matchDate = { createdAt: { $gte: new Date(now.setHours(0, 0, 0, 0)) } };
        break;
      case "week":
        matchDate = { createdAt: { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } };
        break;
      case "month":
        matchDate = { createdAt: { $gte: new Date(now.getFullYear(), now.getMonth(), 1) } };
        break;
      case "6month":
        matchDate = { createdAt: { $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1) } };
        break;
      case "year":
        matchDate = { createdAt: { $gte: new Date(now.getFullYear(), 0, 1) } };
        break;
      case "custom":
        if (from && to) {
          matchDate = {
            createdAt: {
              $gte: new Date(from + "T00:00:00Z"),
              $lte: new Date(to + "T23:59:59Z"),
            },
          };
        }
        break;
      case "all":
      default:
        matchDate = {}; // no filter
        break;
    }

    const items = await Bill.aggregate([
      { $match: matchDate },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.barcode",
          itemName: { $first: "$items.itemName" },
          price: { $first: { $ifNull: ["$items.price", 0] } },
          gramPerUnit: { $first: { $ifNull: ["$items.gram", 0] } },
          quantitySold: { $sum: "$items.quantity" },
          totalRevenue: { $sum: { $multiply: ["$items.quantity", { $ifNull: ["$items.price", 0] }] } },
        },
      },
      { $sort: { itemName: 1 } }, // sorted by name, can change to quantitySold or totalRevenue
    ]);

    res.json({ items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});


export default router;
