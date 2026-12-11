import { useForm, usePoll } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Check,
    Citrus,
    CupSoda,
    Leaf,
    Pencil,
    Plus,
    Sparkles,
    X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
    Counter,
    Eyebrow,
    FieldError,
    Snow,
    formatPoints,
    normalize,
    plural,
    points,
    suggestion,
} from '@/components/natal/ui';
import type { DishCategory, DrinkType, Menu } from '@/components/natal/ui';
import { cn } from '@/lib/utils';
import { store } from '@/routes/rsvp';

type Dish = { category: DishCategory; name: string };
type Drink = { type: DrinkType; quantity: number; volume: string };

type RsvpData = {
    name: string;
    adults: number;
    children: number;
    companions: string;
    attends_24: boolean;
    attends_25: boolean;
    dishes: Dish[];
    drinks: Drink[];
    message: string;
};

type StepId = 'quem' | 'dias' | 'cardapio' | 'bebidas' | 'confirmar';

const STEPS: Record<StepId, { short: string; eyebrow: string }> = {
    quem: { short: 'Quem', eyebrow: 'Identificação' },
    dias: { short: 'Dias', eyebrow: 'Acompanhantes e datas' },
    cardapio: { short: 'Cardápio', eyebrow: 'Cardápio colaborativo' },
    bebidas: { short: 'Bebidas', eyebrow: 'Bebidas' },
    confirmar: { short: 'Confirmar', eyebrow: 'Confirmação final' },
};

const DRINKS: Record<
    DrinkType,
    { label: string; icon: typeof CupSoda; className: string }
> = {
    refrigerante: {
        label: 'Refrigerante',
        icon: CupSoda,
        className: 'bg-berry text-white',
    },
    suco: { label: 'Suco', icon: Citrus, className: 'bg-pine text-white' },
    cha: { label: 'Chá gelado', icon: Leaf, className: 'bg-gold text-ink' },
};

const VOLUMES = ['600ml', '1L', '1,5L', '2L', '3L'];

const STORAGE_KEY = 'natal-raquel-rsvp';

const EMPTY: RsvpData = {
    name: '',
    adults: 1,
    children: 0,
    companions: '',
    attends_24: true,
    attends_25: false,
    dishes: [],
    drinks: [],
    message: '',
};

function stepForError(field: string): StepId {
    if (['name', 'adults', 'children'].includes(field)) {
        return 'quem';
    }

    if (field.startsWith('dishes')) {
        return 'cardapio';
    }

    if (field.startsWith('drinks')) {
        return 'bebidas';
    }

    if (['companions', 'attends_24', 'attends_25'].includes(field)) {
        return 'dias';
    }

    return 'confirmar';
}

