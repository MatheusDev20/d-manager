-- Habilita row level security em todas as tabelas do schema "public".
--
-- No Supabase o schema "public" é exposto pelo PostgREST, então sem RLS
-- qualquer um com a anon key (que é pública) consegue ler e escrever nessas
-- tabelas pela API REST. O Prisma cria as tabelas sem RLS, que é o default do
-- Postgres, e por isso todas nasceram expostas.
--
-- Nenhuma policy é criada de propósito: a aplicação só acessa o banco via
-- Prisma, com o role dono das tabelas, que faz bypass de RLS. RLS ligada e sem
-- policy significa "nada passa pelo PostgREST", que é exatamente o que
-- queremos aqui.
--
-- Importante: não usar FORCE ROW LEVEL SECURITY. É ele que aplica RLS também
-- ao dono da tabela, e aí o Prisma pararia de enxergar qualquer linha.

ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "organizations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "developers" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "tasks" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "dailys" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "pr_reviewer_schedules" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "daily_host_schedules" ENABLE ROW LEVEL SECURITY;
