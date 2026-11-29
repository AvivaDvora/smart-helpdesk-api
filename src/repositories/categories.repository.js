let categories = [
  { id: 1, name: "Network" },
  { id: 2, name: "Hardware" },
  { id: 3, name: "Permissions" },
  { id: 4, name: "Accounting" }
];
let nextCategoryId = 5;

export function findAllCategories() {
  return categories;
}

export function findCategoryById(id) {
  return categories.find((category) => category.id === id);
}

export function findCategoryByName(name) {
  return categories.find(
    (category) => category.name.toLowerCase() === name.toLowerCase()
  );
}

export function insertCategory(data) {
  const category = { id: nextCategoryId++, name: data.name };
  categories.push(category);
  return category;
}
