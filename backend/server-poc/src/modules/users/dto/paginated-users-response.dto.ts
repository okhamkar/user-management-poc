import { ApiProperty } from '@nestjs/swagger';
import { UserResponseDto } from './user-response.dto';

export class PaginationMetaDto {
  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 20 })
  limit!: number;

  @ApiProperty({ example: 42 })
  total!: number;

  @ApiProperty({
    example: 3,
    description: '0 when there are no users',
  })
  totalPages!: number;
}

export class PaginatedUsersResponseDto {
  @ApiProperty({
    example: 42,
    description: 'Total number of users matching this request (all pages)',
  })
  count!: number;

  @ApiProperty({ type: [UserResponseDto] })
  data!: UserResponseDto[];

  @ApiProperty({ type: PaginationMetaDto })
  meta!: PaginationMetaDto;
}
