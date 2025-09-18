import {
  createProductService,
  getAllProductsService,
  getProductByIdService,
} from "../services/product.service.js";
import { productValidationSchema } from "../validations/product.validation.js";
import Product from "../models/Product.model.js";
export const createProduct = async (req, res) => {
  try {
    const { error } = productValidationSchema.validate(req.body);
    if (error)
      return res.status(400).json({ message: error.details[0].message });

    const product = await createProductService(req.body);
    res.status(201).json({ message: "Product created successfully", product });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Error creating product", error: err.message });
  }
};

export const getAllProducts = async (req, res) => {
  try {
    const products = await getAllProductsService();

    const flattened = [];
    products.forEach((p) => {
      p.variants.forEach((v) => {
        flattened.push({
          id: p._id,
          ItemName: p.ItemName,
          _id: v._id,
          Gram: v.gram,
          Price: v.price,
          Stock: v.stock,
          BarCode: v.BarCode,
          BarCodenumber: v.BarCodenumber,
        });
      });
    });

    res.status(200).json({ data: flattened });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching products", error: err.message });
  }
};

export const updateVariantPrice = async (req, res) => {
  try {
    const { productId, variantId } = req.params;
    const { price } = req.body;

    if (price === undefined) {
      return res.status(400).json({ message: "Price is required" });
    }

    const updatedProduct = await Product.findOneAndUpdate(
      { _id: productId, "variants._id": variantId },
      { $set: { "variants.$.price": price } }, // match schema field
      { new: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ message: "Product or variant not found" });
    }

    res.status(200).json({
      message: "Variant price updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const updateVariantStock = async (req, res) => {
  try {
    const { productId, variantId } = req.params;
    const { stock } = req.body; // use lowercase

    if (stock === undefined) {
      return res.status(400).json({ message: "Stock is required" });
    }

    const updatedProduct = await Product.findOneAndUpdate(
      { _id: productId, "variants._id": variantId },
      { $set: { "variants.$.stock": stock } }, // match schema field
      { new: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ message: "Product or variant not found" });
    }

    res.status(200).json({
      message: "Variant stock updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const updateVariantItemName = async (req, res) => {
  try {
    const { productId, variantId } = req.params;
    const { ItemName } = req.body;

    if (!ItemName) {
      return res.status(400).json({ message: "ItemName is required" });
    }

    const updatedProduct = await Product.findOneAndUpdate(
      { _id: productId, "variants._id": variantId },
      { $set: { "variants.$.ItemName": ItemName } },
      { new: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ message: "Product or variant not found" });
    }

    res.status(200).json({
      message: "ItemName updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


export const getProductById = async (req, res) => {
  try {
    const product = await getProductByIdService(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    res.status(200).json({ product });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching product", error: err.message });
  }
};





export const getProductByBarCodenumber = async (req, res) => {
  try {
    const { barcode, barCodenumber } = req.query;

    if (!barcode && !barCodenumber)
      return res.status(400).json({ message: "Barcode or BarCodenumber is required" });

    // Find product variant
    const product = await Product.findOne({
      "variants": {
        $elemMatch: {
          $or: [{ BarCode: barcode }, { BarCodenumber: barCodenumber }],
        },
      },
    });

    if (!product) return res.status(404).json({ message: "Product not found" });

    const variant = product.variants.find(
      (v) => v.BarCode === barcode || v.BarCodenumber === barCodenumber
    );

    if (!variant) return res.status(404).json({ message: "Variant not found" });

    // Return normalized data
    return res.status(200).json({
      data: {
        productId: product._id,
        variantId: variant._id,
        itemName: product.ItemName,
        gram: variant.gram,
        price: variant.price,
        stock: variant.stock,
        barcode: variant.BarCode,
        barCodenumber: variant.BarCodenumber,
      },
    });
  } catch (err) {
    console.error("Error fetching product by barcode:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};
