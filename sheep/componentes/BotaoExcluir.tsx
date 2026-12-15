'use client';

type BotaoExcluirProps = {
    action: (formData: FormData) => void | Promise<void>;
    id: number;
};

export function BotaoExcluir({ action, id }: BotaoExcluirProps) {
    return (
        <form action={action}>
            <input type="hidden" name="id" value={id} />

            <button
                type="submit"
                onClick={(evento) => {
                    const confirmado = window.confirm(
                        'Tem certeza de que deseja excluir este animal?'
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