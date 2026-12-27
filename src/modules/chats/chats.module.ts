import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { ChatParticipant } from "../../entities/chat-participant.entity.js";
import { Chat } from "../../entities/chat.entity.js";
import { User } from "../../entities/user.entity.js";
import { ChatsController } from "./chats.controller.js";
import { ChatsService } from "./chats.service.js";

@Module({
  imports: [TypeOrmModule.forFeature([Chat, User, ChatParticipant])],
  controllers: [ChatsController],
  providers: [ChatsService],
})
export class ChatsModule {}
