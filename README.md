# 🌿 Conversor de Moedas

Conversor de moedas limpo, rápido e acolhedor, com cotações comerciais atualizadas em tempo real via **AwesomeAPI** e interface com paleta de cores pastéis (sálvia, terracota, linho e creme), pensada para ser agradável aos olhos e sem poluição visual.

---

## ✨ Recursos

- **Cotações Comerciais em Tempo Real**: Conexão direta com a AwesomeAPI (atualização automática a cada 60s).
- **Paridades Cruzadas Completas**: Suporte a qualquer combinação entre Real (BRL), Dólar (USD), Euro (EUR), Libra Esterlina (GBP) e Bitcoin (BTC).
- **Design Pastel & Acolhedor**: Cores orgânicas e suaves (verde sálvia, creme linho, terracota sutil), tipografia humanista e micro-interações táteis.
- **Atalhos de Valores Rápidos**: Chips de valores comuns adaptados para cada moeda com um clique.
- **Inversão Rápida (Swap)**: Botão circular com animação suave para alternar moedas de origem e destino.
- **Ticker do Dia**: Cards com as cotações do dia e variações percentuais (+/-).
- **Cópia Instantânea**: Botão de 1 clique para copiar o resultado convertido para a área de transferência.
- **Suporte Offline / Cache**: Salva a última cotação no `localStorage`, garantindo funcionamento mesmo se a rede falhar.

---

## 🛠️ Tecnologias

- **HTML5 Semântico**
- **Tailwind CSS** (via CDN) + CSS customizado para acabamento artesanal
- **JavaScript Moderno (ES6+)**
- **AwesomeAPI** para câmbio comercial

---

## 🔒 Segurança Web & Boas Práticas (OWASP Top 10)

Este projeto foi auditado e configurado com foco em segurança client-side:

- **Content Security Policy (CSP)**: Diretiva estrita via `<meta>` permitindo exclusivamente as origens autorizadas (`cdn.tailwindcss.com`, `fonts.googleapis.com`, `fonts.gstatic.com` e `economia.awesomeapi.com.br`).
- **Prevenção de XSS**: Todo o rendering dinâmico utiliza `textContent` e APIs seguras do DOM, eliminando riscos de injeção HTML/JavaScript.
- **Validação de Entrada e Limites**: O campo de montante rejeita valores negativos, `NaN`, `Infinity` e estabelece um teto de segurança (`MAX_ALLOWED_AMOUNT = 1 bilhão`) para mitigar travamento de memória/formatação.
- **Sanitização de Cache e API**: Os dados lidos do `localStorage` e da resposta da API externa passam por validação de schema e tipo antes de serem aplicados ao estado da aplicação.
- **Proteção de Links Externos**: Todos os links externos utilizam `rel="noopener noreferrer"` contra ataques de *reverse tabnabbing*.
- **Diretriz de Arquitetura para Chaves Privadas**: Como a aplicação consome a AwesomeAPI pública, não há segredos expostos. Caso o projeto adote APIs pagas no futuro, as chaves devem residir em um back-end ou função serverless (BFF), nunca no código do front-end.

---

## 🚀 Como testar localmente

Basta abrir o arquivo `index.html` em qualquer navegador moderno ou rodar um servidor local (Live Server no VS Code).

---

Desenvolvido por [Fafa-Dev18](https://github.com/Fafa-Dev18).
