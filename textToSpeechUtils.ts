// const textToSpeech = require('@google-cloud/text-to-speech');
const textToSpeech = require('@google-cloud/text-to-speech');

class textToSpeechUtils {
    client: any = null
    voiceGender = 'MALE'

    initialize(){
        if(!this.client){
            this.client = new textToSpeech.TextToSpeechClient();
            if(this.client){
                console.log('TextToSpeechClient Initialized')
            }
        }
    }

   async generateStreamAudio(text: string): Promise<any>{
    console.log("Recebido texto para traduzir em audio")
        const request = {
            input: {text: text},
            // Select the language and SSML voice gender (optional)
            voice: {languageCode: 'en-US', ssmlGender: this.voiceGender , name: 'en-US-Casual-K'},
            // select the type of audio encoding
            audioConfig: {audioEncoding: 'MP3', sampleRateHertz: 16000},
          };
        

        try {
            const response = await this.client.synthesizeSpeech(request);
            return response
        }
        catch(err){
            console.error('ERROR:', err);
            return err
        }

        // const response = await this.client!.synthesizeSpeech(request);
    }
}

export default new textToSpeechUtils();