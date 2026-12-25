# Buddy · Voice and grammar feedback

[Português](README.md) · [Angular client](https://github.com/Gabriel-takaki/buddyClient/blob/main/README.en.md)

A learner says “Yesterday I go to the park.” The assistant can ask “What did you see there?” while the interface explains why “went” would work better. Separating these responses keeps a grammar review from having to wait for speech synthesis.

## Follow a turn

- The [transcriber](speechToTextUtils.ts) streams microphone frames from Socket.IO to Google Cloud.
- The [orchestrator](mainService.ts) waits for a final transcript. Intermediate results do not start new replies.
- The [two language requests](chatUtils.ts) run independently. The dialogue receives conversation history. The review only needs the current sentence.
- The [speech service](textToSpeechUtils.ts) synthesizes the reply. The client receives the audio through `buddyAudio` and a separate correction through `gptAnalyze`.

## Run the tests without API keys

~~~sh
npm ci --ignore-scripts
npm test
~~~

On Node.js 24 this compiles TypeScript and runs [three tests](test/conversation.test.cjs) using simulated services. The third deliberately holds speech synthesis open to check that feedback can reach the client first.

## Scope

This 2024 prototype assumes one local session. It shares state across connections and logs transcripts. Use synthetic inputs in an isolated environment. Before any public use it would need per-session state, access controls, usage limits and revised handling of voice data.

For live testing, review the model names in `mainService.ts`, configure `OPENAI_API_KEY` in the server environment and set up Google Cloud credentials outside the repository. After compilation, `npm start` listens on port 5000. Real calls send data to external providers and may incur charges.
