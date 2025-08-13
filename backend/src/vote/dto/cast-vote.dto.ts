import { IsString, IsNotEmpty } from 'class-validator';

export class CastVoteDto {
  @IsString()
  @IsNotEmpty()
  voteId: string;

  @IsString()
  @IsNotEmpty()
  voterId: string;

  @IsString()
  @IsNotEmpty()
  choice: string;

  @IsString()
  @IsNotEmpty()
  zkpProof: string;
}