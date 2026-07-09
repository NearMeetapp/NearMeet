import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const migrations = await prisma.$queryRaw<
    { migration_name: string; finished_at: Date | null; started_at: Date; logs: string | null }[]
  >`SELECT migration_name, finished_at, started_at, logs FROM "_prisma_migrations" ORDER BY started_at`;

  console.log("=== _prisma_migrations ===");
  for (const m of migrations) {
    console.log(
      `${m.migration_name}: ${m.finished_at ? "applied" : "FAILED/PENDING"} started=${m.started_at}`,
    );
    if (m.logs) console.log("  logs:", m.logs.slice(0, 500));
  }

  const tables = await prisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public'
      AND tablename IN (
        'ai_conversations', 'ai_messages', 'knowledge_sources', 'knowledge_chunks',
        'knowledge_embeddings', 'knowledge_relations', 'workflows', 'workflow_runs',
        'workflow_steps', 'ai_tool_calls', 'ai_agents', 'agent_memories',
        'prompt_executions', 'search_history'
      )
    ORDER BY tablename
  `;
  const expected = [
    'ai_conversations', 'ai_messages', 'knowledge_sources', 'knowledge_chunks',
    'knowledge_embeddings', 'knowledge_relations', 'workflows', 'workflow_runs',
    'workflow_steps', 'ai_tool_calls', 'ai_agents', 'agent_memories',
    'prompt_executions', 'search_history',
  ];
  const found = tables.map((t) => t.tablename);
  console.log("\n=== step_17 tables ===");
  console.log("found:", found.join(", "));
  const missing = expected.filter((t) => !found.includes(t));
  console.log("missing:", missing.length ? missing.join(", ") : "(none)");

  const enums = await prisma.$queryRaw<{ typname: string }[]>`
    SELECT typname FROM pg_type WHERE typname IN ('CopilotMessageRole', 'KnowledgeSourceType', 'WorkflowStatus')
  `;
  console.log("\n=== step_17 enums ===");
  console.log(enums.map((e) => e.typname).join(", ") || "(none)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
