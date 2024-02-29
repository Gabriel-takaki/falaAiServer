import { SpeechToTextOutput, gptMessages } from "./assets/interfaces";
import chatUtils from "./chatUtils";

class mainService {

    messagesContext: Array<gptMessages> = [];

    chatEngine(inputData: SpeechToTextOutput){
        let sinceLastMessage = 0;
        let message = '';
        if (inputData.isFinal){
            message = inputData.alternatives[0].transcript;
            
        }

        console.log(message);

        if(message.length){
            chatUtils.request({
                messages: [{role: 'system', content: 'you are a english teacher who im practicing my talks skills continue the converstation with class and gently'}, {role: 'user', content: message}],
                gptConfig: {
                    temperature: 0.7,
                    max_tokens: 150,
                    model: 'gpt-3.5-turbo',
                    frequency_penalty: 0,
                    presence_penalty: 0,
                    stream: false
                },
                responseFormat: {},
                stream: false
            })
        }

        message = '';

    }
 
}

export default new mainService();