import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { FabricService } from '../fabric/fabric.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CastVoteDto } from './dto/cast-vote.dto';

@Controller('votes')
export class VoteController {
  constructor(private readonly fabricService: FabricService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async castVote(@Body() castVoteDto: CastVoteDto) {
    const result = await this.fabricService.submitTransaction(
      'CastVote',
      castVoteDto.voteId,
      castVoteDto.voterId,
      castVoteDto.choice,
      castVoteDto.zkpProof
    );
    return { success: true, txId: result.toString() };
  }

  @Post('verify')
  @UseGuards(JwtAuthGuard)
  async verifyVote(@Body() body: { voteId: string }) {
    const result = await this.fabricService.evaluateTransaction(
      'GetVote',
      body.voteId
    );
    return JSON.parse(result.toString());
  }
}