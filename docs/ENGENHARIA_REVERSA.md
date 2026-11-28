# Engenharia reversa e estudo — Laboratório de hermenêutica

## Objetivo e fluxo

Fichas de observação e interpretação de passagens. study.ts organiza estrutura, validação, busca e emissão do estudo. App.tsx controla a edição, e storage.ts mantém o estado no navegador.

**Tecnologias identificadas** · TypeScript, React, Vite, Node.js.

**Revisão de referência** · `47e94a568209`.

## Mapa do código

| Caminho | Papel de leitura | Símbolos selecionados |
| --- | --- | --- |
| [src/App.tsx](../src/App.tsx) | Implementação | `App`, `edit`, `save` |
| [src/download.ts](../src/download.ts) | Implementação | `download` |
| [src/main.tsx](../src/main.tsx) | Ponto de leitura para entrada ou composição | — |
| [src/storage.ts](../src/storage.ts) | Implementação | `useLocalState` |
| [src/study.ts](../src/study.ts) | Implementação | `findStudies`, `blankStudy`, `validate`, `isSavedStudy`, `parseSavedStudies`, `escapeHeading`, `exportStudy`, `normalize` |
| [vite.config.ts](../vite.config.ts) | Implementação | — |
| [index.html](../index.html) | Marcação ou estilos da interface | — |
| [src/style.css](../src/style.css) | Marcação ou estilos da interface | — |

## Configuração e referências

Ambiente e dependências: [package.json](../package.json).

## Roteiro de estudo e desenvolvimento

1. Comece pelo fluxo descrito acima e localize seus pontos de entrada no mapa. Acompanhe uma entrada válida até a transformação ou a resposta.
2. Abra um teste relacionado ao fluxo e descreva qual regra ele protege. Compare o tratamento esperado para entradas válidas, inválidas e nos limites.
3. Ao adicionar uma regra, determine qual módulo controla o dado e cubra o caso nesse nível. Em seguida, confira o efeito no comando, na API ou na interface de entrada.

**Pergunta de entrevista**

Como distinguir no modelo a observação do leitor, a hipótese interpretativa e a aplicação?

## Testes versionados

Arquivos para começar a leitura dos cenários de teste: [tests/study.test.ts](../tests/study.test.ts).

Os comandos e versões de runtime usados no CI ficam em [.github/workflows/ci.yml](../.github/workflows/ci.yml).

[Voltar ao README](../README.md).
