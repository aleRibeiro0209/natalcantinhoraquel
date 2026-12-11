import { Head, Link, usePage } from '@inertiajs/react';
import { CalendarHeart, ChevronDown, Clock } from 'lucide-react';
import RsvpWizard from '@/components/natal/rsvp-wizard';
import { Eyebrow, Snow } from '@/components/natal/ui';
import type { Menu } from '@/components/natal/ui';
import { dashboard, login } from '@/routes';

function daysUntil(date: string) {
    const target = new Date(`${date}T00:00:00-03:00`).getTime();

    return Math.ceil((target - Date.now()) / 86_400_000);
}

export default function Welcome({
    menu,
    deadline,
}: {
    menu: Menu;
    deadline: { date: string; open: boolean; daysLeft: number };
}) {
    const { auth } = usePage().props;
    const toChristmas = daysUntil('2026-12-24');
    const deadlineLabel = new Date(
        `${deadline.date}T12:00:00`,
    ).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });

    return (
        <>
            <Head title="Nosso Natal está chegando!">
                <meta
                    name="description"
                    content="Confirme sua presença no Natal do Cantinho da Raquel — 24 e 25 de dezembro às 20h."
                />
                <meta name="theme-color" content="#2e4a3c" />
            </Head>

            <div className="min-h-screen bg-sage font-body text-ink">
                {/* ---------- Hero ---------- */}
                <header className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
                    <img
                        src="/images/hero.jpg"
                        alt=""
                        className="absolute inset-0 -z-20 size-full object-cover"
                    />
                    <div className="absolute inset-0 -z-10 bg-[#1f3524]/80" />
                    <Snow />

                    <nav className="relative flex justify-end p-4 sm:p-6">
                        <Link
                            href={auth.user ? dashboard() : login()}
                            className="rounded-full px-4 py-2 text-sm text-white/70 transition hover:bg-white/10 hover:text-white"
                        >
                            {auth.user ? 'Painel' : 'Área da Raquel'}
                        </Link>
                    </nav>

                    <div className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-5 pb-16 text-center">
                        <Eyebrow className="text-gold">
                            Cantinho da Raquel · Natal 2026
                        </Eyebrow>
                        <h1 className="mt-4 font-display text-5xl leading-[1.05] text-white sm:text-7xl lg:text-8xl">
                            Nosso Natal está chegando!
                        </h1>
                        <p className="mt-5 text-xl font-bold tracking-wide text-gold uppercase sm:text-3xl">
                            24 e 25 de dezembro às 20h00
                        </p>
                        <p className="mt-6 max-w-2xl text-lg text-white/90 sm:text-xl">
                            Dois dias de comida boa, risadas e aquela reunião de
                            família que sempre rende histórias...
                        </p>
                        <p className="mt-4 font-hand text-2xl text-gold sm:text-4xl">
                            A dieta? A gente conversa em janeiro!
                        </p>

                        <div className="my-8 h-0.5 w-48 bg-gold/80 sm:w-96" />

                        <p className="text-sm tracking-wide text-white uppercase">
                            Prepare o espírito natalino e venha celebrar no
                            Cantinho da Raquel!
                        </p>

                        <a
                            href="#confirmar"
                            className="mt-8 inline-flex h-14 items-center gap-2 rounded-2xl bg-berry px-8 font-hand text-2xl text-white shadow-xl shadow-black/30 transition hover:bg-berry-dark active:scale-[0.98]"
                        >
                            Confirmar presença 🎅
                        </a>

                        {toChristmas > 0 && (
                            <p className="mt-5 flex items-center gap-2 text-sm text-white/80">
                                <Clock className="size-4" />
                                Faltam {toChristmas}{' '}
                                {toChristmas === 1 ? 'dia' : 'dias'} para a ceia
                            </p>
                        )}
                    </div>

                    <a
                        href="#programacao"
                        aria-label="Ver programação"
                        className="relative mx-auto mb-6 animate-bounce text-white/70"
                    >
                        <ChevronDown className="size-8" />
                    </a>
                </header>

                {/* ---------- Programação ---------- */}
                <section
                    id="programacao"
                    className="mx-auto max-w-6xl px-5 py-16 sm:py-24"
                >
                    <Eyebrow className="text-pine/80">
                        Programação · Cantinho da Raquel
                    </Eyebrow>
                    <h2 className="mt-2 font-display text-3xl text-ink sm:text-5xl">
                        Dois dias de festa, duas datas para marcar
                    </h2>

                    <div className="mt-10 grid gap-5 md:grid-cols-2">
                        <article className="rounded-3xl bg-rose p-7 sm:p-10">
                            <Eyebrow>Dia 24 de dezembro</Eyebrow>
                            <p className="mt-2 font-body text-7xl sm:text-8xl">
                                24
                            </p>
                            <p className="mt-2 font-hand text-2xl uppercase">
                                Véspera de Natal
                            </p>
                            <p className="mt-3 text-xl">
                                “Dia da nossa ceia! 🍽️”
                            </p>
                        </article>
                        <article className="rounded-3xl bg-sage-dark p-7 sm:p-10">
                            <Eyebrow>Dia 25 de dezembro</Eyebrow>
                            <p className="mt-2 font-body text-7xl sm:text-8xl">
                                25
                            </p>
                            <p className="mt-2 font-hand text-2xl uppercase">
                                Dia de Natal
                            </p>
                            <p className="mt-3 text-xl">
                                “Repeteco da ceia! 😋💗”
                            </p>
                        </article>
                    </div>

                    <p className="mt-6 rounded-2xl bg-blush p-5 text-lg">
                        <strong>Aviso importante:</strong> no dia 25 o cardápio
                        já está praticamente resolvido! Vamos aproveitar o que
                        sobrar da ceia do dia 24. A contribuição de pratos e
                        bebidas será para a noite da véspera.
                    </p>
                </section>

                {/* ---------- Como funciona ---------- */}
                <section className="bg-pine text-white">
                    <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 sm:py-20 md:grid-cols-[2fr_3fr]">
                        <img
                            src="/images/familia.jpg"
                            alt="Família reunida em frente à árvore de Natal"
                            className="h-64 w-full rounded-3xl object-cover sm:h-96"
                        />
                        <div>
                            <Eyebrow className="text-gold">
                                Organização justa · sem taxa
                            </Eyebrow>
                            <h2 className="mt-2 font-display text-3xl sm:text-4xl">
                                Como funciona a confirmação
                            </h2>
                            <ol className="mt-6 space-y-4 text-lg">
                                {[
                                    'Conte quem vem: adultos, crianças e acompanhantes.',
                                    'Escolha o(s) dia(s): 24, 25 ou os dois!',
                                    'Veja o cardápio em tempo real e escolha seu prato.',
                                    'Diga quais bebidas vai levar — e pronto!',
                                ].map((text, i) => (
                                    <li key={i} className="flex gap-4">
                                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gold font-bold text-ink">
                                            {i + 1}
                                        </span>
                                        <span className="pt-1">{text}</span>
                                    </li>
                                ))}
                            </ol>
                            <p className="mt-6 text-white/80">
                                Adulto = 1 ponto · Criança até 12 anos = 0,5
                                ponto · Cada grupo de até 3 pontos = 1 prato + 1
                                bebida. É só uma referência, sem taxa nem
                                obrigação financeira. 💗
                            </p>
                        </div>
                    </div>
                </section>

                {/* ---------- Formulário ---------- */}
                <section
                    id="confirmar"
                    className="mx-auto max-w-5xl scroll-mt-4 px-4 py-16 sm:px-5 sm:py-24"
                >
                    <div className="mb-8 text-center">
                        <Eyebrow className="text-berry">
                            Confirmação de presença
                        </Eyebrow>
                        <h2 className="mt-2 font-display text-3xl text-ink sm:text-5xl">
                            Vem pro nosso Natal? 🎄
                        </h2>
                        <p className="mt-3 text-pine">
                            <CalendarHeart className="mr-1.5 inline size-5 align-[-4px]" />
                            {deadline.open ? (
                                <>
                                    Confirme até{' '}
                                    <strong>{deadlineLabel}</strong>
                                    {deadline.daysLeft === 0
                                        ? ' — hoje é o último dia!'
                                        : ` (faltam ${deadline.daysLeft} ${deadline.daysLeft === 1 ? 'dia' : 'dias'})`}
                                </>
                            ) : (
                                <>
                                    As confirmações foram encerradas em{' '}
                                    <strong>{deadlineLabel}</strong>
                                </>
                            )}
                        </p>
                    </div>

                    {deadline.open ? (
                        <RsvpWizard menu={menu} deadlineLabel={deadlineLabel} />
                    ) : (
                        <div className="rounded-3xl bg-pine p-8 text-center text-white sm:p-12">
                            <div className="text-5xl">🎁</div>
                            <h3 className="mt-4 font-display text-3xl text-gold">
                                Confirmações encerradas
                            </h3>
                            <p className="mx-auto mt-3 max-w-lg text-lg text-white/90">
                                O prazo para confirmar presença terminou em{' '}
                                {deadlineLabel}. Se ainda quiser vir, fale
                                direto com a Raquel!
                            </p>
                        </div>
                    )}
                </section>

                <footer className="bg-ink py-10 text-center text-white/70">
                    <p className="font-hand text-2xl text-gold">
                        Feliz Natal! 🎁
                    </p>
                    <p className="mt-2 text-sm">
                        Cantinho da Raquel · Natal 2026
                    </p>
                </footer>
            </div>
        </>
    );
}
