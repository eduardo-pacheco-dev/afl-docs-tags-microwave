# Microwave Tags — Crachás de identificação

Aplicação web para **criar, visualizar, editar, excluir e imprimir** crachás de
identificação dos enlaces de microwave, com base no layout de campo da AFL
Engenharia / Aviat / Vivo.

- **Front-end:** React 18 + IBM Carbon Design System + IBM Plex (Sans e Mono)
- **Hospedagem:** Google Apps Script (Web App)
- **Persistência:** Google Sheets
- **Backend:** `Code.gs` (`google.script.run`)

## Estrutura

```
.
├── Code.gs            # Backend: CRUD, planilha, validação e setup
├── index.html         # Shell HTML + CDNs (React, Babel, Carbon, Plex)
├── styles.html        # Estilos complementares ao Carbon + layout do crachá
├── app.html           # Aplicação React (JSX via Babel Standalone)
├── appsscript.json    # Manifesto do projeto Apps Script
└── .clasp.json        # Vínculo com o projeto Apps Script
```

## Campos do crachá

Os campos foram modelados a partir da imagem de referência:

| Grupo | Campos |
| --- | --- |
| Identificação | Site/Estação, Equipamento, Fabricante, Integradora, Operadora |
| Enlace | TRIB, Painel Ethernet, Direção, Modulação, Distância, Banda, Polarização |
| Canais | Múltiplos canais, cada um com TX (MHz), RX (MHz) e polarização própria |
| Ponta B | Altura e modelo de antena próprios, opcionais; os demais dados são derivados da Ponta A |
| Antena | Altura, Potência TX/RX, Comprimento do cabo, Modelo da antena, Azimute |
| Alimentação redundante | Fonte A/B (`DC-48`), Via A/B (`VIA A` / `VIA B`), Disjuntor A/B (`DJC 01` / `DJC 02`) |
| Rede | IP Local (`10.179.195.211`), IP Remoto (`10.179.195.210`), Máscara (`255.255.255.248`), Gateway (`10.179.195.209`) |
| Controle interno | OC e CHAVE (não aparecem no crachá nem no Excel) |
| Extra | Observações |

O layout do crachá reproduz os três logos (Aviat, AFL Engenharia e Vivo), a
tabela de alimentação `DC-48 | VIA | DJC` e a tabela de rede com três linhas.

## Implantação atual

| Item | Valor |
| --- | --- |
| URL | https://script.google.com/macros/s/AKfycbwOrtjx-TeBRnebJnpklIjqxQ4pAeArRU22u68ekqkaY2aTQcF75H68m18LYoLULQY/exec |
| Deployment ID | `AKfycbwOrtjx-TeBRnebJnpklIjqxQ4pAeArRU22u68ekqkaY2aTQcF75H68m18LYoLULQY` |
| Versão | 26 |
| Executar como | proprietário que realizou o deploy |
| Acesso | somente o proprietário (`MYSELF`) |

Para liberar o acesso à equipe, abra **Implantar → Gerenciar implantações**,
edite a implantação e escolha o acesso adequado (por exemplo, “Qualquer pessoa
na organização”). Se alterar o código depois, crie uma **nova versão** e
atualize a implantação.

## Primeiro deploy

Pré-requisitos: conta Google com acesso ao projeto Apps Script e
[`clasp`](https://github.com/google/clasp) instalado.

```bash
npm install -g @google/clasp
clasp login
clasp push
```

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

## Ponta A e Ponta B

Cada registro representa um enlace e gera **dois crachás**:

- **Ponta A:** usa os dados cadastrados.
- **Ponta B:** é derivada automaticamente da Ponta A:
  - **TX ↔ RX** em todos os canais;
  - **Estação ↔ Direção**;
  - **IP Local ↔ IP Remoto**.
- A **altura e o modelo da antena** da Ponta B podem ser diferentes. Se ficarem em
  branco, o crachá da Ponta B usa os valores da Ponta A.
- A pré-visualização tem abas **Ponta A** e **Ponta B**.
- O botão **Imprimir A e B** imprime as duas pontas lado a lado em A4 paisagem.
- A exportação Excel gera **uma única aba “Ponta A e B”**, com as duas pontas
  uma abaixo da outra, cada uma com sua própria linha de corte.

## Exportação para Excel

- **Crachá individual:** ícone de download em cada linha exporta um `.xlsx`
  com **Ponta A e Ponta B na mesma aba**, em formato técnico, com bordas,
  células mescladas, logos, alimentação redundante, todos os canais e dados
  de enlace/antena/rede.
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
- **Padrões do enlace:** banda e polarização iniciais.
- **Largura do crachá:** de 5 a 13 cm, aplicada na tela, impressão e Excel.
- **Planilha de dados:** link direto para o Google Sheets em uso.

As configurações são persistidas nas **Script Properties** do projeto e valem para
todos os novos crachás. A largura também é aplicada imediatamente aos crachás
existentes na prévia e na impressão.

## Interface

- Listagem com busca por site, equipamento, IP, operadora, disjuntor,
  TRIB, direção, modulação, antena e demais dados técnicos.
- Suporte a múltiplos canais, com inclusão e remoção de linhas no formulário;
  cada canal é refletido automaticamente no crachá, na prévia e no Excel.
- Ações da linha em um **menu suspenso** acionado pelo ícone de três pontos:
  visualizar/imprimir, editar, exportar Excel e excluir.
- Modal de criação/edição com validação de campos obrigatórios e IPv4.
- Pré-visualização fiel ao crachá técnico, com cabeçalho de empresas, enlace,
  alimentação, RF e rede, além do botão **Imprimir** (A4 paisagem).
- O crachá tem **10 cm de largura**, tanto na tela quanto na impressão, com
  colunas e fontes ajustadas para manter a legibilidade nessa medida.
- A exportação Excel é configurada para imprimir com **10 cm de largura** em
  A4 retrato, usando margens laterais de 5,5 cm.
- O Excel tem **contorno externo contínuo** (linha de corte) e área de
  impressão definida exatamente de A1 até a última coluna/linha do crachá.
- Confirmação antes de excluir e notificações de sucesso/erro.
- Layout responsivo seguindo tokens e componentes visuais do Carbon.

## Desenvolvimento

O front-end usa **Babel Standalone** no navegador para compilar o JSX. Isso
mantém o projeto simples de publicar no Apps Script, sem etapa de build.

Para alterar os logos, campos ou o layout do crachá, edite:

- `app.html` → componente `BadgePreview` e formulário.
- `styles.html` → classes `.badge-*`.

Após alterações:

```bash
clasp push
```

E crie uma nova versão do deployment (**Gerenciar implantações → Editar →
Nova versão**) para que a URL publicada passe a usar o código atualizado.

## Observações

- Os logos são representações tipográficas (wordmarks) de Aviat, AFL Engenharia
  e Vivo, sem uso de arquivos de imagem externos.
- O app precisa de acesso à internet no navegador para carregar React, Carbon,
  IBM Plex e ExcelJS pelos CDNs (unpkg e Google Fonts).
