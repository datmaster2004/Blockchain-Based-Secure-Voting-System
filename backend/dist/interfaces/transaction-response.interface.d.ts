export interface TransactionResponse {
    success: boolean;
    transactionId: string;
    payload?: string;
    error?: string;
    timestamp: string;
}
