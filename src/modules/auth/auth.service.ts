import { PasswordHasher, TokenService } from "@nestjs/authentication";
import { Injectable, UnauthorizedException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { User } from "../../entities/user.entity.js";
import { AuthUserDto } from "./dto/auth.dto.js";

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
  ) {}

  async register(authUserDto: AuthUserDto) {
    const hashedPassword = await this.passwordHasher.hash(authUserDto.password);
    return await this.userRepository.save({ ...authUserDto, password: hashedPassword });
  }

  async login(authUserDto: AuthUserDto) {
    const user = await this.userRepository.findOneBy({ email: authUserDto.email });

    if (!user) {
      throw new UnauthorizedException("User is not found");
    }

    const isPasswordValid = await this.passwordHasher.verify(
      authUserDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid password");
    }

    return this.tokenService.issue(user.id);
  }
}
