import { Body, Controller, Post } from "@nestjs/common";

import { ROUTES } from "../../common/constants/routes.constants.js";
import { AuthService } from "./auth.service.js";
import { AuthUserDto } from "./dto/register.dto.js";

@Controller(ROUTES.AUTH.BASE)
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post(ROUTES.AUTH.REGISTER)
  async register(@Body() authUserDto: AuthUserDto) {
    const user = await this.authService.register(authUserDto);

    const { password: _, ...rest } = user;

    return rest;
  }

  @Post(ROUTES.AUTH.LOGIN)
  async login(@Body() authUserDto: AuthUserDto) {
    return await this.authService.login(authUserDto);
  }
}
