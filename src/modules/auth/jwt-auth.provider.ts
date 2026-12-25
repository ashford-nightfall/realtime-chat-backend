import { AuthenticationRegistry, JwtBearerProvider, JwtClaims } from "@nestjs/authentication";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { User } from "../../entities/user.entity.js";
import { AuthUser } from "./types/auth-user.type.js";

@Injectable()
export class JwtAuth extends JwtBearerProvider<AuthUser> {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  validate({ sub }: JwtClaims) {
    return sub
      ? this.usersRepository.findOne({ select: { id: true, email: true }, where: { id: sub } })
      : null;
  }
}
