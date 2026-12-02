import { type BrowserWindow } from 'electron'
import { mkdirSync, writeFileSync, appendFileSync } from 'node:fs'
import { join } from 'node:path'

const perfis = {
  A: { renda: 162100, despesas: [['Internet', 10000, 'Moradia'], ['Mercado', 35000, 'Alimentação'], ['Transporte', 22000, 'Transporte'], ['Lazer', 12000, 'Lazer']], reserva: 10000, compra: 30000, aporte: 5000 },
  B: { renda: 450000, despesas: [['Aluguel', 150000, 'Moradia'], ['Energia', 18000, 'Moradia'], ['Internet', 12000, 'Moradia'], ['Mercado', 65000, 'Alimentação'], ['Transporte', 30000, 'Transporte'], ['Lazer', 25000, 'Lazer']], reserva: 20000, compra: 60000, aporte: 10000 }
}

export async function capturarEvidenciasTcc(janela: BrowserWindow): Promise<void> {
  const perfil = process.env.FINCONTROL_TCC_PERFIL
  const destino = process.env.FINCONTROL_TCC_OUTPUT
  if ((perfil !== 'A' && perfil !== 'B') || !destino) throw new Error('Perfil ou destino inválido')
  const pasta = join(destino, perfil)
  mkdirSync(pasta, { recursive: true })
  const log = (linha: string): void => appendFileSync(join(pasta, 'resultado.txt'), linha + '\n')
  const p = perfis[perfil]
  try {
    janela.setContentSize(1440, 1000)
    janela.show()
    log('Perfil fictício ' + perfil + ' | Electron Windows | dados inseridos pela API IPC do aplicativo')
    const resultado = await janela.webContents.executeJavaScript(`
      (async () => {
        const p = ${JSON.stringify(p)};
        const api = window.fincontrol;
        const esperar = ms => new Promise(r => setTimeout(r, ms));
        const verificar = (ok, msg) => { if (!ok) throw new Error(msg); };
        for(let i=0;i<100&&!document.querySelector('.sidebar nav');i++) await esperar(100);
        verificar(document.querySelector('.sidebar nav'), 'Menu não renderizado');
        const d = new Date();
        const hoje = [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
        const principal = await api.cadastrarConta({banco:'Nubank',nome:'Conta principal',tipo:'corrente',cor:'#6c28a7',saldoInicialCentavos:0});
        const reserva = await api.cadastrarConta({banco:'Inter',nome:'Reserva',tipo:'poupanca',cor:'#e77916',saldoInicialCentavos:0});
        await api.cadastrarSalario({contaId:principal.id,descricao:'Salário mensal',valorCentavos:p.renda,dia:1,mesInicio:hoje.slice(0,7),quantidadeMeses:1,permitirRetroativo:true});
        const saldo = async id => (await api.listarContas()).find(c=>c.id===id).saldoAtualCentavos;
        verificar(await saldo(principal.id)===p.renda, 'Saldo após salário');
        for(const [descricao,valorCentavos,categoria] of p.despesas) await api.salvarTransacao({descricao,valorCentavos,categoria,tipo:'despesa',data:hoje,contaId:principal.id});
        const base = p.renda-p.despesas.reduce((n,x)=>n+x[1],0);
        verificar(await saldo(principal.id)===base, 'Saldo após despesas');
        const temp=await api.salvarTransacao({descricao:'Teste temporário',valorCentavos:100,tipo:'despesa',categoria:'Outros',data:hoje,contaId:principal.id});
        await api.editarTransacao(temp.id,{descricao:'Teste temporário',valorCentavos:200,tipo:'despesa',categoria:'Outros',data:hoje,contaId:principal.id});
        verificar(await saldo(principal.id)===base-200,'Edição');
        await api.removerTransacao(temp.id);
        verificar(await saldo(principal.id)===base,'Exclusão');
        await api.criarTransferencia({origemId:principal.id,destinoId:reserva.id,valorCentavos:p.reserva,data:hoje,descricao:'Reserva mensal'});
        verificar(await saldo(reserva.id)===p.reserva && await saldo(principal.id)===base-p.reserva,'Transferência');
        const c=await api.cadastrarCartao({nome:'Cartão pessoal',banco:'Nubank',contaId:principal.id,limiteCentavos:300000,diaFechamento:25,diaVencimento:5});
        await api.cadastrarCompraCartao({cartaoId:c.id,descricao:'Compra parcelada fictícia',categoria:'Outros',data:hoje,valorCentavos:p.compra,numeroParcelas:3});
        const parcelas=await api.listarParcelasPagamento();
        verificar(parcelas.length===3 && parcelas.reduce((n,x)=>n+x.valorCentavos,0)===p.compra,'Parcelamento');
        verificar(await saldo(principal.id)===base-p.reserva,'Compra sem débito imediato');
        await api.pagarParcelasSelecionadas({parcelaIds:[parcelas[0].id],contaId:principal.id,dataPagamento:hoje});
        verificar(await saldo(principal.id)===base-p.reserva-p.compra/3,'Pagamento');
        const ativo=await api.cadastrarAtivo({codigo:'BOVA11',nome:'ETF fictício',tipo:'ETF',instituicao:'Simulação'});
        await api.registrarInvestimento({ativoId:ativo,contaId:principal.id,tipo:'compra',quantidade:2,valorCentavos:p.aporte,taxasCentavos:0,data:hoje});
        await api.registrarInvestimento({ativoId:ativo,contaId:principal.id,tipo:'venda',quantidade:1,valorCentavos:p.aporte/2,taxasCentavos:0,data:hoje});
        await api.atualizarCotacao(ativo,p.aporte/2);
        verificar((await api.listarInvestimentos()).posicoes.find(x=>x.id===ativo)?.quantidade===1,'Investimento');
        const final=base-p.reserva-p.compra/3-p.aporte/2;
        verificar(await saldo(principal.id)===final,'Saldo final');
        return {data:hoje,receita:p.renda,despesas:p.renda-base,principal:final,reserva:p.reserva,verificacoes:'salario, despesas, edicao, exclusao, transferencia, parcelamento, pagamento, investimento, saldo'};
      })()
    `)
    log(JSON.stringify(resultado))
    // Recarrega o renderer para ler os dados persistidos na base de teste.
    await new Promise<void>((resolve, reject) => {
      janela.webContents.once('did-finish-load', () => resolve())
      janela.webContents.once('did-fail-load', () => reject(new Error('Falha ao recarregar interface')))
      janela.webContents.reload()
    })
    const telas = ['Visão Geral', 'Transações', 'Relatórios', 'Minhas contas', 'Cartões e faturas', 'Investimentos']
    for (const [i, nome] of telas.entries()) {
      await janela.webContents.executeJavaScript(`
        (async () => {
          const esperar=ms=>new Promise(r=>setTimeout(r,ms));
          for(let i=0;i<100&&!document.querySelector('.sidebar nav');i++) await esperar(100);
          const botao=[...document.querySelectorAll('.sidebar nav button')].find(b=>b.getAttribute('title')===${JSON.stringify(nome)});
          if(!botao) throw new Error('Menu não encontrado');
          botao.click();
          await esperar(1200);
          if(document.querySelector('.cabecalho h2')?.textContent?.trim()!==${JSON.stringify(nome)} || document.body.textContent.includes('Não foi possível carregar esta tela')) throw new Error('Falha na renderização');
          const conteudo=document.querySelector('.content');
          if(conteudo) conteudo.scrollTop=0;
          window.scrollTo(0,0);
        })()
      `)
      const imagem = await janela.webContents.capturePage()
      if (imagem.isEmpty()) throw new Error('Captura vazia: ' + nome)
      writeFileSync(join(pasta, String(i + 1).padStart(2, '0') + '.png'), imagem.toPNG())
      log('CAPTURA OK: ' + nome)
    }
    log('CONCLUÍDO: 6 telas capturadas')
  } catch (erro) {
    log('FALHA: ' + String(erro))
    throw erro
  }
}
