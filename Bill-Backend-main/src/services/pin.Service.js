import User from "../models/user.model.js";

export const createMasterKeyService = async ({ userId, pin, access, status }) => {
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  user.masterkey = {
    pin: String(pin),
    access: Boolean(access),
    status: Boolean(status),
  };

  await user.save();
  return user.masterkey;
};

export const checkPinService = async ({ userId, pin }) => {
  const user = await User.findById(userId);
  if (!user || !user.masterkey || user.masterkey.pin !== String(pin)) {
    throw new Error("Invalid PIN");
  }
  return { access: user.masterkey.access, status: user.masterkey.status };
};

export const resetPinService = async ({ userId, newPin }) => {
  const user = await User.findById(userId);
  if (!user || !user.masterkey) throw new Error("User or master key not found");

  user.masterkey.pin = String(newPin);
  await user.save();
  return true;
};
