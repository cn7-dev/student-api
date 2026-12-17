import { api } from "../common";
export const loginUser = (credentials, register) =>
  api("/api/auth/" + (register ? "register" : "login"), "POST", credentials);
export const students = (token, method = "GET", body, path = "") =>
  api("/api/students" + path, method, body, token);
export const getAllStudents = (token, params) =>
  students(token, "GET", undefined, "?" + new URLSearchParams(params));
export const createStudent = (token, data) => students(token, "POST", data);
