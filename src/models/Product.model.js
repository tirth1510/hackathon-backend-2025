import mongoose from "mongoose";

const variantSchema = new mongoose.Schema({
  gram: { type: Number, required: true },
  price: { type: Number, required: true },
  stock: { type: Number, required: true },
  BarCode: { type: String, required: true },
  BarCodenumber: { type: String, required: true, unique: true },
});

const productSchema = new mongoose.Schema(
  {
    ItemName: { type: String, required: true },
    variants: [variantSchema],
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);
export default Product;
