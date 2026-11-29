import * as categoriesRepository from "../repositories/categories.repository.js";
import { AppError } from "../utils/AppError.js";

export function listCategories() {
  return categoriesRepository.findAllCategories();
}

export function createCategory(data) {
  const existing = categoriesRepository.findCategoryByName(data.name);

  if (existing) {
    throw new AppError("Category already exists", 409);
  }

  return categoriesRepository.insertCategory(data);
}

export function categoryExists(categoryId) {
  return Boolean(categoriesRepository.findCategoryById(categoryId));
}
