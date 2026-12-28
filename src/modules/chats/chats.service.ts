import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";

import { ChatParticipant } from "../../entities/chat-participant.entity.js";
import { Chat } from "../../entities/chat.entity.js";
import { User } from "../../entities/user.entity.js";
import { CHATS_STATUS } from "./constants/chats.constants.js";
import type {
  UpdateChatArchiveStatusArgs,
  CreateChatArgs,
  ChatResponseDto,
} from "./types/chats.type.js";

@Injectable()
export class ChatsService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Chat)
    private readonly chatRepository: Repository<Chat>,
    @InjectRepository(ChatParticipant)
    private readonly chatParticipantRepository: Repository<ChatParticipant>,
    private dataSource: DataSource,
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
      .createQueryBuilder("chatCreator")
      .innerJoin(ChatParticipant, "interlocutor", "interlocutor.chatId = chatCreator.chatId")
      .where("chatCreator.userId = :chatCreatorId", { chatCreatorId })
      .andWhere("interlocutor.userId = :interlocutorId", { interlocutorId })
      .getExists();

    if (chatExists) {
      throw new ConflictException("A chat between these users already exists");
    }

    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const chat = this.chatRepository.create({});

      const createdChat = await queryRunner.manager.save(chat);

      const chatParticipants = this.chatParticipantRepository.create([
        { userId: chatCreatorId, chatId: createdChat.id },
        { userId: interlocutorId, chatId: createdChat.id },
      ]);

      await queryRunner.manager.save(chatParticipants);

      await queryRunner.commitTransaction();

      return createdChat;
    } catch {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException("Internal server error");
    } finally {
      await queryRunner.release();
    }
  }

  async getChats(userId: string): Promise<ChatResponseDto[]> {
    // Check that the user exists
    const user = await this.userRepository.findOneBy({ id: userId });

    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    const participants = await this.chatParticipantRepository.find({
      where: { userId },
      relations: { chat: true },
    });

    return participants.map(({ chat, archivedAt }) => ({
      ...chat,
      status: archivedAt ? CHATS_STATUS.ARCHIVED : CHATS_STATUS.ACTIVE,
    }));
  }

  async archiveChat(args: UpdateChatArchiveStatusArgs) {
    const { chatId, userId } = args;

    // Check that the user exists
    const user = await this.userRepository.findOneBy({ id: userId });

    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    // Check that the chat exists
    const chat = await this.chatRepository.findOneBy({ id: chatId });

    if (!chat) {
      throw new NotFoundException("Chat not found");
    }

    // Check that the user participates the chat
    const chatParticipant = await this.chatParticipantRepository.findOne({
      where: { chatId, userId },
    });

    if (!chatParticipant) {
      throw new NotFoundException("Chat participant not found");
    }

    // Check the chat is active for that user
    if (chatParticipant.archivedAt) {
      throw new ConflictException("Chat participant is already archived");
    }

    chatParticipant.archivedAt = new Date();

    const updatedChatParticipant = await this.chatParticipantRepository.save(chatParticipant);

    return updatedChatParticipant;
  }

  async restoreChat(args: UpdateChatArchiveStatusArgs) {
    const { chatId, userId } = args;

    // Check that the user exists
    const user = await this.userRepository.findOneBy({ id: userId });

    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    // Check that the chat exists
    const chat = await this.chatRepository.findOneBy({ id: chatId });

    if (!chat) {
      throw new NotFoundException("Chat not found");
    }

    // Check that the user participates the chat
    const chatParticipant = await this.chatParticipantRepository.findOne({
      where: { chatId, userId },
    });

    if (!chatParticipant) {
      throw new NotFoundException("Chat participant not found");
    }

    // Check the chat is archived for that user
    if (!chatParticipant.archivedAt) {
      throw new ConflictException("Chat participant is already active");
    }

    chatParticipant.archivedAt = null;

    const updatedChatParticipant = await this.chatParticipantRepository.save(chatParticipant);

    return updatedChatParticipant;
  }
}
