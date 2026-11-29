import { describe, expect, it, vi } from "vitest";

import { loadLookups } from "@/lib/api/supabase";

const { from } = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock("@/utils/supabase", () => ({ supabase: { from } }));

describe("loadLookups", () => {
  it("returns users and categories", async () => {
    from.mockImplementation((table: string) => ({
      select: () =>
        Promise.resolve({
          data: table === "users" ? [{ id: 1, name: "Sam" }] : [],
          error: null,
        }),
    }));

    await expect(loadLookups()).resolves.toEqual({
      users: [{ id: 1, name: "Sam" }],
      categories: [],
    });
  });

  it("throws when users query fails", async () => {
    // Arrange: the users query fails
    const usersError = { message: "users query failed" };

    from.mockImplementation((table: string) => ({
      select: () =>
        Promise.resolve(
          table === "users"
            ? { data: null, error: usersError }
            : { data: [], error: null },
        ),
    }));

    // Assert: loadLookup rejects with the error
    await expect(loadLookups()).rejects.toEqual(usersError);
  });
});
