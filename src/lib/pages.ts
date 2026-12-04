export interface PageDef {
  id: string;
  path: string;
  label: string;
}

export const pages: PageDef[] = [
  { id: 'overview', path: '/', label: 'Overview Dashboard' },
  { id: 'analysis', path: '/analysis', label: 'New Regulatory Analysis' },
  { id: 'corpus', path: '/corpus', label: 'Regulatory Corpus Upload' },
  { id: 'conflicts', path: '/conflicts', label: 'Conflict Matrix' },
  { id: 'architecture', path: '/architecture', label: 'Architecture Designer' },
  { id: 'policy', path: '/policy', label: 'Policy Generator' },
  { id: 'amendments', path: '/amendments', label: 'Amendment Simulator' },
  { id: 'evidence', path: '/evidence', label: 'Evidence Vault' },
  { id: 'audit', path: '/audit', label: 'Audit History' },
];
