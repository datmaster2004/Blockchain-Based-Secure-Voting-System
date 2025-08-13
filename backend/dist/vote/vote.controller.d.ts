import { FabricService } from '../fabric/fabric.service';
import { CastVoteDto } from './dto/cast-vote.dto';
export declare class VoteController {
    private readonly fabricService;
    constructor(fabricService: FabricService);
    castVote(castVoteDto: CastVoteDto): Promise<{
        success: boolean;
        txId: string;
    }>;
    verifyVote(body: {
        voteId: string;
    }): Promise<any>;
}
