# ADR-0006 · Landing /organon usa as peças e os tokens de /polis

**Status:** aceito em 2026-12-22 · **Decisor:** responsável pelo produto (correção explícita: "usar o que já existe").

**Contexto.** A primeira versão de `/organon` criou um tema paralelo, um diagrama novo e miniaturas próprias. O responsável rejeitou: o SOT já tem tokens, mockups web3, cards e o workspace.

**Decisão**

```text
/polis            → TopBar · FeatureRow · cenas web3 · cards · "Learn more" ─┐
/polis/dashboard  → RegionGrid A–F · RegionChips (uma região por vez <1024) ─┼─► /organon (só o texto é próprio)
tokens SOT        → claro + [data-theme=dark] nas seções de contraste ───────┘
```

1. Não existe tema `organon`. Cor, tipo, raio e espaço vêm do design system.
2. As cenas recebem os textos por prop; o padrão continua a ser o conteúdo de `/polis`.
3. Contraste = `data-theme="dark"` na seção. O build do design system reemite os tokens derivados nesse escopo.
4. A página tem estrutura de curso: capa, ficha, módulos com ementa e trilha numerada. Cada card leva uma cena web3 da família `mockups` (`course.tsx`), nunca só ícone e texto. Arte de capa = `CourseArt`, na rampa azul do SOT.
5. Sem infográficos próprios. O fluxo usa `NetworkViz`, a rede já existente do workspace.

**Consequências.** Uma mudança de token ou de cena aparece nas duas landings. Componente novo só como extensão da família existente.

**Pendências antes de abrir ao público** (dependem de pessoa): e-mail, endereço e CNPJ; `ORGANON_FORM_ENDPOINT`; Política de Privacidade e Termos; confirmação da resposta 3 das perguntas; revisão jurídica da nota regulatória. Em 2026-12-23 o dono abriu a rota sem login; as pendências continuam abertas.
