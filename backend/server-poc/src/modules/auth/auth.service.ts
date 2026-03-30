import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { MeResponseDto } from './dto/me-response.dto';
import { JwtTokenService } from './jwt-token.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtTokenService: JwtTokenService,
  ) {}

  async login(dto: LoginDto): Promise<LoginResponseDto> {
    const user = await this.usersService.findByEmailWithPassword(dto.email);
    if (!user) {
      throw new UnauthorizedException(
        'The email or password doesn’t match our records.',
      );
    }
    const match = await bcrypt.compare(dto.password, user.password);
    if (!match) {
      throw new UnauthorizedException(
        'The email or password doesn’t match our records.',
      );
    }
    const access_token = await this.jwtTokenService.signAccessToken({
      sub: user.id,
      email: user.email,
    });
    const res = new LoginResponseDto();
    res.access_token = access_token;
    res.token_type = 'Bearer';
    res.first_name = user.first_name;
    res.last_name = user.last_name;
    return res;
  }

  async getCurrentUser(payload: JwtPayload): Promise<MeResponseDto> {
    const user = await this.usersService.findByIdOrFailEntity(payload.sub);
    return MeResponseDto.fromEntity(user);
  }
}
