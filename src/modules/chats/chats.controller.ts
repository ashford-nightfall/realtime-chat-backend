import { AuthenticationGuard, CurrentUser } from "@nestjs/authentication";
import { Controller, Post, UseGuards } from "@nestjs/common";

import type { AuthUser } from "../auth/types/auth-user.type.js";

@UseGuards(AuthenticationGuard)
@Controller("chats")
export class ChatsController {
  @Post()
  createChat(@CurrentUser() _user: AuthUser) {
    return "Chat created";
  }
}
