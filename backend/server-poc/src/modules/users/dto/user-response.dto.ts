import { ApiProperty } from '@nestjs/swagger';
import type { User } from '../entities/user.entity';

export class UserResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  first_name!: string;

  @ApiProperty()
  last_name!: string;

  @ApiProperty()
  email!: string;

  @ApiProperty()
  created_at!: Date;

  @ApiProperty()
  modified_at!: Date;

  static fromEntity(user: User): UserResponseDto {
    const dto = new UserResponseDto();
    dto.id = user.id;
    dto.first_name = user.first_name;
    dto.last_name = user.last_name;
    dto.email = user.email;
    dto.created_at = user.created_at;
    dto.modified_at = user.modified_at;
    return dto;
  }
}
