'use client';

type BotaoExcluirLoteProps = {
    action: (formData: FormData) => void | Promise<void>;
    id: number;
};

export function BotaoExcluirLote({
    action,
    id
}: BotaoExcluirLoteProps) {
    return (
        <form action={action}>
            <input type="hidden" name="id" value={id} />

            <button
                type="submit"
                onClick={(evento) => {
                    const confirmado = window.confirm(
                        'Tem certeza de que deseja excluir este lote?'
                    );

                    if (!confirmado) {
                        evento.preventDefault();
                    }
                }}
            >
                Excluir
            </button>
        </form>
    );
}