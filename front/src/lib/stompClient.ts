import { Client, IFrame, IMessage } from "@stomp/stompjs";
import { useAuthStore } from "@/store/authStore";

const WS_URL = import.meta.env.VITE_WS_URL ?? "ws://localhost:8080/ws";
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

let client: Client | null = null;

const pendingSubscriptions: Array<() => void> = [];
const activeSubscriptions: Map<string, () => void> = new Map();

export const getStompClient = (): Client => {
  if (client) return client;

  client = new Client({
    brokerURL: WS_URL,

    connectHeaders: {
      Authorization: `Bearer ${useAuthStore.getState().token ?? ""}`,
    },

    reconnectDelay: 3000,
    heartbeatIncoming: 4000,
    heartbeatOutgoing: 4000,

    onConnect: (_frame: IFrame) => {
      console.log("[STOMP] Подключён");
      pendingSubscriptions.forEach((cb) => cb());
      pendingSubscriptions.length = 0;
      activeSubscriptions.forEach((cb) => cb());
    },

    onDisconnect: () => {
      console.log("[STOMP] Отключён");
    },

    onStompError: (frame: IFrame) => {
      console.error("[STOMP] Ошибка:", frame.headers["message"]);
    },

    onWebSocketError: (event) => {
      console.error("[STOMP] WebSocket ошибка:", event);
    },
  });

  if (!USE_MOCK) {
    client.activate();
  }

  return client;
};

export const stompSubscribe = (
  destination: string,
  callback: (message: IMessage) => void
): (() => void) => {
  if (USE_MOCK) return () => {};

  const stomp = getStompClient();
  let unsubscribeFn: () => void = () => {};

  const doSubscribe = () => {
    const sub = stomp.subscribe(destination, callback);
    unsubscribeFn = () => {
      sub.unsubscribe();
      activeSubscriptions.delete(destination);
    };
    activeSubscriptions.set(destination, doSubscribe);
  };

  if (stomp.connected) {
    doSubscribe();
  } else {
    pendingSubscriptions.push(doSubscribe);
  }

  return () => unsubscribeFn();
};

export const stompSend = (
  destination: string,
  body: object
): void => {
  if (USE_MOCK) return;

  const stomp = getStompClient();
  if (!stomp.connected) {
    console.warn("[STOMP] Не подключён:", destination);
    return;
  }

  stomp.publish({
    destination,
    body: JSON.stringify(body),
    headers: { "content-type": "application/json" },
  });
};

export const disconnectStomp = (): void => {
  activeSubscriptions.clear();
  client?.deactivate();
  client = null;
};