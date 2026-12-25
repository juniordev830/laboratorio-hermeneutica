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

### Primeiro estudo em um perfil de teste

Em uma janela privativa, abra o endereço local informado pelo Vite. Assim,
nenhuma ficha de demonstração se mistura aos seus estudos habituais.

1. Em **Exemplos comentados**, expanda **João 15:1–8 · Evangelho** e
   selecione **Usar exemplo** → **Carregar na ficha**. A ficha recebe os
   dados do exemplo, mas ainda não está em **Estudos salvos**.
2. Em **Observação textual**, anote o que o texto mostra (por exemplo,
   a repetição de “permanecer”). Em **Hipótese interpretativa**, explique
   o que a repetição pode comunicar e indique a evidência. Apague o
   conteúdo de **Aplicação** para simular uma ficha ainda em preparação.
3. Clique em **Salvar estudo**. Marque **Só fichas sem hipótese ou aplicação**
   e filtre o gênero **Evangelho**: em uma sessão nova e vazia, a lista
   mostrará **1 de 1 fichas exibidas**.
4. Clique em **Exportar só referências exibidas**: o arquivo de texto tem
   apenas a linha `João 15:1–8`. Para guardar as anotações, use **Exportar
   Markdown** na ficha; o arquivo de referências não é uma cópia do estudo.

Se alterar a ficha sem salvar, o aplicativo avisa antes da troca e tenta
avisar antes de sair da página, conforme o navegador.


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

## Mapa de arquitetura

<!-- mapa-arquitetura: referencia-2026-12-17 -->

A ficha é editada no navegador. As regras de validação, a gravação local e o download são separados. Nenhum servidor recebe os estudos.

```mermaid
flowchart TD
  subgraph APP["Componentes do projeto"]
    A("Formulário e estudos salvos<br/>src/App.tsx")
    S("Modelo, exemplos e exportação<br/>src/study.ts")
    L("Estado local no navegador<br/>src/storage.ts")
    P("Controle de gravação<br/>src/persist.ts")
    D("Download da ficha e backup<br/>src/download.ts")
    A -->|"valida e prepara a exportação"| S
    A -->|"consulta e guarda fichas"| L
    L -->|"Web Locks e revisão local"| P
    A -->|"baixa o arquivo preparado"| D
  end
  classDef card fill:#f1f3ff,stroke:#8b80ad,color:#222440;
  class A,S,L,P,D card;
  style APP fill:#e4e8fb,stroke:#9b8cba,color:#232642;
```

Código e dados: [`src/App.tsx`](src/App.tsx) · [`src/study.ts`](src/study.ts) · [`src/storage.ts`](src/storage.ts) · [`src/persist.ts`](src/persist.ts) · [`src/download.ts`](src/download.ts).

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

## Distribuição local 1.0.0

Esta versão atende ao estudo individual ou à preparação de aulas com fichas,
busca, exemplos introdutórios, Markdown, lista de referências e backup JSON.
Não inclui uma Bíblia digital, análise exegética automática, sincronização,
contas, hospedagem pública ou integração com serviços externos.

Use Chromium recente, com Web Locks, em localhost/HTTPS. Não abra o HTML
diretamente por `file://`. O navegador local mantém a coleção por origem:
mudar porta/perfil não transfere o conteúdo. O backup JSON completo inclui
notas privadas; guarde-o em local protegido. Restaurar substitui toda a coleção
somente após validar o arquivo e confirmar; use primeiro **Exportar backup JSON**.
Limites: 500 fichas, máximo de 2.000.000 bytes UTF-8 para o conjunto, 120
caracteres para passagem e 6.000 por campo. Backups inválidos, caracteres
Unicode isolados e IDs duplicados são rejeitados. O Web Locks serializa a
comparação/gravação entre abas; uma revisão antiga fica apenas na sessão,
sem sobrescrever a mais recente. Sem suporte, exporte os dados antes de sair.
O armazenamento do navegador pode ser apagado externamente; faça backups.

### Verificação e pacote

```bash
npm ci
npm test
npm run build
npm audit --audit-level=moderate
npx playwright install chromium
npm run test:e2e
python3 scripts/package.py /tmp/laboratorio-hermeneutica.zip
```

O ZIP contém fontes e lockfile, testes e avisos de licença, não contém dados
do navegador nem dependências instaladas. Extraia em nova pasta e repita a
instalação/testes; o build inclui avisos em `dist/licenses/`. Sirva o build
com `npm run preview -- --host 127.0.0.1`. Para rollback, exporte o JSON
antes de trocar versões, extraia o pacote anterior em pasta separada e execute
o mesmo endereço local; não apague o armazenamento ou substitua o backup.
O formato JSON de fichas permanece compatível com registros válidos de v1.

O roteiro automatizado exercita gravação sob bloqueio, conflito entre abas,
recarregamento, Markdown, referências sem notas, backup inválido, restauração
e largura de 320/390/768/1440 px; reporta mediana de cinco recargas no ambiente
executado. Os tempos não garantem desempenho em outros dispositivos.
