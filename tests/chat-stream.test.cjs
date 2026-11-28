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
  vm.runInNewContext(code,{exports, require:()=>({API_BASE_URL:'https://test.invalid'}),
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
