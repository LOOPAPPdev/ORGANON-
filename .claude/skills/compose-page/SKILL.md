---
name: compose-page
description: Monta o mapa de composição de uma página do ÓRGANON antes do código. Use quando a pessoa pedir uma página, tela, layout ou redesenho, ou perguntar quais componentes usar.
---
# Mapa de composição

Entrega: um mapa, sem código.

1. Leia `docs/design-system/showroom/ROUTE-MATRIX.md` e ache a rota mais parecida.
2. Leia `docs/design-system/showroom/INVENTORY.md` e `apps/showroom/src/registry/templates.ts`.
3. Escolha **um** template. Se dois servirem, escolha o que responde à pergunta principal da tela.
4. Escolha os padrões. Siga as regras de `PATTERN_NOTES`.
5. Para cada zona, indique componente, variante e props principais. Confira as props na story ou no código.
6. Liste os estados: carregando, vazio, erro, sem permissão e sucesso.
7. Procure lacunas. Um componente novo só entra se nenhuma variante e nenhuma composição resolver.

## Formato da resposta

| Zona | Padrão | Componente e variante | Estado coberto | Story de referência |
|---|---|---|---|---|

Depois da tabela, escreva:

- **Template:** nome e motivo, em uma frase.
- **Tela mais parecida:** rota e story.
- **Lacunas:** nenhuma, ou o componente proposto com a justificativa.
- **Comportamento:** 390, 768, 1024 e 1440.
