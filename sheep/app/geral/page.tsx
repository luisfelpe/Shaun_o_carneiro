'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Layoutcard } from '@/componentes/Cardlayout';
import { OvelhaCard } from '@/componentes/Cardovelha';
import styles from './page.module.css';
import type { Animal } from '@/types/Tipos';

type Ordenacao = 'original' | 'nome' | 'peso-maior' | 'peso-menor' | 'gpd-maior';
type IndicadorId = 'plantel' | 'gpd' | 'peso' | 'atencao';
type ConteudoIndicador = { valor: string; contexto: string };
type SobrescritasIndicadores = Partial<Record<IndicadorId, ConteudoIndicador>>;

const STORAGE_KEY = 'suffolk:painel-indicadores:v1';

function textoNormalizado(valor: string) {
  return valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
}

function formatarNumero(valor: number, casas: number) {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  }).format(valor);
}

function calcularIndicadores(animais: Animal[]): Record<IndicadorId, ConteudoIndicador> {
  const ativos = animais.filter((animal) => {
    const status = textoNormalizado(animal.status.trim());
    return status === 'true' || status === 'ativo' || status === 'ativa';
  });
  const pesosValidos = animais.map((animal) => animal.peso).filter((peso) => Number.isFinite(peso) && peso > 0);
  const registrosGpd = animais.map((animal) => animal.GPD).filter((gpd): gpd is number => typeof gpd === 'number' && Number.isFinite(gpd) && gpd >= 0);
  const animaisSinalizados = animais.filter((animal) => {
    const status = textoNormalizado(animal.status);
    return status.includes('deficit') || status.includes('nutricional') || status.includes('atencao') || status.includes('alerta') || status.includes('baixo');
  });

  return {
    plantel: {
      valor: `${ativos.length} ovino${ativos.length === 1 ? '' : 's'}`,
      contexto: `${animais.length} cadastrado${animais.length === 1 ? '' : 's'} no rebanho`,
    },
    gpd: {
      valor: registrosGpd.length ? `${formatarNumero(registrosGpd.reduce((soma, gpd) => soma + gpd, 0) / registrosGpd.length, 3)} kg/dia` : 'Sem dados',
      contexto: registrosGpd.length ? `Média de ${registrosGpd.length} registro${registrosGpd.length === 1 ? '' : 's'} com GPD` : 'Nenhum GPD cadastrado',
    },
    peso: {
      valor: pesosValidos.length ? `${formatarNumero(pesosValidos.reduce((soma, peso) => soma + peso, 0) / pesosValidos.length, 1)} kg` : 'Sem dados',
      contexto: pesosValidos.length ? `Média de ${pesosValidos.length} pesagem${pesosValidos.length === 1 ? '' : 's'} cadastrada${pesosValidos.length === 1 ? '' : 's'}` : 'Nenhum peso cadastrado',
    },
    atencao: {
      valor: `${animaisSinalizados.length} animal${animaisSinalizados.length === 1 ? '' : 'is'}`,
      contexto: animaisSinalizados.length ? 'Com alerta indicado no campo status' : 'Sem alerta indicado nos cadastros',
    },
  };
}

