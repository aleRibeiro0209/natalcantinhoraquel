import { Head, Link, usePoll } from '@inertiajs/react';
import {
    Baby,
    CakeSlice,
    CupSoda,
    Download,
    ListChecks,
    Soup,
    Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { dashboard } from '@/routes';
import { exportMethod, index as rsvpsIndex } from '@/routes/admin/rsvps';
import type { Rsvp } from '@/types/rsvp';
import { formatDate } from '@/types/rsvp';

type MenuItem = { name: string; count: number };

type Props = {
    stats: {
        families: number;
        adults: number;
        children: number;
        people: number;
        day24: { families: number; people: number };
        day25: { families: number; people: number };
        dishes: number;
        bottles: number;
    };
    menu: { doce: MenuItem[]; salgado: MenuItem[] };
    drinks: {
        type: string;
        label: string;
        bottles: number;
        details: { volume: string; bottles: number }[];
    }[];
    latest: Rsvp[];
};

function Stat({
    label,
    value,
    hint,
    icon: Icon,
}: {
    label: string;
    value: number | string;
    hint?: string;
    icon: typeof Users;
}) {
    return (
        <Card className="gap-2 py-5">
            <CardHeader className="flex flex-row items-center justify-between px-5">
                <CardDescription>{label}</CardDescription>
                <Icon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="px-5">
                <p className="text-3xl font-semibold tabular-nums">{value}</p>
                {hint && (
                    <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
                )}
            </CardContent>
        </Card>
    );
}

function DishList({ title, items }: { title: string; items: MenuItem[] }) {
    return (
        <div>
            <h4 className="mb-2 text-sm font-medium text-muted-foreground">
                {title} ({items.reduce((s, i) => s + i.count, 0)})
            </h4>
            {items.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhum ainda.</p>
            ) : (
                <ul className="space-y-1.5">
                    {items.map((item) => (
                        <li
                            key={item.name}
                            className="flex items-center justify-between gap-2 text-sm"
                        >
                            <span>{item.name}</span>
                            <Badge
                                variant={
                                    item.count > 1 ? 'default' : 'secondary'
                                }
                            >
                                {item.count}×
                            </Badge>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default function Dashboard({ stats, menu, drinks, latest }: Props) {
    // Atualiza o painel sozinho a cada 30s.
    usePoll(30_000);

    return (
        <>
            <Head title="Resumo do Natal" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold">
                            Natal 2026 · Resumo 🎄
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Confirmações recebidas pela landing page.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <a href={exportMethod.url()}>
                                <Download /> Exportar CSV
                            </a>
                        </Button>
                        <Button asChild>
                            <Link href={rsvpsIndex()}>
                                <ListChecks /> Ver confirmações
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    <Stat
                        label="Famílias confirmadas"
                        value={stats.families}
                        icon={ListChecks}
                    />
                    <Stat
                        label="Total de pessoas"
                        value={stats.people}
                        hint={`${stats.adults} adultos · ${stats.children} crianças`}
                        icon={Users}
                    />
                    <Stat
                        label="Dia 24 · Véspera"
                        value={stats.day24.people}
                        hint={`${stats.day24.families} famílias`}
                        icon={Soup}
                    />
                    <Stat
                        label="Dia 25 · Natal"
                        value={stats.day25.people}
                        hint={`${stats.day25.families} famílias`}
                        icon={Baby}
                    />
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <CakeSlice className="size-5" /> Cardápio da
                                ceia ({stats.dishes} pratos)
                            </CardTitle>
                            <CardDescription>
                                Pratos repetidos aparecem destacados.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-6 sm:grid-cols-2">
                            <DishList title="Doces" items={menu.doce} />
                            <DishList title="Salgados" items={menu.salgado} />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <CupSoda className="size-5" /> Bebidas (
                                {stats.bottles} garrafas)
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {drinks.length === 0 && (
                                <p className="text-sm text-muted-foreground">
                                    Nenhuma bebida ainda.
                                </p>
                            )}
                            {drinks.map((d) => (
                                <div key={d.type}>
                                    <div className="flex justify-between font-medium">
                                        <span>{d.label}</span>
                                        <span className="tabular-nums">
                                            {d.bottles}
                                        </span>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        {d.details
                                            .map(
                                                (v) =>
                                                    `${v.bottles}× ${v.volume}`,
                                            )
                                            .join(' · ')}
                                    </p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Últimas confirmações</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {latest.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                Nenhuma confirmação ainda.
                            </p>
                        ) : (
                            <ul className="divide-y">
                                {latest.map((r) => (
                                    <li
                                        key={r.id}
                                        className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                                    >
                                        <span className="font-medium">
                                            {r.name}
                                        </span>
                                        <span className="flex items-center gap-2 text-muted-foreground">
                                            {r.total_people} pessoas
                                            {r.attends_24 && (
                                                <Badge variant="outline">
                                                    24
                                                </Badge>
                                            )}
                                            {r.attends_25 && (
                                                <Badge variant="outline">
                                                    25
                                                </Badge>
                                            )}
                                            · {formatDate(r.created_at)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Resumo', href: dashboard() }],
};
