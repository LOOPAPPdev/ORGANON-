# Manutenção do showroom

## Quando algo muda

| Mudança | O que fazer |
|---|---|
| Componente novo em `@organon/ui` | Crie a story em `stories/04-components` e a nota em `src/registry/components.ts` |
| Rota nova em `apps/web` | Registre em `src/registry/routes.ts` e adicione a tela em `src/screens/index.tsx` |
| Template ou padrão novo | Edite `src/registry/templates.ts` e crie a receita |
| Token novo | Nada: o inventário lê os arquivos DTCG |

Depois, rode nesta ordem:

```bash
pnpm showroom:catalog
```

```bash
pnpm showroom:check
```

```bash
pnpm --filter @organon/showroom build
```

```bash
pnpm showroom:test
```

## Regressão visual

As imagens de referência ficam em `tests/showroom/__screenshots__`, fora do Git. As fontes mudam entre máquinas, e isso geraria falsas diferenças no CI.

1. Na versão boa, crie as referências:

```bash
pnpm showroom:visual --update-snapshots
```

2. Depois da mudança, compare:

```bash
pnpm showroom:visual
```

## Índice visual

`VISUAL-INDEX.md` guarda uma imagem de cada template e de cada tela, em 1440 e 390. Depois do build, gere de novo quando a aparência mudar:

```bash
pnpm showroom:index
```

## Defeito conhecido

A lista `KNOWN`, em `tests/showroom/showroom.spec.ts`, guarda defeitos que esperam decisão. Quando um deles é corrigido, o teste falha e pede para tirar a linha.

## Versões

Anote cada mudança em `CHANGELOG.md`. Correção é patch, adição é minor e remoção é major.
