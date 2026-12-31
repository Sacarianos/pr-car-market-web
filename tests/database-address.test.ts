import { expect, test } from "vitest";
import { signInOf, withSignIn } from "../scripts/database-address.ts";

const OWNER = "postgresql://owner:p%40ss@db.example.com/cars?sslmode=require";

test("the website's address never has the owner's password", () => {
  const address = "postgresql://website:new@db.example.com/cars?sslmode=require";
  expect(withSignIn(OWNER, "website", "new")).toBe(address);
  const other = "postgresql://db.example.com/cars?sslmode=require&user=owner&password=p%40ss";
  expect(withSignIn(other, "website", "new")).toBe(address);
});

test("psql gets the sign-in apart from its command, and an unclear one stops", () => {
  expect(signInOf(OWNER)).toEqual({
    PGHOST: "db.example.com",
    PGPORT: "5432",
    PGUSER: "owner",
    PGPASSWORD: "p@ss",
    PGDATABASE: "cars",
    PGSSLMODE: "require",
  });
  for (const unclear of [
    "postgresql://db.example.com/cars",
    "postgresql://owner:a@db.example.com/cars?password=b",
  ])
    expect(() => signInOf(unclear)).toThrow("needs its sign-in");
});
