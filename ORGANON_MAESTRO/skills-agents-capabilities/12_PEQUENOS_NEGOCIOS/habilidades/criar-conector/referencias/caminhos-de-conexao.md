# Caminhos de conexão

Opções em ordem de preferência. Prefira a sem graça: o dono não consegue depurar uma integração esperta que falha em novembro.

**Não existe caminho de criação por API direta.** Mesmo quando uma ferramenta tem uma API REST limpa e documentada, não crie um conector à mão contra ela: esse código passa a ser do negócio para manter (tratamento de tokens, limites de requisições, mudanças silenciosas do fornecedor), e ninguém aqui vai mantê-lo. Quando o diretório de conectores do Claude não tem nada, o caminho de criação é o Zapier.

---

## 1. Conector do Claude / servidor MCP existente

**Quando:** existe um no diretório de conectores do Claude (ou no registro MCP) e ele cobre a necessidade.

Sempre a primeira escolha. Outra pessoa o mantém, ele sobrevive a mudanças na API do fornecedor e não há nada próprio para quebrar.

Trabalho: instalar, autenticar, verificar o escopo. Em geral, minutos.

---

## 2. Conexão pelo Zapier

**Quando:** nada no diretório, e a ferramenta é um dos 8,000+ aplicativos do Zapier. É o caminho de criação quando o diretório não tem nada; a mecânica está em `usar-zapier.md`.

Bom para: "quando uma ordem de serviço for criada, faça X". O Zapier cuida do gatilho e do encanamento.

Ruim para: buscas históricas em massa ou qualquer coisa de alto volume. O Zapier cobra por tarefa, e a conta piora rápido.

**Diga o custo em voz alta.** Um dono que descobre uma conta mensal do Zapier de USD 70 que não esperava culpa a integração, e não está errado.

```
Isto funciona pelo Zapier. Cerca de 40 tarefas por dia no seu volume, que é o
plano de USD 30 deles. Tudo bem se valer a pena; é bom saber antes de criar.
```

---

## 3. Exportação agendada

**Quando:** não está no diretório nem no Zapier, mas o sistema consegue enviar por e-mail ou depositar um arquivo em horário marcado.

**Subestimada.** Sem tokens para expirar, sem limites de requisições, sem mudanças de API. Para uma necessidade de uma vez por dia, muitas vezes é estritamente melhor do que uma integração ao vivo.

Configure:

1. Configure a exportação no sistema de origem: diária, para um endereço específico
2. Vigie essa caixa de entrada à espera do arquivo
3. Leia e use

O principal ponto fraco é a demora. Uma exportação diária não serve a nada que precise de dados da última hora. Diga isso em vez de deixar o dono descobrir.

**O modo de falha é silencioso.** Se a exportação parar de chegar, nada dá erro; os dados só envelhecem. Inclua uma verificação: se nenhum arquivo chegou em mais tempo do que o intervalo esperado, diga isso bem alto.

---

## 4. Contorno pela tela

**Quando:** todo o resto falhou e a necessidade é real.

Frágil por natureza. Quebra sempre que o fornecedor muda a tela, o que ele faz sem aviso.

Só é adequado quando:

- Os dados de fato não podem ser alcançados de outro jeito
- A necessidade é importante o bastante para justificar a manutenção
- O dono entende que vai quebrar, e mais ou menos com que frequência

Diga com clareza:

```
Isto funcionaria, mas está preso com fita adesiva: qualquer mudança de tela do
lado deles quebra, e você não teria aviso além de os dados pararem.

Antes de irmos por aí: dá para você exportar isto à mão uma vez por semana? Menos esperto,
mas ainda vai funcionar no ano que vem.
```

Recomendar a exportação manual em vez da automação frágil costuma ser a decisão certa, e donos respeitam quem diz isso.

---

## Escolher quando vários funcionam

| Prioridade | Raciocínio |
|---|---|
| Menos peças móveis | Cada componente é algo que pode quebrar sem ninguém ver |
| Nada para manter | O dono não consegue depurar e não vai pagar alguém para isso |
| Falha com barulho | Falha silenciosa é pior do que conector nenhum |
| Só leitura quando possível | Acesso mais estreito, consequências menores |
| Sem custo por tarefa | A menos que o dono tenha concordado com ele |

**Um CSV diário que sempre funciona vence uma API ao vivo que quebra a cada trimestre.** O que o dono de fato exige é que o resumo da manhã esteja certo, não que a integração seja elegante.

---

## Definir o escopo da criação

Seja qual for o caminho, crie só o que foi definido no escopo.

```
Errado: conectar o ServiceTrade.
Certo:  puxar todo dia as ordens de serviço abertas, com cliente, descrição e responsável,
        para que apareçam no resumo da manhã.
```

A segunda dá para criar hoje à tarde e testar contra uma resposta conhecida. A primeira é um projeto sem definição de pronto.

Mais endpoints podem ser acrescentados quando algo precisar deles. Criar toda a superfície da API de início significa proteger e manter código que nada usa.
