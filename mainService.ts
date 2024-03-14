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

    messageFromBuddy = '';
    messageToSend = '';
    analyzeMessage = '';

    async reciveGptResponse(data: any) {
        console.log('mainService 19', data);
        if (data.isFinished) {
            textToSpeechUtils.generateStreamAudio(this.messageFromBuddy).then((response) => {
                // Get the audio duration
                console.log(response)
                const audioData = response[0].audioContent;
                const sampleRate = 16000; // Assuming a sample rate of 16000 Hz, you may need to adjust this based on your actual configuration
                const durationInSeconds = audioData.length / (sampleRate * 2); // Assuming 16-bit audio, hence dividing by 2
    
    
                // Emit the audio content and duration
                console.log(durationInSeconds)
                this.socket.emit('buddyAudio',  {audio: audioData, message: this.messageFromBuddy } );
            });
            this.messagesContext.push({ role: 'system', content: this.messageFromBuddy });
            this.messageFromBuddy = '';
            return;
        }
        this.messageFromBuddy += data.message;
    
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

    recieveGptAnalyze(data: any){
        if (data.isFinished) {
            console.log('mainService 19', this.analyzeMessage);
            this.socket.emit('gptAnalyze', {message: this.analyzeMessage});
        }   
        this.analyzeMessage += data.message;
    }



    async sendMessageToGpt(){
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

    analyzeText(data: string){
        const contextMessage: Array<gptMessages>  = [{"role": "system", "content": prompts.syntaxAnalyzer}, {"role": "user", "content": `Análise essa seguinte sentença = "${data}"`}]
        chatUtils.analyzeRequest({
            messages: contextMessage,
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

    chatEngine(inputData: SpeechToTextOutput){
        if(inputData.isFinal){
            console.log(inputData.alternatives[0].transcript)
            this.messagesContext.push({role: 'user', content: inputData.alternatives[0].transcript});
            this.sendMessageToGpt()
            this.analyzeText(inputData.alternatives[0].transcript)
        }
        // let sinceLastMessage = 0;
        // let message = '';
        // console.log(inputData.alternatives[0].transcript)
        // this.isTalkin = true;
        // if(inputData.isFinal){
        //     console.log('final')
        //     message += inputData.alternatives[0].transcript;
        //     this.isTalkin = false;
        // }
        
        // if(message.length > 0 && this.isTalkin!==true){
        //    speechToTextUtils.stopRecognitionStream();
        //     this.messagesContext.push({role: 'user', content: message});
        //     chatUtils.request({
        //         messages: this.messagesContext,
        //         gptConfig: {
        //             temperature: 0.7,
        //             max_tokens: 150,
        //             model: 'gpt-3.5-turbo',
        //             frequency_penalty: 0,
        //             presence_penalty: 0,
        //             stream: false
        //         },
        //         responseFormat: {},
        //         stream: false
        //     })
        // }

        // message = '';

    }
 
}

export default new mainService();