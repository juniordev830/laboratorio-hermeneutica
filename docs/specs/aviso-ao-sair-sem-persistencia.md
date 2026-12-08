# Aviso ao sair quando a ficha não foi persistida

- Manter a proteção já existente para um rascunho alterado.
- Após salvar só na sessão (falha de escrita ou conflito entre abas),
  ainda pedir proteção do navegador ao sair, inclusive ao abrir uma
  outra ficha ou o formulário vazio. A ficha continua exportável.
- Sem edição, falha ao abrir o armazenamento não ativa o aviso.
- Remover o aviso quando não houver rascunho nem fichas não persistidas.
  Quando o navegador permite escrever de novo, salvar a ficha deve
  persistir e remover o aviso. Não sobrescrever alteração de outra aba.

Verificação no navegador local: com uma ficha inventada, bloquear
`Storage.setItem` somente para a chave da aplicação, salvar e testar o
cancelamento de `beforeunload`. Abrir uma nova ficha, verificar o aviso
novamente e recuperar a ficha. Restaurar a escrita e salvar: verificar
que o aviso cessa e a ficha é encontrada após recarregar.
