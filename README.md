# Microwave Tags — Crachás de identificação

Aplicação web para **criar, visualizar, editar, excluir e imprimir** crachás de
identificação dos enlaces de microwave, com base no layout de campo da AFL
Engenharia / Aviat / Vivo.

- **Front-end:** React 18 + Vite + IBM Carbon Design System + IBM Plex (Sans e Mono)
- **Hospedagem:** Google Apps Script (Web App)
- **Persistência:** Google Sheets
- **Backend:** `Code.gs` (`google.script.run`)

## Estrutura

```
.
├── src/
│   ├── App.jsx        # Aplicação React (componentes e regras de tela)
│   ├── main.jsx       # Entry point do React + importação do Carbon
│   └── styles.css     # Estilos complementares ao Carbon + layout do crachá
├── index.html         # Entrada do Vite (fontes, ExcelJS e #root)
├── Code.gs            # Backend: CRUD, planilha, configurações e setup
├── appsscript.json    # Manifesto do projeto Apps Script
├── scripts/
│   └── prepare-apps-script.mjs  # Copia backend para dist/
├── vite.config.js
├── package.json
├── dist/              # Build gerado (não versionado)
└── .clasp.json        # rootDir aponta para dist/
```

O build usa `vite-plugin-singlefile`: React e o CSS oficial do Carbon são
embutidos em um único `dist/index.html`, publicado no Apps Script.

## Arquitetura do front-end

- `src/domain/` — regras de negócio puras: crachás, revisões, canais, validação
  e configurações/logos.
- `src/lib/` — integrações e serviços: `google.script.run`, formatação, Excel e
  impressão.
- `src/components/ui/` — componentes base reutilizáveis: `Icon`, `AppButton`,
  `Field` e `Modal`.
- `src/components/` — componentes de tela: `BadgePreview`, `BadgeFormModal`,
  `BadgeDetailsPage`, `SettingsPage`, `LogoPicker`, `RowActions`,
  `PreviewModal`, `DeleteBadgeModal` e `Toast`.
- `src/App.jsx` — orquestração de estado, carregamento e ações da aplicação.

Essa separação mantém as regras de negócio independentes de React e isola os
componentes visuais das chamadas ao Apps Script.

## Campos do crachá

Os campos foram modelados a partir da imagem de referência:

| Grupo | Campos |
| --- | --- |
| Identificação | Site/Estação, Equipamento, Fabricante, Integradora, Operadora |
| Enlace | TRIB, Painel Ethernet, Direção, Modulação, Distância, Banda, Polarização |
| Canais | Múltiplos canais, cada um com TX (MHz), RX (MHz) e polarização própria |
| Ponta B | Altura, modelo de antena e azimute próprios, opcionais; os demais dados são derivados da Ponta A |
| Antena | Altura, Potência TX/RX, Comprimento do cabo, Modelo da antena, Azimute |
| Alimentação redundante | Fonte A/B (`DC-48`), Via A/B (`VIA A` / `VIA B`), Disjuntor A/B (`DJC 01` / `DJC 02`) |
| Rede | IP Local (`10.179.195.211`), IP Remoto (`10.179.195.210`), Máscara (`255.255.255.248`), Gateway (`10.179.195.209`) |
| Controle interno | OC, CHAVE, AFL Code e Revisão (não aparecem no crachá) |
| Extra | Observações |

O layout do crachá exibe os logos configurados (fabricante, integradora e
operadora), a tabela de alimentação `DC-48 | VIA | DJC` e a tabela de rede.

## Implantação atual

| Item | Valor |
| --- | --- |
| URL | https://script.google.com/macros/s/AKfycbwOrtjx-TeBRnebJnpklIjqxQ4pAeArRU22u68ekqkaY2aTQcF75H68m18LYoLULQY/exec |
| Deployment ID | `AKfycbwOrtjx-TeBRnebJnpklIjqxQ4pAeArRU22u68ekqkaY2aTQcF75H68m18LYoLULQY` |
| Versão | 37 |
| Executar como | proprietário que realizou o deploy |
| Acesso | somente o proprietário (`MYSELF`) |

