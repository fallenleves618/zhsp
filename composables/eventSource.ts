// chat对话
import { fetchEventSource, type EventSourceMessage } from "@microsoft/fetch-event-source";
import { baseUrls } from "./axiosInstance";
interface EventSourceOptions {
  body: FormData,
  signal?: AbortSignal,
  onOpen?: (response: Response) => void,
  onMessage: (event: EventSourceMessage) => void,
  onClose?: () => void,
  onError?:(error: any) => void
}


export const ChatStart = (chatType: 'chat' | 'query', options:EventSourceOptions) => {
  const url = baseUrls.backEndUrl + '/case/chat/' + chatType
  const {
    body,
    signal,
    onOpen,
    onMessage,
    onClose,
    onError
  } = options;

  fetchEventSource(url, {
    method: 'POST',
    headers: {
      Authorization: sessionStorage.getItem("token") ?? '',
      accept: "*/*",
    },
    openWhenHidden: true,
    signal,
    body: body? JSON.stringify(body): undefined,
    onopen: async (response) => {
      onOpen?.(response)
    },
    onmessage: (event) => {
      onMessage?.(event)
    },
    onerror: (error) => {
      onError?.(error) 
    },
    onclose: () => {
      onClose?.()
    }
  })
}