import { Injectable } from '@nestjs/common';
import { FabricService } from '../fabric/fabric.service';

@Injectable()
export class VoteService {
  constructor(private fabricService: FabricService) {}

  async getAllVotes() {
    const result = await this.fabricService.evaluateTransaction('GetAllVotes');
    return JSON.parse(result.toString());
  }
}