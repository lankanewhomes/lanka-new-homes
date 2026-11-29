import { describe, expect, it } from "vitest";
import { isBrokenBody, retryQuery } from "./retry";

const body = `[{"slug":"a","data":{"id": 1, "name": "${"x".repeat(400)}`; // a rows answer cut off part-way: not valid JSON

describe("retryQuery", () => {
  it("returns a good answer straight away", async () => {
    let calls = 0;
    const result = await retryQuery(async () => { calls += 1; return { data: [1], error: null }; });
    expect(calls).toBe(1);
    expect(result.data).toEqual([1]);
  });

  it("tries again when the answer arrived damaged, and succeeds when the next one is whole", async () => {
    let calls = 0;
    const result = await retryQuery(async () => { calls += 1; return calls === 1 ? { data: null, error: { message: body } } : { data: [1], error: null }; });
    expect(calls).toBe(2);
    expect(result.error).toBeNull();
  });

  it("does not retry an ordinary database error", async () => {
    let calls = 0;
    const result = await retryQuery(async () => { calls += 1; return { data: null, error: { message: 'relation "projects" does not exist' } }; });
    expect(calls).toBe(1);
    expect(result.error?.message).toBe('relation "projects" does not exist');
  });

  it("gives up after the tries and reports a short message, not the whole body", async () => {
    let calls = 0;
    const result = await retryQuery(async () => { calls += 1; return { data: null, error: { message: body } }; }, 2);
    expect(calls).toBe(2);
    expect(result.error?.message.length).toBeLessThan(300);
    expect(result.error?.message).toContain("arrived damaged");
  });

  it("tells a damaged body from a short error text", () => {
    expect(isBrokenBody(body)).toBe(true);
    expect(isBrokenBody("canceling statement due to statement timeout")).toBe(false);
    expect(isBrokenBody('{"short":true}')).toBe(false);
  });
});
