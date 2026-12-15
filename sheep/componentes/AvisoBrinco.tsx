
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function AvisoBrinco() {
    const router = useRouter();

    useEffect(() => {
        const temporizador = setTimeout(() => {
            router.replace('/lotes');
        }, 4000);

        return () => clearTimeout(temporizador);
    }, [router]);

    return (
        <p style={{
            color: '#B91C1C',
            backgroundColor: '#FEE2E2',
            padding: '12px',
            borderRadius: '8px',
            textAlign: 'center',
            width: 'min(850px, calc(100% - 32px))',
            margin: '20px auto'
        }}>
            Este número de brinco já está cadastrado. Escolha outro.
        </p>
    );
}
