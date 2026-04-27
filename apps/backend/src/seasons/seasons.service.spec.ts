import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MembershipsService } from '../memberships/memberships.service';
import { MembershipRole } from '../memberships/entities/membership.entity';
import { SeasonEntity } from './entities/season.entity';
import { SeasonsService } from './seasons.service';

const mockSeasonRepo = () => ({
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  findOneBy: jest.fn(),
});

describe('SeasonsService', () => {
  let seasonsService: SeasonsService;
  let seasonRepo: ReturnType<typeof mockSeasonRepo>;
  let membershipsService: jest.Mocked<MembershipsService>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        SeasonsService,
        { provide: getRepositoryToken(SeasonEntity), useFactory: mockSeasonRepo },
        {
          provide: MembershipsService,
          useValue: { findRoleInTeam: jest.fn() },
        },
      ],
    }).compile();

    seasonsService = module.get(SeasonsService);
    seasonRepo = module.get(getRepositoryToken(SeasonEntity));
    membershipsService = module.get(MembershipsService);
  });

  describe('create', () => {
    const dto = { name: 'Fall 2025', startDate: '2025-09-01', endDate: '2025-12-15' };

    it('creates an active season', async () => {
      membershipsService.findRoleInTeam.mockResolvedValue(MembershipRole.COACH);
      seasonRepo.findOneBy.mockResolvedValue(null);
      const season = { id: 'season-1', ...dto, archived: false };
      seasonRepo.create.mockReturnValue(season);
      seasonRepo.save.mockResolvedValue(season);

      const result = await seasonsService.create('team-1', dto, 'coach-1');
      expect(result.archived).toBe(false);
    });

    it('rejects a second active season', async () => {
      membershipsService.findRoleInTeam.mockResolvedValue(MembershipRole.COACH);
      seasonRepo.findOneBy.mockResolvedValue({ id: 'existing-season' });

      await expect(seasonsService.create('team-1', dto, 'coach-1')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('rejects non-coach', async () => {
      membershipsService.findRoleInTeam.mockResolvedValue(MembershipRole.PLAYER);

      await expect(seasonsService.create('team-1', dto, 'player-1')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });
});
