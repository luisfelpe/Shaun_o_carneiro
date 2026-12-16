import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { NextResponse } from 'next/server';
import type { Animal } from '@/types/Tipos';

export const dynamic = 'force-dynamic';

type BancoDados = {
  ovelhas?: Animal[];
};

export async function GET() {
  try {
    const caminhosPossiveis = [
      join(process.cwd(), 'db.json'),
      join(process.cwd(), 'sheep', 'db.json'),
    ];
    let conteudo: string | null = null;

    for (const caminho of caminhosPossiveis) {
      try {
        conteudo = await readFile(caminho, 'utf8');
        break;
      } catch (erro) {
        if ((erro as NodeJS.ErrnoException).code !== 'ENOENT') throw erro;
      }
    }

    if (conteudo === null) {
      return NextResponse.json(
        { message: 'Não encontrei db.json. Confira se o arquivo está na raiz do projeto ou dentro da pasta sheep.' },
        { status: 404 },
      );
    }

    const banco: unknown = JSON.parse(conteudo);

    if (!banco || typeof banco !== 'object' || !Array.isArray((banco as BancoDados).ovelhas)) {
      return NextResponse.json({ message: 'O db.json foi encontrado, mas precisa conter uma lista "ovelhas".' }, { status: 500 });
    }

    return NextResponse.json({ ovelhas: (banco as BancoDados).ovelhas ?? [] });
  } catch (erro) {
    if (erro instanceof SyntaxError) {
      return NextResponse.json({ message: 'O arquivo db.json não contém JSON válido.' }, { status: 500 });
    }
    return NextResponse.json({ message: 'Não foi possível ler os animais do db.json.' }, { status: 500 });
  }
}
