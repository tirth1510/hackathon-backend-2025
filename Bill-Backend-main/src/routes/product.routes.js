import express from "express";
import {
  createProduct,
  getAllProducts,
  getProductByBarCodenumber,
  getProductById,
  updateVariantItemName,
  updateVariantPrice,
  updateVariantStock,
} from "../controllers/product.controller.js";
import { verifyAccessToken } from "../middlewares/auth.middleware.js";
import Product from "../models/Product.model.js";
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Products
 *   description: Product management
 */
/**
 * @swagger
 * /products/create:
 *   post:
 *     summary: Create a new product
 *     tags: [Products]
 *     security:
 *       - cookieAuth: []   # Requires accessToken cookie
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - ItemName
 *               - variants
 *             properties:
 *               ItemName:
 *                 type: string
 *                 example: "Protein Powder"
 *               variants:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - gram
 *                     - price
 *                     - stock
 *                   properties:
 *                     gram:
 *                       type: number
 *                       example: 500
 *                     price:
 *                       type: number
 *                       example: 1200
 *                     stock:
 *                       type: number
 *                       example: 25
 *                     BarCode:
 *                       type: string
 *                       description: Auto-generated if not provided
 *                       example: "BC-3f4a12b8"
 *                     BarCodenumber:
 *                       type: string
 *                       description: Auto-generated 10-digit unique code
 *                       example: "8391024756"
 *     responses:
 *       201:
 *         description: Product created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Product created successfully"
 *                 product:
 *                   type: object
 *                   properties:
 *                     ItemName:
 *                       type: string
 *                     variants:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           gram:
 *                             type: number
 *                           price:
 *                             type: number
 *                           stock:
 *                             type: number
 *                           BarCode:
 *                             type: string
 *                           BarCodenumber:
 *                             type: string
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "ItemName is required"
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */
router.post("/create", verifyAccessToken, createProduct);

/**
 * @swagger
 * /products:
 *   get:
 *     summary: Get all products with variants
 *     tags: [Products]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: List of products with their variants
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       ProductName:
 *                         type: string
 *                       Category:
 *                         type: string
 *                       variants:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             gram:
 *                               type: number
 *                               example: 500
 *                             price:
 *                               type: number
 *                               example: 120
 *                             stock:
 *                               type: number
 *                               example: 50
 *                             BarCode:
 *                               type: string
 *                               example: "BC-9b3112db"
 *                             BarCodenumber:
 *                               type: string
 *                               example: "8899038550"
 *                             _id:
 *                               type: string
 *                               example: "68bd4fe4e91c04d2386464a0"
 *       500:
 *         description: Error fetching products
 */
router.get("/", getAllProducts);

/**
 * @swagger
 * /products/bar-code:
 *   get:
 *     summary: Get a product variant by barcode or barCodenumber
 *     tags: [Products]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: barcode
 *         schema:
 *           type: string
 *         description: The product barcode (optional if barCodenumber is provided)
 *       - in: query
 *         name: barCodenumber
 *         schema:
 *           type: string
 *         description: The product barCodenumber (optional if barcode is provided)
 *     responses:
 *       200:
 *         description: Product variant found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     productId:
 *                       type: string
 *                       example: "68a6106ed9cb8eab05045ea3"
 *                     variantId:
 *                       type: string
 *                       example: "68a6106ed9cb8eab05045ea4"
 *                     itemName:
 *                       type: string
 *                       example: "Chat Puri"
 *                     gram:
 *                       type: number
 *                       example: 250
 *                     price:
 *                       type: number
 *                       example: 60
 *                     stock:
 *                       type: number
 *                       example: 100
 *                     barcode:
 *                       type: string
 *                       example: "BC-CHA-250"
 *                     barCodenumber:
 *                       type: string
 *                       example: "iHq0I-PaE5"
 *       400:
 *         description: Missing barcode or barCodenumber query
 *       404:
 *         description: Product or variant not found
 *       500:
 *         description: Server error
 */
router.get("/bar-code", verifyAccessToken, getProductByBarCodenumber);

/**
 * @swagger
 * /products/{id}:
 *   get:
 *     summary: Get a product by ID
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The product ID
 *     responses:
 *       200:
 *         description: Product found
 *       404:
 *         description: Product not found
 *       500:
 *         description: Error fetching product
 */
router.get("/:id", getProductById);

/**
 * @swagger
 * /products/update-variant-price/{productId}/{variantId}:
 *   put:
 *     summary: Update price of a specific product variant
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the product
 *       - in: path
 *         name: variantId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the variant to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - price
 *             properties:
 *               price:
 *                 type: number
 *                 example: 150
 *     responses:
 *       200:
 *         description: Variant price updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Variant price updated successfully
 *                 product:
 *                   $ref: '#/components/schemas/Product'
 *       404:
 *         description: Product or variant not found
 *       500:
 *         description: Server error
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Variant:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         gram:
 *           type: number
 *         price:
 *           type: number
 *         stock:
 *           type: number
 *         BarCode:
 *           type: string
 *         BarCodenumber:
 *           type: string
 *     Product:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         ItemName:
 *           type: string
 *         variants:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Variant'
 */
router.put("/update-variant-price/:productId/:variantId", updateVariantPrice);


router.put("/update-variant-stock/:productId/:variantId", updateVariantStock)
router.put("/update-variant-itemname/:productId/:variantId", updateVariantItemName)

router.post("/:productId/variants", async (req, res) => {
  try {
    const { productId } = req.params;
    const { gram, price, stock } = req.body;

    if (!gram || !price || !stock) {
      return res
        .status(400)
        .json({ message: "gram, price, and stock are required" });
    }

    // Find product
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Check duplicate gram variant
    const exists = product.variants.some((v) => v.gram === gram);
    if (exists) {
      return res.status(400).json({ message: `Variant with ${gram}g already exists` });
    }
// Generate a 5-digit random number as string

    // Generate barcode fields
    const newVariant = {
      gram,
      price,
      stock,
      BarCode: `BC-${product.ItemName.substring(0, 3).toUpperCase()}-${gram}`,
      BarCodenumber: Math.floor(10000 + Math.random() * 90000).toString(), // unique alphanumeric
    };

    // Push new variant into product
    product.variants.push(newVariant);
    await product.save();

    res.status(201).json({
      message: "Variant added successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});







export default router