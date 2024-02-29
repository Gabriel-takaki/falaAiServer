
import { google } from '@google-cloud/speech/build/protos/protos';
import speechToTextUtils from './speechToTextUtils';
import chatUtils from './chatUtils';


const server = require('http').createServer();
const io = require('socket.io')(server, {
    cors: {
        origin: "*",
    }
});

io.on('connection', (socket: any) => {
    console.log('a user connected');
	speechToTextUtils._socket = socket;
    socket.on('startGoogleCloudStream', (request: any ) => {
		speechToTextUtils._request = request;
		console.log('Starting Google Cloud Transcription');
		speechToTextUtils.startRecognitionStream();
        chatUtils.initOpenAI();
	});

    socket.on('binaryData', (data: any) => {
        speechToTextUtils.receiveData(data);
    })
})        

server.listen(5000, () => {
    console.log('listening on *:5000');
})