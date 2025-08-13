import { FabricService } from '../fabric/fabric.service';
export declare class VoteService {
    private fabricService;
    constructor(fabricService: FabricService);
    getAllVotes(): Promise<any>;
}
