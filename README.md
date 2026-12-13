# WIG PRICE 💜

Aplicativo para precificar wigs e perucas de cosplay: custos de materiais, horas trabalhadas, orçamentos para clientes, pagamentos e estoque. Funciona offline e os dados ficam salvos no próprio aparelho.

## Novidades da versão 2.1 ✨

📖 **Tutorial completo em PDF:** [docs/Tutorial-WIG-PRICE.pdf](docs/Tutorial-WIG-PRICE.pdf) — também anexado em cada versão na página Releases:
https://github.com/lucasgameplaysantos2539-alt/Wing-price/releases/latest/download/Tutorial-WIG-PRICE.pdf

Feitas para economizar tempo no dia a dia (tudo que existia na 2.0 continua igual):
- 💬 **Mensagens prontas no WhatsApp**: confirmar pedido, sinal recebido, andamento, wig pronta, lembrete de pagamento e pedir avaliação, com nome, valor, sinal, saldo, prazo e Pix preenchidos sozinhos. A mensagem certa para o status aparece como "Sugerida agora". Textos editáveis em Ajustes, com etiquetas como `{cliente}` e `{falta}`.
- 🔔 **Lembretes no celular** (APK): entrega amanhã, entrega hoje, saldo pendente (repete toda semana até receber) e backup semanal, mesmo com o app fechado. Ative em Ajustes → Lembretes no celular.
- 💰 **Cobranças**: toque em "A receber" no Início para ver quem falta pagar, cobrar no WhatsApp e marcar como recebido.
- 📋 **Modelos de serviço** e **Duplicar trabalho**: salve um serviço com horas e materiais e comece o próximo orçamento a partir dele.
- 🛒 **Lista de compras automática**: calcula o que comprar pelo estoque mínimo e pelo que os orçamentos em aberto vão usar, com total estimado; envie pelo WhatsApp.
- 📊 **Relatórios**: faturamento e lucro mês a mês, valor médio, quanto você ganha de verdade por hora, serviços que mais dão lucro, melhores clientes, materiais que mais gastam e exportação para planilha (CSV).
- 📸 **Post "antes e depois"** para o Instagram (1080×1350) com logo, nome do ateliê e @ (novo campo "Seu Instagram" em Ajustes).
- 📅 **Pôr na agenda**: leva a data de entrega para o Google Agenda.
- ✨ Tela de **Novidades** e atalhos na tela Início.

As funções novas ficam no arquivo `novidades.js`; os dados novos (modelos e mensagens) entram no backup normalmente.

## Novidades da versão 2.0

**Correções**
- A meta mensal agora conta só os trabalhos concluídos **no mês atual**.
- O estoque só é descontado quando o trabalho entra **em produção**. Se o trabalho voltar para orçamento, for cancelado ou excluído, o material volta para o estoque. Editar os materiais de um trabalho também ajusta o estoque.
- O faturamento usa o **valor fechado com o cliente**, não só o preço sugerido.
- Cada trabalho guarda a taxa da forma de pagamento escolhida, então trabalhos antigos não mudam de preço sozinhos.
- O app instalado pelo navegador sempre busca a versão mais nova quando há internet.
- Pede ao navegador para proteger os dados e mostra um lembrete quando o último backup tem mais de 7 dias.
- Ícone novo (W), com versões PNG para Android e iPhone.

**Novas funções**
- ⏱ **Cronômetro** em cada trabalho: as horas somam sozinhas.
- 💬 **Orçamento no WhatsApp** (texto pronto), como **imagem** para enviar ou em PDF.
- 💰 **Sinal e pagamento**: valor fechado, quanto já recebeu, quanto falta, botões "Recebi o sinal" e "Recebi tudo", e o total "A receber" no painel.
- 📅 **Prazos**: trabalhos ordenados por data de entrega, com alerta de atrasado / hoje / em X dias.
- 🧮 **Calculadora do valor da hora** (quanto quero ganhar ÷ horas no mês).
- 🔢 **Arredondamento** do preço (R$ 1, 5 ou 10).
- 👥 **Clientes**: cadastro com WhatsApp, Instagram, observações e histórico. São criados sozinhos ao salvar um trabalho.
- 📷 **Fotos** de referência, antes e depois em cada trabalho.
- 📦 **Estoque**: aviso de estoque baixo e botão "Comprei mais" (calcula o custo médio).
- 💳 **Formas de pagamento** com taxas diferentes (Pix, cartão…).
- 🧾 Orçamento com número, validade, chave Pix e condições editáveis.
- 🔎 Busca e filtro por status. Visão em **Quadro** por etapas (no computador dá para arrastar os cartões).

**Design**
- Barra de navegação embaixo no celular e botão + flutuante.
- Cartões no lugar de tabelas, com uma cor para cada status.
- Marca personalizável: nome, logo e cor (aparecem no app e no orçamento).
- Modo escuro (automático, claro ou escuro).
- Teclado numérico nos campos de valor, botões maiores e campos acessíveis.

Os dados da versão 1 são **convertidos automaticamente** na primeira abertura (a cópia antiga continua guardada por segurança).

## Como baixar o APK (Android)

**Link direto (público, sempre a versão mais nova):**
https://github.com/lucasgameplaysantos2539-alt/Wing-price/releases/latest/download/WIG-PRICE.apk

Abra o link no celular, baixe e instale (talvez seja preciso permitir "instalar apps de fontes desconhecidas").
Cada envio para a branch `main` gera uma versão nova automaticamente na página **Releases**.

> ⚠️ **Atualizando da versão 1 pelo APK:** o APK antigo foi assinado com outra chave, então o Android pode recusar a instalação por cima. Nesse caso: abra o app antigo → Configurações → **Exportar backup**, desinstale, instale o novo e use **Ajustes → Restaurar backup**.
> A partir desta versão a chave de assinatura é fixa (`android-debug.keystore`), então as próximas atualizações instalam por cima sem perder dados.

## Versão web (PWA)

Publique estes arquivos juntos em uma hospedagem com HTTPS (por exemplo GitHub Pages):
`index.html`, `styles.css`, `app.js`, `novidades.js`, `sw.js`, `manifest.webmanifest`, `icon.svg` e a pasta `icons/`.
No Android, abra no Chrome → menu ⋮ → **Instalar app**.

## Estrutura

| Arquivo | Para que serve |
|---|---|
| `index.html` | Telas do aplicativo |
| `styles.css` | Visual (cores, tema escuro, celular) |
| `app.js` | Toda a lógica (cálculos, estoque, orçamentos, backup) |
| `novidades.js` | Funções da versão 2.1 (mensagens, lembretes, cobranças, modelos, compras, relatórios, post) |
| `docs/` | Tutorial em PDF e notas da versão |
| `sw.js` | Funcionamento offline da versão web |
| `icons/`, `icon.svg` | Ícones da versão web |
| `assets/` | Ícone e tela de abertura usados para gerar o APK |
| `.github/workflows/build-apk.yml` | Gera o APK automaticamente a cada envio |
