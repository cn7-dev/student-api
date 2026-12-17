import test from "node:test";
import request from "supertest";
import app from "../server.js";
test("authentication and records", async () => {
  const api = request(app),
    creds = {
      email: crypto.randomUUID() + "@example.com",
      password: crypto.randomUUID(),
    };
  await api.get("/health").expect(200);
  await api.get("/api/students").expect(401);
  await api.post("/api/auth/register").send(creds).expect(201);
  const { body } = await api.post("/api/auth/login").send(creds).expect(200);
  await api.post("/api/auth/refresh").send(body).expect(200);
  const auth = "Bearer " + body.token,
    s = {
      name: "Sample",
      rollNumber: "123",
      email: "sample@example.org",
      marks: [{ subject: "Math", score: 90 }],
    };
  const path = "/api/students";
  const result = await api
    .post(path)
    .set("Authorization", auth)
    .send(s)
    .expect(201);
  await api.post(path).set("Authorization", auth).send(s).expect(409);
  const url = path + "/" + result.body.id;
  await api
    .get(path + "?search=amp&sort=marks&limit=1")
    .set("Authorization", auth)
    .expect(200, /Sample/);
  await api.get(url).set("Authorization", auth).expect(200);
  await api.put(url).set("Authorization", auth).send(s).expect(200);
  await api
    .patch(url)
    .set("Authorization", auth)
    .send({ name: "Updated" })
    .expect(200, /Updated/);
  await api.delete(url).set("Authorization", auth).expect(204);
  await api.get(url).set("Authorization", auth).expect(404);
});
