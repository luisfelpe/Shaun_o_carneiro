'use client';

import { useState, type FormEvent } from 'react';

type ConteudoIndicador = {
    valor: string;
    contexto: string;
};

type LayoutcardProps = {
    titulo: string;
    valor: string;
    contexto: string;
    bordaCor: string;
    onSave?: (conteudo: ConteudoIndicador) => void;
};

export function Layoutcard({ titulo, valor, contexto, bordaCor, onSave }: LayoutcardProps) {
    const [editando, setEditando] = useState(false);
    const [valorRascunho, setValorRascunho] = useState(valor);
    const [contextoRascunho, setContextoRascunho] = useState(contexto);

    function iniciarEdicao() {
        setValorRascunho(valor);
        setContextoRascunho(contexto);
        setEditando(true);
    }

    function salvar(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        onSave?.({ valor: valorRascunho.trim(), contexto: contextoRascunho.trim() });
        setEditando(false);
    }

    return (
        <article style={{ backgroundColor: '#FFFFFF', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', borderTop: `4px solid ${bordaCor}` }}>
            <span style={{ color: '#6B7280', fontSize: '13px', fontWeight: '600', textTransform: 'uppercase' }}>{titulo}</span>
            {editando ? (
                <form onSubmit={salvar} aria-label={`Editar indicador: ${titulo}`}>
                    <label style={{ display: 'block', marginTop: '10px', color: '#374151', fontSize: '12px' }}>
                        Valor
                        <input autoFocus value={valorRascunho} onChange={(event) => setValorRascunho(event.target.value)} required maxLength={60} style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: '4px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px', font: 'inherit' }} />
                    </label>
                    <label style={{ display: 'block', marginTop: '8px', color: '#374151', fontSize: '12px' }}>
                        Complemento
                        <input value={contextoRascunho} onChange={(event) => setContextoRascunho(event.target.value)} maxLength={100} style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: '4px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px', font: 'inherit' }} />
                    </label>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                        <button type="submit" style={{ padding: '7px 10px', border: 0, borderRadius: '6px', background: '#166534', color: '#fff', cursor: 'pointer', fontWeight: 600 }}>Salvar</button>
                        <button type="button" onClick={() => setEditando(false)} style={{ padding: '7px 10px', border: '1px solid #d1d5db', borderRadius: '6px', background: '#fff', color: '#374151', cursor: 'pointer' }}>Cancelar</button>
                    </div>
                </form>
            ) : (
                <>
                    <h3 style={{ fontSize: '32px', color: '#111827', margin: '8px 0', fontWeight: '700' }}>{valor}</h3>
                    <span style={{ fontSize: '13px', color: bordaCor }}>{contexto}</span>
                    {onSave && <div><button type="button" onClick={iniciarEdicao} aria-label={`Editar ${titulo}`} style={{ marginTop: '10px', padding: '4px 0', border: 0, background: 'transparent', color: '#4B5563', cursor: 'pointer', font: 'inherit', fontSize: '12px', textDecoration: 'underline', textUnderlineOffset: '2px' }}>Editar informação</button></div>}
                </>
            )}
        </article>
    );
}
