export interface ChatContext{
    prompt:string,
    messages:Message[],
    eventSoure:null,
    historyRecord:Message[],
}

export interface Message{
    text:string,
    type:number
}
