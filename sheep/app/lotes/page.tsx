import { redirect } from 'next/navigation';
import { AvisoBrinco } from '@/componentes/AvisoBrinco';
import Link from 'next/link';
import { OvelhaCard } from '@/componentes/Cardovelha';
import { Animal, Lote } from '@/types/Tipos';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { connection } from 'next/server';
import { revalidatePath } from 'next/cache';

const dbPath = join(process.cwd(), 'db.json');

type Dados = {
    ovelhas: Animal[];
    lotes: Lote[];
};

async function lerDados(): Promise<Dados> {
    const dados: unknown = JSON.parse(await readFile(dbPath, 'utf8'));

    if (!dados || typeof dados !== 'object' || !('ovelhas' in dados) || !Array.isArray(dados.ovelhas)) {
        throw new Error('db.json deve conter uma lista em "ovelhas".');
    }

    const banco = dados as {
        ovelhas: Animal[];
        lotes?: Lote[];
    };

    return {
        ovelhas: banco.ovelhas,
        lotes: banco.lotes ?? [],
    };
}

export default async function Dashboard({
    searchParams,
}: {
    searchParams: Promise<{ erro?: string; editar?: string }>;
}) {
    await connection();
const parametros = await searchParams;
const erroBrinco = parametros.erro === 'brinco';
    const dados = await lerDados();
    const ovelhas = dados.ovelhas;
const animalParaEditar = parametros.editar
    ? dados.ovelhas.find(
        animal => animal.id === Number(parametros.editar)
      ) ?? null
    : null;
    
async function cadastrar(formData: FormData) {
    "use server";

    const dadosAtuais = await lerDados();
    const atuais = dadosAtuais.ovelhas;

    const brinco = String(formData.get('brinco') ?? '').trim();

    // Verifica se o brinco já está cadastrado
    const brincoExiste = atuais.some(
        ovelha => ovelha.brinco.trim().toLowerCase() === brinco.toLowerCase()
    );

    if (brincoExiste) {
    redirect('/lotes?erro=brinco');
}

    const novaOvelha: Animal = {
        id: Math.max(0, ...atuais.map(ovelha => ovelha.id)) + 1,
        nome: String(formData.get('nome') ?? ''),
        brinco: brinco,
        raca: String(formData.get('raca') ?? ''),
        sexo: String(formData.get('sexo') ?? ''),
        dataNascimento: String(formData.get('dataNascimento') ?? ''),
        peso: Number(formData.get('peso')),
        categoria: String(formData.get('categoria') ?? ''),
        finalidade: String(formData.get('finalidade') ?? ''),
                paiId: formData.get('paiId')
            ? Number(formData.get('paiId'))
            : null,

        maeId: formData.get('maeId')
            ? Number(formData.get('maeId'))
            : null,
        
        loteId: formData.get('loteId')
    ? Number(formData.get('loteId'))
    : null,
    
        GPD: formData.get('gpd') ? Number(formData.get('gpd')) : undefined,
        status: String(formData.get('status') ?? ''),
        
    };

    await writeFile(
        dbPath,
        JSON.stringify(
            { ...dadosAtuais, ovelhas: [...atuais, novaOvelha] },
            null,
            2
        )
    );

    revalidatePath('/lotes');
    revalidatePath('/lotes/gerenciar');
}

async function editarAnimal(formData: FormData) {
    "use server";

    const dadosAtuais = await lerDados();
    const id = Number(formData.get('id'));

    const brinco = String(formData.get('brinco') ?? '').trim();

    const brincoExiste = dadosAtuais.ovelhas.some(
        animal =>
            animal.id !== id &&
            animal.brinco.trim().toLowerCase() === brinco.toLowerCase()
    );

    if (brincoExiste) {
        redirect(`/lotes?erro=brinco&editar=${id}`);
    }

    const ovelhasAtualizadas = dadosAtuais.ovelhas.map(animal => {
        if (animal.id !== id) return animal;

        return {
            ...animal,
            nome: String(formData.get('nome') ?? ''),
            brinco,
            raca: String(formData.get('raca') ?? ''),
            sexo: String(formData.get('sexo') ?? ''),
            dataNascimento: String(formData.get('dataNascimento') ?? ''),
            peso: Number(formData.get('peso')),
            categoria: String(formData.get('categoria') ?? ''),
            finalidade: String(formData.get('finalidade') ?? ''),
                        paiId: formData.get('paiId')
                ? Number(formData.get('paiId'))
                : null,

            maeId: formData.get('maeId')
                ? Number(formData.get('maeId'))
                : null,
            loteId: formData.get('loteId')
                ? Number(formData.get('loteId'))
                : null,
            GPD: formData.get('gpd')
                ? Number(formData.get('gpd'))
                : undefined,
            status: String(formData.get('status') ?? ''),
        };
    });

    await writeFile(
        dbPath,
        JSON.stringify(
            { ...dadosAtuais, ovelhas: ovelhasAtualizadas },
            null,
            2
        )
    );

    revalidatePath('/lotes');
    revalidatePath('/lotes/gerenciar');

    redirect('/lotes');
}

async function excluirAnimal(formData: FormData) {
    "use server";

    const dadosAtuais = await lerDados();
    const id = Number(formData.get('id'));

    const ovelhasAtualizadas = dadosAtuais.ovelhas.filter(
        animal => animal.id !== id
    );

    if (ovelhasAtualizadas.length === dadosAtuais.ovelhas.length) {
        redirect('/lotes');
    }

    await writeFile(
        dbPath,
        JSON.stringify(
            { ...dadosAtuais, ovelhas: ovelhasAtualizadas },
            null,
            2
        )
    );

    revalidatePath('/lotes');
    revalidatePath('/lotes/gerenciar');

    redirect('/lotes');
}

    return (
        <>
        {erroBrinco && <AvisoBrinco />}
           <form
    action={animalParaEditar ? editarAnimal : cadastrar}
    className="animal-form"
>
    <h2>
        {animalParaEditar ? 'Editar animal' : 'Cadastro de ovinos'}
    </h2>

    {animalParaEditar && (
        <input type="hidden" name="id" value={animalParaEditar.id} />
    )}

                <label htmlFor="nome">Nome</label>
                <input
    type="text"
    name="nome"
    id="nome"
    defaultValue={animalParaEditar?.nome ?? ''}
    required
/>

                <label htmlFor="brinco">Identificação (brinco)</label>
                <input
    type="text"
    name="brinco"
    id="brinco"
    defaultValue={animalParaEditar?.brinco ?? ''}
    required
/>

                <label htmlFor="raca">Raça</label>
                <select
    name="raca"
    id="raca"
    defaultValue={animalParaEditar?.raca ?? ''}
    required
>
                    <option value="">Selecione a raça</option>
                    <option value="Suffolk">Suffolk</option>
                    <option value="Dorper">Dorper</option>
                    <option value="Santa Inês">Santa Inês</option>
                    <option value="Ile de France">Ile de France</option>
                    <option value="Texel">Texel</option>
                    <option value="Lacaune">Lacaune</option>
                    <option value="Somalis Brasileira">Somalis Brasileira</option>
                    <option value="SRD">Sem raça definida (SRD)</option>
                    <option value="Outra">Outra</option>
                </select>

                <label htmlFor="sexo">Sexo</label>
                <select
    name="sexo"
    id="sexo"
    defaultValue={animalParaEditar?.sexo ?? ''}
    required
>
                    <option value="">Selecione</option>
                    <option value="macho">Macho</option>
                    <option value="fêmea">Fêmea</option>
                </select>

                                <label htmlFor="paiId">Pai</label>
                <select
                    name="paiId"
                    id="paiId"
                    defaultValue={animalParaEditar?.paiId?.toString() ?? ''}
                >
                    <option value="">Desconhecido / Não informado</option>

                    {ovelhas
                        .filter(animal =>
                            animal.sexo.toLowerCase() === 'macho' &&
                            animal.id !== animalParaEditar?.id
                        )
                        .map(animal => (
                            <option key={animal.id} value={animal.id}>
                                {animal.nome} - {animal.brinco}
                            </option>
                        ))}
                </select>

                <label htmlFor="maeId">Mãe</label>
                <select
                    name="maeId"
                    id="maeId"
                    defaultValue={animalParaEditar?.maeId?.toString() ?? ''}
                >
                    <option value="">Desconhecida / Não informada</option>

                    {ovelhas
                        .filter(animal =>
                            animal.sexo.toLowerCase() === 'fêmea' &&
                            animal.id !== animalParaEditar?.id
                        )
                        .map(animal => (
                            <option key={animal.id} value={animal.id}>
                                {animal.nome} - {animal.brinco}
                            </option>
                        ))}
                </select>

                <label htmlFor="dataNascimento">Data de nascimento</label>
                <input
    type="date"
    name="dataNascimento"
    id="dataNascimento"
    defaultValue={animalParaEditar?.dataNascimento ?? ''}
    required
/>
                <label htmlFor="peso">Peso atual (kg)</label>
                <input
    type="number"
    name="peso"
    id="peso"
    min="0"
    step="0.1"
    defaultValue={animalParaEditar?.peso ?? ''}
    required
/>

                <label htmlFor="categoria">Categoria zootécnica</label>
                <select
    name="categoria"
    id="categoria"
    defaultValue={animalParaEditar?.categoria ?? ''}
    required
>
                    <option value="">Selecione</option>
                    <option value="Cordeiro(a)">Cordeiro(a)</option>
                    <option value="Borrego(a)">Borrego(a)</option>
                    <option value="Ovelha">Ovelha</option>
                    <option value="Carneiro">Carneiro</option>
                    <option value="Capão">Capão</option>
                </select>

                <label htmlFor="finalidade">Finalidade</label>
               <select
    name="finalidade"
    id="finalidade"
    defaultValue={animalParaEditar?.finalidade ?? ''}
    required
>
                    <option value="">Selecione</option>
                    <option value="Corte">Corte</option>
                    <option value="Reprodução">Reprodução</option>
                </select>

                <label htmlFor="loteId">Lote</label>
<select
    name="loteId"
    id="loteId"
    defaultValue={animalParaEditar?.loteId?.toString() ?? ''}
>
    <option value="">Sem lote</option>

    {dados.lotes
        .filter(lote => lote.status === 'true')
        .map(lote => (
            <option key={lote.id} value={lote.id}>
                {lote.nome} ({lote.identificacao})
            </option>
        ))}
</select>

                <label htmlFor="gpd">Ganho de peso diário (GPD)</label>
                <input
    type="number"
    name="gpd"
    id="gpd"
    min="0"
    step="0.001"
    defaultValue={animalParaEditar?.GPD ?? ''}
 />
                <label htmlFor="status">Status</label>
                <select
    name="status"
    id="status"
    defaultValue={animalParaEditar?.status ?? 'true'}
>
                    <option value="true">Ativo</option>
                    <option value="false">Inativo</option>
                </select>

                <button type="submit">
    {animalParaEditar ? 'Salvar alterações' : 'Salvar animal'}
</button>
            </form>

            
<h2 className="titulo-tabela-animais">
    Animais cadastrados
</h2>

<table className="tabela-animais">
    <thead>
        <tr>
            <th>Nome</th>
            <th>Brinco</th>
            <th>Pai</th>
            <th>Mãe</th>
            <th>Raça</th>
            <th>Sexo</th>
            <th>Idade</th>
            <th>Categoria</th>
            <th>Peso</th>
            <th>GPD</th>
            <th>Status</th>
            <th>Ações</th>
        </tr>
    </thead>

    <tbody>
        {ovelhas.map(ovelha => (
    <OvelhaCard
    key={ovelha.id}
    {...ovelha}
    excluirAction={excluirAnimal}
    todosAnimais={ovelhas}
/>
))}
    </tbody>
</table>

<div style={{
    display: 'flex',
    justifyContent: 'center',
    margin: '25px 0'
}}>
    <Link
        href="/lotes/gerenciar"
        style={{
            backgroundColor: '#428152',
            color: '#FFFFFF',
            padding: '12px 18px',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: '600'
        }}
    >
        Gerenciar Lotes
    </Link>
</div>

            <Link href="/geral" style={{ textDecoration: 'none', color: '#EF4444', padding: '12px 16px', fontWeight: '600', fontSize: '15px' }}>
                🚪 Retornar
            </Link>
        </>
    );
}
