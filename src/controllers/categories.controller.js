import * as categoriesService from "../services/categories.service.js";

export function getCategories(req, res) {
  res.status(200).json(categoriesService.listCategories());
}

export function createCategory(req, res) {
  const category = categoriesService.createCategory(req.body);
  res.status(201).json(category);
}
