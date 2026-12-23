# Modelo de saída

Resumo na conversa primeiro, XLSX depois, gravação no CRM só com aprovação.

---

## Resumo na conversa

```
## Lista de possíveis clientes — <quantidade> empresas

<Uma frase sobre qual acabou sendo o perfil.>

### Comece por estes

1. **<Empresa>** — <porte, local> · <o sinal, com data e fonte>
   <Nome do contato, cargo, como chegar a ele>
2. ...

<Até 10.>

### Sobre esta lista

Montada a partir de <n> dos seus clientes. Perfil: <uma linha>.
Fonte: <Apollo | pesquisa na web>. <quantidade> empresas atingiram o critério; outras <n>
foram achadas e cortadas por baixa adequação.

<Lista completa anexada em XLSX com todas as colunas.>
```

Dez na conversa é o número certo. É o que um dono realmente lê antes de decidir se a lista presta.

---

## Exemplo resolvido

```
## Lista de possíveis clientes — 47 empresas

Seus melhores clientes são administradores de imóveis comerciais com 3 a 15 prédios
em até 25 milhas que chegaram por indicação, não os chamados residenciais de
emergência que formam a maior parte do seu volume.

### Comece por estes

1. **Ridgeline Property Group** — 6 prédios, 18 mi · Pediu alvará para um 7º
   em 14 de mar (registros do condado). O fornecedor atual de climatização tem três
   avaliações de 2 estrelas neste trimestre.
   Dana Whitfield, Facilities Director · linha direta verificada

2. **Corwin & Bay Management** — 9 prédios, 11 mi · Contratou um gerente de
   instalações, publicado em 2 de abr. Divide um inquilino com seu cliente Alder Street
   Partners: possível indicação.
   Marcus Ilo, Operations Director · e-mail inferido, não verificado

3. **Fairmount Commercial** — 4 prédios, 23 mi · Abriu o segundo
   local em fevereiro.
   Contato desconhecido; só o telefone geral do escritório

### Sobre esta lista

Montada a partir de 340 dos seus clientes. Perfil: administradores de imóveis comerciais,
3–15 prédios, em até 25 milhas, vindos por indicação, contrato de manutenção primeiro.
Fonte: pesquisa na web (Apollo não conectado): pedidos de alvará do condado,
lista da associação de imóveis e plataformas de avaliações.
47 empresas atingiram o critério; outras 61 foram achadas e cortadas por baixa adequação.

Lista completa anexada em XLSX.
```

Repare na linha 3. Contato desconhecido, mantida mesmo assim, marcada com honestidade. O dono talvez já a conheça.

---

## Colunas do XLSX

Nesta ordem. As seis primeiras são as que se usam; o resto é evidência.

| Coluna | Notas |
|---|---|
| Ordem | 1 a n |
| Empresa | |
| Por que agora | O sinal, em uma frase, com a data |
| Contato | Nome e cargo, ou "desconhecido" |
| Caminho de contato | E-mail, telefone ou o caminho para achar um |
| Confiança do contato | verificado · inferido · desconhecido |
| Pontuação de adequação | 0–10 |
| Pontuação de sinal | 0–10 |
| Pontuação de acesso | 0–10 |
| Pontuação total | |
| Porte | Funcionários, locais ou faixa de receita |
| Local | Cidade e distância do dono |
| Fonte do sinal | De onde veio o gatilho, com link quando houver |
| Caminho de indicação | Cliente ou conexão em comum, se houver |
| Notas | O que não coube acima |

Congele a linha de cabeçalho. Ordene por pontuação total decrescente. Formate as pontuações como números, não texto.

---

## A gravação no CRM

Só depois de um sim explícito, e só depois de dizer exatamente o que vai acontecer:

```
Pronto para adicionar ao HubSpot: 47 empresas e 39 contatos, com a etiqueta
"prospect-list-2026-07". Nada existente é modificado. Diga "pode ir" e eu crio.
```

Cite a etiqueta. Confirme que nada existente é tocado. Uma importação em massa ruim leva horas para desfazer, e o dono não tem como pré-visualizá-la.

Se ele recusar, o XLSX é a entrega. É um resultado completo, não parcial.

---

## A confiança do contato não é opcional

Toda linha de contato traz seu nível de confiança.

- **verificado** — o endereço ou número veio de uma fonte que o confirma
- **inferido** — construído a partir de um padrão, como um formato comum de e-mail
- **desconhecido** — nenhum caminho encontrado

Enviar a endereços inferidos em volume é como um domínio acaba marcado como spam. Esse dano dura meses e atinge também o e-mail com clientes reais do dono. Marque, para que a etapa de abordagem possa tratá-los de outro jeito.
