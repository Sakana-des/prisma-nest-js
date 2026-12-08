import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { BcryptService } from './bcrypt/bcrypt.service.js';
import { LoginDto, RegisterDto } from './dto/login-auth.dto.js';
import { JwtPayload } from './types/jwt-payload.type.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly bcrypt: BcryptService,
    private readonly jwt: JwtService,
  ) { }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    /** Check if user with email exists */
    const user = await this.prisma.users.findUnique({where: { email },});

    /** Handle email doesn't exist */
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    /** Check and compare password */
    const passwordMatch = await this.bcrypt.compare(password, user.password);

    /** Handle if password doesn't match */
    if (!passwordMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    /** Prepare payload for token */
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    /** Generate JWT token */
    const access_token = await this.jwt.signAsync(payload);

    return {
      message: 'Login successful',
      access_token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  async register(dto: RegisterDto) {
    const existingUser = await this.prisma.users.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email sudah digunakan');
    }

    const hashedPassword = await this.bcrypt.hash(dto.password, 10);

    const user = await this.prisma.users.create({
      data: {
        name: dto.name,
        email: dto.email,
        password: hashedPassword,
        role: 'CUSTOMER',
      },
      omit: {
        password: true,
      },
    });

    return {
      message: 'Registrasi berhasil',
      data: user,
    };
  }
}
