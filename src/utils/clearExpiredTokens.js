import cron from "node-cron";
import User from "../models/user.model.js";

cron.schedule("0 0 * * *", async () => {
  console.log(" Cleaning up expired tokens...");
  const now = new Date();
  
  await User.updateMany(
    { tokenExpiry: { $lte: now } },
    { $set: { accessToken: null, refreshToken: null, tokenExpiry: null } }
  );

  console.log("Expired tokens cleared");
});
