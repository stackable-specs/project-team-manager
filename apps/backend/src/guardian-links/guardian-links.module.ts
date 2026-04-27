import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MembershipsModule } from '../memberships/memberships.module';
import { GuardianLinksController } from './guardian-links.controller';
import { GuardianLinksService } from './guardian-links.service';
import { GuardianLinkEntity } from './entities/guardian-link.entity';

@Module({
  imports: [TypeOrmModule.forFeature([GuardianLinkEntity]), MembershipsModule],
  controllers: [GuardianLinksController],
  providers: [GuardianLinksService],
  exports: [GuardianLinksService],
})
export class GuardianLinksModule {}