export default function RsvpWizard({
    menu,
    deadlineLabel,
}: {
    menu: Menu;
    deadlineLabel: string;
}) {
    const form = useForm<RsvpData>(EMPTY);
    const { data, errors, clearErrors, processing } = form;
    const setData = form.setData as SetData & ((data: RsvpData) => void);

    const [stepId, setStepId] = useState<StepId>('quem');
    const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
    const [submitted, setSubmitted] = useState<RsvpData | null>(null);
    const [restored, setRestored] = useState(false);
    const topRef = useRef<HTMLDivElement>(null);

    // Rascunho salvo no aparelho: se a pessoa fechar a aba, não perde nada.
    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);

            if (saved) {
                setData({ ...EMPTY, ...(JSON.parse(saved) as RsvpData) });
            }
        } catch {
            // rascunho inválido: ignora
        }

        setRestored(true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (restored && !submitted) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        }
    }, [data, restored, submitted]);

    const steps = useMemo<StepId[]>(
        () =>
            data.attends_24
                ? ['quem', 'dias', 'cardapio', 'bebidas', 'confirmar']
                : ['quem', 'dias', 'confirmar'],
        [data.attends_24],
    );
    const index = Math.max(0, steps.indexOf(stepId));
    const total = data.adults + data.children;
    const suggested = suggestion(data.adults, data.children);

    // Lista do cardápio atualizada em tempo real enquanto a pessoa escolhe o prato.
    const poll = usePoll(
        8000,
        { only: ['menu'] },
        { autoStart: false, keepAlive: false },
    );

    useEffect(() => {
        if (stepId === 'cardapio') {
            poll.start();
        } else {
            poll.stop();
        }

        return () => poll.stop();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [stepId]);

    function goTo(id: StepId) {
        setStepId(id);
        setLocalErrors({});
        requestAnimationFrame(() => {
            const top = topRef.current?.getBoundingClientRect().top ?? 0;

            if (top < 0 || top > window.innerHeight * 0.4) {
                topRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                });
            }
        });
    }

    function validate(id: StepId) {
        const e: Record<string, string> = {};

        if (id === 'quem' && !data.name.trim()) {
            e.name = 'Conta pra gente quem está confirmando! 😊';
        }

        if (id === 'dias' && !data.attends_24 && !data.attends_25) {
            e.attends_24 = 'Selecione pelo menos um dos dias.';
        }

        if (id === 'bebidas') {
            data.drinks.forEach((d, i) => {
                if (!d.volume.trim()) {
                    e[`drinks.${i}.volume`] = 'Informe o volume.';
                }
            });
        }

        setLocalErrors(e);

        return Object.keys(e).length === 0;
    }

    function next() {
        if (validate(stepId) && index < steps.length - 1) {
            goTo(steps[index + 1]);
        }
    }

    function back() {
        if (index > 0) {
            goTo(steps[index - 1]);
        }
    }

    function submit() {
        form.post(store.url(), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                setSubmitted(data);
                localStorage.removeItem(STORAGE_KEY);
                form.reset();
                setStepId('quem');
                topRef.current?.scrollIntoView({ behavior: 'smooth' });
            },
            onError: (errs) => {
                const first = Object.keys(errs)[0];

                if (first) {
                    goTo(stepForError(first));
                }
            },
        });
    }

    const err = (field: string) =>
        localErrors[field] ?? (errors as Record<string, string>)[field];

    if (submitted) {
        return (
            <div ref={topRef} className="scroll-mt-6">
                <Success
                    data={submitted}
                    onAgain={() => {
                        setSubmitted(null);
                        setData(EMPTY);
                    }}
                />
            </div>
        );
    }

    return (
        <div ref={topRef} className="scroll-mt-6">
            <Progress
                steps={steps}
                index={index}
                onJump={(id) => steps.indexOf(id) < index && goTo(id)}
            />

            <div
                key={stepId}
                className="step-in mt-6 rounded-3xl bg-cream/70 p-5 shadow-sm ring-1 ring-pine/10 sm:p-8"
            >
                <Eyebrow className="text-pine/70">
                    Passo {index + 1} de {steps.length} ·{' '}
                    {STEPS[stepId].eyebrow}
                </Eyebrow>

                {stepId === 'quem' && (
                    <StepWho data={data} setData={setData} err={err} />
                )}
                {stepId === 'dias' && (
                    <StepDays
                        data={data}
                        setData={(k, v) => {
                            setData(k, v);
                            clearErrors('attends_24');
                            setLocalErrors({});
                        }}
                        total={total}
                        err={err}
                    />
                )}
                {stepId === 'cardapio' && (
                    <StepMenu
                        data={data}
                        setData={setData}
                        menu={menu}
                        suggested={suggested}
                        err={err}
                    />
                )}
                {stepId === 'bebidas' && (
                    <StepDrinks
                        data={data}
                        setData={setData}
                        suggested={suggested}
                        err={err}
                    />
                )}
                {stepId === 'confirmar' && (
                    <StepConfirm
                        data={data}
                        setData={setData}
                        onEdit={goTo}
                        hasErrors={Object.keys(errors).length > 0}
                        deadlineError={err('deadline')}
                        deadlineLabel={deadlineLabel}
                    />
                )}
            </div>

            {/* Navegação fixa no rodapé no celular */}
            <div className="sticky bottom-0 z-20 -mx-4 mt-6 border-t border-pine/10 bg-sage/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
                <div className="flex items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={back}
                        className={cn(
                            'inline-flex h-12 items-center gap-2 rounded-xl px-4 font-medium text-pine transition hover:bg-pine/10',
                            index === 0 && 'invisible',
                        )}
                    >
                        <ArrowLeft className="size-5" /> Voltar
                    </button>

                    {stepId === 'confirmar' ? (
                        <button
                            type="button"
                            onClick={submit}
                            disabled={processing}
                            className="inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-xl bg-berry px-6 font-hand text-lg tracking-wide whitespace-nowrap text-white uppercase shadow-lg shadow-berry/30 transition hover:bg-berry-dark active:scale-[0.98] disabled:opacity-60 sm:max-w-md sm:text-2xl"
                        >
                            {processing
                                ? 'Enviando…'
                                : 'Confirmar meu Natal 🎄'}
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={next}
                            className="inline-flex h-12 items-center gap-2 rounded-xl bg-pine px-6 font-medium text-white shadow-md transition hover:bg-ink active:scale-[0.98]"
                        >
                            Continuar <ArrowRight className="size-5" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

type SetData = <K extends keyof RsvpData>(key: K, value: RsvpData[K]) => void;
type Err = (field: string) => string | undefined;

function Progress({
    steps,
    index,
    onJump,
}: {
    steps: StepId[];
    index: number;
    onJump: (id: StepId) => void;
}) {
    return (
        <nav aria-label="Etapas do formulário">
            <ol className="flex items-center gap-1 sm:gap-2">
                {steps.map((id, i) => {
                    const done = i < index;
                    const current = i === index;

                    return (
                        <li
                            key={id}
                            className="flex flex-1 items-center gap-1 sm:gap-2"
                        >
                            <button
                                type="button"
                                onClick={() => onJump(id)}
                                disabled={!done}
                                aria-current={current ? 'step' : undefined}
                                className="flex items-center gap-2 disabled:cursor-default"
                            >
                                <span
                                    className={cn(
                                        'grid size-9 shrink-0 place-items-center rounded-full border-2 text-sm font-bold transition',
                                        done &&
                                            'border-pine bg-pine text-white',
                                        current &&
                                            'border-berry bg-berry text-white ring-4 ring-berry/20',
                                        !done &&
                                            !current &&
                                            'border-pine/25 bg-cream text-pine/50',
                                    )}
                                >
                                    {done ? (
                                        <Check className="size-4" />
                                    ) : (
                                        i + 1
                                    )}
                                </span>
                                <span
                                    className={cn(
                                        'hidden text-sm font-medium md:inline',
                                        current ? 'text-ink' : 'text-pine/60',
                                    )}
                                >
                                    {STEPS[id].short}
                                </span>
                            </button>
                            {i < steps.length - 1 && (
                                <span
                                    className={cn(
                                        'h-0.5 flex-1 rounded-full',
                                        done ? 'bg-pine' : 'bg-pine/15',
                                    )}
                                />
                            )}
                        </li>
                    );
                })}
            </ol>
            <p className="mt-3 text-center text-sm font-medium text-pine md:hidden">
                {STEPS[steps[index]].short}
            </p>
        </nav>
    );
}

function Title({ children, sub }: { children: ReactNode; sub?: string }) {
    return (
        <div className="mt-2 mb-6">
            <h3 className="font-display text-2xl text-ink sm:text-4xl">
                {children}
            </h3>
            {sub && (
                <p className="mt-1 font-hand text-lg text-pine sm:text-2xl">
                    {sub}
                </p>
            )}
        </div>
    );
}

function StepWho({
    data,
    setData,
    err,
}: {
    data: RsvpData;
    setData: SetData;
    err: Err;
}) {
    return (
        <>
            <Title sub="Preencha os dados principais da sua família">
                Quem está confirmando?
            </Title>

            <label className="block rounded-2xl border-2 border-pine/80 bg-cream px-5 py-4 focus-within:ring-4 focus-within:ring-pine/15">
                <Eyebrow className="text-pine">
                    Nome do responsável pela confirmação
                </Eyebrow>
                <input
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    placeholder="Ex.: Raquel Silva"
                    autoComplete="name"
                    className="mt-2 w-full bg-transparent text-xl text-ink outline-none placeholder:text-pine/40"
                />
            </label>
            <FieldError message={err('name')} />

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Counter
                    label="Quantidade de adultos"
                    hint="Contando com você"
                    value={data.adults}
                    min={1}
                    onChange={(v) => setData('adults', v)}
                    tone="berry"
                />
                <Counter
                    label="Quantidade de crianças"
                    hint="Até 12 anos"
                    value={data.children}
                    onChange={(v) => setData('children', v)}
                    tone="pine"
                />
            </div>
        </>
    );
}

function StepDays({
    data,
    setData,
    total,
    err,
}: {
    data: RsvpData;
    setData: SetData;
    total: number;
    err: Err;
}) {
    const days = [
        {
            key: 'attends_24' as const,
            title: '24/12 — Véspera de Natal',
            sub: 'Ceia de Natal à noite',
            on: 'bg-berry text-white border-berry',
            off: 'border-berry/40 text-berry',
        },
        {
            key: 'attends_25' as const,
            title: '25/12 — Natal',
            sub: 'Almoço e repeteco da ceia',
            on: 'bg-pine text-white border-pine',
            off: 'border-pine/40 text-pine',
        },
    ];

    return (
        <>
            <Title>Quem vem com você e em quais dias?</Title>

            <div className="grid gap-4 md:grid-cols-[1fr_260px]">
                <label className="block rounded-2xl border-2 border-pine/80 bg-cream px-5 py-4 focus-within:ring-4 focus-within:ring-pine/15">
                    <Eyebrow className="text-pine">
                        Nomes dos acompanhantes
                    </Eyebrow>
                    <textarea
                        value={data.companions}
                        onChange={(e) => setData('companions', e.target.value)}
                        placeholder="Ex.: João, Bia, Tia Cida..."
                        rows={2}
                        className="mt-2 w-full resize-none bg-transparent text-lg text-ink outline-none placeholder:text-pine/40"
                    />
                    <p className="mt-2 border-t border-pine/10 pt-3 text-sm text-pine">
                        “Pode colocar só os primeiros nomes, tá? É para sabermos
                        quem vai fazer parte da nossa festa! 💗”
                    </p>
                </label>

                <div className="flex flex-col items-center justify-center rounded-2xl bg-gold p-5 text-center text-ink">
                    <Eyebrow>Total de participantes</Eyebrow>
                    <span className="font-body text-6xl tabular-nums">
                        {total}
                    </span>
                    <p className="text-sm">
                        {plural(data.adults, 'adulto', 'adultos')} +{' '}
                        {plural(data.children, 'criança', 'crianças')}
                    </p>
                </div>
            </div>

            <Eyebrow className="mt-6 mb-3 text-pine">
                Selecione um ou os dois dias
            </Eyebrow>
            <div className="grid gap-4 sm:grid-cols-2">
                {days.map((d) => {
                    const checked = data[d.key];

                    return (
                        <button
                            key={d.key}
                            type="button"
                            role="checkbox"
                            aria-checked={checked}
                            onClick={() => setData(d.key, !checked)}
                            className={cn(
                                'flex items-start gap-3 rounded-2xl border-2 p-5 text-left transition active:scale-[0.99]',
                                checked ? d.on : `bg-cream ${d.off}`,
                            )}
                        >
                            <span
                                className={cn(
                                    'mt-0.5 grid size-7 shrink-0 place-items-center rounded-md border-2',
                                    checked
                                        ? 'border-white bg-white/20'
                                        : 'border-current',
                                )}
                            >
                                {checked && <Check className="size-5" />}
                            </span>
                            <span>
                                <span className="block font-hand text-xl sm:text-2xl">
                                    {d.title}
                                </span>
                                <span className="text-sm opacity-90">
                                    {d.sub}
                                </span>
                            </span>
                        </button>
                    );
                })}
            </div>
            <FieldError message={err('attends_24')} />

            {data.attends_25 && !data.attends_24 && (
                <p className="mt-4 rounded-xl bg-blush p-4 text-sm text-ink">
                    Como você vem só no dia 25, não precisa trazer prato nem
                    bebida: o cardápio do dia 25 é o repeteco da ceia! 😋
                </p>
            )}
        </>
    );
}

function ContributionCard({
    data,
    suggested,
}: {
    data: RsvpData;
    suggested: number;
}) {
    const pts = points(data.adults, data.children);

    return (
        <div className="rounded-2xl bg-blush p-5 text-ink">
            <p>
                {suggested >= 3
                    ? '“Sua família vem em peso! 💗 Para nossa mesa ficar bem servida e todo mundo contribuir um pouquinho, nossa sugestão para vocês é:”'
                    : '“Para nossa mesa ficar bem servida e todo mundo contribuir um pouquinho, nossa sugestão para vocês é:”'}{' '}
                <strong>
                    {plural(suggested, 'prato', 'pratos')} e{' '}
                    {plural(
                        suggested,
                        'contribuição de bebida',
                        'contribuições de bebida',
                    )}
                    .
                </strong>
            </p>
            <details className="mt-3 text-sm">
                <summary className="cursor-pointer font-medium text-pine">
                    Como calculamos? ({formatPoints(pts)} pts)
                </summary>
                <p className="mt-2">
                    Adulto = <strong>1 ponto</strong> · Criança até 12 anos ={' '}
                    <strong>0,5 ponto</strong> · Cada grupo de até 3 pontos ={' '}
                    <strong>1 prato + 1 bebida</strong> (arredondado para cima).
                </p>
                <table className="mt-2 w-full text-left">
                    <thead>
                        <tr className="border-b border-ink/10">
                            <th className="py-1 font-semibold">Família</th>
                            <th className="py-1 font-semibold">Pontos</th>
                            <th className="py-1 font-semibold">Sugestão</th>
                        </tr>
                    </thead>
                    <tbody>
                        {[
                            ['2 adultos + 1 criança', 2, 1],
                            ['4 adultos', 4, 0],
                            ['5 adultos + 3 crianças', 5, 3],
                        ].map(([label, a, c]) => {
                            const s = suggestion(a as number, c as number);

                            return (
                                <tr
                                    key={label}
                                    className="border-b border-ink/5"
                                >
                                    <td className="py-1">{label}</td>
                                    <td className="py-1">
                                        {formatPoints(
                                            points(a as number, c as number),
                                        )}{' '}
                                        pts
                                    </td>
                                    <td className="py-1">
                                        {plural(s, 'prato', 'pratos')} +{' '}
                                        {plural(s, 'bebida', 'bebidas')}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                <p className="mt-2 text-xs tracking-wide uppercase">
                    Referência de organização, sem taxa nem obrigação
                    financeira.
                </p>
            </details>
        </div>
    );
}

function StepMenu({
    data,
    setData,
    menu,
    suggested,
    err,
}: {
    data: RsvpData;
    setData: SetData;
    menu: Menu;
    suggested: number;
    err: Err;
}) {
    const [category, setCategory] = useState<DishCategory>('salgado');
    const [dish, setDish] = useState('');

    const duplicate = useMemo(() => {
        const n = normalize(dish);

        if (!n) {
            return false;
        }

        return (
            menu[category].some((item) => normalize(item.name) === n) ||
            data.dishes.some((d) => normalize(d.name) === n)
        );
    }, [dish, category, menu, data.dishes]);

    function add(force = false) {
        if (!dish.trim() || (duplicate && !force)) {
            return;
        }

        setData('dishes', [...data.dishes, { category, name: dish.trim() }]);
        setDish('');
    }

    const tabs: { key: DishCategory; label: string; color: string }[] = [
        { key: 'doce', label: 'Doces', color: 'berry' },
        { key: 'salgado', label: 'Salgados', color: 'pine' },
    ];

    return (
        <>
            <Title>O que vamos colocar na mesa? 🍽️</Title>

            <ContributionCard data={data} suggested={suggested} />

            <p className="mt-6 text-ink">
                Escolha <strong>DOCES</strong> ou <strong>SALGADOS</strong> para
                ver a lista em tempo real.
            </p>

            <div
                role="tablist"
                className="mt-3 grid grid-cols-2 gap-2 rounded-2xl bg-sage p-1.5"
            >
                {tabs.map((t) => (
                    <button
                        key={t.key}
                        role="tab"
                        type="button"
                        aria-selected={category === t.key}
                        onClick={() => setCategory(t.key)}
                        className={cn(
                            'h-12 rounded-xl font-mono text-sm tracking-[0.15em] uppercase transition',
                            category === t.key
                                ? t.key === 'doce'
                                    ? 'bg-berry text-white shadow'
                                    : 'bg-pine text-white shadow'
                                : 'text-pine hover:bg-cream/60',
                        )}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            <div
                className={cn(
                    'mt-3 rounded-2xl border-t-4 bg-cream p-5',
                    category === 'doce' ? 'border-berry' : 'border-pine',
                )}
            >
                <div className="flex items-center justify-between">
                    <Eyebrow
                        className={
                            category === 'doce' ? 'text-berry' : 'text-pine'
                        }
                    >
                        Já confirmados
                    </Eyebrow>
                    <span className="flex items-center gap-1.5 text-xs text-pine/70">
                        <span className="twinkle size-2 rounded-full bg-berry" />
                        ao vivo
                    </span>
                </div>
                {menu[category].length === 0 ? (
                    <p className="mt-3 text-pine/70">
                        Ninguém escolheu ainda. Seja o primeiro! ✨
                    </p>
                ) : (
                    <ul className="mt-3 grid list-disc gap-1.5 pl-5 text-ink sm:grid-cols-2">
                        {menu[category].map((item) => (
                            <li key={item.name}>
                                {item.name}{' '}
                                <span className="text-pine/70">
                                    (
                                    {plural(
                                        item.count,
                                        'confirmado',
                                        'confirmados',
                                    )}
                                    )
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="mt-4 rounded-2xl bg-gold p-5 text-ink">
                <label htmlFor="dish">
                    <Eyebrow>
                        Digite seu prato e variação (
                        {category === 'doce' ? 'doce' : 'salgado'})
                    </Eyebrow>
                </label>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                        id="dish"
                        value={dish}
                        onChange={(e) => setDish(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                add();
                            }
                        }}
                        placeholder={
                            category === 'doce'
                                ? 'Ex.: Pavê de chocolate com morango'
                                : 'Ex.: Farofa de bacon'
                        }
                        className="h-12 w-full rounded-xl border-2 border-ink/15 bg-cream px-4 text-lg outline-none placeholder:text-ink/40 focus:border-ink/40 sm:flex-1"
                    />
                    <button
                        type="button"
                        onClick={() => add()}
                        disabled={!dish.trim() || duplicate}
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-ink px-5 font-medium text-white transition hover:bg-pine disabled:opacity-40"
                    >
                        <Plus className="size-5" /> Adicionar
                    </button>
                </div>
                {duplicate && (
                    <div className="mt-3 rounded-xl bg-cream/70 p-4">
                        <p className="text-lg">
                            “Esse prato já está na nossa lista! Que tal escolher
                            outra opção para diversificar nossa ceia?”
                        </p>
                        <button
                            type="button"
                            onClick={() => add(true)}
                            className="mt-2 text-sm font-medium underline underline-offset-2"
                        >
                            Quero levar mesmo assim
                        </button>
                    </div>
                )}
            </div>

            <div className="mt-6">
                <div className="flex items-baseline justify-between gap-2">
                    <Eyebrow className="text-pine">Seus pratos</Eyebrow>
                    <span
                        className={cn(
                            'text-sm',
                            data.dishes.length >= suggested
                                ? 'font-medium text-pine'
                                : 'text-pine/70',
                        )}
                    >
                        {data.dishes.length} de{' '}
                        {plural(suggested, 'sugerido', 'sugeridos')}
                        {data.dishes.length >= suggested && ' ✓'}
                    </span>
                </div>
                {data.dishes.length === 0 ? (
                    <p className="mt-2 text-sm text-pine/70">
                        Nenhum prato adicionado ainda.
                    </p>
                ) : (
                    <ul className="mt-2 flex flex-wrap gap-2">
                        {data.dishes.map((d, i) => (
                            <li
                                key={`${d.name}-${i}`}
                                className={cn(
                                    'inline-flex items-center gap-2 rounded-full py-1.5 pr-1.5 pl-4 text-white',
                                    d.category === 'doce'
                                        ? 'bg-berry'
                                        : 'bg-pine',
                                )}
                            >
                                <span className="text-xs uppercase opacity-80">
                                    {d.category}
                                </span>
                                {d.name}
                                <button
                                    type="button"
                                    aria-label={`Remover ${d.name}`}
                                    onClick={() =>
                                        setData(
                                            'dishes',
                                            data.dishes.filter(
                                                (_, j) => j !== i,
                                            ),
                                        )
                                    }
                                    className="grid size-7 place-items-center rounded-full bg-white/20 hover:bg-white/30"
                                >
                                    <X className="size-4" />
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
                <FieldError message={err('dishes')} />
            </div>
        </>
    );
}

function StepDrinks({
    data,
    setData,
    suggested,
    err,
}: {
    data: RsvpData;
    setData: SetData;
    suggested: number;
    err: Err;
}) {
    function toggle(type: DrinkType) {
        if (data.drinks.some((d) => d.type === type)) {
            setData(
                'drinks',
                data.drinks.filter((d) => d.type !== type),
            );
        } else {
            setData('drinks', [
                ...data.drinks,
                { type, quantity: 1, volume: '2L' },
            ]);
        }
    }

    function update(i: number, patch: Partial<Drink>) {
        setData(
            'drinks',
            data.drinks.map((d, j) => (j === i ? { ...d, ...patch } : d)),
        );
    }

    return (
        <>
            <div className="-mx-5 mt-3 -mb-1 h-28 overflow-hidden sm:-mx-8 sm:h-36">
                <img
                    src="/images/bebidas.jpg"
                    alt="Jarras de suco e chá gelado"
                    className="size-full object-cover"
                />
            </div>
            <Title>Bebidas: escolha entre três opções</Title>

            <p className="-mt-3 mb-4 text-pine">
                Sugestão para sua família:{' '}
                <strong>
                    {plural(
                        suggested,
                        'contribuição de bebida',
                        'contribuições de bebida',
                    )}
                </strong>
                . Pode marcar mais de uma opção, sem precisar informar sabor.
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
                {(Object.keys(DRINKS) as DrinkType[]).map((type) => {
                    const { label, icon: Icon, className } = DRINKS[type];
                    const checked = data.drinks.some((d) => d.type === type);

                    return (
                        <button
                            key={type}
                            type="button"
                            role="checkbox"
                            aria-checked={checked}
                            onClick={() => toggle(type)}
                            className={cn(
                                'relative flex h-16 items-center gap-3 rounded-2xl px-5 text-left transition active:scale-[0.98]',
                                className,
                                !checked && 'opacity-55 saturate-50',
                                checked && 'ring-4 ring-ink/15',
                            )}
                        >
                            <Icon className="size-7" />
                            <span className="font-hand text-2xl">{label}</span>
                            <span className="ml-auto grid size-6 place-items-center rounded-full border-2 border-current">
                                {checked && <Check className="size-4" />}
                            </span>
                        </button>
                    );
                })}
            </div>

            {data.drinks.length > 0 && (
                <div className="mt-5 space-y-3">
                    {data.drinks.map((d, i) => (
                        <div
                            key={d.type}
                            className="rounded-2xl bg-cream p-4 ring-1 ring-pine/10"
                        >
                            <p className="font-hand text-xl text-ink">
                                {DRINKS[d.type].label}
                            </p>
                            <div className="mt-2 grid gap-4 sm:grid-cols-[auto_1fr]">
                                <div>
                                    <Eyebrow className="text-pine">
                                        Quantidade (garrafas)
                                    </Eyebrow>
                                    <div className="mt-2 flex items-center gap-3">
                                        <button
                                            type="button"
                                            aria-label="Menos garrafas"
                                            onClick={() =>
                                                update(i, {
                                                    quantity: Math.max(
                                                        1,
                                                        d.quantity - 1,
                                                    ),
                                                })
                                            }
                                            className="grid size-11 place-items-center rounded-xl bg-sage text-xl text-pine hover:bg-sage-dark"
                                        >
                                            −
                                        </button>
                                        <span className="w-8 text-center text-2xl tabular-nums">
                                            {d.quantity}
                                        </span>
                                        <button
                                            type="button"
                                            aria-label="Mais garrafas"
                                            onClick={() =>
                                                update(i, {
                                                    quantity: Math.min(
                                                        50,
                                                        d.quantity + 1,
                                                    ),
                                                })
                                            }
                                            className="grid size-11 place-items-center rounded-xl bg-sage text-xl text-pine hover:bg-sage-dark"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <Eyebrow className="text-pine">
                                        Volume de cada embalagem
                                    </Eyebrow>
                                    <div className="mt-2 flex flex-wrap gap-2">
                                        {VOLUMES.map((v) => (
                                            <button
                                                key={v}
                                                type="button"
                                                onClick={() =>
                                                    update(i, { volume: v })
                                                }
                                                className={cn(
                                                    'h-11 min-w-14 rounded-xl px-3 font-medium transition',
                                                    d.volume === v
                                                        ? 'bg-pine text-white'
                                                        : 'bg-sage text-pine hover:bg-sage-dark',
                                                )}
                                            >
                                                {v}
                                            </button>
                                        ))}
                                    </div>
                                    <FieldError
                                        message={
                                            err(`drinks.${i}.volume`) ??
                                            err(`drinks.${i}.quantity`)
                                        }
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <p className="mt-5 text-pine">
                “Teremos bebidas não alcoólicas para compartilhar. Caso você
                consuma bebida alcoólica, poderá trazer a sua própria. 😉”
            </p>
        </>
    );
}

function Summary({
    data,
    onEdit,
}: {
    data: RsvpData;
    onEdit?: (id: StepId) => void;
}) {
    const rows: { step: StepId; label: string; value: ReactNode }[] = [
        { step: 'quem', label: 'Responsável', value: data.name || '—' },
        {
            step: 'quem',
            label: 'Família',
            value: `${plural(data.adults, 'adulto', 'adultos')} + ${plural(data.children, 'criança', 'crianças')} = ${plural(data.adults + data.children, 'pessoa', 'pessoas')}`,
        },
        {
            step: 'dias',
            label: 'Acompanhantes',
            value: data.companions.trim() || '—',
        },
        {
            step: 'dias',
            label: 'Dias',
            value:
                [
                    data.attends_24 && '24/12 (Véspera)',
                    data.attends_25 && '25/12 (Natal)',
                ]
                    .filter(Boolean)
                    .join(' e ') || '—',
        },
    ];

    if (data.attends_24) {
        rows.push(
            {
                step: 'cardapio',
                label: 'Pratos',
                value: data.dishes.length
                    ? data.dishes
                          .map((d) => `${d.name} (${d.category})`)
                          .join(', ')
                    : 'Nenhum prato informado',
            },
            {
                step: 'bebidas',
                label: 'Bebidas',
                value: data.drinks.length
                    ? data.drinks
                          .map(
                              (d) =>
                                  `${d.quantity}× ${DRINKS[d.type].label} ${d.volume}`,
                          )
                          .join(', ')
                    : 'Nenhuma bebida informada',
            },
        );
    }

    return (
        <dl className="divide-y divide-pine/10 rounded-2xl bg-cream ring-1 ring-pine/10">
            {rows.map((r) => (
                <div
                    key={r.label}
                    className="flex items-start gap-3 px-4 py-3 sm:px-5"
                >
                    <dt className="w-28 shrink-0 font-mono text-xs tracking-wider text-pine/70 uppercase sm:w-36">
                        {r.label}
                    </dt>
                    <dd className="flex-1 text-ink">{r.value}</dd>
                    {onEdit && (
                        <button
                            type="button"
                            onClick={() => onEdit(r.step)}
                            aria-label={`Editar ${r.label.toLowerCase()}`}
                            className="grid size-8 shrink-0 place-items-center rounded-lg text-pine/60 hover:bg-sage hover:text-pine"
                        >
                            <Pencil className="size-4" />
                        </button>
                    )}
                </div>
            ))}
        </dl>
    );
}

function StepConfirm({
    data,
    setData,
    onEdit,
    hasErrors,
    deadlineError,
    deadlineLabel,
}: {
    data: RsvpData;
    setData: SetData;
    onEdit: (id: StepId) => void;
    hasErrors: boolean;
    deadlineError?: string;
    deadlineLabel: string;
}) {
    return (
        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
            <div>
                <Title>Tudo certo por aqui?</Title>
                <p className="-mt-3 mb-5 text-lg text-pine">
                    “Confira suas informações e confirme sua participação!”
                </p>

                <Summary data={data} onEdit={onEdit} />

                <label className="mt-4 block rounded-2xl border-2 border-pine/30 bg-cream px-5 py-4 focus-within:border-pine/80">
                    <Eyebrow className="text-pine">
                        Quer deixar um recado? (opcional)
                    </Eyebrow>
                    <textarea
                        value={data.message}
                        onChange={(e) => setData('message', e.target.value)}
                        rows={2}
                        placeholder="Ex.: Vou chegar um pouquinho mais tarde 😉"
                        className="mt-2 w-full resize-none bg-transparent text-ink outline-none placeholder:text-pine/40"
                    />
                </label>

                {deadlineError ? (
                    <p className="mt-3 text-sm font-medium text-berry">
                        {deadlineError}
                    </p>
                ) : (
                    hasErrors && (
                        <p className="mt-3 text-sm font-medium text-berry">
                            Opa, algo precisa de ajuste. Revise os passos
                            marcados.
                        </p>
                    )
                )}

                <p className="mt-4 text-sm text-pine/80">
                    Prazo para confirmar:{' '}
                    <strong>{deadlineLabel} às 23h59</strong>.
                </p>
            </div>
            <img
                src="/images/brinde.jpg"
                alt="Família brindando na ceia de Natal"
                className="hidden h-full max-h-[520px] w-full rounded-2xl object-cover lg:block"
            />
        </div>
    );
}

function Success({ data, onAgain }: { data: RsvpData; onAgain: () => void }) {
    return (
        <div className="step-in relative overflow-hidden rounded-3xl bg-pine p-6 text-center text-white shadow-xl sm:p-12">
            <Snow count={18} />
            <div className="relative">
                <div className="text-6xl">🎄</div>
                <Sparkles className="mx-auto mt-2 size-6 text-gold" />
                <h3 className="mt-2 font-display text-4xl text-gold sm:text-5xl">
                    CONFIRMADO!
                </h3>
                <p className="mx-auto mt-4 max-w-xl text-lg sm:text-xl">
                    Agora é oficial! Já estamos contando com você no nosso
                    Natal. Prepare o prato, a animação e venha com fome! Nos
                    vemos no Cantinho da Raquel!
                </p>
                <div className="mx-auto mt-8 max-w-xl text-left text-sm">
                    <Summary data={data} />
                </div>
                <button
                    type="button"
                    onClick={onAgain}
                    className="mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-white/10 px-5 font-medium ring-1 ring-white/30 transition hover:bg-white/20"
                >
                    Fazer outra confirmação
                </button>
            </div>
        </div>
    );
}
