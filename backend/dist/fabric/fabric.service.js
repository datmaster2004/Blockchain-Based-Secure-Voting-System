"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var FabricService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FabricService = void 0;
const common_1 = require("@nestjs/common");
const fabric_network_1 = require("fabric-network");
const path = require("path");
const fs = require("fs");
let FabricService = FabricService_1 = class FabricService {
    constructor() {
        this.logger = new common_1.Logger(FabricService_1.name);
        this.walletPath = path.join(process.cwd(), 'wallet');
        this.connectionProfilePath = path.join(process.cwd(), 'connection.json');
    }
    async onModuleInit() {
        await this.initializeGateway();
    }
    async initializeGateway() {
        try {
            if (!fs.existsSync(this.connectionProfilePath)) {
                throw new Error(`Connection profile not found at ${this.connectionProfilePath}`);
            }
            const wallet = await fabric_network_1.Wallets.newFileSystemWallet(this.walletPath);
            this.gateway = new fabric_network_1.Gateway();
            const connectionProfile = JSON.parse(fs.readFileSync(this.connectionProfilePath, 'utf8'));
            await this.gateway.connect(connectionProfile, {
                wallet,
                identity: 'admin',
                discovery: { enabled: true, asLocalhost: true }
            });
            this.logger.log('Successfully connected to Fabric Gateway');
        }
        catch (error) {
            this.logger.error('Failed to initialize Fabric Gateway', error.stack);
            throw new Error(`Fabric initialization failed: ${error.message}`);
        }
    }
    async getContract() {
        if (!this.gateway) {
            throw new Error('Gateway not initialized');
        }
        try {
            const network = await this.gateway.getNetwork('mychannel');
            return network.getContract('voting');
        }
        catch (error) {
            this.logger.error('Failed to get contract', error.stack);
            throw new Error(`Contract access error: ${error.message}`);
        }
    }
    async submitTransaction(functionName, ...args) {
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
        }
        catch (error) {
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
    async evaluateTransaction(functionName, ...args) {
        const contract = await this.getContract();
        try {
            this.logger.debug(`Evaluating transaction: ${functionName}`, { args });
            const buffer = await contract.evaluateTransaction(functionName, ...args);
            return buffer.toString();
        }
        catch (error) {
            this.logger.error(`Evaluation failed: ${functionName}`, {
                error: error.message,
                args
            });
            throw new Error(`Transaction evaluation failed: ${error.message}`);
        }
    }
};
exports.FabricService = FabricService;
exports.FabricService = FabricService = FabricService_1 = __decorate([
    (0, common_1.Injectable)()
], FabricService);
//# sourceMappingURL=fabric.service.js.map