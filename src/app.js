import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import userRoutes from "./routes/user.routes.js";
import ProductRoutes from "./routes/product.routes.js";
import logger from "./utils/logger.js";
import { errorHandler } from "./utils/errorHandler.js";
import { swaggerUi, swaggerSpec } from "./utils/swaggerConfig.js";
import MpinRoutes from "./routes/pin,route.js"; // ✅ fixed comma
import billRoutes from "./routes/bill.route.js";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5000",
      "https://bill-frontend-nz2g.vercel.app",
    ],
    credentials: true,
  })
);
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
  "/api/docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    explorer: true,
    customCssUrl:
      "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui.css",
    customJs: [
      "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui-bundle.js",
      "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui-standalone-preset.js",
    ],
    swaggerOptions: {
      persistAuthorization: true,
      requestInterceptor: (req) => {
        req.credentials = "include";
        return req;
      },
    },
  })
);

app.use("/auth", userRoutes);
app.use("/bill", billRoutes);
app.use("/products", ProductRoutes);
app.use("/masterkey", MpinRoutes);

app.get("/", (req, res) => {
  logger.info("Root route accessed");
  res.send("Hello, World! This is the root route.");
});

app.use(errorHandler);

export default app; // ✅ keep only here
