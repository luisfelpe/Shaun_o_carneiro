'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import styles from './page.module.css';

type RegistroSanitario = {
  id: string;
  animal: string;
  brinco: string;
  procedimento: string;
  dataAplicacao: string;
  proximaData: string;
  observacao: string;
};

const STORAGE_KEY = 'suffolk:controle-sanitario:v1';

const REGISTROS_DEMO: RegistroSanitario[] = [
  {
    id: 'demo-1',
    animal: 'Shaun',
    brinco: 'SUF-001',
    procedimento: 'Vacina contra clostridioses',
    dataAplicacao: '2026-10-14',
    proximaData: '2027-10-14',
    observacao: 'Exemplo de registro; confirmar o reforço conforme orientação veterinária.',
  },
  {
    id: 'demo-2',
    animal: 'Matriz 024',
    brinco: 'SUF-024',
    procedimento: 'Vacina contra clostridioses',
    dataAplicacao: '2026-12-01',
    proximaData: '2027-11-01',
    observacao: 'Data demonstrativa para controle do rebanho Suffolk.',
  },
  {
    id: 'demo-3',
    animal: 'Cordeiro 950',
    brinco: 'SUF-950',
    procedimento: 'Clostridioses — dose de reforço',
    dataAplicacao: '2026-11-24',
    proximaData: '2026-12-22',
    observacao: 'Exemplo de intervalo; validar idade, vacina utilizada e protocolo local.',
  },
  {
    id: 'demo-4',
    animal: 'Shaun',
    brinco: 'SUF-001',
    procedimento: 'Inspeção dos cascos',
    dataAplicacao: '2026-12-10',
    proximaData: '2027-01-10',
    observacao: 'Inspeção preventiva; registrar alterações e procurar assistência se necessário.',
  },
];

