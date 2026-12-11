import { Head, router } from '@inertiajs/react';
import { ChevronDown, Download, Search, Trash2 } from 'lucide-react';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import {
    destroy,
    exportMethod,
    index as rsvpsIndex,
} from '@/routes/admin/rsvps';
import type { Rsvp } from '@/types/rsvp';
import { DRINK_LABELS, formatDate } from '@/types/rsvp';

type Paginated<T> = {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    total: number;
    from: number | null;
    to: number | null;
};

type Props = {
    rsvps: Paginated<Rsvp>;
    filters: { search: string; day: string };
};

export default function Rsvps({ rsvps, filters }: Props) {
    const [search, setSearch] = useState(filters.search);
    const [open, setOpen] = useState<number | null>(null);
    const first = useRef(true);

    useEffect(() => {
        if (first.current) {
            first.current = false;

            return;
        }

        const t = setTimeout(() => {
            router.get(
                rsvpsIndex.url(),
                { search: search || undefined, day: filters.day || undefined },
                { preserveState: true, replace: true },
            );
        }, 300);

        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    function setDay(day: string) {
        router.get(
            rsvpsIndex.url(),
            { search: search || undefined, day: day || undefined },
            { preserveState: true },
        );
    }

    function remove(r: Rsvp) {
        if (confirm(`Excluir a confirmação de ${r.name}?`)) {
            router.delete(destroy.url(r.id), { preserveScroll: true });
        }
    }

    return (
        <>
            <Head title="Confirmações" />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold">Confirmações</h1>
                        <p className="text-sm text-muted-foreground">
                            {rsvps.total} famílias confirmadas
                        </p>
                    </div>
                    <Button variant="outline" asChild>
                        <a href={exportMethod.url()}>
                            <Download /> Exportar CSV
                        </a>
                    </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                    <div className="relative min-w-60 flex-1">
                        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar por nome ou acompanhante…"
                            className="pl-9"
                        />
                    </div>
                    <div className="flex gap-1 rounded-md border p-1">
                        {[
                            ['', 'Todos'],
                            ['24', 'Dia 24'],
                            ['25', 'Dia 25'],
                        ].map(([value, label]) => (
                            <Button
                                key={value}
                                size="sm"
                                variant={
                                    filters.day === value ? 'default' : 'ghost'
                                }
                                onClick={() => setDay(value)}
                            >
                                {label}
                            </Button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left text-muted-foreground">
                            <tr>
                                <th className="p-3 font-medium">Responsável</th>
                                <th className="p-3 text-center font-medium">
                                    Adultos
                                </th>
                                <th className="p-3 text-center font-medium">
                                    Crianças
                                </th>
                                <th className="p-3 text-center font-medium">
                                    Total
                                </th>
                                <th className="p-3 font-medium">Dias</th>
                                <th className="hidden p-3 font-medium md:table-cell">
                                    Enviado em
                                </th>
                                <th className="p-3" />
                            </tr>
                        </thead>
                        <tbody>
                            {rsvps.data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="p-8 text-center text-muted-foreground"
                                    >
                                        Nenhuma confirmação encontrada.
                                    </td>
                                </tr>
                            )}
                            {rsvps.data.map((r) => (
                                <Fragment key={r.id}>
                                    <tr
                                        className="cursor-pointer border-t hover:bg-muted/30"
                                        onClick={() =>
                                            setOpen(open === r.id ? null : r.id)
                                        }
                                    >
                                        <td className="p-3 font-medium">
                                            <span className="flex items-center gap-2">
                                                <ChevronDown
                                                    className={cn(
                                                        'size-4 shrink-0 transition',
                                                        open === r.id &&
                                                            'rotate-180',
                                                    )}
                                                />
                                                {r.name}
                                            </span>
                                        </td>
                                        <td className="p-3 text-center tabular-nums">
                                            {r.adults}
                                        </td>
                                        <td className="p-3 text-center tabular-nums">
                                            {r.children}
                                        </td>
                                        <td className="p-3 text-center font-semibold tabular-nums">
                                            {r.total_people}
                                        </td>
                                        <td className="p-3">
                                            <span className="flex gap-1">
                                                {r.attends_24 && (
                                                    <Badge className="bg-red-700">
                                                        24
                                                    </Badge>
                                                )}
                                                {r.attends_25 && (
                                                    <Badge className="bg-green-800">
                                                        25
                                                    </Badge>
                                                )}
                                            </span>
                                        </td>
                                        <td className="hidden p-3 text-muted-foreground md:table-cell">
                                            {formatDate(r.created_at)}
                                        </td>
                                        <td className="p-3 text-right">
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                aria-label={`Excluir ${r.name}`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    remove(r);
                                                }}
                                            >
                                                <Trash2 className="text-destructive" />
                                            </Button>
                                        </td>
                                    </tr>
                                    {open === r.id && (
                                        <tr className="bg-muted/20">
                                            <td colSpan={7} className="p-4">
                                                <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                                    <div>
                                                        <dt className="text-xs text-muted-foreground uppercase">
                                                            Acompanhantes
                                                        </dt>
                                                        <dd>
                                                            {r.companions ||
                                                                '—'}
                                                        </dd>
                                                    </div>
                                                    <div>
                                                        <dt className="text-xs text-muted-foreground uppercase">
                                                            Pratos (sugestão:{' '}
                                                            {
                                                                r.suggested_contributions
                                                            }
                                                            )
                                                        </dt>
                                                        <dd>
                                                            {r.dishes?.length
                                                                ? r.dishes.map(
                                                                      (
                                                                          d,
                                                                          i,
                                                                      ) => (
                                                                          <div
                                                                              key={
                                                                                  i
                                                                              }
                                                                          >
                                                                              {
                                                                                  d.name
                                                                              }{' '}
                                                                              <span className="text-muted-foreground">
                                                                                  (
                                                                                  {
                                                                                      d.category
                                                                                  }
                                                                                  )
                                                                              </span>
                                                                          </div>
                                                                      ),
                                                                  )
                                                                : '—'}
                                                        </dd>
                                                    </div>
                                                    <div>
                                                        <dt className="text-xs text-muted-foreground uppercase">
                                                            Bebidas
                                                        </dt>
                                                        <dd>
                                                            {r.drinks?.length
                                                                ? r.drinks.map(
                                                                      (
                                                                          d,
                                                                          i,
                                                                      ) => (
                                                                          <div
                                                                              key={
                                                                                  i
                                                                              }
                                                                          >
                                                                              {
                                                                                  d.quantity
                                                                              }
                                                                              ×{' '}
                                                                              {
                                                                                  DRINK_LABELS[
                                                                                      d
                                                                                          .type
                                                                                  ]
                                                                              }{' '}
                                                                              {
                                                                                  d.volume
                                                                              }
                                                                          </div>
                                                                      ),
                                                                  )
                                                                : '—'}
                                                        </dd>
                                                    </div>
                                                    <div>
                                                        <dt className="text-xs text-muted-foreground uppercase">
                                                            Recado
                                                        </dt>
                                                        <dd>
                                                            {r.message || '—'}
                                                        </dd>
                                                    </div>
                                                </dl>
                                            </td>
                                        </tr>
                                    )}
                                </Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>

                {rsvps.links.length > 3 && (
                    <div className="flex flex-wrap justify-center gap-1">
                        {rsvps.links.map((l, i) => (
                            <Button
                                key={i}
                                size="sm"
                                variant={l.active ? 'default' : 'outline'}
                                disabled={!l.url}
                                onClick={() =>
                                    l.url &&
                                    router.get(
                                        l.url,
                                        {},
                                        { preserveState: true },
                                    )
                                }
                                dangerouslySetInnerHTML={{ __html: l.label }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

Rsvps.layout = {
    breadcrumbs: [{ title: 'Confirmações', href: rsvpsIndex() }],
};
