import { Tenant } from '@/types/tanovo';

/**
 * Base Multi-Tenant preparada para evolução SaaS (tanovo.app.br/[nomeempresa]).
 * Cada unidade/cliente terá seu próprio slug único vinculado ao CNPJ ou CPF.
 */
export const DEFAULT_TENANT: Tenant = {
  id: 'tenant-tanovo-matriz',
  slug: 'tanovo-matriz',
  name: 'Lava a Jato Tá Novo',
  document: '00.000.000/0001-00',
  plan: 'pro',
  active: true,
};

export const SAAS_BASE_DOMAIN = 'tanovo.app.br';

export function normalizeTenantSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function getTenantUrl(slug: string): string {
  const clean = normalizeTenantSlug(slug || DEFAULT_TENANT.slug);
  return `https://${SAAS_BASE_DOMAIN}/${clean}`;
}
