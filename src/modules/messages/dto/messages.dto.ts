import { IsNotEmpty, IsString, IsUUID } from "class-validator";

export class CreateMessageDto {
  @IsString()
  @IsNotEmpty()
  text: string;

  @IsUUID()
  chat_id: string;
}

export class UpdateMessageDto {
  @IsString()
  @IsNotEmpty()
  text: string;
}
