
interface GptConfig {
    temperature: number;
    max_tokens: number;
    model: string;
    frequency_penalty: number;
    presence_penalty: number;
    stream: boolean;
}

export interface gptMessages {
    role: "system" | "user" | "assistant",
    content: string;
}

export interface GptRequest {
    messages : Array<gptMessages>;
    gptConfig: GptConfig;
    responseFormat: object;
    stream: boolean;
}

export interface SpeechToTextOutput{
    alternatives: Array<any>;
    isFinal: boolean;
    stability: number;
    resultEndTime: object;
    channelTag: number;
    languageCode: string;
}

