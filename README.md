# Socks Lab — protótipo de gestão

Protótipo responsivo em HTML, CSS e JavaScript para apresentar o fluxo comercial, criativo e operacional da Socks Lab. Funciona localmente, sem instalar dependências.

## Como abrir

Abra `index.html` no navegador. Para usar uma prévia HTTP local, execute na pasta do projeto:

```sh
node server.js
```

Acesse **http://127.0.0.1:4173**. O servidor aceita apenas conexões locais; pressione **Ctrl+C** no terminal para encerrá-lo. É necessário ter Node.js instalado para essa opção. A variável de ambiente `PORT` permite escolher outra porta.

## O que está representado

- Visão geral da operação e indicadores.
- Pedidos e ordens de serviço, com acompanhamento das etapas.
- Comercial/PDV e orçamentos.
- Cadastro e histórico de clientes.
- Produção, estoque, financeiro e controle de entrada e saldo de 50%.
- Fornecedores e relatórios gerenciais.
- Estúdio IA para explorar designs em uma conversa e associar artes aos pedidos.

Os registros são fictícios e servem à demonstração. As alterações ficam no `localStorage` do navegador, quando disponível. Não há banco de dados compartilhado, autenticação ou sincronização entre dispositivos. Arquivo direto e prévia HTTP podem manter conjuntos de dados distintos, porque usam origens diferentes no navegador.

## Estúdio IA e integrações

O Estúdio IA demonstra o fluxo de conversa e a criação de variações localmente. Esta versão não chama APIs de inteligência artificial e não precisa de chaves. O provedor final, GPT/OpenAI ou Claude/Anthropic, será definido na implementação da integração.

A conexão real deverá usar um backend/proxy seguro para guardar credenciais e encaminhar as solicitações ao provedor. Não inclua chaves secretas no HTML, no JavaScript entregue ao navegador ou no `localStorage`.

Integrações com Bling e recursos fiscais estão planejados para avaliação de escopo; não estão conectados neste protótipo. As ações da demonstração não processam pagamentos nem enviam mensagens reais aos clientes.

## Estrutura

- `index.html`: estrutura da aplicação.
- `styles.css`: identidade visual e adaptação a telas menores.
- `app.js`: navegação, telas e interações.
- `modules.js`: telas dos módulos secundários.
- `data.js`: dados demonstrativos e persistência local.
- `assets/`: ilustrações e recursos visuais locais.
- `server.js`: servidor estático opcional, sem dependências externas.
- `tests/flows.test.js`: verificações dos fluxos de dados do protótipo.

## Verificação

Para executar os testes dos fluxos, use:

```sh
node --test tests/flows.test.js
```

## Recursos visuais

As fontes web são opcionais e possuem fallback para fontes locais. O logo institucional tem como origem o site [Socks Lab](https://sockslab.com.br/). Os mockups das meias são ilustrações SVG próprias, criadas para este protótipo.

O projeto foi mantido sem etapa de compilação para facilitar a apresentação e a evolução do protótipo. Uma versão de produção exigirá backend, permissões de acesso, validação de regras no servidor e integrações reais.
