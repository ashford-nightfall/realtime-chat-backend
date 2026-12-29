import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { ChatParticipant } from "../../entities/chat-participant.entity.js";
import { Message } from "../../entities/message.entity.js";
import { User } from "../../entities/user.entity.js";
import { MessagesController } from "./messages.controller.js";
import { MessagesService } from "./messages.service.js";

@Module({
  imports: [TypeOrmModule.forFeature([Message, User, ChatParticipant, Message])],
  controllers: [MessagesController],
  providers: [MessagesService],
})
export class MessagesModule {}
