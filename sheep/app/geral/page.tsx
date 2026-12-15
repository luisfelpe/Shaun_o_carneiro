'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Layoutcard } from '@/componentes/Cardlayout';
import { OvelhaCard } from '@/componentes/Cardovelha';
import styles from './page.module.css';
import type { Animal } from '@/types/Tipos';

type Ordenacao = 'nome' | 'peso-maior' | 'peso-menor' | 'gpd-maior';

const animais: Animal[] = [
  {
    id: 2,
    nome: 'Shaun',
    brinco: '#SUF-001',
    sexo: 'Macho',
    categoria: 'Reprodutor',
    peso: 48.8,
    GPD: 0,
    status: '🟢 Estavel',
  },
  {
    id: 3,
    nome: 'Borrego',
    brinco: '#SUF-942',
    sexo: 'Macho',
    categoria: 'Borrego para Abate',
    peso: 45.1,
    GPD: 0.43,
    status: '🟢 Alta Conversão',
  },
  {
    id: 1,
    nome: 'Codeiro',
    brinco: '#SUF-950',
    sexo: 'Macho',
    categoria: 'Cordeiro Desmamado',
    peso: 28.4,
    GPD: 0.295,
    status: '🟡 Déficit Nutricional',
  },
];

const categorias = ['Todas', ...Array.from(new Set(animais.map((animal) => animal.categoria)))];

export default function Dashboard() {
  const [busca, setBusca] = useState('');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('Todas');
  const [somenteAtencao, setSomenteAtencao] = useState(false);
  const [ordenacao, setOrdenacao] = useState<Ordenacao>('nome');

  const animaisFiltrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase('pt-BR');
    const resultado = animais.filter((animal) => {
      const correspondeBusca = !termo || [
        animal.nome,
        animal.brinco,
        animal.raca ?? '',
        animal.sexo,
        animal.categoria,
        animal.status,
      ].some((valor) => valor.toLocaleLowerCase('pt-BR').includes(termo));
      const correspondeCategoria = categoriaSelecionada === 'Todas' || animal.categoria === categoriaSelecionada;
      const correspondeAtencao = !somenteAtencao || animal.status.toLocaleLowerCase('pt-BR').includes('déficit');
      return correspondeBusca && correspondeCategoria && correspondeAtencao;
    });

    return resultado.sort((a, b) => {
      if (ordenacao === 'peso-maior') return b.peso - a.peso;
      if (ordenacao === 'peso-menor') return a.peso - b.peso;
      if (ordenacao === 'gpd-maior') return (b.GPD ?? -1) - (a.GPD ?? -1);
      return a.nome.localeCompare(b.nome, 'pt-BR');
    });
  }, [busca, categoriaSelecionada, somenteAtencao, ordenacao]);

  function limparFiltros() {
    setBusca('');
    setCategoriaSelecionada('Todas');
    setSomenteAtencao(false);
    setOrdenacao('nome');
  }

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
          <Layoutcard titulo="Plantel Ativo" valor="245 ovinos" contexto="180 Matrizes | 55 Cordeiros" bordaCor="#111827" />
          <Layoutcard titulo="GPD Médio de Cordeiros" valor="0.415 kg/dia" contexto="🏆 Meta de precocidade atingida" bordaCor="#16A34A" />
          <Layoutcard titulo="Peso Médio ao Abate" valor="44.8 kg" contexto="Terminação ideal (90-110 dias)" bordaCor="#16A34A" />
          <Layoutcard titulo="Atenção Nutricional" valor="3 Borregos" contexto="⚠️ GPD abaixo da linha de corte" bordaCor="#D97706" />
        </section>

        <section className={styles.animalsCard} aria-labelledby="weighing-title">
          <div className={styles.tableHeading}>
            <div>
              <h2 id="weighing-title">Pesagem Individual dos Animais</h2>
              <p>Busque e filtre os animais para encontrar rapidamente um registro.</p>
            </div>
          </div>

          <div className={styles.controls}>
            <label className={styles.searchLabel}>
              <span>Buscar animal</span>
              <input
                type="search"
                value={busca}
                onChange={(event) => setBusca(event.target.value)}
                placeholder="Nome, brinco, raça ou categoria"
              />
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
                <option value="nome">Nome (A–Z)</option>
                <option value="peso-maior">Maior peso</option>
                <option value="peso-menor">Menor peso</option>
                <option value="gpd-maior">Maior GPD</option>
              </select>
            </label>
            <button
              className={`${styles.attentionButton} ${somenteAtencao ? styles.attentionActive : ''}`}
              type="button"
              aria-pressed={somenteAtencao}
              onClick={() => setSomenteAtencao((ativo) => !ativo)}
            >
              {somenteAtencao ? '✓ ' : '⚠ '}Somente em atenção
            </button>
            <button className={styles.clearButton} type="button" onClick={limparFiltros}>
              Limpar filtros
            </button>
          </div>

          <p className={styles.resultCount} aria-live="polite" aria-atomic="true">
            Exibindo {animaisFiltrados.length} de {animais.length} animais
          </p>

          <div className={styles.tableScroll} tabIndex={0} role="region" aria-label="Tabela de pesagem individual; role horizontalmente para ver todas as colunas">
            <table className={styles.animalsTable}>
              <caption className={styles.visuallyHidden}>Pesagem e situação produtiva dos animais Suffolk cadastrados</caption>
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
                {animaisFiltrados.length > 0 ? animaisFiltrados.map((animal) => (
                  <OvelhaCard key={animal.id} {...animal} />
                )) : (
                  <tr><td className={styles.emptyState} colSpan={9}>Nenhum animal corresponde à busca ou aos filtros selecionados.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
