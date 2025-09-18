import Joi from "joi";

export const createMasterKeySchema = Joi.object({
  userId: Joi.string().required(),
  pin: Joi.string().length(6).pattern(/^\d+$/).required(),
  access: Joi.boolean().optional(),
  status: Joi.boolean().optional(),
});

export const checkPinSchema = Joi.object({
  userId: Joi.string().required(),
  pin: Joi.string().length(6).pattern(/^\d+$/).required(),
});

export const resetPinSchema = Joi.object({
  userId: Joi.string().required(),
  newPin: Joi.string().length(6).pattern(/^\d+$/).required(),
});
