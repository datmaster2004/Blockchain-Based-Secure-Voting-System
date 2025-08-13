import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { FabricModule } from './fabric/fabric.module';
import { VoteModule } from './vote/vote.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    AuthModule,
    FabricModule,
    VoteModule,
  ],
})
export class AppModule {}