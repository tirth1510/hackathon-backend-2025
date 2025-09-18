import Product from "../models/Product.model.js";
import { nanoid } from "nanoid";
import { v4 as uuidv4 } from "uuid";




/**
 * Generate unique barcode number based on product details
 */
export const generateBarcodeNumber = async (itemName, gram, price, stock) => {
  const baseStr = `${itemName}-${gram}-${price}-${stock}`;
  let hash = 0;
  for (let i = 0; i < baseStr.length; i++) {
    hash = (hash << 5) - hash + baseStr.charCodeAt(i);
    hash = hash & hash;
  }

  let code = Math.abs(hash).toString().slice(-10);
  while (code.length < 10) {
    code = Math.floor(Math.random() * 10) + code;
  }

  // Check DB for uniqueness
  const existing = await Product.findOne({ "variants.BarCodenumber": code });
  if (existing) return generateBarcodeNumber(itemName, gram, price, stock);

  return code;
};

/**
 * Create Product Service
 */
export const createProductService = async (payload) => {
  const { ItemName, variants } = payload;

  if (!ItemName) throw new Error("ItemName is required");
  if (!variants || !Array.isArray(variants) || variants.length === 0)
    throw new Error("Variants are required");

  const newVariants = await Promise.all(
    variants.map(async (v) => ({
      ...v,
      BarCode: v.BarCode || `BC-${uuidv4().split("-")[0]}`,
      BarCodenumber: v.BarCodenumber || await generateBarcodeNumber(ItemName, v.gram, v.price, v.stock),
    }))
  );

  const product = new Product({ ItemName, variants: newVariants });
  await product.save();

  return product;
};


export const getAllProductsService = async () => {
  return await Product.find().sort({ createdAt: -1 });
};

export const getProductByIdService = async (id) => {
  return await Product.findById(id);
};
