import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MembershipEntity, MembershipRole } from '../memberships/entities/membership.entity';
import { TeamEntity } from './entities/team.entity';
import { TeamsService } from './teams.service';

const mockRepo = () => ({
  create: jest.fn(),
  save: jest.fn(),
  findOne: jest.fn(),
  findOneBy: jest.fn(),
  softDelete: jest.fn(),
  createQueryBuilder: jest.fn(),
});

describe('TeamsService', () => {
  let teamsService: TeamsService;
  let teamRepo: ReturnType<typeof mockRepo>;
  let membershipRepo: ReturnType<typeof mockRepo>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        TeamsService,
        { provide: getRepositoryToken(TeamEntity), useFactory: mockRepo },
        { provide: getRepositoryToken(MembershipEntity), useFactory: mockRepo },
      ],
    }).compile();

    teamsService = module.get(TeamsService);
    teamRepo = module.get(getRepositoryToken(TeamEntity));
    membershipRepo = module.get(getRepositoryToken(MembershipEntity));
  });

  describe('create', () => {
    it('creates a team and assigns coach role to creator', async () => {
      const team = { id: 'team-uuid', name: 'Thunder Hawks', sport: 'Soccer', createdAt: new Date() };
      teamRepo.create.mockReturnValue(team);
      teamRepo.save.mockResolvedValue(team);
      membershipRepo.create.mockReturnValue({ teamId: team.id, userId: 'user-1', role: MembershipRole.COACH });
      membershipRepo.save.mockResolvedValue({});

      const result = await teamsService.create({ name: 'Thunder Hawks', sport: 'Soccer' }, 'user-1');

      expect(result.name).toBe('Thunder Hawks');
      expect(membershipRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ role: MembershipRole.COACH, userId: 'user-1' }),
      );
    });
  });

  describe('findOne', () => {
    it('returns team when found', async () => {
      const team = { id: 'team-uuid', name: 'Hawks', memberships: [] };
      teamRepo.findOne.mockResolvedValue(team);

      const result = await teamsService.findOne('team-uuid');
      expect(result.id).toBe('team-uuid');
    });

    it('throws NotFoundException when team not found', async () => {
      teamRepo.findOne.mockResolvedValue(null);

      await expect(teamsService.findOne('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('soft-deletes when user is a coach', async () => {
      const team = { id: 'team-uuid', name: 'Hawks' };
      const membership = { teamId: 'team-uuid', userId: 'user-1', role: MembershipRole.COACH };
      teamRepo.findOne.mockResolvedValue(team);
      membershipRepo.findOne.mockResolvedValue(membership);
      teamRepo.softDelete.mockResolvedValue({ affected: 1 });

      await expect(teamsService.remove('team-uuid', 'user-1')).resolves.toBeUndefined();
      expect(teamRepo.softDelete).toHaveBeenCalledWith('team-uuid');
    });

    it('throws NotFoundException when team does not exist', async () => {
      teamRepo.findOne.mockResolvedValue(null);

      await expect(teamsService.remove('nonexistent', 'user-1')).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException when user is not a coach', async () => {
      const team = { id: 'team-uuid', name: 'Hawks' };
      teamRepo.findOne.mockResolvedValue(team);
      membershipRepo.findOne.mockResolvedValue(null);

      await expect(teamsService.remove('team-uuid', 'user-1')).rejects.toThrow(ForbiddenException);
      expect(teamRepo.softDelete).not.toHaveBeenCalled();
    });
  });
});