Para liberar o acesso à equipe, abra **Implantar → Gerenciar implantações**,
edite a implantação e escolha o acesso adequado (por exemplo, “Qualquer pessoa
na organização”). Se alterar o código depois, crie uma **nova versão** e
atualize a implantação.

## Primeiro deploy

Pré-requisitos: conta Google com acesso ao projeto Apps Script,
[`clasp`](https://github.com/google/clasp) e Node.js instalados.

```bash
npm install
npm run build
npm install -g @google/clasp
clasp login
clasp push
```

O `npm run build` gera `dist/index.html` e copia `Code.gs` e `appsscript.json`
para `dist/`. O `.clasp.json` publica a partir de `dist/`.

No editor do Apps Script:

1. Execute a função **`setup`** uma vez para criar/validar a planilha.
   Isso cria automaticamente uma planilha chamada **“Microwave · Crachás”** e
   mostra a URL dela no log.
2. Faça o deploy: **Implantar → Nova implantação → App da Web**.
   - **Executar como:** `Eu` (importante para todos usarem a mesma planilha)
   - **Quem tem acesso:** conforme a política da organização
3. Abra a URL do Web App.

> Na primeira abertura o app também cria a planilha automaticamente, caso o
> `setup` ainda não tenha sido executado.

### Usar uma planilha existente

Execute no editor do Apps Script:

```js
setSpreadsheetId('ID_DA_PLANILHA')
```

O ID fica salvo nas **Script Properties** do projeto. Depois disso, execute
`setup` novamente para garantir a aba `Crachas` e o cabeçalho.

### Opcional: registro de exemplo

```js
seedExample()
```

Cria um crachá com os dados da imagem de referência, somente se a planilha
estiver vazia.

## Como funciona a persistência

- Aba **`Crachas`**, com cabeçalho e colunas em texto (evita fórmulas e
  interpretação automática de datas).
- Cada registro recebe `ID` (UUID), `Criado em` e `Atualizado em` (ISO 8601).
- `createBadge`, `updateBadge` e `deleteBadge` usam `LockService` para evitar
  gravações concorrentes.
- O front-end acessa o backend apenas via `google.script.run`; a planilha não é
  exposta diretamente.
- O ID da planilha é armazenado em **Script Properties** e pode ser trocado com
  `setSpreadsheetId`.

## Duplicar crachá

- A opção **Duplicar** no menu de ações copia todos os dados do crachá.
- A banda é limpa no formulário e precisa ser preenchida com um valor
  **diferente da original** antes de salvar.
- A duplicata é criada como um novo crachá (`RevA`), mantendo o mesmo AFL Code
  quando a banda muda.

## AFL Code e bandas

- O mesmo **AFL Code** pode ter vários crachás desde que a **banda** seja diferente.
- O agrupamento de revisões usa **AFL Code + banda**, então cada combinação tem seu
  próprio histórico e aparece separadamente na listagem.
- Crachás com o mesmo AFL Code e a mesma banda são tratados como revisões do
  mesmo registro.

## Ponta A e Ponta B

Cada registro representa um enlace e gera **dois crachás**:

- **Ponta A:** usa os dados cadastrados.
- **Ponta B:** é derivada automaticamente da Ponta A:
  - **TX ↔ RX** em todos os canais;
  - **Estação ↔ Direção**;
  - **IP Local ↔ IP Remoto**.
- A **altura, o modelo da antena e o azimute** da Ponta B podem ser diferentes.
  Se ficarem em branco, o crachá da Ponta B usa os valores da Ponta A.
- A pré-visualização tem abas **Ponta A** e **Ponta B**.
- O botão **Imprimir A e B** imprime as duas pontas lado a lado em A4 paisagem.
- A exportação Excel gera **uma única aba “Ponta A e B”**, com as duas pontas
  uma abaixo da outra, cada uma com sua própria linha de corte.

## Exportação para Excel

- **Crachá individual:** ícone de download em cada linha exporta um `.xlsx`
  com **Ponta A e Ponta B na mesma aba**, usando os **mesmos logos e a mesma
  estrutura visual da prévia/impressão**, com bordas, células mescladas,
  alimentação redundante, canais e dados de enlace/antena/rede.
- **Pré-visualização:** botão **Exportar Excel** no modal gera o mesmo crachá
  individual.
- A geração usa a biblioteca **ExcelJS** no navegador, que grava estilos reais
  no arquivo. Se o CDN estiver indisponível, o app baixa automaticamente um
  `.csv` compatível com Excel.

## Edição no formato de impressão

- Ao clicar em **Editar**, o modal abre em duas colunas: formulário à esquerda
  e **prévia de impressão ao vivo** à direita.
- A prévia é atualizada enquanto os campos são alterados, mesmo antes de salvar.
- O botão **Imprimir** na prévia gera a impressão diretamente com os dados em
  edição, sem precisar salvar primeiro.
- Em telas menores, a prévia passa para cima do formulário e se adapta ao
  espaço disponível.

## Configurações

A página **Configurações**, acessível pelo cabeçalho, permite definir:

- **Empresas padrão:** fabricante, integradora e operadora usados em novos cadastros.
- **Logos:** seleção de logos predefinidos ou envio de logos personalizados.
- **Padrões do enlace:** banda e polarização iniciais.
- **Largura do crachá:** de 5 a 13 cm, aplicada na tela, impressão e Excel.
- **Planilha de dados:** link direto para o Google Sheets em uso.

As configurações são persistidas nas **Script Properties** do projeto e valem para
todos os novos crachás. A largura também é aplicada imediatamente aos crachás
existentes na prévia e na impressão.

## Interface

- Listagem com busca, ordenação por coluna, paginação e página de detalhes.
- Suporte a múltiplos canais, com inclusão e remoção de linhas no formulário;
  cada canal é refletido automaticamente no crachá, na prévia e no Excel.
- Ações da linha em um **menu suspenso** acionado pelo ícone de três pontos:
  detalhes, visualizar/imprimir, editar, duplicar, exportar Excel e excluir.
- Modal de criação/edição com validação de campos obrigatórios e IPv4.
- Pré-visualização fiel ao crachá técnico, com cabeçalho de empresas, enlace,
  alimentação, RF e rede, além do botão **Imprimir** (A4 paisagem).
- O crachá tem largura padrão de **10 cm**, configurável entre 5 e 13 cm, tanto
  na tela quanto na impressão.
- A exportação Excel usa a mesma largura configurada e imprime em A4 retrato
  com margens laterais calculadas automaticamente.
- O Excel tem **contorno externo contínuo** (linha de corte) e área de
  impressão definida exatamente de A1 até a última coluna/linha do crachá.
- Confirmação antes de excluir e notificações de sucesso/erro.
- Layout responsivo seguindo tokens e componentes visuais do Carbon.

## Desenvolvimento

```bash
npm install
npm run dev      # Vite em modo desenvolvimento
npm run build    # gera dist/index.html + backend
npm run push     # build + clasp push
```

Para alterar a interface, edite `src/App.jsx` e `src/styles.css`. O CSS oficial
do Carbon é importado em `src/main.jsx` a partir de `@carbon/styles`; as fontes
IBM Plex são carregadas no `index.html`.

Para publicar uma nova versão:

```bash
npm run build
clasp push --force
clasp deploy -i <DEPLOYMENT_ID> -d "descrição da versão"
```

## Observações

- Os logos podem ser selecionados entre opções predefinidas ou enviados como
  imagens personalizadas nas configurações.
- React e Carbon são empacotados no build; IBM Plex é carregada via Google Fonts
  e ExcelJS via CDN. Se o CDN do ExcelJS estiver indisponível, a exportação cai
  automaticamente para CSV.
