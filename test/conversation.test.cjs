const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const chat = require('../dist/chatUtils').default;
const conversation = require('../dist/mainService').default;
const speech = require('../dist/textToSpeechUtils').default;

const opening = conversation.messagesContext[0];
beforeEach(() => {
  conversation.messagesContext = [{ ...opening }];
  conversation.messageFromBuddy = '';
  conversation.analyzeMessage = '';
});

function transcript(text, isFinal) {
  return { isFinal, alternatives: [{ transcript: text }] };
}

test('partial transcripts do not trigger requests', (t) => {
  const reply = t.mock.method(chat, 'request', async () => {});
  const review = t.mock.method(chat, 'analyzeRequest', async () => {});
  conversation.chatEngine(transcript('Yesterday I', false));
  assert.equal(reply.mock.callCount(), 0);
  assert.equal(review.mock.callCount(), 0);
  assert.equal(conversation.messagesContext.length, 1);
});

test('one final turn starts both a contextual reply and a separate review', (t) => {
  const reply = t.mock.method(chat, 'request', async () => {});
  const review = t.mock.method(chat, 'analyzeRequest', async () => {});
  const text = 'Yesterday I go to the park.';
  conversation.chatEngine(transcript(text, true));
  assert.equal(reply.mock.callCount(), 1);
  assert.equal(review.mock.callCount(), 1);
  const [dialog] = reply.mock.calls[0].arguments;
  const [grammar] = review.mock.calls[0].arguments;
  assert.deepEqual(dialog.messages.at(-1), { role: 'user', content: text });
  assert.ok(grammar.messages.at(-1).content.includes(text));
  assert.notEqual(dialog.messages[0].content, grammar.messages[0].content);
});

test('feedback can reach the browser while speech synthesis is pending', async (t) => {
  const events = [];
  conversation._socket = { emit: (name, body) => events.push({ name, body }) };
  const audio = Buffer.from([0, 1, 2]);
  let finishSpeech;
  const pending = new Promise(resolve => { finishSpeech = resolve; });
  t.mock.method(speech, 'generateStreamAudio', () => pending);
  t.mock.method(console, 'log', () => {});

  const reply = 'What did you see?';
  const review = {
    recievedSentence: 'Yesterday I go to the park.',
    corrections: [{ index: 'go', explanation: 'Use went for the past.' }],
    correctSentence: 'Yesterday I went to the park.'
  };
  await conversation.reciveGptResponse({ message: reply, isFinished: false });
  await conversation.reciveGptResponse({ message: '', isFinished: true });
  conversation.recieveGptAnalyze({ message: JSON.stringify(review), isFinished: false });
  conversation.recieveGptAnalyze({ message: '', isFinished: true });
  assert.deepEqual(events.map(e => e.name), ['gptAnalyze']);
  assert.deepEqual(JSON.parse(events[0].body), review);

  finishSpeech([{ audioContent: audio }]);
  await pending;
  assert.deepEqual(events[1], { name: 'buddyAudio', body: { audio, message: reply } });
});
