import type { Animal } from '@/types/Tipos';
import Link from 'next/link';
import { BotaoExcluir } from './BotaoExcluir';

type OvelhaProps = Animal & {
  excluirAction: (formData: FormData) => Promise<void>;
  todosAnimais: Animal[];
};

function calcularIdade(dataNascimento?: string) {
  if (!dataNascimento) return 'Não informada';

  const nascimento = new Date(`${dataNascimento}T00:00:00`);
  if (Number.isNaN(nascimento.getTime())) return 'Não informada';

  const hoje = new Date();
  let anos = hoje.getFullYear() - nascimento.getFullYear();
  let meses = hoje.getMonth() - nascimento.getMonth();

  if (hoje.getDate() < nascimento.getDate()) meses--;
  if (meses < 0) {
    anos--;
    meses += 12;
  }

  if (anos > 0) return `${anos} ano(s) e ${meses} mês(es)`;
  return `${meses} mês(es)`;
}

export function OvelhaCard({
  id,
  excluirAction,
  todosAnimais = [],
  paiId,
  maeId,
  nome,
  brinco,
  raca,
  sexo,
  dataNascimento,
  categoria,
  peso,
  GPD,
  status,
}: OvelhaProps) {
  const pai = todosAnimais.find(animal => animal.id === paiId);
  const mae = todosAnimais.find(animal => animal.id === maeId);
  const emAtencao = status.toLocaleLowerCase('pt-BR').includes('déficit');
  const textoStatus = status.replace(/^[🟢🟡🔴]\s*/, '');

  return (
    <tr>
      <th scope="row">{nome}</th>
            <td>{brinco}</td>
      <td>
        {pai ? `${pai.nome} (${pai.brinco})` : 'Não informado'}
      </td>
      <td>
        {mae ? `${mae.nome} (${mae.brinco})` : 'Não informada'}
      </td>
      <td>{raca ?? 'Não informada'}</td>
      <td>{sexo}</td>
      <td>{calcularIdade(dataNascimento)}</td>
      <td>{categoria}</td>
      <td>{peso} kg</td>
      <td>{GPD ?? 'Não informado'} {GPD !== undefined ? 'kg/dia' : ''}</td>
      <td>
        <span
          aria-label={`Status: ${textoStatus}`}
          style={{
            display: 'inline-block',
            padding: '5px 9px',
            borderRadius: '20px',
            backgroundColor: emAtencao ? '#FEF3C7' : '#DCFCE7',
            color: emAtencao ? '#92400E' : '#166534',
            fontSize: '12px',
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          {status}
        </span>
      </td>
     <td>
    <Link href={`/lotes?editar=${id}`}>
        Editar
    </Link>

    <BotaoExcluir action={excluirAction} id={id} />
</td>
    </tr>
  );
}
