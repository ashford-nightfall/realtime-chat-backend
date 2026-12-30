import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { ChatParticipant } from "../../entities/chat-participant.entity.js";
import { Message } from "../../entities/message.entity.js";
import { User } from "../../entities/user.entity.js";
import { CreateMessageArgs, UpdateMessageArgs } from "./types/messages.type.js";

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
    @InjectRepository(ChatParticipant)
    private readonly chatParticipantRepository: Repository<ChatParticipant>,
  ) {}

  async createMessage(args: CreateMessageArgs) {
    const { userId, chatId, text } = args;

    // Check that the user exists
    const user = await this.userRepository.findOneBy({ id: userId });

    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    // Check that the user participates in the chat
    const chat = await this.chatParticipantRepository.findOne({
      where: { userId, chatId },
    });

    if (!chat) {
      throw new NotFoundException("Chat not found");
    }

    // Check that the chat is active for the sender
    if (chat.archivedAt) {
      throw new ConflictException("Cannot send a message to an archived chat");
    }

    return await this.messageRepository.save({
      text,
      chatId,
      userId,
      read: false,
    });
  }

  async updateMessage(_args: UpdateMessageArgs) {
    return "Message updated";
  }
}
