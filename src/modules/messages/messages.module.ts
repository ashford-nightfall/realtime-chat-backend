import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Message } from "../../entities/message.entity.js";
import { MessagesController } from "./messages.controller.js";

@Module({ imports: [TypeOrmModule.forFeature([Message])], controllers: [MessagesController] })
export class MessagesModule {}
