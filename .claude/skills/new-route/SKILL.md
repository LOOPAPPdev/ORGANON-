---
name: new-route
description: Cria uma rota ou página nova em apps/web reutilizando template, padrões e componentes do design system. Use quando a pessoa pedir para criar, adicionar ou refazer uma rota, página ou tela do ÓRGANON.
---
# Rota nova

## 1. Mapa primeiro
Siga a skill `compose-page` e apresente o mapa. Não escreva código antes disso.
Pare e peça decisão só se houver componente novo, token novo ou dúvida que mude o resultado. Sem isso, siga.

## 2. Implemente
1. Leia `docs/contracts/routes.md` e a rota mais parecida.
2. Copie a estrutura da receita em `apps/showroom/src/templates`.
3. Registre a rota no `routes.ts` da área.
4. No loader, confira o acesso com os utilitários existentes (`requireCan`, `requireProject`). Dado de cliente fica isolado por projeto.
5. Trate os estados do mapa.

## 3. Registre no showroom
1. `apps/showroom/src/registry/routes.ts`: template, padrões e tela.
2. `apps/showroom/src/screens/index.tsx`: a tela real, com dados fictícios.
3. `apps/showroom/stories/07-storyboard/<tipologia>.stories.tsx`: a story e os estados que importam.
4. Rode `pnpm showroom:catalog`.

## 4. Valide
Siga a skill `validate-ui`. Informe o resultado real de cada comando.

## Pronto quando
- O código segue o mapa ou explica o desvio.
- `pnpm showroom:check` passa.
- Nenhum valor visual ficou fora de token.
