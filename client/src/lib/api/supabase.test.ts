import { beforeEach, describe, expect, it, vi } from "vitest";

import { loadLookups } from "@/lib/api/supabase";

const { from } = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock("@/utils/supabase", () => ({ supabase: { from } }));

// Rows as they come back from Supabase
const users = [
  { id: 1, name: "Dorothy" },
  { id: 2, name: "Jackie" },
];
const categories = [
  { id: 1, name: "Groceries", sort_order: 1 },
  { id: 2, name: "Dining", sort_order: 2 },
];

// Makes each table's query resolve to the given result
function mockTables(results: Record<string, { data: unknown; error: unknown }>) {
  from.mockImplementation((table: string) => ({
    select: () => Promise.resolve(results[table]),
  }));
}

describe("loadLookups", () => {
  describe("when both queries succeed", () => {
    beforeEach(() => {
      mockTables({
        users: { data: users, error: null },
        categories: { data: categories, error: null },
      });
    });

    it("finds a person from a user id", async () => {
      const lookups = await loadLookups();
      expect(lookups.personFromId(1)).toBe("dorothy");
      expect(lookups.personFromId(2)).toBe("jackie");
    });

    it("finds a user id from a person", async () => {
      const lookups = await loadLookups();
      expect(lookups.idFromPerson("dorothy")).toBe(1);
      expect(lookups.idFromPerson("jackie")).toBe(2);
    });

    it("finds a category name from a category id", async () => {
      const lookups = await loadLookups();
      expect(lookups.categoryFromId(1)).toBe("Groceries");
    });

    it("finds a category id from a category name", async () => {
      const lookups = await loadLookups();
      expect(lookups.idFromCategory("Groceries")).toBe(1);
    });

    it("throws for an unknown user id", async () => {
      const lookups = await loadLookups();
      expect(() => lookups.personFromId(9)).toThrow("Unknown user id 9");
    });

    it("throws for an unknown category id", async () => {
      const lookups = await loadLookups();
      expect(() => lookups.categoryFromId(9)).toThrow("Unknown category id 9");
    });

    it("throws for an unknown category name", async () => {
      const lookups = await loadLookups();
      expect(() => lookups.idFromCategory("Rent")).toThrow(
        "Unknown category name Rent",
      );
    });
  });

  it("throws when the users query fails", async () => {
    const usersError = { message: "users query failed" };
    mockTables({
      users: { data: null, error: usersError },
      categories: { data: categories, error: null },
    });

    await expect(loadLookups()).rejects.toEqual(usersError);
  });

  it("throws when the categories query fails", async () => {
    const categoriesError = { message: "categories query failed" };
    mockTables({
      users: { data: users, error: null },
      categories: { data: null, error: categoriesError },
    });

    await expect(loadLookups()).rejects.toEqual(categoriesError);
  });
});
