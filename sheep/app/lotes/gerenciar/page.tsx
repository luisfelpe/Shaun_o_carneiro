import { BotaoExcluirLote } from '@/componentes/BotaoExcluirLote';
import Link from 'next/link';
import { AvisoLote } from '@/componentes/AvisoLote';
import { connection } from 'next/server';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { Animal, Lote } from '@/types/Tipos';

const dbPath = join(process.cwd(), 'db.json');

type Dados = {
    ovelhas: Animal[];
    lotes: Lote[];
};

async function lerDados(): Promise<Dados> {
    const dados: unknown = JSON.parse(await readFile(dbPath, 'utf8'));

    if (!dados || typeof dados !== 'object') {
        throw new Error('Banco de dados inválido.');
    }

    const banco = dados as {
        ovelhas?: Animal[];
        lotes?: Lote[];
    };

    return {
        ovelhas: banco.ovelhas ?? [],
        lotes: banco.lotes ?? [],
    };
}

export default async function GerenciarLotes({
    searchParams,
}: {
    searchParams: Promise<{
    erro?: string;
    editar?: string;
    ver?: string;
}>;
}) {
    await connection();

    const parametros = await searchParams;

const dados: Dados = await lerDados();

const erroIdentificacao =
    parametros.erro === 'identificacao';

const erroLoteComAnimais =
    parametros.erro === 'lote-possui-animais';

const loteParaEditar =
    dados.lotes.find(
        lote => lote.id === Number(parametros.editar)
    ) ?? null;

const loteParaVisualizar =
    dados.lotes.find(
        lote => lote.id === Number(parametros.ver)
    ) ?? null;
    

    async function cadastrarLote(formData: FormData) {
        'use server';

        const dadosAtuais = await lerDados();
        const lotesAtuais = dadosAtuais.lotes;

        const identificacao = String(
            formData.get('identificacao') ?? ''
        ).trim();

        const identificacaoExiste = lotesAtuais.some(
            lote =>
                lote.identificacao.trim().toLowerCase() ===
                identificacao.toLowerCase()
        );

        if (identificacaoExiste) {
            redirect('/lotes/gerenciar?erro=identificacao');
        }

        const novoLote: Lote = {
            id: Math.max(0, ...lotesAtuais.map(lote => lote.id)) + 1,
            nome: String(formData.get('nome') ?? '').trim(),
            identificacao,
            finalidade: String(formData.get('finalidade') ?? ''),
            descricao: String(formData.get('descricao') ?? '').trim(),
            status: String(formData.get('status') ?? 'true'),
        };

        await writeFile(
            dbPath,
            JSON.stringify(
                {
                    ...dadosAtuais,
                    lotes: [...lotesAtuais, novoLote],
                },
                null,
                2
            )
        );

        revalidatePath('/lotes/gerenciar');
    }
    async function editarLote(formData: FormData) {
    'use server';

    const dadosAtuais = await lerDados();

    const id = Number(formData.get('id'));

    const identificacao = String(
        formData.get('identificacao') ?? ''
    ).trim();

    const identificacaoExiste = dadosAtuais.lotes.some(
        lote =>
            lote.id !== id &&
            lote.identificacao.trim().toLowerCase() ===
            identificacao.toLowerCase()
    );

    if (identificacaoExiste) {
        redirect(`/lotes/gerenciar?editar=${id}&erro=identificacao`);
    }

    const lotesAtualizados = dadosAtuais.lotes.map(lote => {
        if (lote.id !== id) return lote;

        return {
            ...lote,
            nome: String(formData.get('nome') ?? '').trim(),
            identificacao,
            finalidade: String(formData.get('finalidade') ?? ''),
            descricao: String(formData.get('descricao') ?? '').trim(),
            status: String(formData.get('status') ?? 'true'),
        };
    });

    await writeFile(
        dbPath,
        JSON.stringify(
            {
                ...dadosAtuais,
                lotes: lotesAtualizados,
            },
            null,
            2
        )
    );

    revalidatePath('/lotes/gerenciar');
    redirect('/lotes/gerenciar');
}

async function excluirLote(formData: FormData) {
    'use server';

    const dadosAtuais = await lerDados();
    const id = Number(formData.get('id'));

    const possuiAnimais = dadosAtuais.ovelhas.some(
        animal => animal.loteId === id
    );

    if (possuiAnimais) {
        redirect('/lotes/gerenciar?erro=lote-possui-animais');
    }

    const lotesAtualizados = dadosAtuais.lotes.filter(
        lote => lote.id !== id
    );

    if (lotesAtualizados.length === dadosAtuais.lotes.length) {
        redirect('/lotes/gerenciar');
    }

    await writeFile(
        dbPath,
        JSON.stringify(
            { ...dadosAtuais, lotes: lotesAtualizados },
            null,
            2
        )
    );

    revalidatePath('/lotes/gerenciar');
    revalidatePath('/lotes');

    redirect('/lotes/gerenciar');
}

    return (

    <main className="lotes-container">
        
            <h1>Controle de Lotes</h1>
            <p>Cadastre, organize e acompanhe os lotes de ovinos.</p>

            

{loteParaEditar && (
    <form action={editarLote} className="animal-form">
        <h2>Editar lote: {loteParaEditar.nome}</h2>

        <input
            type="hidden"
            name="id"
            value={loteParaEditar.id}
        />

        <label htmlFor="editar-nome">Nome do lote</label>
        <input
            type="text"
            name="nome"
            id="editar-nome"
            defaultValue={loteParaEditar.nome}
            required
        />

        <label htmlFor="editar-identificacao">Identificação</label>
        <input
            type="text"
            name="identificacao"
            id="editar-identificacao"
            defaultValue={loteParaEditar.identificacao}
            required
        />

        <label htmlFor="editar-finalidade">Finalidade</label>
        <select
            name="finalidade"
            id="editar-finalidade"
            defaultValue={loteParaEditar.finalidade}
            required
        >
            <option value="Corte">Corte</option>
            <option value="Reprodução">Reprodução</option>
            <option value="Misto">Misto</option>
        </select>

        <label htmlFor="editar-descricao">Descrição</label>
        <textarea
            name="descricao"
            id="editar-descricao"
            defaultValue={loteParaEditar.descricao ?? ''}
            rows={3}
        />

        <label htmlFor="editar-status">Status</label>
        <select
            name="status"
            id="editar-status"
            defaultValue={loteParaEditar.status}
        >
            <option value="true">Ativo</option>
            <option value="false">Inativo</option>
        </select>

        <button type="submit">Salvar alterações</button>

        <Link href="/lotes/gerenciar">
            Cancelar edição
        </Link>
    </form>
)}


           {!loteParaEditar && (
    <form action={cadastrarLote} className="animal-form">
                <h2>Cadastro de lotes</h2>

                <label htmlFor="nome">Nome do lote</label>
                <input
                    type="text"
                    name="nome"
                    id="nome"
                    placeholder="Ex.: Lote de Matrizes"
                    required
                />

                <label htmlFor="identificacao">Identificação</label>
                <input
                    type="text"
                    name="identificacao"
                    id="identificacao"
                    placeholder="Ex.: LT-001"
                    required
                />

                <label htmlFor="finalidade">Finalidade</label>
                <select name="finalidade" id="finalidade" required>
                    <option value="">Selecione</option>
                    <option value="Corte">Corte</option>
                    <option value="Reprodução">Reprodução</option>
                    <option value="Misto">Misto</option>
                </select>

                <label htmlFor="descricao">Descrição</label>
                <textarea
                    name="descricao"
                    id="descricao"
                    placeholder="Informações adicionais sobre o lote"
                    rows={3}
                />

                <label htmlFor="status">Status</label>
                <select name="status" id="status">
                    <option value="true">Ativo</option>
                    <option value="false">Inativo</option>
                </select>

                <button type="submit">Cadastrar lote</button>
                </form>
)}

{loteParaVisualizar && (
    <div className="lotes-lista">
        <h2>
            Animais do lote: {loteParaVisualizar.nome}
        </h2>

        <p>
            Identificação: {loteParaVisualizar.identificacao}
        </p>

        {(() => {
            const animaisDoLote = dados.ovelhas.filter(
                animal => animal.loteId === loteParaVisualizar.id
            );

            return animaisDoLote.length === 0 ? (
                <p>Nenhum animal vinculado a este lote.</p>
            ) : (
                <table className="tabela-lotes">
                    <thead>
                        <tr>
                            <th>Nome</th>
                            <th>Brinco</th>
                            <th>Raça</th>
                            <th>Sexo</th>
                            <th>Peso (kg)</th>
                        </tr>
                    </thead>

                    <tbody>
                        {animaisDoLote.map(animal => (
                            <tr key={animal.id}>
                                <td>{animal.nome}</td>
                                <td>{animal.brinco}</td>
                                <td>{animal.raca || 'Não informada'}</td>
                                <td>{animal.sexo}</td>
                                <td>{animal.peso}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            );
        })()}

        <Link href="/lotes/gerenciar">
            Fechar visualização
        </Link>
    </div>
)}

           
            <div className="lotes-lista">
                <h2>Lotes cadastrados: {dados.lotes.length}</h2>

                {erroLoteComAnimais && <AvisoLote />}

                {dados.lotes.length === 0 ? (
                    <p>Nenhum lote cadastrado ainda.</p>
                ) : (
                    <table className="tabela-lotes">
                        <thead>
                            <tr>
                                <th>Nome</th>
                                <th>Identificação</th>
                                <th>Finalidade</th>
                                <th>Animais</th>
                                <th>Status</th>
                                <th>Ações</th>
                                
                            </tr>
                        
                        </thead>

                        <tbody>
                            {dados.lotes.map(lote => {
                                const quantidade = dados.ovelhas.filter(
                                    animal => animal.loteId === lote.id
                                ).length;

                                return (
                                    <tr key={lote.id}>
                                        <td>{lote.nome}</td>
                                        <td>{lote.identificacao}</td>
                                        <td>{lote.finalidade}</td>
                                        <td>{quantidade}</td>
                                        <td>
                                            <span className={
                                                lote.status === 'true'
                                                    ? 'status-ativo'
                                                    : 'status-inativo'
                                            }>
                                                {lote.status === 'true'
                                                    ? 'Ativo'
                                                    : 'Inativo'}
                                            </span>
                                        </td>
                                        <td>
    <Link href={`/lotes/gerenciar?editar=${lote.id}`}>
        Editar
    </Link>

    {' | '}

    <Link href={`/lotes/gerenciar?ver=${lote.id}`}>
        Ver animais
    </Link>

    <BotaoExcluirLote
    action={excluirLote}
    id={lote.id}
/>
 

</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>


            <div style={{
                display: 'flex',
                justifyContent: 'center',
                margin: '25px 0'
            }}>
                <Link
                    href="/lotes"
                    style={{
                        textDecoration: 'none',
                        color: '#EF4444',
                        padding: '12px 16px',
                        fontWeight: '600',
                        fontSize: '15px'
                    }}
                >
                    🚪 Retornar
                </Link>
            </div>

        

        </main>

    );
}
