const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const ts = require('typescript');
const code = ts.transpileModule(fs.readFileSync('lib/chat-stream.ts','utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
function client(text, statuses=[200]) {
  let calls=0, refreshed=0;
  const authorization = [];
  const exports={};
  const bytes=new TextEncoder().encode(text);
  vm.runInNewContext(code,{exports, process:{env:{}}, require:()=>({API_BASE_URL:'https://test.invalid'}),
    TextDecoder,
    fetch:async(_url, options)=>{
      authorization.push(options.headers.Authorization);
      const status=statuses[Math.min(calls++,statuses.length-1)];
      return new Response(new ReadableStream({start(controller){for(const byte of bytes) controller.enqueue(Uint8Array.of(byte));controller.close()}}),{status});
    },
  });
  const getToken = async forceRefresh => {
    if (!forceRefresh) return 'original';
    refreshed++;
    return 'new';
  };
  return {read:exports.readChatStream, calls:()=>calls, refreshed:()=>refreshed, getToken, authorization};
}
test('preserves Unicode, whitespace, multiline tokens and metadata across byte boundaries',async()=>{
 const source={type:'sources',citations:[{chunk_id:'1',document_name:'paper.txt',content_preview:'original text'}]};
 const expected=[{type:'session',session_id:'abc'},source,{type:'token',content:' Hello\n世界\n\n'},{type:'done'}];
 const c=client(expected.map(e=>'data: '+JSON.stringify(e)+'\r\n\r\n').join(''));
 const events=[];await c.read({},e=>events.push(e));assert.equal(JSON.stringify(events),JSON.stringify(expected));
});
test('rejects truncated streams instead of claiming completion',async()=>{await assert.rejects(client('data: {"type":"token","content":"partial"}\n\n').read({},()=>{}),/connection ended/)});
test('surfaces server errors',async()=>{await assert.rejects(client('data: {"type":"error","message":"failed"}\n\n').read({},()=>{}),/failed/)});
test('refreshes expired authentication once', async () => {
  const c = client('data: {"type":"done"}\n\n', [401, 200]);
  await c.read({}, () => {}, { getToken: c.getToken });
  assert.equal(c.calls(), 2);
  assert.equal(c.refreshed(), 1);
  assert.deepEqual(c.authorization, ['Bearer original', 'Bearer new']);
});

function hostedClient(response) {
  const stream = {};
  vm.runInNewContext(code, {
    exports: stream, process:{env:{}}, require: () => ({ API_BASE_URL: 'https://test.invalid' }), TextDecoder,
  });
  const hosted = {};
  const script = ts.transpileModule(fs.readFileSync('lib/hosted.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  vm.runInNewContext(script, {
    exports: hosted, process:{env:{}},
    require: name => name === './chat-stream' ? stream : { API_BASE_URL: 'https://test.invalid' },
    fetch: async (_url, options) => {
      assert.equal(options.headers.Accept, 'text/event-stream');
      return response;
    },
  });
  return hosted.hostedAnswer;
}

test('hosted answers deliver progress before the final reply and support older JSON servers', async () => {
  const reply = { answer: '9 am. [Source 1]', answered: true, sources: [] };
  let writer;
  const body = new ReadableStream({ start(controller) { writer = controller; } });
  const read = hostedClient(new Response(body, { headers: { 'Content-Type': 'text/event-stream' } }));
  let progress;
  const reachedProgress = new Promise(resolve => { progress = resolve; });
  const pending = read('/chat', {}, new AbortController().signal, progress);
  const emit = event => writer.enqueue(new TextEncoder().encode('data: ' + JSON.stringify(event) + '\n\n'));
  emit({ type: 'progress', stage: 'writing' });
  assert.equal(await reachedProgress, 'writing');
  emit({ type: 'reply', reply });
  writer.close();
  assert.equal(JSON.stringify(await pending), JSON.stringify(reply));

  const legacy = hostedClient(Response.json(reply));
  assert.deepEqual(await legacy('/chat', {}, new AbortController().signal, () => {}), reply);
});

test('hosted stream errors preserve the expired-session code', async () => {
  const error = { type: 'error', message: 'Expired.', error_code: 'HOSTED_SESSION_EXPIRED' };
  const body = 'data: ' + JSON.stringify(error) + '\n\n';
  const read = hostedClient(new Response(body, { headers: { 'Content-Type': 'text/event-stream' } }));
  await assert.rejects(read('/chat', {}, new AbortController().signal, () => {}), {
    message: 'Expired.', code: 'HOSTED_SESSION_EXPIRED',
  });
});
