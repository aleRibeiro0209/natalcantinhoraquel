import { Minus, Plus } from 'lucide-react';
import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type DishCategory = 'doce' | 'salgado';
export type DrinkType = 'refrigerante' | 'suco' | 'cha';

export type MenuItem = { name: string; count: number };
export type Menu = Record<DishCategory, MenuItem[]>;

export function Eyebrow({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <p
            className={cn(
                'font-mono text-[11px] tracking-[0.2em] uppercase sm:text-xs',
                className,
            )}
        >
            {children}
        </p>
    );
}

export function Counter({
    label,
    hint,
    value,
    onChange,
    min = 0,
    max = 30,
    tone,
}: {
    label: string;
    hint?: string;
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    tone: 'berry' | 'pine';
}) {
    const button =
        tone === 'berry'
            ? 'bg-berry-dark hover:bg-[#7d2818]'
            : 'bg-pine-light hover:bg-[#5b7139]';

    return (
        <div
            className={cn(
                'rounded-2xl p-5 text-white sm:p-6',
                tone === 'berry' ? 'bg-berry' : 'bg-pine',
            )}
        >
            <Eyebrow className="text-white/90">{label}</Eyebrow>
            {hint && <p className="mt-1 text-sm text-white/75">{hint}</p>}
            <div className="mt-4 flex items-center justify-between gap-3">
                <button
                    type="button"
                    aria-label={`Diminuir ${label.toLowerCase()}`}
                    onClick={() => onChange(Math.max(min, value - 1))}
                    disabled={value <= min}
                    className={cn(
                        'grid size-14 place-items-center rounded-xl transition active:scale-95 disabled:opacity-40 sm:size-16',
                        button,
                    )}
                >
                    <Minus className="size-6" />
                </button>
                <span
                    className="font-body text-5xl tabular-nums"
                    aria-live="polite"
                >
                    {value}
                </span>
                <button
                    type="button"
                    aria-label={`Aumentar ${label.toLowerCase()}`}
                    onClick={() => onChange(Math.min(max, value + 1))}
                    disabled={value >= max}
                    className={cn(
                        'grid size-14 place-items-center rounded-xl transition active:scale-95 disabled:opacity-40 sm:size-16',
                        button,
                    )}
                >
                    <Plus className="size-6" />
                </button>
            </div>
        </div>
    );
}

export function Snow({ count = 28 }: { count?: number }) {
    const flakes = useMemo(
        () =>
            Array.from({ length: count }, (_, i) => ({
                left: (i * 37) % 100,
                size: 8 + ((i * 7) % 14),
                duration: 9 + ((i * 13) % 12),
                delay: -((i * 17) % 20),
                drift: ((i % 5) - 2) * 25,
            })),
        [count],
    );

    return (
        <div
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-hidden"
        >
            {flakes.map((f, i) => (
                <span
                    key={i}
                    className="snowflake"
                    style={
                        {
                            left: `${f.left}%`,
                            fontSize: f.size,
                            animationDuration: `${f.duration}s`,
                            animationDelay: `${f.delay}s`,
                            '--drift': `${f.drift}px`,
                        } as React.CSSProperties
                    }
                >
                    ❄
                </span>
            ))}
        </div>
    );
}

export function FieldError({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return (
        <p className="mt-2 text-sm font-medium text-berry" role="alert">
            {message}
        </p>
    );
}

/** Adulto = 1 ponto, criança até 12 anos = 0,5 ponto. */
export function points(adults: number, children: number) {
    return adults + children * 0.5;
}

/** Cada grupo de até 3 pontos = 1 prato + 1 bebida (arredondado para cima). */
export function suggestion(adults: number, children: number) {
    return Math.max(1, Math.ceil(points(adults, children) / 3));
}

export function normalize(text: string) {
    return text
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .trim();
}

export function plural(n: number, singular: string, pluralForm: string) {
    return `${n} ${n === 1 ? singular : pluralForm}`;
}

export function formatPoints(n: number) {
    return n.toLocaleString('pt-BR', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    });
}
