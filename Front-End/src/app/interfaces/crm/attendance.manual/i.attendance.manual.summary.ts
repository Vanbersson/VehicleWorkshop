export interface IAttendanceManualSummary {
    id: number;
    clientId: number | null;
    status: 'open' | 'close' | 'cancelled';
    client: string | null;
    seller: string | null;
    product: string | null;
    date: string | null;
    total: number;
}