export default function DashboardClient() {
  const [animais, setAnimais] = useState<Animal[]>([]);
  const [carregandoAnimais, setCarregandoAnimais] = useState(true);
  const [erroAnimais, setErroAnimais] = useState('');
  const [busca, setBusca] = useState('');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('Todas');
  const [somenteAtencao, setSomenteAtencao] = useState(false);
  const [ordenacao, setOrdenacao] = useState<Ordenacao>('original');
  const [sobrescritas, setSobrescritas] = useState<SobrescritasIndicadores>({});

  useEffect(() => {
    let ativo = true;

    async function carregarAnimais() {
      try {
        const resposta = await fetch('/api/ovelhas', { cache: 'no-store' });
        const dados: unknown = await resposta.json();
        if (!resposta.ok) throw new Error('Não foi possível carregar os animais cadastrados.');

        const lista = dados && typeof dados === 'object' && 'ovelhas' in dados ? dados.ovelhas : null;
        if (!Array.isArray(lista)) throw new Error('A resposta da API não contém uma lista válida de animais.');
        if (ativo) {
          setAnimais(lista as Animal[]);
          setErroAnimais('');
        }
      } catch {
        if (ativo) setErroAnimais('Não foi possível carregar os animais. Confira o arquivo db.json e atualize a página.');
      } finally {
        if (ativo) setCarregandoAnimais(false);
      }
    }

    void carregarAnimais();
    return () => { ativo = false; };
  }, []);

  useEffect(() => {
    let frameId = 0;
    try {
      const salvo = window.localStorage.getItem(STORAGE_KEY);
      if (salvo) {
        const dados: unknown = JSON.parse(salvo);
        if (dados && typeof dados === 'object' && !Array.isArray(dados)) {
          frameId = window.requestAnimationFrame(() => setSobrescritas(dados as SobrescritasIndicadores));
        }
      }
    } catch {
      // Os indicadores continuam sendo calculados a partir dos animais cadastrados.
    }
    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, []);

  const categorias = useMemo(
    () => ['Todas', ...Array.from(new Set(animais.map((animal) => animal.categoria).filter(Boolean)))],
    [animais],
  );

  const animaisFiltrados = useMemo(() => {
    const termo = textoNormalizado(busca.trim());
    const resultado = animais.filter((animal) => {
      const correspondeBusca = !termo || [
        animal.nome,
        animal.brinco,
        animal.raca ?? '',
        animal.sexo,
        animal.categoria,
        animal.status,
      ].some((valor) => textoNormalizado(valor ?? '').includes(termo));
      const correspondeCategoria = categoriaSelecionada === 'Todas' || animal.categoria === categoriaSelecionada;
      const status = textoNormalizado(animal.status);
      const correspondeAtencao = !somenteAtencao || status.includes('deficit') || status.includes('nutricional') || status.includes('atencao') || status.includes('alerta') || status.includes('baixo');
      return correspondeBusca && correspondeCategoria && correspondeAtencao;
    });

    if (ordenacao === 'original') return resultado;
    return resultado.sort((a, b) => {
      if (ordenacao === 'nome') {
        const nomeA = textoNormalizado(a.nome);
        const nomeB = textoNormalizado(b.nome);
        return nomeA < nomeB ? -1 : nomeA > nomeB ? 1 : 0;
      }
      if (ordenacao === 'peso-maior') return b.peso - a.peso;
      if (ordenacao === 'peso-menor') return a.peso - b.peso;
      if (ordenacao === 'gpd-maior') return (b.GPD ?? -1) - (a.GPD ?? -1);
      return 0;
    });
  }, [animais, busca, categoriaSelecionada, somenteAtencao, ordenacao]);

  function limparFiltros() {
    setBusca('');
    setCategoriaSelecionada('Todas');
    setSomenteAtencao(false);
    setOrdenacao('original');
  }

  function salvarIndicador(id: IndicadorId, conteudo: ConteudoIndicador) {
    const novos = { ...sobrescritas, [id]: conteudo };
    setSobrescritas(novos);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(novos));
    } catch {
      // Mantém a alteração na tela durante esta sessão, mesmo se o navegador não permitir persistir.
    }
  }

  const calculados = calcularIndicadores(animais);
  const plantel = sobrescritas.plantel ?? calculados.plantel;
  const gpd = sobrescritas.gpd ?? calculados.gpd;
  const peso = sobrescritas.peso ?? calculados.peso;
  const atencao = sobrescritas.atencao ?? calculados.atencao;

  return (
    <div className={styles.dashboard}>
      <aside className={styles.sidebar} aria-label="Menu do sistema">
        <h2 className={styles.brand}>Suffolk</h2>
        <nav className={styles.navigation} aria-label="Navegação principal">
          <Link href="/geral" className={`${styles.navLink} ${styles.navActive}`} aria-current="page">📊 Visão Geral</Link>
          <Link href="/lotes" className={styles.navLink}>🐑 Controle de Lotes</Link>
          <Link href="/cruzamentos" className={styles.navLink}>🧬 Cruzamentos &amp; EBVs</Link>
          <Link href="/sanitariamento" className={styles.navLink}>💉 Cronograma Sanitário</Link>
        </nav>
        <Link href="/" className={styles.logout}>🚪 Encerrar Sessão</Link>
      </aside>

      <main className={styles.main} aria-labelledby="dashboard-title">
        <header className={styles.header}>
          <div>
            <h1 id="dashboard-title">Dashboard</h1>
            <p>Análise de desempenho do rebanho terminal de corte</p>
          </div>
          <div className={styles.season} aria-label="Safra atual: 2026, segunda safra">
            📅 Safra Atual: <strong>2026/2</strong>
          </div>
        </header>

        <section className={styles.metrics} aria-label="Indicadores do rebanho">
          <Layoutcard titulo="Plantel Ativo" valor={plantel.valor} contexto={plantel.contexto} bordaCor="#111827" onSave={(conteudo) => salvarIndicador('plantel', conteudo)} />
          <Layoutcard titulo="GPD Médio Cadastrado" valor={gpd.valor} contexto={gpd.contexto} bordaCor="#16A34A" onSave={(conteudo) => salvarIndicador('gpd', conteudo)} />
          <Layoutcard titulo="Peso Médio Registrado" valor={peso.valor} contexto={peso.contexto} bordaCor="#16A34A" onSave={(conteudo) => salvarIndicador('peso', conteudo)} />
          <Layoutcard titulo="Atenção Nutricional" valor={atencao.valor} contexto={atencao.contexto} bordaCor="#D97706" onSave={(conteudo) => salvarIndicador('atencao', conteudo)} />
        </section>

        <section className={styles.animalsCard} aria-labelledby="weighing-title">
          <div className={styles.tableHeading}>
            <div>
              <h2 id="weighing-title">Pesagem Individual dos Animais</h2>
              <p>Dados carregados dos animais cadastrados no sistema. Use busca e filtros para localizar um registro.</p>
            </div>
          </div>

          <div className={styles.controls}>
            <label className={styles.searchLabel}>
              <span>Buscar animal</span>
              <input type="search" value={busca} onChange={(event) => setBusca(event.target.value)} placeholder="Nome, brinco, raça ou categoria" />
            </label>
            <label className={styles.filterLabel}>
              <span>Categoria</span>
              <select value={categoriaSelecionada} onChange={(event) => setCategoriaSelecionada(event.target.value)}>
                {categorias.map((categoria) => <option key={categoria} value={categoria}>{categoria}</option>)}
              </select>
            </label>
            <label className={styles.filterLabel}>
              <span>Ordenar por</span>
              <select value={ordenacao} onChange={(event) => setOrdenacao(event.target.value as Ordenacao)}>
                <option value="original">Ordem do cadastro</option>
                <option value="nome">Nome (A–Z)</option>
                <option value="peso-maior">Maior peso</option>
                <option value="peso-menor">Menor peso</option>
                <option value="gpd-maior">Maior GPD</option>
              </select>
            </label>
            <button className={`${styles.attentionButton} ${somenteAtencao ? styles.attentionActive : ''}`} type="button" aria-pressed={somenteAtencao} onClick={() => setSomenteAtencao((ativo) => !ativo)}>
              {somenteAtencao ? '✓ ' : '⚠ '}Somente em atenção
            </button>
            <button className={styles.clearButton} type="button" onClick={limparFiltros}>Limpar filtros</button>
          </div>

          <p className={styles.resultCount} aria-live="polite" aria-atomic="true">
            Exibindo {animaisFiltrados.length} de {animais.length} animais cadastrados
          </p>

          <div className={styles.tableScroll} tabIndex={0} role="region" aria-label="Tabela de pesagem individual; role horizontalmente para ver todas as colunas">
            <table className={styles.animalsTable}>
              <caption className={styles.visuallyHidden}>Pesagem e situação produtiva dos animais cadastrados</caption>
              <thead>
                <tr>
                  <th scope="col">Animal</th>
                  <th scope="col">Brinco (ID)</th>
                  <th scope="col">Raça</th>
                  <th scope="col">Sexo</th>
                  <th scope="col">Idade</th>
                  <th scope="col">Categoria Zootécnica</th>
                  <th scope="col">Peso Atual</th>
                  <th scope="col">GPD Registrado</th>
                  <th scope="col">Status Genético / Produtivo</th>
                </tr>
              </thead>
              <tbody>
                {animaisFiltrados.length > 0 ? animaisFiltrados.map((animal) => <OvelhaCard key={animal.id} {...animal} />) : (
                  <tr><td className={styles.emptyState} colSpan={9}>{carregandoAnimais ? 'Carregando os animais cadastrados…' : erroAnimais || (animais.length === 0 ? 'Ainda não há animais cadastrados. Cadastre os animais pela página de Controle de Lotes.' : 'Nenhum animal corresponde à busca ou aos filtros selecionados.')}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
