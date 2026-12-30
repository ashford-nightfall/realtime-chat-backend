import { AuthenticationGuard, CurrentUser } from "@nestjs/authentication";
import { Body, Controller, Param, Post, Put, UseGuards } from "@nestjs/common";

import { ROUTES } from "../../common/constants/routes.constants.js";
import type { AuthUser } from "../auth/types/auth-user.type.js";
import { CreateMessageDto, UpdateMessageDto } from "./dto/messages.dto.js";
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

  @Put(ROUTES.MESSAGES.BY_ID)
  updateMessage(
    @CurrentUser() user: AuthUser,
    @Body() updateMessageDto: UpdateMessageDto,
    @Param("id") id: string,
  ) {
    return this.messagesService.updateMessage({
      userId: user.id,
      messageId: id,
      text: updateMessageDto.text,
    });
  }
}
