import { IsUUID } from "class-validator";

export class CreateChatDto {
  @IsUUID()
  interlocutor_id: string;
}
