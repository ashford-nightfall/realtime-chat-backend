export const ROUTES = {
  AUTH: {
    BASE: "auth",
    REGISTER: "register",
    LOGIN: "login",
  },
  CHATS: { BASE: "chats", ARCHIVE: ":id/archive", RESTORE: ":id/restore" },
  MESSAGES: { BASE: "messages" },
} as const;
