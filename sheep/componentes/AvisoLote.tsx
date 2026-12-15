'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function AvisoLote() {
    const router = useRouter();

    useEffect(() => {
        const temporizador = setTimeout(() => {
            router.replace('/lotes/gerenciar');
        }, 4000);

        return () => clearTimeout(temporizador);
    }, [router]);

    return (
        <p>
            Não é possível excluir este lote porque existem animais
            vinculados a ele. Transfira os animais para outro lote
            antes de tentar novamente.
        </p>
    );
}