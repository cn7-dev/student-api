import React, { useState, useEffect } from "react";
import { GraduationCap, Plus, Trash2, Pencil } from "lucide-react";
import { Modal } from "./common";
import {
  students,
  getAllStudents,
  createStudent,
  loginUser,
} from "./api/studentService";
export default function Students() {
  const [token, login] = useState(sessionStorage.token),
    [register, toggle] = useState(false),
    [data, set] = useState({ data: [], total: 0 }),
    [params, filter] = useState({ page: 1, search: "", sort: "name" }),
    [edit, open] = useState(null),
    [msg, status] = useState(""),
    [err, error] = useState("");
  useEffect(() => {
    let stale = false;
    if (token)
      getAllStudents(token, params)
        .then((d) => {
          if (!stale) set(d);
        })
        .catch((e) => error(e.message));
    return () => {
      stale = true;
    };
  }, [token, params]);
  function close() {
    open(null);
    error("");
  }
  async function submit(e) {
    e.preventDefault();
    error("");
    status("");
    const form = new FormData(e.target),
      v = Object.fromEntries(form);
    try {
      if (!token) {
        const r = await loginUser(v, register);
        sessionStorage.token = r.token;
        login(r.token);
        return;
      }
      v.isActive = form.has("active");
      v.marks = edit.marks.map((m, i) => ({
        subject: form.get("subject" + i),
        score: Number(form.get("score" + i)),
      }));
      if (edit._id) await students(token, "PATCH", v, "/" + edit._id);
      else await createStudent(token, v);
      close();
      filter({ ...params, page: 1, search: "" });
      status("Student saved.");
    } catch (e) {
      error(e.message);
    }
  }
  const warning = err && <p role="alert">{err}</p>;
  if (!token)
    return (
      <article className="auth">
        <GraduationCap />
        <h2>{register ? "Create an account" : "Sign in to Student API"}</h2>
        <p>
          Manage your own student records and subject marks. Use sample data for
          practice.
        </p>
        <form onSubmit={submit}>
          <label>
            Email
            <input name="email" type="email" required />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              minLength={8}
              required
              placeholder="At least 8 characters"
            />
          </label>
          {warning}
          <button className="primary">
            {register ? "Register" : "Sign in"}
          </button>
          <button
            type="button"
            onClick={() => {
              toggle(!register);
              error("");
            }}
          >
            {register ? "Back to sign in" : "Create account"}
          </button>
        </form>
      </article>
    );
  return (
    <>
      <div className="row">
        <div>
          <small>{data.total} RECORDS</small>
          <h1>Students</h1>
        </div>
        <div className="actions">
          <button
            onClick={() => {
              sessionStorage.removeItem("token");
              login("");
              set({ data: [], total: 0 });
              status("");
              error("");
            }}
          >
            Sign out
          </button>
          <button
            className="primary"
            onClick={() => open({ marks: [], isActive: true })}
          >
            <Plus />
            Add student
          </button>
        </div>
      </div>
      <article>
        <div className="actions">
          <input
            placeholder="Search by name"
            value={params.search}
            onChange={(e) =>
              filter({ ...params, search: e.target.value, page: 1 })
            }
          />
          <select
            onChange={(e) =>
              filter({ ...params, sort: e.target.value, page: 1 })
            }
          >
            <option value="name">Name A–Z</option>
            <option value="marks">Highest average</option>
          </select>
        </div>
        {!edit && warning}
        <p role="status">{msg}</p>
        {!data.data.length ? (
          <div className="empty">No students found.</div>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {[
                    "Name",
                    "Roll number",
                    "Email",
                    "Marks",
                    "Status",
                    "Actions",
                  ].map((x) => (
                    <th key={x}>{x}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.data.map((s) => (
                  <tr key={s._id}>
                    <td>{s.name}</td>
                    <td>{s.rollNumber}</td>
                    <td>{s.email}</td>
                    <td>
                      {s.marks
                        .map((m) => m.subject + " " + m.score)
                        .join(", ") || "—"}
                    </td>
                    <td>{s.isActive ? "Active" : "Inactive"}</td>
                    <td>
                      <div className="actions">
                        <button
                          className="icon"
                          aria-label="Edit student"
                          onClick={() => open(s)}
                        >
                          <Pencil />
                        </button>
                        <button
                          className="icon"
                          aria-label="Delete student"
                          onClick={async () => {
                            if (confirm("Delete this student?"))
                              try {
                                await students(
                                  token,
                                  "DELETE",
                                  undefined,
                                  "/" + s._id,
                                );
                                filter({ ...params, page: 1 });
                                status("Student removed.");
                              } catch (e) {
                                error(e.message);
                              }
                          }}
                        >
                          <Trash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="row">
          <button
            disabled={params.page <= 1}
            onClick={() => filter({ ...params, page: params.page - 1 })}
          >
            Previous
          </button>
          Page {params.page} of {data.totalPages || 1}
          <button
            disabled={!data.totalPages || params.page >= data.totalPages}
            onClick={() => filter({ ...params, page: params.page + 1 })}
          >
            Next
          </button>
        </div>
      </article>
      {edit && (
        <Modal title={edit._id ? "Edit student" : "Add student"} close={close}>
          <form onSubmit={submit}>
            {[
              ["name", "Name"],
              ["rollNumber", "Roll number"],
              ["email", "Email"],
            ].map(([k, label]) => (
              <label key={k}>
                {label}
                <input
                  name={k}
                  type={k === "email" ? "email" : "text"}
                  required
                  defaultValue={edit[k]}
                />
              </label>
            ))}
            <div>
              <input
                name="active"
                type="checkbox"
                defaultChecked={edit.isActive}
              />{" "}
              Active
            </div>
            {edit.marks.map((m, i) => (
              <div className="actions" key={m.key || i}>
                <input
                  required
                  name={"subject" + i}
                  placeholder="Subject"
                  defaultValue={m.subject}
                />
                <input
                  required
                  name={"score" + i}
                  type="number"
                  min="0"
                  max="100"
                  placeholder="Score"
                  defaultValue={m.score}
                />
                <button
                  type="button"
                  onClick={() =>
                    open({ ...edit, marks: edit.marks.filter((x) => x !== m) })
                  }
                >
                  <Trash2 />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                open({
                  ...edit,
                  marks: [...edit.marks, { key: crypto.randomUUID() }],
                })
              }
            >
              Add subject
            </button>
            {warning}
            <button className="primary">Save student</button>
          </form>
        </Modal>
      )}
    </>
  );
}
