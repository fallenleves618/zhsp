// chat对话
import { useRuntimeConfig } from "#app";
import {
  fetchEventSource,
  type EventSourceMessage,
} from "@microsoft/fetch-event-source";
interface EventSourceOptions {
  body: FormData;
  signal?: AbortSignal;
  onOpen?: (response: Response) => void;
  onMessage: (event: EventSourceMessage) => void;
  onClose?: () => void;
  onError?: (error: any) => void;
}

export const useEventSource = () => {
  const runtime = useRuntimeConfig();
  const ChatStart = (
    chatType: "ask" | "query",
    options: EventSourceOptions
  ) => {
    const url = runtime.public.backEndUrl + "/case/chat/" + chatType;
    const { body, signal, onOpen, onMessage, onClose, onError } = options;

    fetchEventSource(url, {
      method: "POST",
      headers: {
        Authorization: sessionStorage.getItem("token") ?? "",
        accept: "*/*",
      },
      openWhenHidden: true,
      signal,
      body: body ? JSON.stringify(body) : undefined,
      onopen: async (response) => {
        onOpen?.(response);
      },
      onmessage: (event) => {
        onMessage?.(event);
      },
      onerror: (error) => {
        onError?.(error);
      },
      onclose: () => {
        onClose?.();
      },
    });
  };

  return {
    ChatStart,
  };
};
