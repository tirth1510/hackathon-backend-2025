import Product from "../models/Product.model.js";
import Bill from "../models/bill.model.js";

// Utility function to generate bill number from DB
async function generateBillNo() {
  // Get the last created bill sorted by creation date or billNo
  const lastBill = await Bill.findOne().sort({ createdAt: -1 }).exec();

  let newNumber = 1; // default if no bills exist
  if (lastBill && lastBill.billNo) {
    // Extract number from last billNo: "BILL-0008" => 8
    const lastNumber = parseInt(lastBill.billNo.split('-')[1], 10);
    newNumber = lastNumber + 1;
  }

  return "BILL-" + String(newNumber).padStart(4, "0");
}

export const createBill = async (req, res) => {
  try {
    const { customerName, paymentMethod, items } = req.body;

    if (!customerName || !paymentMethod || !items || items.length === 0) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    let billItems = [];
    let subtotal = 0;

    for (const item of items) {
      const { barcode, barcodenumber, itemName, gram, quantity } = item;

      let product;
      let variant;

      if (barcode || barcodenumber) {
        product = await Product.findOne({
          variants: {
            $elemMatch: {
              $or: [{ BarCode: barcode }, { BarCodenumber: barcodenumber }]
            }
          }
        });

        if (!product) return res.status(404).json({ message: "Product not found" });

        variant = product.variants.find(
          (v) => v.BarCode === barcode || v.Barcodenumber === barcodenumber
        );

        if (!variant) return res.status(404).json({ message: "Variant not found" });
      }
      else if (itemName && gram != null) {
        product = await Product.findOne({
          ItemName: itemName,
          "variants.gram": gram
        });

        if (!product) return res.status(404).json({ message: `Product "${itemName}" not found` });

        variant = product.variants.find((v) => v.gram === gram);

        if (!variant) return res.status(404).json({ message: `Variant "${gram}" of "${itemName}" not found` });
      }
      else {
        return res.status(400).json({ message: "Provide barcode, barcodenumber, or itemName+gram" });
      }

      if (variant.stock < quantity) {
        return res.status(400).json({ message: `Not enough stock for ${product.ItemName}` });
      }

      variant.stock -= quantity;
      await product.save();

      const total = variant.price * quantity;
      subtotal += total;

      billItems.push({
        productId: product._id,
        variantId: variant._id,
        itemName: product.ItemName,
        gram: variant.gram,
        quantity,
        price: variant.price,
        total,
        barcode: variant.BarCode,
        barcodenumber: variant.Barcodenumber,
      });
    }

    // Generate bill number from DB
    const billNo = await generateBillNo();

    const bill = new Bill({
      billNo,
      customerName,
      paymentMethod,
      items: billItems,
      subtotal,
      totalAmount: subtotal,
      status: "Paid",
    });

    await bill.save();

    return res.status(201).json(bill);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getAllBills = async (req, res) => {
  try {
    const bills = await Bill.find().sort({ createdAt: -1 });

    return res.status(200).json({
      count: bills.length,
      bills,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};


export const getPaymentMethodStatsWithPercentage = async (req, res) => {
  try {
    // 1. Count total bills
    const totalBills = await Bill.countDocuments();

    // 2. Group by paymentMethod and count
    const stats = await Bill.aggregate([
      {
        $group: {
          _id: "$paymentMethod",
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    // 3. Add percentage
    const statsWithPercentage = stats.map((item) => ({
      paymentMethod: item._id,
      count: item.count,
      percentage: ((item.count / totalBills) * 100).toFixed(2), // 2 decimal places
    }));

    return res.status(200).json({ totalBills, stats: statsWithPercentage });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};