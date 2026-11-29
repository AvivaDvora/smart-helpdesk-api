import { Router } from "express";
import { validate } from "../middlewares/validate.js";
import { createCategorySchema } from "../schemas/categories.schema.js";
import {
  getCategories,
  createCategory
} from "../controllers/categories.controller.js";

const router = Router();

router.get("/", getCategories);
router.post("/", validate(createCategorySchema), createCategory);

export default router;
