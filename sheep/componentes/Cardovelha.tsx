import type { Animal } from '@/types/Tipos';

type OvelhaProps = Animal;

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

function formatarStatus(status: string) {
  if (status === 'true') return { texto: 'Ativo', ativo: true, atencao: false };
  if (status === 'false') return { texto: 'Inativo', ativo: false, atencao: false };

  const texto = status.replace(/^[🟢🟡🔴]\s*/, '');
  const normalizado = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
  const atencao = normalizado.includes('deficit') || normalizado.includes('nutricional') || normalizado.includes('atencao') || normalizado.includes('alerta') || normalizado.includes('baixo');
  return { texto: texto || 'Não informado', ativo: false, atencao };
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
  status,
}: OvelhaProps) {
  const estado = formatarStatus(status);

  return (
    <tr>
      <th scope="row">{nome || 'Sem nome'}</th>
      <td>{brinco || 'Não informado'}</td>
      <td>{raca || 'Não informada'}</td>
      <td>{sexo || 'Não informado'}</td>
      <td>{calcularIdade(dataNascimento)}</td>
      <td>{categoria || 'Não informada'}</td>
      <td>{Number.isFinite(peso) ? `${peso} kg` : 'Não informado'}</td>
      <td>{typeof GPD === 'number' && Number.isFinite(GPD) ? `${GPD} kg/dia` : 'Não informado'}</td>
      <td>
        <span
          aria-label={`Status: ${estado.texto}`}
          style={{
            display: 'inline-block',
            padding: '5px 9px',
            borderRadius: '20px',
            backgroundColor: estado.atencao ? '#FEF3C7' : estado.ativo ? '#DCFCE7' : '#F3F4F6',
            color: estado.atencao ? '#92400E' : estado.ativo ? '#166534' : '#4B5563',
            fontSize: '12px',
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          {estado.texto}
        </span>
      </td>
    </tr>
  );
}
