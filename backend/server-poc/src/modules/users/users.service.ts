import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { QueryFailedError, Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { PaginatedUsersResponseDto } from './dto/paginated-users-response.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { User } from './entities/user.entity';

const USER_NOT_FOUND = 'We couldn’t find a user with that ID.';

@Injectable()
export class UsersService {
  private readonly saltRounds: number;

  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>,
    private readonly configService: ConfigService,
  ) {
    this.saltRounds = Number(
      this.configService.get<string>('BCRYPT_SALT_ROUNDS', '10'),
    );
  }

  async findAllPaginated(
    page: number,
    limit: number,
  ): Promise<PaginatedUsersResponseDto> {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const [rows, total] = await this.repository.findAndCount({
      order: { created_at: 'DESC' },
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
    });
    const totalPages = total === 0 ? 0 : Math.ceil(total / safeLimit);
    return {
      count: total,
      data: rows.map((u) => UserResponseDto.fromEntity(u)),
      meta: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages,
      },
    };
  }

  async create(dto: CreateUserDto): Promise<UserResponseDto> {
    const passwordHash = await bcrypt.hash(dto.password, this.saltRounds);
    const entity = this.repository.create({
      first_name: dto.first_name,
      last_name: dto.last_name,
      email: dto.email.toLowerCase(),
      password: passwordHash,
    });
    try {
      const saved = await this.repository.save(entity);
      return UserResponseDto.fromEntity(saved);
    } catch (e) {
      if (this.isDuplicateEmailError(e)) {
        throw new ConflictException(
          'That email is already registered. Try signing in or use a different email.',
        );
      }
      throw e;
    }
  }

  async update(id: string, dto: UpdateUserDto): Promise<UserResponseDto> {
    const user = await this.repository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(USER_NOT_FOUND);
    }
    if (dto.first_name !== undefined) {
      user.first_name = dto.first_name;
    }
    if (dto.last_name !== undefined) {
      user.last_name = dto.last_name;
    }
    if (dto.email !== undefined) {
      user.email = dto.email.toLowerCase();
    }
    if (dto.password !== undefined) {
      user.password = await bcrypt.hash(dto.password, this.saltRounds);
    }
    try {
      const saved = await this.repository.save(user);
      return UserResponseDto.fromEntity(saved);
    } catch (e) {
      if (this.isDuplicateEmailError(e)) {
        throw new ConflictException(
          'That email is already linked to another account.',
        );
      }
      throw e;
    }
  }

  async softDelete(id: string): Promise<void> {
    const result = await this.repository.softDelete({ id });
    if (result.affected === 0) {
      throw new NotFoundException(USER_NOT_FOUND);
    }
  }

  async hardDelete(id: string): Promise<void> {
    const result = await this.repository.delete({ id });
    if (result.affected === 0) {
      throw new NotFoundException(USER_NOT_FOUND);
    }
  }

  async findOneByIdOrFail(id: string): Promise<UserResponseDto> {
    const user = await this.repository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(USER_NOT_FOUND);
    }
    return UserResponseDto.fromEntity(user);
  }

  async findByIdOrFailEntity(id: string): Promise<User> {
    const user = await this.repository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(USER_NOT_FOUND);
    }
    return user;
  }

  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.repository.findOne({
      where: { email: email.toLowerCase() },
      select: [
        'id',
        'first_name',
        'last_name',
        'email',
        'password',
        'created_at',
        'modified_at',
        'deleted_at',
      ],
    });
  }

  private isDuplicateEmailError(e: unknown): boolean {
    if (!(e instanceof QueryFailedError)) {
      return false;
    }
    const driverErr = (
      e as QueryFailedError & {
        driverError?: { errno?: number; code?: string };
      }
    ).driverError;
    return driverErr?.errno === 1062 || driverErr?.code === 'ER_DUP_ENTRY';
  }
}
