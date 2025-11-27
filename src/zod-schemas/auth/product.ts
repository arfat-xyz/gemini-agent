import z from "zod";

export const productSchema = z.object({
  name: z.string().min(2, "Name is required"),
  price: z
    .number({
      error: "Price is required",
    })
    .positive("Price must be positive"),
  quantity: z
    .number({
      error: "Quantity is required",
    })
    .int()
    .nonnegative("Quantity must be 0 or more"),
  image: z.url({ message: "Image must be a valid URL" }),
});
