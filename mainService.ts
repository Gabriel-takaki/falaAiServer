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
        {role: 'system', content: prompts.buddyPromptLevelZero},
    ];

    messageFromBuddy = '';
    messageToSend = '';
    analyzeMessage = '';

    async init(){
        this.sendMessageToGpt()
    }

    async setBuddyPromptLevel(level: number){
        switch(level){
            case 0:
                this.messagesContext[0].content = prompts.buddyPromptLevelZero;
                break;
            case 1:
                this.messagesContext[0].content = prompts.buddyPromptLevelOne;
                break;
            case 2:
                this.messagesContext[0].content = prompts.buddyPromptLevelTwo;
                break;
        }
    }

    async setBuddyTalkTheme(theme: string){
        this.messagesContext.push({role: 'system', content: `Inicie uma conversa de forma educada e interessante sobre o seguinte tema: ${theme || 'Tema livre'}`})
    }

    async reciveGptResponse(data: any) {
        console.log('mainService 19', data);
        if (data.isFinished) {
            let message = this.messageFromBuddy
            textToSpeechUtils.generateStreamAudio(this.messageFromBuddy).then((response) => {
                // Get the audio duration
                console.log(response)
                const audioData = response[0].audioContent;
                const sampleRate = 16000; // Assuming a sample rate of 16000 Hz, you may need to adjust this based on your actual configuration
                const durationInSeconds = audioData.length / (sampleRate * 2); // Assuming 16-bit audio, hence dividing by 2
    
    
                // Emit the audio content and duration
                console.log(durationInSeconds)
                this.socket.emit('buddyAudio',  {audio: audioData, message: message } );
                this.messagesContext.push({ role: 'system', content: this.messageFromBuddy });
                this.messageFromBuddy = '';
            }).catch((err) => {
                // try to generate the audio again
                this.reciveGptResponse(data);
                console.error('Error:', err);
            });
        }
        this.messageFromBuddy += data.message;
    }

    recieveGptAnalyze(data: any){
        if (data.isFinished) {
            let jsonString = `{
                "recievedSentence": "Hi how do is you doing",
                "corrections": [
                  {
                    "index": "how do are ",
                    "explanation": "serves a grammatical function known as a "do" auxiliary verb. In English, when forming questions in the present simple tense (or when forming negatives), we often use auxiliary verbs like "do," "does," or "did"."
                  },
                  {
                    "index": "is you",
                    "explanation": "The word "is" is used to describe a state of being, while the word "are" is used to describe an action. In this case, the word "are" should be used instead of "is"."
                  }
                ],
                "correctSentence": "Hi, how are you doing"
              }`;
            console.log('mainService 19', this.analyzeMessage);
            const object = JSON.parse(JSON.stringify(this.analyzeMessage));
            this.socket.emit('gptAnalyze', this.analyzeMessage);
            this.analyzeMessage = '';
        }   
        this.analyzeMessage += data.message;
    }



    async sendMessageToGpt(){
        chatUtils.request({
            messages: this.messagesContext,
            gptConfig: {
                temperature: 0.7,
                max_tokens: 150,
                model: 'gpt-3.5-turbo-1106',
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

    chatEngine(inputData: SpeechToTextOutput) {
        if (inputData.isFinal) {
            if (inputData.alternatives[0].transcript!.length > 1) {
                console.log(inputData.alternatives[0].transcript.normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
                this.messagesContext.push({ role: 'user', content: inputData.alternatives[0].transcript });
    
                // Parallel execution of analyzeText and sendMessageToGpt
                Promise.all([
                    this.sendMessageToGpt(),
                    this.analyzeText(inputData.alternatives[0].transcript)
                ]).then(() => {
                    // Both functions executed concurrently
                }).catch(err => {
                    // Handle errors if any
                    console.error('Error:', err);
                });
            }
        }
    }
 
}

export default new mainService();


