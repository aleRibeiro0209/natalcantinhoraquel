export type RsvpDish = { category: 'doce' | 'salgado'; name: string };
export type RsvpDrink = {
    type: 'refrigerante' | 'suco' | 'cha';
    quantity: number;
    volume: string;
};

export type Rsvp = {
    id: number;
    name: string;
    adults: number;
    children: number;
    companions: string | null;
    attends_24: boolean;
    attends_25: boolean;
    dishes: RsvpDish[] | null;
    drinks: RsvpDrink[] | null;
    message: string | null;
    total_people: number;
    points: number;
    suggested_contributions: number;
    created_at: string;
};

export const DRINK_LABELS: Record<RsvpDrink['type'], string> = {
    refrigerante: 'Refrigerante',
    suco: 'Suco',
    cha: 'Chá gelado',
};

export function formatDate(value: string) {
    return new Date(value).toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    });
}
