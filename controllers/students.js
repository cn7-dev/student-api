import Student from "../models/Student.js";
import { fail, id, transact } from "../db.js";
const mean = (n) =>
  n.marks.reduce((a, m) => a + m.score, 0) / (n.marks.length || 1);
function clean({ owner, ...n }) {
  return n;
}
export default async function controller(req, res) {
  const method = req.method,
    key = req.params.id;
  const result = await transact(
    Student,
    req.owner,
    async (rows) => {
      if (!key && method === "GET") {
        const page = Number(req.query.page || 1),
          limit = Number(req.query.limit || 10),
          search = (req.query.search || "").toLowerCase();
        const list = rows
          .filter((n) => n.name.toLowerCase().includes(search))
          .sort((a, b) =>
            req.query.sort === "marks"
              ? mean(b) - mean(a)
              : a.name.localeCompare(b.name),
          );
        return {
          data: list.slice((page - 1) * limit, page * limit).map(clean),
          total: list.length,
          page,
          limit,
          totalPages: Math.ceil(list.length / limit),
        };
      }
      if ((!key && method !== "POST") || (key && method === "POST"))
        fail(405, "Invalid method");
      const prev = rows.find((n) => n._id === key);
      if (key && !prev) fail(404, "Student not found");
      if (method === "GET") return { data: clean(prev) };
      if (method === "DELETE") return { remove: key };
      if (!["POST", "PUT", "PATCH"].includes(method))
        fail(405, "Invalid method");
      const values = Object.fromEntries(
        Object.entries(req.body || {}).filter(([k]) =>
          [
            "name",
            "email",
            "rollNumber",
            "marks",
            "enrolledAt",
            "isActive",
          ].includes(k),
        ),
      );
      if (
        !Object.keys(values).length ||
        values.enrolledAt === null ||
        ["name", "email", "rollNumber"].some(
          (k) => k in values && typeof values[k] !== "string",
        )
      )
        fail(400, "Invalid student fields");
      const doc = new Student({
        ...(method === "PATCH" ? prev : {}),
        ...values,
        _id: key || id(),
        owner: req.owner,
      });
      await doc.validate();
      const data = clean(doc.toObject());
      if (
        rows.some(
          (n) =>
            n._id !== key &&
            (n.email === data.email || n.rollNumber === data.rollNumber),
        )
      )
        fail(409, "Email or roll number already in use");
      return { create: !key, id: data._id, data };
    },
    method !== "GET",
  );
  res
    .status(result.remove ? 204 : result.create ? 201 : 200)
    .json({ success: true, ...result });
}
