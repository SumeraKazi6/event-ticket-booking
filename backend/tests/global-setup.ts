import { execSync } from "node:child_process";

// Applies migrations to a separate test database before the tests run.
export default function setup() {
  execSync("npx prisma migrate deploy", {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: "file:./test.db" },
  });
}
