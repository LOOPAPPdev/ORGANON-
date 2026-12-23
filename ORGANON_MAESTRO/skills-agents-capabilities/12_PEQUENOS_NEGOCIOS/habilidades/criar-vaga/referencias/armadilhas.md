# Armadilhas

## 1. Estado do login no DocuSign

✗ **Errado:** o Claude navega até `https://app.docusign.com` e tenta na hora
enviar a carta-proposta sem verificar se o usuário está com a sessão iniciada.

✓ **Certo:** logo depois de abrir o DocuSign, verifique se há uma tela de login.
Se aparecer um pedido de login, pare, peça ao usuário que entre e espere a
confirmação antes de continuar.

**Por que importa:** o DocuSign redireciona em silêncio sessões não autenticadas. Se a
verificação de login for pulada, a automação tenta clicar em elementos que não existem
e falha no meio do fluxo sem um erro claro.

---

## 2. Dados do candidato ausentes antes de entrar no navegador

✗ **Errado:** o Claude chega à Fase 6, abre o DocuSign no Chrome e então pergunta no meio do fluxo:
"Qual é o e-mail do candidato?"

✓ **Certo:** se o usuário escolheu entrega pelo DocuSign na Fase 1, reúna o nome
completo e o e-mail do candidato antes de a Fase 6 começar, na Fase 1 ou no
fim da Fase 5. Nunca entre no fluxo do navegador sem os dois campos.

**Por que importa:** interromper uma sessão de navegador aberta para reunir dados que faltam
atrapalha o estado da automação e confunde o usuário.

---

## 3. Perguntar de novo o contexto que o usuário já deu

✗ **Errado:** o usuário diz "precisamos contratar um gerente de produto sênior, totalmente remoto, USD 160–180k"
e a Fase 1 pergunta título, local e remuneração assim mesmo.

✓ **Certo:** extraia título, local e remuneração da mensagem, confirme
em uma única frase e pergunte só pelos campos que de fato faltam.

**Por que importa:** a habilidade exige explicitamente "uma pergunta de esclarecimento focada
em vez de um formulário longo". Perguntas redundantes quebram a confiança e atrasam o fluxo.

---

## 4. Ampliar em silêncio o formato existente do usuário

✗ **Errado:** o usuário tem um anúncio de 3 seções arquivado. O Claude produz um anúncio de 7 seções
com base em `estrutura-da-vaga.md` sem perguntar.

✓ **Certo:** compare o formato existente do usuário com a referência, identifique as seções
que faltam e faça uma pergunta: "Sua descrição de cargo atual tem X e Y; quer que eu acrescente Z
ou mantenha o formato atual?"

**Por que importa:** o formato do usuário é a fonte da verdade. Trocá-lo em silêncio
pode conflitar com padrões internos de RH ou jurídicos que o usuário não mencionou.

---

## 5. Inventar valores de remuneração

✗ **Errado:** nenhuma faixa salarial foi informada, então o Claude escreve "USD 120,000–USD 150,000 conforme experiência"
no anúncio ou na carta-proposta.

✓ **Certo:** se a remuneração não foi informada, omita a faixa do anúncio por completo.
Na carta-proposta, use `[SALÁRIO ANUAL — confirmar com o RH]` como marcador entre colchetes.

**Por que importa:** inventar valores de remuneração cria responsabilidade jurídica e de RH.
As instruções da habilidade são explícitas: "Não invente uma faixa."
