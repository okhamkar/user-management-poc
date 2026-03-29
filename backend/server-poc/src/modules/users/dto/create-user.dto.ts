import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'Onkar' })
  @IsString()
  @MaxLength(255)
  first_name!: string;

  @ApiProperty({ example: 'Khamkar' })
  @IsString()
  @MaxLength(255)
  last_name!: string;

  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  @MaxLength(255)
  email!: string;

  @ApiProperty({ example: 'Your_Password', minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(255)
  password!: string;
}
