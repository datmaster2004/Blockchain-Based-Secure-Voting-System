import { OnModuleInit } from '@nestjs/common';
import { TransactionResponse } from '../interfaces/transaction-response.interface';
export declare class FabricService implements OnModuleInit {
    private readonly logger;
    private gateway;
    private readonly walletPath;
    private readonly connectionProfilePath;
    onModuleInit(): Promise<void>;
    private initializeGateway;
    private getContract;
    submitTransaction(functionName: string, ...args: string[]): Promise<TransactionResponse>;
    evaluateTransaction(functionName: string, ...args: string[]): Promise<string>;
}
