import mongoose from "mongoose";

const billItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  variantId: { type: mongoose.Schema.Types.ObjectId, required: true },
  itemName: { type: String, required: true },
  gram: { type: Number },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  total: { type: Number, required: true },
  barcode: { type: String, required: true },
});

const billSchema = new mongoose.Schema(
  {
    billNo: { type: String, required: true, unique: true },
    customerName: { type: String, required: true },
    items: [billItemSchema],
    subtotal: { type: Number, required: true }, // sum of all items
    totalAmount: { type: Number, required: true }, // same as subtotal now
    status: { type: String, enum: ["Paid", "Unpaid"], default: "Paid" },
    paymentMethod: {
      type: String,
      enum: ["Cash", "Card", "UPI"],
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
      expires: 60 * 60 * 24 * 15, // auto-delete after 15 days
    },
  },
  { timestamps: true }
);

const Bill = mongoose.model("Bill", billSchema);
export default Bill;
