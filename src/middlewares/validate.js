export function validate(schema, source = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const fieldErrors = {};

      for (const issue of result.error.issues) {
        const field = issue.path.length ? issue.path.join(".") : "_root";
        fieldErrors[field] ??= [];
        fieldErrors[field].push(issue.message);
      }

      const error = new Error("Invalid request data");
      error.status = 400;
      error.fieldErrors = fieldErrors;
      return next(error);
    }

    req[source] = result.data;
    next();
  };
}
