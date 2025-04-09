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
  const commomBase = "/procuration/api/case";
  const ChatStart = (
    chatType: "ask" | "query",
    options: EventSourceOptions
  ) => {
    const url = runtime.public.backEndUrl + `${commomBase}/chat/` + chatType;
    const { body, signal, onOpen, onMessage, onClose, onError } = options;

    if (!(body instanceof FormData)) {
      throw new Error("请求体必须是 FormData 类型");
    }
    fetchEventSource(url, {
      method: "POST",
      headers: {
        Authorization: sessionStorage.getItem("token") ?? "",
        accept: "text/event-stream",
      },
      openWhenHidden: true,
      signal,
      body: body,
      onopen: async (response) => {
        if (response.status >= 400) {
          throw new Error(`Server error:${response.status}`);
        }
        const contentType = response.headers.get("content-type");
        if (!contentType?.includes(`text/event-stream`)) {
          throw new Error("Invalid content-type,expected text/event-stream");
        }
        onOpen?.(response);
      },
      onmessage: (event) => {
        // console.log("这个是消息", JSON.parse(event.data));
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
