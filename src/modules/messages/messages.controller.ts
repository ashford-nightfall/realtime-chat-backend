import { AuthenticationGuard, CurrentUser } from "@nestjs/authentication";
import { Body, Controller, Post, UseGuards } from "@nestjs/common";

import { ROUTES } from "../../common/constants/routes.constants.js";
import type { AuthUser } from "../auth/types/auth-user.type.js";
import { CreateMessageDto } from "./dto/messages.dto.js";
import { MessagesService } from "./messages.service.js";

@UseGuards(AuthenticationGuard)
@Controller(ROUTES.MESSAGES.BASE)
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  createMessage(@CurrentUser() user: AuthUser, @Body() createMessageDto: CreateMessageDto) {
    return this.messagesService.createMessage({
      userId: user.id,
      chatId: createMessageDto.chat_id,
      text: createMessageDto.text,
    });
  }
}
