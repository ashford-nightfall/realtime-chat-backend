import { Chat } from "../../../entities/chat.entity.js";
import { CHATS_STATUS } from "../constants/chats.constants.js";

export type CreateChatArgs = { chatCreatorId: string; interlocutorId: string };

export type UpdateChatArchiveStatusArgs = { userId: string; chatId: string };

type ChatStatus = (typeof CHATS_STATUS)[keyof typeof CHATS_STATUS];

export type ChatResponseDto = Chat & {
  status: ChatStatus;
};
