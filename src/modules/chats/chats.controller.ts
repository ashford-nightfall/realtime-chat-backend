import { AuthenticationGuard, CurrentUser } from "@nestjs/authentication";
import { Body, Controller, Get, Param, Post, Put, UseGuards } from "@nestjs/common";

import { ROUTES } from "../../common/constants/routes.constants.js";
import type { AuthUser } from "../auth/types/auth-user.type.js";
import { ChatsService } from "./chats.service.js";
import { CreateChatDto } from "./dto/chats.dto.js";

@UseGuards(AuthenticationGuard)
@Controller(ROUTES.CHATS.BASE)
export class ChatsController {
  constructor(private chatsService: ChatsService) {}

  @Post()
  createChat(@CurrentUser() user: AuthUser, @Body() createChatDto: CreateChatDto) {
    return this.chatsService.createChat({
      chatCreatorId: user.id,
      interlocutorId: createChatDto.interlocutor_id,
    });
  }

  @Get()
  getChats(@CurrentUser() user: AuthUser) {
    return this.chatsService.getChats(user.id);
  }

  @Put(ROUTES.CHATS.ARCHIVE)
  archiveChat(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.chatsService.archiveChat({ userId: user.id, chatId: id });
  }

  @Put(ROUTES.CHATS.RESTORE)
  restoreChat(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.chatsService.restoreChat({ userId: user.id, chatId: id });
  }
}
