import { createMasterKeyService, checkPinService, resetPinService } from "../services/pin.Service.js";
import { createMasterKeySchema, checkPinSchema, resetPinSchema } from "../validations/pin.Validation.js";

// Create Master Key
export const createMasterKey = async (req, res) => {
  try {
    const { error, value } = createMasterKeySchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const masterkey = await createMasterKeyService(value);
    res.status(201).json({ message: "Master key created", masterkey });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Check PIN
export const checkPin = async (req, res) => {
  try {
    const { error, value } = checkPinSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const data = await checkPinService(value);
    res.status(200).json({ message: "Access granted", ...data });
  } catch (err) {
    res.status(401).json({ message: err.message });
  }
};

// Reset PIN
export const resetPin = async (req, res) => {
  try {
    const { error, value } = resetPinSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    await resetPinService(value);
    res.status(200).json({ message: "PIN reset successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
