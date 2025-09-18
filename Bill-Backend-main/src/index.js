import chalk from "chalk";
import app from "./app.js";
import connectDB from "./config/db.js";
import logger from "./utils/logger.js";
import "./utils/clearExpiredTokens.js";

process.on("uncaughtException", (err) => {
  logger.error(`❌ Uncaught Exception: ${err.message}`);
  process.exit(1);
});

connectDB()
  .then(() => {
    console.log(chalk.blue.bold("✅ Database connected"));
  })
  .catch((err) => {
    logger.error(`❌ DB Connection Failed: ${err.message}`);
    process.exit(1);
  });

if (process.env.CLOUDINARY_CLOUD_NAME) {
  console.log(`☁️ Cloudinary configured: ${process.env.CLOUDINARY_CLOUD_NAME}`);
} else {
  console.warn("⚠️ Cloudinary not configured");
}

// ✅ Always listen on Render PORT
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

process.on("unhandledRejection", (err) => {
  logger.error(`❌ Unhandled Rejection: ${err.message}`);
  process.exit(1);
});
