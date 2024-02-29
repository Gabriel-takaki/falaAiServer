import OpenAI, { ClientOptions } from "openai";
import dotenv from "dotenv";
import { GptRequest, gptMessages } from "./assets/interfaces";

require('dotenv').config();


class chatUtils {
 openai!: OpenAI; 
 actualContext: Array<gptMessages> = [];
 tokensUsed: number = 0;

    async initOpenAI(){
        this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY } as ClientOptions);
        console.log('OpenAI Initialized');
    }

    async request(req_data: GptRequest){

        let message = ''

        console.log(req_data)
        const response = await this.openai.chat.completions.create({
            "model": req_data.gptConfig.model,
            "messages":req_data.messages,
            "max_tokens":req_data.gptConfig.max_tokens,
            "temperature":req_data.gptConfig.temperature,
            "frequency_penalty":req_data.gptConfig.frequency_penalty,
            "presence_penalty":req_data.gptConfig.presence_penalty,
            "stream":true,
        });

        for await (const chunk of response){
            console.log(chunk)
            console.log(chunk.choices[0].delta);
            if(chunk.choices[0].delta.content?.length){
                message += chunk.choices[0].delta.content;
            }
            if(chunk.choices[0].finish_reason === 'stop' ){
                console.log('Stream Ended');
                break;
            }
            // message += chunk.choices[0];
        }   
        // if (req_data.stream){
    
        // }
    }

    async getContext(){

    }

    async analzyText(){

    }

    async analyzePronnunciation(){

    }

}

export default new chatUtils();
