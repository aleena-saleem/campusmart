import { z } from "zod";

export const RegisterSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName:  z.string().min(2, "Last name must be at least 2 characters"),
  email:     z.string().email("Invalid email address"),
  password:  z.string().min(8, "Password must be at least 8 characters"),
  role:      z.enum(["BUYER", "VENDOR"]).default("BUYER"),
});

export const LoginSchema = z.object({
  email:    z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

export const ProductSchema = z.object({
  name:        z.string().min(3, "Name must be at least 3 characters"),
  description: z.string().optional(),
  priceInCents: z.coerce
    .number()
    .int("Price must be a whole number")
    .min(1, "Price must be greater than 0"),
  stock:       z.coerce.number().int().min(0),
  categoryId:  z.string().cuid("Invalid category"),
  status:      z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).default("ACTIVE"),
});

export const ReviewSchema = z.object({
  productId: z.string().cuid(),
  rating:    z.coerce.number().int().min(1).max(5),
  body:      z.string().max(1000).optional(),
});

export const ReservationSchema = z.object({
  productId: z.string().cuid(),
  quantity:  z.coerce.number().int().min(1),
});

export type RegisterInput    = z.infer<typeof RegisterSchema>;
export type LoginInput        = z.infer<typeof LoginSchema>;
export type ProductInput      = z.infer<typeof ProductSchema>;
export type ReviewInput        = z.infer<typeof ReviewSchema>;
export type ReservationInput  = z.infer<typeof ReservationSchema>;
