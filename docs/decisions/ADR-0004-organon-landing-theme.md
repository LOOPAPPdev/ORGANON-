# ADR-0004 — Landing ORGANON em `/organon`, com tema próprio do design system

- **Estado:** aceito
- **Data:** 2026-12-22
- **Quem decidiu:** o dono do produto, por mensagem (briefing "landing ORGANON · Corporate AI Literacy", com os valores de token). O agente só registra.
- **Altera:** ADR-0001 só para `/organon`. DS-1, DS-2 e DS-3 continuam valendo nas outras rotas.

## Decisão
- `/organon` MUST usar os componentes de `@organon/ui` e o tema `organon` de `@organon/design-system`. É tema, não fork (ADR-0001 §6).
- O tema tem dois escopos: `[data-theme='organon']` (claro) e `[data-theme='organon-navy']` (palcos). As fontes de valor são `themes/organon.json` e `themes/organon-navy.json`.
- `--color-success` é verde neste tema e marca só validação humana ou item confirmado, sempre com ícone ou texto.
- As fontes Inter, Inter Tight e JetBrains Mono (licença OFL) são hospedadas no próprio Worker. Só esta rota as carrega.
- `ProcessGraph` (`@organon/ui`) é o único grafo da página: hero, antes/depois, mapa e encontro 1.

## Diferenças em relação ao briefing
| Briefing | Feito | Motivo |
|---|---|---|
| Next.js App Router | React Router 7 no mesmo Worker | `apps/web` é a app única (`docs/contracts/routes.md`) |
| `{{EMAIL}}`, `{{ENDERECO}}`, `{{CNPJ}}` no texto | Item omitido até existir valor | Não publicar marcador nem inventar dado |
| Links de Privacidade e Termos | Texto sem link | Os documentos não existem |

## Acesso
A rota nasce **protegida por login**. O próprio briefing (§10) lista pendências "antes de publicar". Para abrir ao público, depois de resolvê-las:
1. Preencher `company` em `apps/web/app/routes/organon/content/pt-BR.ts`.
2. Cadastrar `ORGANON_FORM_ENDPOINT` (HTTPS) no Worker. Sem ele, o envio mostra erro; nunca um sucesso falso.
3. Publicar a Política de Privacidade (LGPD) e os Termos de Uso.
4. Confirmar a resposta 3 do FAQ e a nota regulatória com o jurídico.
5. Incluir `/organon` (e `/organon.data`) em `PUBLIC` (`packages/auth/src/middleware.ts`) e trocar `access` no hub, no e2e e em `routes.md`.
6. Definir proteção contra envio automático (spam) no formulário.
