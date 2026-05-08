import { config } from "dotenv";
config({ path: ".env.local" });

import { migrate } from "../lib/db";

async function main() {
  console.log("Running migrations…");
  await migrate();
  console.log("✓ Migrations complete");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
