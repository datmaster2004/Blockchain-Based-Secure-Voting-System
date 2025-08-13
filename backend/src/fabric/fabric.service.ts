import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as FabricCAServices from 'fabric-ca-client';
import { Wallets, Gateway, Contract } from 'fabric-network';
import * as path from 'path';
import { TransactionResponse } from '../interfaces/transaction-response.interface';
import * as fs from 'fs';
@Injectable()
export class FabricService implements OnModuleInit {
  private readonly logger = new Logger(FabricService.name);
  private gateway: Gateway;
  private readonly walletPath = path.join(process.cwd(), 'wallet');
  private readonly connectionProfilePath = path.join(process.cwd(), 'connection.json');
  async onModuleInit() {
    await this.initializeGateway();
  }

  private async initializeGateway() {
    try {
      // Kiểm tra file cấu hình tồn tại
      if (!fs.existsSync(this.connectionProfilePath)) {
        throw new Error(`Connection profile not found at ${this.connectionProfilePath}`);
      }

      const wallet = await Wallets.newFileSystemWallet(this.walletPath);
      this.gateway = new Gateway();
      
      const connectionProfile = JSON.parse(fs.readFileSync(this.connectionProfilePath, 'utf8'));
      
      await this.gateway.connect(connectionProfile, {
        wallet,
        identity: 'admin',
        discovery: { enabled: true, asLocalhost: true }
      });

      this.logger.log('Successfully connected to Fabric Gateway');
    } catch (error) {
      this.logger.error('Failed to initialize Fabric Gateway', error.stack);
      throw new Error(`Fabric initialization failed: ${error.message}`);
    }
  }

  private async getContract(): Promise<Contract> {
    if (!this.gateway) {
      throw new Error('Gateway not initialized');
    }

    try {
      const network = await this.gateway.getNetwork('mychannel');
      return network.getContract('voting');
    } catch (error) {
      this.logger.error('Failed to get contract', error.stack);
      throw new Error(`Contract access error: ${error.message}`);
    }
  }

  /**
   * Submit transaction to the blockchain with enhanced error handling
   * @param functionName Chaincode function name
   * @param args Transaction arguments
   * @returns TransactionResponse with status and transaction ID
   */
  async submitTransaction(
    functionName: string,
    ...args: string[]
  ): Promise<TransactionResponse> {
    const contract = await this.getContract();
    const transaction = contract.createTransaction(functionName);
    
    try {
      this.logger.debug(`Submitting transaction: ${functionName}`, { args });
      const buffer = await transaction.submit(...args);
      
      return {
        success: true,
        transactionId: transaction.getTransactionId(),
        payload: buffer.toString(),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      this.logger.error(`Transaction failed: ${functionName}`, {
        error: error.message,
        args,
        transactionId: transaction.getTransactionId()
      });
      
      return {
        success: false,
        transactionId: transaction.getTransactionId(),
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Evaluate transaction (query) without writing to ledger
   * @param functionName Chaincode function name
   * @param args Query arguments
   * @returns Query result as string
   */
  async evaluateTransaction(
    functionName: string,
    ...args: string[]
  ): Promise<string> {
    const contract = await this.getContract();
    
    try {
      this.logger.debug(`Evaluating transaction: ${functionName}`, { args });
      const buffer = await contract.evaluateTransaction(functionName, ...args);
      return buffer.toString();
    } catch (error) {
      this.logger.error(`Evaluation failed: ${functionName}`, {
        error: error.message,
        args
      });
      throw new Error(`Transaction evaluation failed: ${error.message}`);
    }
  }
}