# Laboratório de hermenêutica

**Navegação** · [Como executar](#como-executar) · [Exemplo de uso](#exemplo-de-uso) · [Limitações](#limitações) · [Código e estudo](docs/ENGENHARIA_REVERSA.md)

Fichas de contexto, observação, perguntas, comparação, hipóteses e aplicação, além de exemplos comentados e exportação.

## Como executar

Requisitos: Node.js 24 e npm. A aplicação roda no navegador, sem servidor de dados.

```bash
npm ci
npm run dev
```

Abra o endereço local informado pelo Vite. Para conferir o projeto:

```bash
npm test
npm run build
```

## Exemplo de uso

Carregue o exemplo de João 15 ou crie uma ficha e registre uma observação antes de salvá-la. A ficha avisa se ainda houver alterações não salvas antes de trocar de estudo ou sair da página, quando o navegador permitir o aviso.


Ao abrir um estudo salvo ou carregar um exemplo, a página volta à ficha e coloca o foco nela. Isso vale também em telas estreitas, onde a lista fica abaixo do editor. Se você cancelar a troca para manter alterações não salvas, o texto e o foco atual são preservados.

Em **Estudos salvos**, a busca informa quantas fichas estão visíveis. Use
**Limpar pesquisa** para remover o texto da busca sem alterar a ficha aberta
nem os filtros de gênero ou revisão. Em **Filtrar gênero literário**, escolha um gênero para restringir a lista. O filtro combina com a busca e a opção de revisão, sem editar a ficha aberta.
Use **Exportar só referências exibidas** para baixar uma lista de passagens em
texto, na ordem exibida e respeitando todos os filtros. A lista não inclui o
conteúdo das fichas nem altera a ficha aberta.

Veja a [especificação](docs/specs/limpar-busca-fichas.md).

Para preparar a próxima aula, marque **Só fichas sem hipótese ou aplicação**
em **Estudos salvos**. A lista mostra fichas com pelo menos um desses campos
em branco e respeita o texto da pesquisa. O filtro não altera as fichas
salvas nem a ficha que estiver aberta.

## Limitações

Exemplos são introdutórios e devem ser confrontados com o texto bíblico e bibliografia apropriada.

## Arquitetura e fontes

A interface usa React e TypeScript, com Vite para desenvolvimento e build. A lógica do domínio fica em módulos de `src/`, separados da interface, e os testes em `tests/`. As fichas ficam no armazenamento local do navegador.

As fontes e licenças estão em [docs/FONTES.md](docs/FONTES.md). A licença do código está em [LICENSE](LICENSE). O fluxo em `.github/workflows/ci.yml` executa testes e build em pushes e pull requests.

## Código e roteiro de estudo

Como distinguir no modelo a observação do leitor, a hipótese interpretativa e a aplicação? O [guia de engenharia reversa](docs/ENGENHARIA_REVERSA.md) reúne o mapa dos módulos e uma pergunta técnica baseada no projeto.

Mantido por [João Junior](https://github.com/juniordev830).

### Alterações em mais de uma aba

Se outra aba já tiver salvo alterações, a aba antiga preserva a versão do
navegador e mantém a edição apenas na sessão atual. Use **Exportar Markdown**
para guardar as fichas alteradas antes de recarregar.

**Exportar Markdown** também guarda rascunhos incompletos que já tenham uma
passagem ou alguma anotação. O download não salva a ficha no navegador nem
altera os requisitos de **Salvar estudo**.
