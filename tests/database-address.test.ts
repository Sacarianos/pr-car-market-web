import { expect, test } from "vitest";
import { directOf, signInOf, withSignIn } from "../scripts/database-address.ts";

const OWNER =
  "postgresql://owner:p%40ss@db.example.com/cars?sslmode=require&channel_binding=require";

test("the website's address never has the owner's password", () => {
  const address =
    "postgresql://website:new@db.example.com/cars?sslmode=require&channel_binding=require";
  expect(withSignIn(OWNER, "website", "new")).toBe(address);
  const other =
    "postgresql://db.example.com/cars?sslmode=require&channel_binding=require&user=owner&password=p%40ss";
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
    PGCHANNELBINDING: "require",
  });
  for (const unclear of [
    "postgresql://db.example.com/cars",
    "postgresql://owner:a@db.example.com/cars?password=b",
  ])
    expect(() => signInOf(unclear)).toThrow("needs its sign-in");
});

test("setting up uses a connection of its own", () => {
  const rest = "c-1.us-east-1.aws.neon.tech/cars-pooler.x";
  expect(directOf(`postgresql://a:b@ep-one-pooler.${rest}`)).toBe(
    `postgresql://a:b@ep-one.${rest}`,
  );
  expect(directOf(OWNER)).toBe(OWNER);
});
