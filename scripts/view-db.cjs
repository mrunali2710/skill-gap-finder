require("dotenv/config");
const { Pool } = require("pg");

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });

  try {
    const users = await pool.query(
      'SELECT id, name, email, "createdAt" FROM "User" ORDER BY "createdAt" DESC',
    );
    const analyses = await pool.query(
      'SELECT id, "userId", score, array_length(strengths, 1) AS strength_count, array_length(gaps, 1) AS gap_count, "createdAt" FROM "Analysis" ORDER BY "createdAt" DESC',
    );

    console.log("\n=== Users ===");
    console.table(users.rows);

    console.log("\n=== Analyses ===");
    console.table(analyses.rows);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Failed to read database:", error.message);
  process.exit(1);
});
