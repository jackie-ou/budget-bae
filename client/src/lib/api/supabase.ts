import type { PostgrestError } from "@supabase/supabase-js";

import type { Api } from "@/lib/api/types";
import type {
    Budget,
    BudgetKind,
    Category,
    Expense,
    ExpenseInput,
    MonthSettlement,
    Person,
} from "@/lib/types";
import { supabase } from "@/utils/supabase";

interface ExpenseRow {
  id: number;
  created_at: string;
  title: string;
  type: "joint" | "individual";
  card_owner: number;
  purchase_owner: number | null;
  amount: number;
  expense_date: string;
  category_id: number;
}

interface CategoryRow {
  id: number;
  name: string;
  sort_order: number;
}

interface UserRow {
  id: number;
  name: string;
}

interface BudgetRow {
  type: string;
  month: string;
  amount: number;
}

interface SettlementRow {
  month: string;
  settled: boolean;
  locked: boolean;
  settled_at: string | null;
  net_transfer: number | null;
}

export interface Lookups {
  personFromId(id: number): Person;
  idFromPerson(person: Person): number;
  categoryFromId(id: number): string;
  idFromCategory(name: string): number;
}

// Fetches the data from the users and categories tables before conversion
// to app interface.
export async function loadLookups(): Promise<Lookups> {
  // Fetch data from the users and categories tables
  const [usersResult, categoriesResult] = await Promise.all([
    supabase
      .from("users")
      .select("id, name"),
    supabase
      .from("categories")
      .select("id, name, sort_order"),
  ]);

  // Throw errors for failed queries
  if (usersResult.error) throw usersResult.error;
  if (categoriesResult.error) throw categoriesResult.error;

  // Return fetched data
  const users: UserRow[] = usersResult.data;
  const categories: CategoryRow[] = categoriesResult.data;

  return {
    personFromId(id) {
      const user = users.find((u) => u.id === id);
      if (!user) throw new Error(`Unknown user id ${id}`);
      return user.name.toLowerCase() as Person;
    },

    idFromPerson(name) {
      const user = users.find((u) => u.name.toLowerCase() === name.toLowerCase());
      if (!user) throw new Error(`Unknown user name ${name}`);
      return user.id;
    },

    categoryFromId(id) {
      const category = categories.find((c) => c.id === id);
      if (!category) throw new Error(`Unknown category id ${id}`);
      return category.name;
    },

    idFromCategory(name) {
      const category = categories.find((c) => c.name === name);
      if (!category) throw new Error(`Unknown category name ${name}`);
      return category.id;
    }
  };
}