import { Socket } from "socket.io";
import { SpeechToTextOutput, gptMessages } from "./assets/interfaces";
import chatUtils from "./chatUtils";
import { prompts } from "./prompts";
import speechToTextUtils from "./speechToTextUtils";
import textToSpeechUtils from "./textToSpeechUtils";

class mainService {
    socket!: Socket;

    set _socket(value: Socket) {
        this.socket = value;
      }

    messagesContext: Array<gptMessages> = [
        {role: 'system', content: prompts.buddyPrompt},
    ];

    isTalkin: boolean = true;
    isReciving: boolean = false;
    actualMessage = '';
    chunkMessage = '';
    counter = 0
    isEmmiting = false;
    async reciveGptResponse(data: any){
        console.log('mainService 19', data)
        speechToTextUtils.stopRecognitionStream();
        if(data.isFinished){
            textToSpeechUtils.generateStreamAudio(this.actualMessage).then((response) => {
                this.socket.emit('buddyAudio', response[0].audioContent);
            })
            this.messagesContext.push({role: 'system', content: this.actualMessage});
            this.actualMessage = '';
            return;
        }
        this.actualMessage += data.message;

        // if(this.isReciving!){
        // speechToTextUtils.stopRecognitionStream();
        // }
        // this.isReciving = true;
        // this.counter ++;
        // this.chunkMessage += data.message;
        // if(this.counter === 3){
        //     console.log('mainService 20', this.chunkMessage)
        //     await textToSpeechUtils.generateStreamAudio(data.message).then((response) => {
        //         // console.log(response)
        //         this.socket.emit('buddyAudio', response[0].audioContent);
        //     })
        //     this.counter = 0;
        //     this.chunkMessage = '';
        // }
        //     this.chunkMessage = '';
        // if(data.isFinished){
        //     speechToTextUtils.startRecognitionStream()
        //     console.log('mainService 21', this.actualMessage)
        //     this.messagesContext.push({role: 'system', content: this.actualMessage});
        //     this.actualMessage = '';
        //     this.isReciving = false;
        //     return;
        // }
        // this.actualMessage += data.message;
    }


    chatEngine(inputData: SpeechToTextOutput){
        let sinceLastMessage = 0;
        let message = '';
        console.log(inputData.alternatives[0].transcript)
        this.isTalkin = true;
        if(inputData.isFinal){
            console.log('final')
            message += inputData.alternatives[0].transcript;
            this.isTalkin = false;
        }
        
        if(message.length > 0 && this.isTalkin!==true){
           speechToTextUtils.stopRecognitionStream();
            this.messagesContext.push({role: 'user', content: message});
            chatUtils.request({
                messages: this.messagesContext,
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