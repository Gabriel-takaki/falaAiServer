import OpenAI, { ClientOptions } from "openai";
import { GptRequest, gptMessages } from "./assets/interfaces";
import mainService from "./mainService";

require('dotenv').config();


 class chatUtils {
 public openai!: OpenAI; 
 actualContext: Array<gptMessages> = [];
 tokensUsed: number = 0;
 requestInterrupted: boolean = false;

    async initOpenAI(){
        this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY } as ClientOptions);
        console.log('OpenAI Initialized');
    }

    async request(req_data: GptRequest){
        const stream = await this.openai.chat.completions.create({
            "model": req_data.gptConfig.model,
            "messages":req_data.messages,
            "max_tokens":req_data.gptConfig.max_tokens,
            "temperature":req_data.gptConfig.temperature,
            "frequency_penalty":req_data.gptConfig.frequency_penalty,
            "presence_penalty":req_data.gptConfig.presence_penalty,
            "stream":true,
        });

        for await (const chunk of stream){
            if(chunk.choices[0].finish_reason === 'stop' ){
                mainService.reciveGptResponse({
                    message: '',
                    isFinished: true
                });
                return
               }
            if(chunk.choices[0].delta.content !== undefined){
                mainService.reciveGptResponse({message: chunk.choices[0].delta.content, isFinished: false});            
            }
        }   
    }

    async analyzeRequest(req_data: any){
        const stream = await this.openai.chat.completions.create({
            "model": req_data.gptConfig.model,
            "messages":req_data.messages,
            "max_tokens":req_data.gptConfig.max_tokens,
            "temperature":req_data.gptConfig.temperature,
            "frequency_penalty":req_data.gptConfig.frequency_penalty,
            "presence_penalty":req_data.gptConfig.presence_penalty,
            "stream":true,
        });

        for await (const chunk of stream){
            if(chunk.choices[0].finish_reason === 'stop' ){
                mainService.recieveGptAnalyze({
                    message: '',
                    isFinished: true
                });
                return
               }
            if(chunk.choices[0].delta.content !== undefined){
                mainService.recieveGptAnalyze({message: chunk.choices[0].delta.content, isFinished: false});            
            }
        }   
    }

    stopRequest(){
        this.requestInterrupted = true;
    }

    async getContext(){

    }

    async analzyText(req_data: any){
        const stream = await this.openai.chat.completions.create({
            "model": req_data.gptConfig.model,
            "messages":req_data.messages,
            "max_tokens":req_data.gptConfig.max_tokens,
            "temperature":req_data.gptConfig.temperature,
            "frequency_penalty":req_data.gptConfig.frequency_penalty,
            "presence_penalty":req_data.gptConfig.presence_penalty,
            "stream":true,
        });

        for await (const chunk of stream){
            if(chunk.choices[0].finish_reason === 'stop' ){
                mainService.reciveGptResponse({
                    message: '',
                    isFinished: true
                });
                return
               }
            if(chunk.choices[0].delta.content !== undefined){
                mainService.reciveGptResponse({message: chunk.choices[0].delta.content, isFinished: false});            
            }
        } 
    }

    async analyzePronnunciation(){

    }

}

export default new chatUtils();