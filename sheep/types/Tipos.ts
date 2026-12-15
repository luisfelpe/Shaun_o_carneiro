export type Animal = {
    id: number;
    nome: string;
    categoria: string;
    brinco: string;
    sexo: string;
    peso: number;
    GPD?: number;
    status: string;

    raca?: string;
    dataNascimento?: string;
    idade?: number;
    paiId?: number | null;
    maeId?: number | null;
    finalidade?: string;
    loteId?: number | null;
};

export type Lote = {
    id: number;
    nome: string;
    identificacao: string;
    finalidade: string;
    descricao?: string;
    status: string;
};

export type Layout = {
    titulo: string;
    valor: string;
    contexto: string;
    bordaCor: string;
};