function formatarData(data: string) {
  if (!data) return '—';
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

function obterStatus(data: string) {
  if (!data) return { texto: 'Sem data', classe: styles.statusSemData };

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const vencimento = new Date(`${data}T00:00:00`);
  const dias = Math.round((vencimento.getTime() - hoje.getTime()) / 86_400_000);

  if (dias < 0) return { texto: 'Atrasado', classe: styles.statusAtrasado };
  if (dias <= 30) return { texto: dias === 0 ? 'Hoje' : `Em ${dias} dia${dias === 1 ? '' : 's'}`, classe: styles.statusProximo };
  return { texto: 'Em dia', classe: styles.statusEmDia };
}

export default function ControleSanitario() {
  const [registros, setRegistros] = useState<RegistroSanitario[]>(REGISTROS_DEMO);
  const [animal, setAnimal] = useState('');
  const [brinco, setBrinco] = useState('');
  const [procedimento, setProcedimento] = useState('Vacina contra clostridioses');
  const [dataAplicacao, setDataAplicacao] = useState('');
  const [proximaData, setProximaData] = useState('');
  const [observacao, setObservacao] = useState('');
  const [erro, setErro] = useState('');

  useEffect(() => {
    let frameId = 0;
    try {
      const salvo = window.localStorage.getItem(STORAGE_KEY);
      if (salvo) {
        const dados: unknown = JSON.parse(salvo);
        if (Array.isArray(dados)) {
          frameId = window.requestAnimationFrame(() => setRegistros(dados as RegistroSanitario[]));
        }
      }
    } catch {
    }
    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, []);

  function salvarRegistros(novosRegistros: RegistroSanitario[]) {
    setRegistros(novosRegistros);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(novosRegistros));
    } catch {
      setErro('Não foi possível salvar neste navegador. Verifique as permissões de armazenamento.');
    }
  }

  const contadores = useMemo(() => {
    const atrasados = registros.filter((registro) => obterStatus(registro.proximaData).texto === 'Atrasado').length;
    const proximos = registros.filter((registro) => {
      const status = obterStatus(registro.proximaData).texto;
      return status === 'Hoje' || status.startsWith('Em ');
    }).length;
    return { total: registros.length, atrasados, proximos };
  }, [registros]);

  function adicionarRegistro(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro('');

    if (!animal.trim() || !brinco.trim() || !dataAplicacao) {
      setErro('Preencha o nome do animal, o brinco e a data do procedimento.');
      return;
    }
    if (proximaData && proximaData < dataAplicacao) {
      setErro('A próxima data não pode ser anterior à data do procedimento.');
      return;
    }

    const novoRegistro: RegistroSanitario = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      animal: animal.trim(),
      brinco: brinco.trim(),
      procedimento,
      dataAplicacao,
      proximaData,
      observacao: observacao.trim(),
    };

    salvarRegistros([novoRegistro, ...registros]);
    setAnimal('');
    setBrinco('');
    setProcedimento('Vacina contra clostridioses');
    setDataAplicacao('');
    setProximaData('');
    setObservacao('');
  }

  function removerRegistro(id: string) {
    salvarRegistros(registros.filter((registro) => registro.id !== id));
  }

  return (
    <div className={styles.appShell}>
      <aside className={styles.sidebar}>
        <Link href="/geral" className={styles.brand}>Suffolk</Link>
        <p className={styles.sideCaption}>GESTÃO DO REBANHO</p>
        <nav className={styles.navigation} aria-label="Navegação principal">
          <Link href="/geral" className={styles.navLink}>▦ <span>Visão Geral</span></Link>
          <Link href="/lotes" className={styles.navLink}>◫ <span>Controle de Lotes</span></Link>
          <Link href="/cruzamentos" className={styles.navLink}>⌘ <span>Cruzamentos &amp; EBVs</span></Link>
          <Link href="/sanitariamento" className={`${styles.navLink} ${styles.navActive}`} aria-current="page">✚ <span>Controle Sanitário</span></Link>
        </nav>
        <div className={styles.sidebarNote}>
          <span className={styles.noteIcon}>✦</span>
          <strong>Rebanho saudável</strong>
          <p>Registre aplicações, retornos e observações por animal.</p>
        </div>
        <Link href="/" className={styles.logout}>↩ <span>Encerrar sessão</span></Link>
      </aside>

      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>REBANHO SUFFOLK / SANIDADE</p>
            <h1>Controle sanitário</h1>
            <p className={styles.subtitle}>Acompanhe vacinações, retornos e cuidados preventivos dos seus ovinos.</p>
          </div>
          <div className={styles.headerBadge}><span aria-hidden="true">●</span> Registros neste navegador</div>
        </header>

        <section className={styles.metrics} aria-label="Resumo dos registros sanitários">
          <article className={styles.metricCard}>
            <span className={styles.metricIcon}>▤</span>
            <div><p>Registros</p><strong>{contadores.total}</strong><small>no histórico sanitário</small></div>
          </article>
          <article className={styles.metricCard}>
            <span className={`${styles.metricIcon} ${styles.iconAmber}`}>◷</span>
            <div><p>Próximos 30 dias</p><strong>{contadores.proximos}</strong><small>retornos programados</small></div>
          </article>
          <article className={styles.metricCard}>
            <span className={`${styles.metricIcon} ${styles.iconRed}`}>!</span>
            <div><p>Em atraso</p><strong>{contadores.atrasados}</strong><small>verifique os registros</small></div>
          </article>
        </section>

        <section className={styles.contentGrid}>
          <section className={styles.panel}>
            <div className={styles.panelHeading}>
              <div><h2>Histórico e próximas datas</h2><p>Datas fictícias aparecem como exemplo até você registrar os dados reais.</p></div>
              <span className={styles.demoTag}>EXEMPLOS EDITÁVEIS</span>
            </div>
            <div className={styles.tableWrap}>
              <table className={styles.recordsTable}>
                <thead><tr><th>Animal / brinco</th><th>Vacina ou cuidado</th><th>Último registro</th><th>Próxima data</th><th>Status</th><th><span className={styles.visuallyHidden}>Ações</span></th></tr></thead>
                <tbody>
                  {registros.length === 0 ? (
                    <tr><td colSpan={6} className={styles.emptyState}>Nenhum registro. Use o formulário para adicionar o primeiro.</td></tr>
                  ) : registros.map((registro) => {
                    const status = obterStatus(registro.proximaData);
                    return (
                      <tr key={registro.id}>
                        <td><strong>{registro.animal}</strong><small className={styles.earTag}>{registro.brinco}</small></td>
                        <td><span className={styles.procedure}>{registro.procedimento}</span>{registro.observacao && <small className={styles.rowNote}>{registro.observacao}</small>}</td>
                        <td>{formatarData(registro.dataAplicacao)}</td>
                        <td>{formatarData(registro.proximaData)}</td>
                        <td><span className={`${styles.status} ${status.classe}`}>{status.texto}</span></td>
                        <td><button className={styles.removeButton} type="button" onClick={() => removerRegistro(registro.id)} aria-label={`Remover registro de ${registro.animal}`}>Remover</button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className={`${styles.panel} ${styles.formPanel}`}>
            <div className={styles.panelHeading}><div><h2>Novo registro</h2><p>Cadastre uma vacinação ou cuidado preventivo.</p></div></div>
            <form className={styles.form} onSubmit={adicionarRegistro}>
              <div className={styles.formRow}>
                <label>Nome do animal<input value={animal} onChange={(event) => setAnimal(event.target.value)} placeholder="Ex.: Ovelha 12" required /></label>
                <label>Brinco / ID<input value={brinco} onChange={(event) => setBrinco(event.target.value)} placeholder="Ex.: SUF-012" required /></label>
              </div>
              <label>Vacina ou cuidado
                <select value={procedimento} onChange={(event) => setProcedimento(event.target.value)}>
                  <option>Vacina contra clostridioses</option>
                  <option>Vacina contra raiva</option>
                  <option>Vacina contra linfadenite caseosa</option>
                  <option>Vacina contra ectima contagioso</option>
                  <option>Inspeção dos cascos</option>
                  <option>Avaliação parasitária / exame de fezes</option>
                  <option>Outro cuidado sanitário</option>
                </select>
              </label>
              <div className={styles.formRow}>
                <label>Data da aplicação / cuidado<input type="date" value={dataAplicacao} onChange={(event) => setDataAplicacao(event.target.value)} required /></label>
                <label>Próxima data (se indicada)<input type="date" value={proximaData} onChange={(event) => setProximaData(event.target.value)} min={dataAplicacao || undefined} /></label>
              </div>
              <label>Observações<textarea value={observacao} onChange={(event) => setObservacao(event.target.value)} placeholder="Lote da vacina, dose, responsável, reação ou orientação do veterinário..." rows={3} /></label>
              {erro && <p className={styles.error} role="alert">{erro}</p>}
              <button className={styles.submitButton} type="submit">+ Salvar registro</button>
              <p className={styles.storageHint}>Os registros ficam salvos somente neste navegador e dispositivo.</p>
            </form>
          </section>
        </section>

        <section className={styles.guidance}>
          <div className={styles.guidanceHeader}><span className={styles.guidanceIcon}>✚</span><div><h2>Pontos de atenção para ovinos</h2><p>A raça Suffolk não exige, por si só, um calendário vacinal diferente. Ajuste o manejo à região, idade, histórico e orientação veterinária.</p></div></div>
          <div className={styles.guidanceGrid}>
            <article><strong>Clostridioses</strong><p>A Embrapa descreve duas doses iniciais com intervalo de 4–6 semanas para animais não vacinados e reforços periódicos. Siga a bula da vacina e o protocolo do veterinário.</p></article>
            <article><strong>Raiva e outras vacinas</strong><p>A indicação depende da ocorrência e do risco local. Confirme com o serviço veterinário da região; não use um calendário genérico como prescrição.</p></article>
            <article><strong>Parasitas e cascos</strong><p>Registre avaliações, exames e inspeções. Evite vermifugar automaticamente por calendário: defina a conduta com avaliação do rebanho e assistência técnica.</p></article>
          </div>
          <p className={styles.sources}>Referências: <a href="https://www.embrapa.br/en/busca-de-noticias/-/noticia/12353077/vacinacao-de-ovinos-saiba-como-e-quando-utiliza-las" target="_blank" rel="noreferrer">Embrapa — vacinação de ovinos</a> · <a href="https://www.embrapa.br/busca-de-publicacoes/-/publicacao/1124927/manejo-eficaz-na-vacinacao-de-ovinos-e-caprinos" target="_blank" rel="noreferrer">Embrapa — manejo eficaz na vacinação</a></p>
        </section>
        <footer className={styles.footer}>Controle sanitário Suffolk <span>•</span> Mantenha o histórico atualizado e confirme protocolos com médico-veterinário.</footer>
      </main>
    </div>
  );
}

