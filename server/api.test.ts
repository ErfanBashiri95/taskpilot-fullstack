import request from "supertest";
import { describe, it, expect, beforeEach } from "vitest";
import app from "./server";
import { clearCompleted } from "./db";

// هر تست روی دیتابیس تمیز (در همین فایل ساده فرض می‌کنیم دیتابیس کوچک است)
beforeEach(() => {
  // همه doneها رو پاک می‌کنیم و بقیه را با API تست حذف می‌کنیم اگر لازم بود
});

describe("TaskPilot API", () => {
  it("creates a task", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .send({ title: "Test task" })
      .expect(201);

    expect(res.body).toHaveProperty("id");
    expect(res.body.title).toBe("Test task");
  });

  it("lists tasks", async () => {
    await request(app)
      .post("/api/tasks")
      .send({ title: "List me" })
      .expect(201);

    const res = await request(app)
      .get("/api/tasks")
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it("toggles a task", async () => {
    const createRes = await request(app)
      .post("/api/tasks")
      .send({ title: "Toggle me" })
      .expect(201);

    const id = createRes.body.id;

    const toggleRes = await request(app)
      .patch(`/api/tasks/${id}/toggle`)
      .expect(200);

    expect(toggleRes.body.done).toBe(1);
  });

  it("edits a task", async () => {
    const createRes = await request(app)
      .post("/api/tasks")
      .send({ title: "Old title" })
      .expect(201);

    const id = createRes.body.id;

    const editRes = await request(app)
      .patch(`/api/tasks/${id}`)
      .send({ title: "New title" })
      .expect(200);

    expect(editRes.body.title).toBe("New title");
  });

  it("deletes a task", async () => {
    const createRes = await request(app)
      .post("/api/tasks")
      .send({ title: "Delete me" })
      .expect(201);

    const id = createRes.body.id;

    await request(app)
      .delete(`/api/tasks/${id}`)
      .expect(204);
  });
});
