# FinControl — Controle Financeiro Pessoal

**Versão do código-fonte:** 1.6.5 · Windows x64 · Projeto acadêmico de TCC.

Aplicativo desktop de controle financeiro pessoal com dados locais em SQLite. Desenvolvido com Electron, React, TypeScript e Recharts. Funciona offline para registros financeiros; consultas de mercado são opcionais e exigem internet.

## Abrir sem instalação

1. Acesse [GitHub Releases](https://github.com/Pdrokk/fincontrol/releases).
2. Abra a versão v1.6.5 quando publicada e baixe o executável portátil `Fin Control.exe` (o GitHub pode normalizar espaços no nome do arquivo). Alternativamente, baixe o pacote Windows na aba [Actions](https://github.com/Pdrokk/fincontrol/actions/workflows/windows-installer.yml).
3. Execute o EXE com duplo clique. Não é necessário instalar Node.js nem VS Code. A extração temporária pode tornar o primeiro início mais lento.
4. Confirme a versão em **Configurações → Sobre o aplicativo**.

A release v1.6.5 é publicada somente após a aprovação dos testes e a execução do EXE no Windows pela CI. Enquanto não estiver disponível, a versão anterior permanece no histórico de releases. Confira a procedência e o SHA-256 fornecido na release. O EXE acadêmico não possui certificado de assinatura; não desative as proteções do Windows.

## Funcionalidades

| Área | Recursos |
|---|---|
| Visão Geral | Saldos, receitas, despesas, faturas abertas, gráficos realizados/previstos e filtros por data |
| Transações | Cadastro, edição, exclusão, filtros por mês/ano ou intervalo de datas, ordenação e paginação |
| Relatórios | Resumo do período, categorias, gráficos, alternativa textual e filtro por data |
| Minhas contas | Contas, transferências, entradas, ajustes auditáveis e salário recorrente |
| Cartões e faturas | Limites, compras parceladas, pagamentos individuais/em lote, estornos e histórico |
| Investimentos | Carteira, rosca por ativo, compras, vendas, proventos, ficha, cotações e fundamentos |
| Configurações | Consulta de categorias, backup/restauração, começar do zero e informações de versão |

Tema claro/escuro, interface compacta, persistência local e navegação por teclado. O sistema não envia ordens à corretora, não movimenta dinheiro real e não se conecta a contas bancárias.

## Novidades da v1.6.5

- Filtros por dia ou intervalo de datas: selecione a mesma data em De e Até para consultar um único dia.
- O modo Previsto inclui lançamentos futuros de receitas e despesas e parcelas pendentes, sem alterar o saldo realizado.
- Avisos temporários de operação com fechamento automático após 4 segundos e fechamento manual; alertas críticos permanecem visíveis.
- Em **Configurações → Zona de perigo → Começar do zero**, é possível apagar os registros financeiros e iniciar uma nova base. A operação exige digitar `EXCLUIR` e confirmar no diálogo do sistema. O backup é opcional e vem selecionado por padrão. Cancelar a confirmação ou a exportação impede a exclusão. O tema e as categorias padrão são preservados.

**Atenção:** redefinir dados é irreversível sem backup. A função não apaga arquivos de backup previamente exportados e não equivale à eliminação forense dos dados.

## Dados e segurança

O arquivo de dados é `dados/fincontrol.db` no diretório `app.getPath('userData')` do Electron, normalmente dentro do perfil do Windows. O banco não fica embutido no EXE nem necessariamente ao seu lado. Faça backup antes de atualizar. Para migrar a outro computador, use **Configurações → Exportar backup** e **Restaurar backup**; a restauração substitui os dados atuais após validação e cria cópia de emergência.

Cotações de ações, ETFs e FIIs brasileiros podem usar BRAPI; USD/EUR usam BCB PTAX. Demais posições podem ser informadas manualmente. Fundamentos de ações e FIIs dependem da cobertura/plano BRAPI. Dados podem ter atraso; valores ausentes não são zero. A chave BRAPI opcional usa armazenamento seguro local do Electron em arquivo separado do SQLite; não é incluída no backup. Não publique bancos, backups ou chaves.

## Desenvolver e testar

Windows x64 com Git, Node.js 24 e npm. Em PowerShell no VS Code:

```powershell
git clone https://github.com/Pdrokk/fincontrol.git
cd fincontrol
git switch main
npm.cmd ci
npm.cmd run dev
```

Para atualizar um clone já existente, confira `git status`, preserve alterações locais e use `git switch main` seguido de `git pull --ff-only origin main`.

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run build:win -- --x64
```

O último comando gera `dist/Fin Control.exe`. O workflow Windows da branch `main` disponibiliza o pacote `Fin Control` em Actions e publica a release v1.6.5 após aprovação das verificações. A CI usa Node 24, exige lint sem avisos e valida o executável com bancos temporários. Consulte as [execuções do GitHub Actions](https://github.com/Pdrokk/fincontrol/actions) e as [evidências históricas](docs/HOMOLOGACAO_V1.md). Não confunda testes automatizados com homologação manual em um computador do usuário.

## Documentação

- [Manual de utilização](docs/manual-usuario.md)
- [Arquitetura e regras técnicas](docs/arquitetura.md)
- [Design system](DESIGN.md)
- [Homologação e evidências](docs/HOMOLOGACAO_V1.md)
- [Matriz de homologação final](docs/homologacao-final.md)
- [Roteiro de entrega e apresentação](docs/entrega-tcc.md)
- [Histórico de versões](CHANGELOG.md)
- [Investimentos](docs/evolucao-investimentos.md) e [referências CVM/SEC](docs/referencia-cvm-sec.md)

`src/main/`: processo principal, regras, SQLite e serviços. `src/preload/`: contratos IPC. `src/renderer/`: React e estilos. `tests/`: testes de regressão. `.github/workflows/`: CI e build. `docs/`: documentação atual e registros históricos de desenvolvimento.

## Limites

Não é um sistema bancário certificado, plataforma de negociação, consultoria de investimentos nem serviço de sincronização. Recorrência salarial é processada ao abrir e enquanto o aplicativo estiver em execução. Cotações/fundamentos dependem do provedor; não existe reconstrução de histórico anterior nem importação automática de documentos regulatórios. Confira os registros contra extratos reais. macOS e Linux não foram homologados nesta entrega.

Projeto acadêmico. Este README não concede licença de redistribuição de terceiros.
