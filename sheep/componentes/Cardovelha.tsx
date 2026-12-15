
import { Animal } from "@/types/Tipos";

type OvelhaProps = Animal;

function calcularIdade(dataNascimento?: string) {
    if (!dataNascimento) return "Não informada";

    const nascimento = new Date(`${dataNascimento}T00:00:00`);
    const hoje = new Date();

    let anos = hoje.getFullYear() - nascimento.getFullYear();
    let meses = hoje.getMonth() - nascimento.getMonth();

    if (hoje.getDate() < nascimento.getDate()) {
        meses--;
    }

    if (meses < 0) {
        anos--;
        meses += 12;
    }

    if (anos > 0) return `${anos} ano(s) e ${meses} mês(es)`;
    return `${meses} mês(es)`;
}

export function OvelhaCard({
    nome,
    brinco,
    raca,
    sexo,
    dataNascimento,
    categoria,
    peso,
    GPD,
    status
}: OvelhaProps) {
    return (
        <tr style={{ borderBottom: '1px solid #F3F4F6' }}>
            <td>{nome}</td>
            <td>{brinco}</td>
            <td>{raca ?? 'Não informada'}</td>
            <td>{sexo}</td>
            <td>{calcularIdade(dataNascimento)}</td>
            <td>{categoria}</td>
            <td>{peso} kg</td>
            <td>{GPD ?? 'Não informado'} {GPD !== undefined ? 'kg/dia' : ''}</td>
            <td>{status === "true" ? "Ativo" : "Inativo"}</td>
        </tr>
    );
}
