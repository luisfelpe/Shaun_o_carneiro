'use client';

import { useState } from 'react';
import Link from 'next/link';

interface Cruzamento {
  id: number;
  matriz: string;
  racaMatriz: string;
  reprodutor: string;
  racaReprodutor: string;
  dataCobertura: string;
  previsaoParto: string;
  status: 'Em Gestação' | 'Confirmada (Ultrassom)' | 'Parto Realizado' | 'Falhou';
}

const RACAS_DISPONIVEIS = [
  'Suffolk',
  'Santa Inês',
  'Dorper',
  'White Dorper',
  'Texel',
  'Ile de France',
  'Lacaune',
  'Morada Nova',
  'Mestiça',
];

function calcularPrevisaoParto(dataStr: string): string {
  if (!dataStr) return '';
  const data = new Date(dataStr + 'T00:00:00');
  data.setDate(data.getDate() + 147); // Gestação média de ovelhas: ~147 dias
  return data.toISOString().split('T')[0];
}

export default function CruzamentosPage() {
  const [matriz, setMatriz] = useState('');
  const [racaMatriz, setRacaMatriz] = useState('Santa Inês');
  const [reprodutor, setReprodutor] = useState('');
  const [racaReprodutor, setRacaReprodutor] = useState('Suffolk');
  const [dataCobertura, setDataCobertura] = useState('2026-12-15');
  const [status, setStatus] = useState<Cruzamento['status']>('Em Gestação');

  const [cruzamentos, setCruzamentos] = useState<Cruzamento[]>([
    {
      id: 1,
      matriz: 'Ovelha #012',
      racaMatriz: 'Santa Inês',
      reprodutor: 'Carneiro #01',
      racaReprodutor: 'Suffolk',
      dataCobertura: '2026-10-10',
      previsaoParto: '2027-03-06',
      status: 'Confirmada (Ultrassom)',
    },
  ]);

  function adicionarCruzamento(e: React.FormEvent) {
    e.preventDefault();
    if (!matriz.trim() || !reprodutor.trim()) return;

    const novoRegistro: Cruzamento = {
      id: Date.now(),
      matriz,
      racaMatriz,
      reprodutor,
      racaReprodutor,
      dataCobertura,
      previsaoParto: calcularPrevisaoParto(dataCobertura),
      status,
    };

    setCruzamentos([novoRegistro, ...cruzamentos]);
    setMatriz('');
    setReprodutor('');
  }

  function atualizarStatus(id: number, novoStatus: Cruzamento['status']) {
    setCruzamentos((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: novoStatus } : item))
    );
  }

  function removerCruzamento(id: number) {
    setCruzamentos((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '24px', fontFamily: 'sans-serif' }}>
      {/* Cabeçalho */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '26px', margin: 0, color: '#111827' }}>Controle de Cruzamentos</h1>
          <p style={{ margin: '4px 0 0 0', color: '#6b7280', fontSize: '14px' }}>
            Registro de coberturas, controle de raças e previsão automática de parição (147 dias).
          </p>
        </div>

        <Link
          href="/geral"
          style={{
            textDecoration: 'none',
            color: '#EF4444',
            padding: '8px 16px',
            border: '1px solid #EF4444',
            borderRadius: '8px',
            fontWeight: 'bold',
            fontSize: '14px',
          }}
        >
          ← Voltar
        </Link>
      </div>

      {/* Formulário de Cadastro */}
      <form
        onSubmit={adicionarCruzamento}
        style={{
          background: '#ffffff',
          padding: '20px',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
          marginBottom: '28px',
          boxShadow: '0 1px 4px rgba(201, 159, 159, 0.04)',
        }}
      >
        <h2 style={{ fontSize: '18px', marginTop: 0, marginBottom: '16px', color: '#1f2937' }}>
          Registrar Nova Cobertura
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          {/* Matriz */}
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>
              Brinco / Nome da Matriz (Fêmea)
            </label>
            <input
              type="text"
              placeholder="Ex: Ovelha #105"
              value={matriz}
              onChange={(e) => setMatriz(e.target.value)}
              required
              style={{ width: '100%', padding: '9px', borderRadius: '6px', border: '1px solid #d1d5db' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>
              Raça da Matriz
            </label>
            <select
              value={racaMatriz}
              onChange={(e) => setRacaMatriz(e.target.value)}
              style={{ width: '100%', padding: '9px', borderRadius: '6px', border: '1px solid #d1d5db' }}
            >
              {RACAS_DISPONIVEIS.map((raca) => (
                <option key={raca} value={raca}>
                  {raca}
                </option>
              ))}
            </select>
          </div>

          {/* Reprodutor */}
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>
              Brinco / Nome do Reprodutor (Macho)
            </label>
            <input
              type="text"
              placeholder="Ex: Carneiro #02"
              value={reprodutor}
              onChange={(e) => setReprodutor(e.target.value)}
              required
              style={{ width: '100%', padding: '9px', borderRadius: '6px', border: '1px solid #d1d5db' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>
              Raça do Reprodutor
            </label>
            <select
              value={racaReprodutor}
              onChange={(e) => setRacaReprodutor(e.target.value)}
              style={{ width: '100%', padding: '9px', borderRadius: '6px', border: '1px solid #d1d5db' }}
            >
              {RACAS_DISPONIVEIS.map((raca) => (
                <option key={raca} value={raca}>
                  {raca}
                </option>
              ))}
            </select>
          </div>

          {/* Data e Status */}
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>
              Data do Cruzamento
            </label>
            <input
              type="date"
              value={dataCobertura}
              onChange={(e) => setDataCobertura(e.target.value)}
              required
              style={{ width: '100%', padding: '9px', borderRadius: '6px', border: '1px solid #d1d5db' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>
              Status Inicial
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as Cruzamento['status'])}
              style={{ width: '100%', padding: '9px', borderRadius: '6px', border: '1px solid #d1d5db' }}
            >
              <option value="Em Gestação">Em Gestação</option>
              <option value="Confirmada (Ultrassom)">Confirmada (Ultrassom)</option>
              <option value="Parto Realizado">Parto Realizado</option>
              <option value="Falhou">Falhou</option>
            </select>
          </div>
        </div>

        <div
          style={{
            marginTop: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: '13px', color: '#4b5563' }}>
            Previsão estimada de parto: <strong>{calcularPrevisaoParto(dataCobertura)}</strong>
          </span>

          <button
            type="submit"
            style={{
              padding: '10px 20px',
              backgroundColor: '#2563eb',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            + Salvar Cruzamento
          </button>
        </div>
      </form>

      {/* Lista / Tabela de Cruzamentos */}
      <div
        style={{
          background: '#ffffff',
          padding: '20px',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
        }}
      >
        <h2 style={{ fontSize: '18px', marginTop: 0, marginBottom: '16px', color: '#1f2937' }}>
          Histórico de Cruzamentos ({cruzamentos.length})
        </h2>

        {cruzamentos.length === 0 ? (
          <p style={{ color: '#6b7280', fontSize: '14px' }}>Nenhum cruzamento registrado ainda.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e5e7eb', color: '#4b5563' }}>
                  <th style={{ padding: '10px' }}>Matriz (Fêmea)</th>
                  <th style={{ padding: '10px' }}>Reprodutor (Macho)</th>
                  <th style={{ padding: '10px' }}>Cobertura</th>
                  <th style={{ padding: '10px' }}>Prev. Parto</th>
                  <th style={{ padding: '10px' }}>Status</th>
                  <th style={{ padding: '10px' }}>Ação</th>
                </tr>
              </thead>
              <tbody>
                {cruzamentos.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '10px' }}>
                      <strong>{item.matriz}</strong>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>{item.racaMatriz}</div>
                    </td>
                    <td style={{ padding: '10px' }}>
                      <strong>{item.reprodutor}</strong>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>{item.racaReprodutor}</div>
                    </td>
                    <td style={{ padding: '10px' }}>{item.dataCobertura}</td>
                    <td style={{ padding: '10px', fontWeight: 'bold', color: '#0369a1' }}>
                      {item.previsaoParto}
                    </td>
                    <td style={{ padding: '10px' }}>
                      <select
                        value={item.status}
                        onChange={(e) =>
                          atualizarStatus(item.id, e.target.value as Cruzamento['status'])
                        }
                        style={{
                          padding: '6px',
                          borderRadius: '6px',
                          border: '1px solid #d1d5db',
                          fontSize: '13px',
                        }}
                      >
                        <option value="Em Gestação">Em Gestação</option>
                        <option value="Confirmada (Ultrassom)">Confirmada (Ultrassom)</option>
                        <option value="Parto Realizado">Parto Realizado</option>
                        <option value="Falhou">Falhou</option>
                      </select>
                    </td>
                    <td style={{ padding: '10px' }}>
                      <button
                        onClick={() => removerCruzamento(item.id)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#dc2626',
                          cursor: 'pointer',
                          fontWeight: 'bold',
                        }}
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}