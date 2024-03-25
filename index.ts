
import { google } from '@google-cloud/speech/build/protos/protos';
import speechToTextUtils from './speechToTextUtils';
import textToSpeechUtils from './textToSpeechUtils';
import chatUtils from './chatUtils';
import mainService from './mainService';

const server = require('http').createServer();
const io = require('socket.io')(server, {
    cors: {
        origin: "*",
    }
});

io.on('connection', (socket: any) => {
    console.log('a user connected');
	speechToTextUtils._socket = socket;
    mainService._socket = socket;

    socket.on('initSettings', (request: any) => {
        console.log('initSettings')
        textToSpeechUtils.voiceGender = request.voiceGender;
        mainService.setBuddyPromptLevel(request.level);
        mainService.setBuddyTalkTheme(request.conversationTheme);
    })

    socket.on('startGoogleCloudStream', (request: any ) => {
		speechToTextUtils._request = request;
		console.log('Starting Google Cloud Transcription');
		speechToTextUtils.startRecognitionStream();
        textToSpeechUtils.initialize();
        chatUtils.initOpenAI();
        mainService.init();
	});

    socket.on('binaryData', (data: any) => {
        speechToTextUtils.receiveData(data);
    })

   
})        

server.listen(5000, () => {
    console.log('listening on *:5000');
})