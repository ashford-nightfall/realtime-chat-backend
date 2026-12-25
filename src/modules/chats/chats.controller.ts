import { AuthenticationGuard, CurrentUser } from "@nestjs/authentication";
import { Body, Controller, Post, UseGuards } from "@nestjs/common";

import { ROUTES } from "../../common/constants/routes.constants.js";
import type { AuthUser } from "../auth/types/auth-user.type.js";
import { CreateChatDto } from "./dto/chats.dto.js";

@UseGuards(AuthenticationGuard)
@Controller(ROUTES.CHATS.BASE)
export class ChatsController {
  @Post()
  createChat(@CurrentUser() _user: AuthUser, @Body() _createChatDto: CreateChatDto) {
    return "Chat created";
  }
}
