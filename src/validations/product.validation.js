import Joi from "joi";

export const productValidationSchema = Joi.object({
  ItemName: Joi.string().min(2).max(100).required(),
  variants: Joi.array()
    .items(
      Joi.object({
        gram: Joi.number().positive().required(),
        price: Joi.number().positive().required(),
        stock: Joi.number().integer().min(0).required(),
      })
    )
    .min(1)
    .required(),
});
