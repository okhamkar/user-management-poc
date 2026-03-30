import { ApiProperty } from '@nestjs/swagger';
import type { User } from '../../users/entities/user.entity';

export class MeResponseDto {
  @ApiProperty({ example: 'Jane' })
  first_name!: string;

  @ApiProperty({ example: 'Doe' })
  last_name!: string;

  @ApiProperty({ example: 'jane.doe@example.com' })
  email!: string;

  static fromEntity(user: User): MeResponseDto {
    const dto = new MeResponseDto();
    dto.first_name = user.first_name;
    dto.last_name = user.last_name;
    dto.email = user.email;
    return dto;
  }
}
