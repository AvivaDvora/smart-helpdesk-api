# Smart Helpdesk workspace instructions

- Use Express ES Modules with `import/export`; do not use CommonJS.
- Preserve the layers: routes, middleware, controllers, services, schemas.
- Routes only attach middleware and controllers.
- Controllers only translate HTTP request/response concerns.
- Services contain business rules and in-memory state.
- Zod middleware validates request shape and user input only.
- Service validation handles domain and database-independent business rules.
- Use `safeParse()` and pass validation failures to the global error handler with status 400.
- Keep `src/docs/openapi.json` synchronized with routes, Zod schemas, and error responses.
- Data currently lives in arrays; do not introduce a database in this unit.
