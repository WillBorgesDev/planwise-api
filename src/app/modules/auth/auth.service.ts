import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { User } from '../../../database/pgsql/entities/user.entity';
import { CacheService } from '../../../shared/cache/service/cache.service';
import { CachePrefixesType } from '../../../shared/cache/constants/prefixes-caches';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly cacheService: CacheService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    const existing = await this.userRepository.findOne({
      where: { email: dto.email.toLowerCase() },
    });
    if (existing) {
      throw new ConflictException('Email já cadastrado');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = this.userRepository.create({
      name: dto.name.trim(),
      email: dto.email.toLowerCase(),
      passwordHash,
    });
    await this.userRepository.save(user);

    return this.buildTokenResponse(user);
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.userRepository.findOne({
      where: { email: dto.email.toLowerCase() },
    });

    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    return this.buildTokenResponse(user);
  }

  async refresh(refreshToken: string): Promise<AuthResponseDto> {
    let payload: { sub: string; email: string };

    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: process.env.JWT_REFRESH_TOKEN_SECRET,
      });
    } catch {
      throw new UnauthorizedException('Refresh token inválido ou expirado');
    }

    const stored = await this.cacheService.get(CachePrefixesType.REFRESH_TOKEN, payload.sub);
    if (!stored || stored !== refreshToken) {
      throw new UnauthorizedException('Refresh token revogado');
    }

    const user = await this.userRepository.findOneOrFail({ where: { id: payload.sub } });
    return this.buildTokenResponse(user);
  }

  async me(userId: string): Promise<User> {
    return this.userRepository.findOneOrFail({ where: { id: userId } });
  }

  private async buildTokenResponse(user: User): Promise<AuthResponseDto> {
    const jwtPayload = { sub: user.id, email: user.email };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(jwtPayload, {
        secret: process.env.JWT_SECRET,
        expiresIn: parseInt(process.env.ACCESS_TOKEN_VALIDITY_DURATION_IN_SEC ?? '3600'),
      }),
      this.jwtService.signAsync(jwtPayload, {
        secret: process.env.JWT_REFRESH_TOKEN_SECRET,
        expiresIn: parseInt(process.env.JWT_REFRESH_TOKEN_EXPIRATION_IN_SEC ?? '86400'),
      }),
    ]);

    await this.cacheService.set(
      CachePrefixesType.REFRESH_TOKEN,
      user.id,
      refreshToken,
      parseInt(process.env.JWT_REFRESH_TOKEN_EXPIRATION_IN_SEC ?? '86400'),
    );

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    };
  }
}
