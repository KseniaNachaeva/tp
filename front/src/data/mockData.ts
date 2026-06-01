import { User, Message, Chat, CallRecord } from "@/types/messenger";

export const mockUsers: User[] = [
  { id: "1", username: "ivanov", displayName: "Иван Иванов", status: "online" },
  { id: "2", username: "petrova", displayName: "Анна Петрова", status: "online" },
  { id: "3", username: "sidorov", displayName: "Дмитрий Сидоров", status: "away", lastSeen: "5 мин назад" },
  { id: "4", username: "kozlova", displayName: "Елена Козлова", status: "offline", lastSeen: "2 часа назад" },
  { id: "5", username: "morozov", displayName: "Алексей Морозов", status: "online" },
  { id: "6", username: "volkova", displayName: "Мария Волкова", status: "offline", lastSeen: "вчера" },
];

export const currentUser: User = {
  id: "0",
  username: "operator",
  displayName: "Оператор",
  status: "online",
};

export const mockMessages: Record<string, Message[]> = {
  "chat-1": [
    { id: "m1", chatId: "chat-1", senderId: "1", content: "Протокол обновлён. Проверь конфигурацию шлюза.", timestamp: "10:32", type: "text", read: true, status: "read" },
    { id: "m2", chatId: "chat-1", senderId: "0", content: "Принято. Проверяю сейчас.", timestamp: "10:33", type: "text", read: true, status: "read" },
    { id: "m3", chatId: "chat-1", senderId: "1", content: "Также обрати внимание на порт 8443 — там новый сертификат.", timestamp: "10:35", type: "text", read: true, status: "read" },
    { id: "m4", chatId: "chat-1", senderId: "0", content: "Сертификат обновлён. Всё работает.", timestamp: "10:40", type: "text", read: true, status: "read" },
    { id: "m5", chatId: "chat-1", senderId: "1", content: "Отлично. Отправляю отчёт.", timestamp: "10:41", type: "text", read: true, status: "read" },
    { id: "m6", chatId: "chat-1", senderId: "1", content: "report_gateway_v2.pdf", timestamp: "10:42", type: "file", fileName: "report_gateway_v2.pdf", fileSize: "2.4 MB", read: false, status: "delivered" },
  ],
  "chat-2": [
    { id: "m7", chatId: "chat-2", senderId: "2", content: "Ключи шифрования обновлены для всех узлов.", timestamp: "09:15", type: "text", read: true, status: "read" },
    { id: "m8", chatId: "chat-2", senderId: "0", content: "Подтверждаю получение. Распределяю по секторам.", timestamp: "09:20", type: "text", read: true, status: "read" },
  ],
  "chat-3": [
    { id: "m9", chatId: "chat-3", senderId: "3", content: "Сервер мониторинга перезагружен.", timestamp: "Вчера", type: "text", read: true, status: "read" },
    { id: "m10", chatId: "chat-3", senderId: "0", content: "Спасибо. Логи сохранены?", timestamp: "Вчера", type: "text", read: true, status: "delivered" },
    { id: "m11", chatId: "chat-3", senderId: "3", content: "Да, всё в архиве.", timestamp: "Вчера", type: "text", read: true, status: "sent" },
  ],
  "chat-group-1": [
    { id: "m12", chatId: "chat-group-1", senderId: "system", content: "Комната создана", timestamp: "08:00", type: "system", read: true },
    { id: "m13", chatId: "chat-group-1", senderId: "5", content: "Всем доброе утро. Начинаем проверку периметра.", timestamp: "08:05", type: "text", read: true, status: "read" },
    { id: "m14", chatId: "chat-group-1", senderId: "2", content: "Сектор A — чисто.", timestamp: "08:12", type: "text", read: true, status: "read" },
    { id: "m15", chatId: "chat-group-1", senderId: "1", content: "Сектор B — обнаружена аномалия в трафике.", timestamp: "08:15", type: "text", read: false, status: "delivered" },
  ],
};

export const mockCalls: CallRecord[] = [
  { id: "c1", participantId: "1", direction: "incoming", status: "answered", timestamp: "10:45", duration: "8:23", callType: "audio" },
  { id: "c2", participantId: "2", direction: "outgoing", status: "answered", timestamp: "09:30", duration: "3:15", callType: "video" },
  { id: "c3", participantId: "3", direction: "incoming", status: "missed", timestamp: "Вчера", callType: "audio" },
  { id: "c4", participantId: "1", direction: "outgoing", status: "answered", timestamp: "Вчера", duration: "12:07", callType: "audio" },
  { id: "c5", participantId: "4", direction: "incoming", status: "missed", timestamp: "Вчера", callType: "video" },
  { id: "c6", participantId: "5", direction: "outgoing", status: "declined", timestamp: "2 дня назад", callType: "audio" },
  { id: "c7", participantId: "2", direction: "incoming", status: "answered", timestamp: "2 дня назад", duration: "5:44", callType: "video" },
  { id: "c8", participantId: "6", direction: "outgoing", status: "answered", timestamp: "3 дня назад", duration: "1:02", callType: "audio" },
];

export const mockChats: Chat[] = [
  {
    id: "chat-1", type: "direct", name: "Иван Иванов", participants: ["0", "1"], unreadCount: 1,
    lastMessage: mockMessages["chat-1"][5],
  },
  {
    id: "chat-2", type: "direct", name: "Анна Петрова", participants: ["0", "2"], unreadCount: 0,
    lastMessage: mockMessages["chat-2"][1],
  },
  {
    id: "chat-3", type: "direct", name: "Дмитрий Сидоров", participants: ["0", "3"], unreadCount: 0,
    lastMessage: mockMessages["chat-3"][2],
  },
  {
    id: "chat-group-1", type: "group", name: "Безопасность периметра", participants: ["0", "1", "2", "5"], unreadCount: 1,
    lastMessage: mockMessages["chat-group-1"][3],
  },
];
