import { redirect } from 'next/navigation';
import { normalizeTenantSlug } from '@/lib/tenant';

/**
 * Rota Multi-Tenant preparada para o futuro SaaS:
 * Ex.: https://tanovo.app.br/nomeempresa
 *
 * Quando o banco multi-tenant (Supabase/Prisma) for ativado, esta página
 * buscará o Tenant pelo `params.tenant` (slug vinculado ao CNPJ/CPF) e
 * renderizará a Landing Page / Agendamento personalizado daquela unidade.
 */
export default function TenantEntryPage({
  params,
}: {
  params: { tenant: string };
}) {
  const slug = normalizeTenantSlug(params.tenant || '');
  redirect(`/?empresa=${encodeURIComponent(slug)}`);
}
