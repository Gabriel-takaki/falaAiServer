// const textToSpeech = require('@google-cloud/text-to-speech');
const textToSpeech = require('@google-cloud/text-to-speech');

class textToSpeechUtils {
    client: any = null

    initialize(){
        if(!this.client){
            this.client = new textToSpeech.TextToSpeechClient();
            if(this.client){
                console.log('TextToSpeechClient Initialized')
            }
        }
    }

   async generateStreamAudio(text: string){
        const request = {
            input: {text: text},
            // Select the language and SSML voice gender (optional)
            voice: {languageCode: 'en-US', ssmlGender: 'NEUTRAL'},
            // select the type of audio encoding
            audioConfig: {audioEncoding: 'MP3', sampleRateHertz: 16000},
          };
        
        const response = await this.client!.synthesizeSpeech(request);
        return response;
    }
}

export default new textToSpeechUtils();