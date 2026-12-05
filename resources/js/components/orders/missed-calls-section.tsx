import { router } from '@inertiajs/react';
import { Check, CheckCheck, PhoneMissed } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { saveFailureMessage } from '@/components/organization/form-alert';
import {
    Alert,
    AlertAction,
    AlertDescription,
    AlertTitle,
} from '@/components/reui/alert';
import { Badge } from '@/components/reui/badge';
import { Button } from '@/components/ui/button';
import { formatMoment } from '@/lib/order-format';
import { firstError } from '@/lib/submit';
import { handle } from '@/routes/orders/missed-calls';
import type { OrderMissedCall } from '@/types';

const ONLY = ['missedCalls'];

/**
 * Unhandled missed calls of the order. Only an explicit action closes them: «Обработать
 * все» sends exactly the calls shown, so one that came meanwhile stays open.
 */
export function MissedCallsSection({
    orderId,
    calls,
    canHandle,
}: {
    orderId: number;
    calls: OrderMissedCall[];
    canHandle: boolean;
}) {
    const [busy, setBusy] = useState(false);

    if (calls.length === 0) {
        return null;
    }

    const latest = calls[0];
    const title =
        calls.length === 1
            ? '1 пропущенный звонок'
            : `${calls.length} пропущенных звонка`;

    const submit = (ids: number[]) => {
        const fail = () => {
            toast.error(saveFailureMessage);

            return false as const;
        };

        router.post(
            handle.url(orderId),
            { call_ids: ids },
            {
                only: ONLY,
                preserveScroll: true,
                preserveState: true,
                onStart: () => setBusy(true),
                onFinish: () => setBusy(false),
                onError: (errors) => {
                    toast.error(firstError(errors) ?? saveFailureMessage);
                    router.reload({ only: ONLY });
                },
                onHttpException: fail,
                onNetworkError: fail,
            },
        );
    };

    return (
        <Alert variant="destructive" className="items-start">
            <PhoneMissed />
            <AlertTitle>
                {title}. Последний {formatMoment(latest.started_at)}
            </AlertTitle>
            <AlertDescription>
                <ul className="mt-1 flex flex-col gap-1">
                    {calls.map((call) => (
                        <li
                            key={call.id}
                            className="flex flex-wrap items-center gap-2"
                        >
                            <span className="tabular-nums">
                                {formatMoment(call.started_at)}
                            </span>
                            <Badge variant="destructive-light">Пропущен</Badge>
                            {(call.source || call.line) && (
                                <span className="text-xs">
                                    {[
                                        call.source &&
                                            `источник: ${call.source}`,
                                        call.line && `линия: ${call.line}`,
                                    ]
                                        .filter(Boolean)
                                        .join(' · ')}
                                </span>
                            )}
                            {canHandle && calls.length > 1 && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    disabled={busy}
                                    className="h-7 px-2"
                                    onClick={() => submit([call.id])}
                                >
                                    <Check />
                                    Отметить
                                </Button>
                            )}
                        </li>
                    ))}
                </ul>
            </AlertDescription>
            {canHandle && (
                <AlertAction>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => submit(calls.map((call) => call.id))}
                    >
                        {calls.length > 1 ? <CheckCheck /> : <Check />}
                        {calls.length > 1
                            ? 'Отметить обработанными'
                            : 'Отметить обработанным'}
                    </Button>
                </AlertAction>
            )}
        </Alert>
    );
}
