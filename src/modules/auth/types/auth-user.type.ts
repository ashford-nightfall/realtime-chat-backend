import { User } from "../../../entities/user.entity.js";

export type AuthUser = Pick<User, "id" | "email">;
