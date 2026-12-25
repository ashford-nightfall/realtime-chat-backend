import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Chat } from "../../entities/chat.entity.js";
import { ChatsController } from "./chats.controller.js";

@Module({ imports: [TypeOrmModule.forFeature([Chat])], controllers: [ChatsController] })
export class ChatsModule {}
