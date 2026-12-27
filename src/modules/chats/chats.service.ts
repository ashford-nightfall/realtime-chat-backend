import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";

import { ChatParticipant } from "../../entities/chat-participant.entity.js";
import { Chat } from "../../entities/chat.entity.js";
import { User } from "../../entities/user.entity.js";
import { CreateChatArgs } from "./types/chats.type.js";

@Injectable()
export class ChatsService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Chat)
    private readonly chatRepository: Repository<Chat>,
    @InjectRepository(ChatParticipant)
    private readonly chatParticipantRepository: Repository<ChatParticipant>,
  ) {}

  async createChat(args: CreateChatArgs) {
    const { chatCreatorId, interlocutorId } = args;

    // Check that the creator is not creating a chat with themselves
    if (chatCreatorId === interlocutorId) {
      throw new BadRequestException("You cannot create a chat with yourself");
    }

    // Check that the chat creator exists
    const userChatCreator = await this.userRepository.findOneBy({ id: chatCreatorId });

    if (!userChatCreator) {
      throw new UnauthorizedException("Creator not found");
    }

    // Check that the interlocutor exists
    const userInterlocutor = await this.userRepository.findOneBy({ id: interlocutorId });

    if (!userInterlocutor) {
      throw new NotFoundException("Interlocutor not found");
    }

    // Check whether a chat between the creator and the interlocutor already exists
    const chatExists = await this.chatParticipantRepository
      .createQueryBuilder("chatParticipant")
      .select("chatParticipant.chat_id", "chatId")
      .addSelect("COUNT(chatParticipant.chat_id)")
      .where({ userId: In([chatCreatorId, interlocutorId]) })
      .groupBy("chatParticipant.chat_id")
      .having("COUNT(chatParticipant.chat_id) > :num", { num: 1 })
      .getRawMany();

    if (chatExists.length) {
      throw new ConflictException("A chat between these users already exists");
    }

    // TODO: Move chat and participant creation into a DB transaction
    const createdChat = await this.chatRepository.save({});

    await this.chatParticipantRepository.save([
      { userId: chatCreatorId, chatId: createdChat.id },
      { userId: interlocutorId, chatId: createdChat.id },
    ]);

    return createdChat;
  }
}
