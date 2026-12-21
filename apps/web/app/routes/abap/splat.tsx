// /abap/* — unknown path inside the ABAP area: 404 with a way back (keeps the shell's `/abap/*` mount).
import { data } from 'react-router';
import { Button, EmptyState } from '@organon/ui';

export function meta() {
  return [{ title: 'Página não encontrada · ABAP · ORGANON' }];
}

export function loader() {
  return data({ notFound: true }, { status: 404 });
}

export default function AbapNotFound() {
  return <EmptyState title="Página não encontrada" description="Este endereço não existe na área ABAP." action={<Button href="/abap">Voltar ao ABAP</Button>} />;
}
