import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
try {
  const envText = await readFile(path.join(root, '.env'), 'utf8');
  for (const line of envText.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
  }
} catch { /* .env is optional; process environment variables also work. */ }
const port = process.env.PORT || 3000;
const model = process.env.OPENAI_MODEL || 'gpt-6-luna';
const roles = [
  { id: 'scout', title: 'Scout AI', instructions: '사용자·시장 관점을 탐색하는 리서처다. 질문에 답할 때 핵심 가설, 확인할 정보, 사용자 관점을 한국어로 간결하게 제시해라.' },
  { id: 'architect', title: 'Architect AI', instructions: '문제를 실행 계획으로 바꾸는 전략가다. 목표, 우선순위, 측정 지표를 한국어로 간결하게 설계해라.' },
  { id: 'maker', title: 'Maker AI', instructions: '아이디어를 실제 산출물로 바꾸는 제작자다. 당장 사용할 수 있는 초안·단계·예시를 한국어로 간결하게 작성해라.' },
  { id: 'critic', title: 'Critic AI', instructions: '결과를 비판적으로 검증하는 리뷰어다. 리스크, 누락, 검증 질문을 한국어로 간결하게 제시해라.' }
];
async function createResponse(instructions, input) {
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model, instructions, input })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || 'OpenAI API 요청이 실패했습니다.');
  return data.output_text || data.output?.flatMap(item => item.content || []).filter(item => item.type === 'output_text').map(item => item.text).join('\n') || '';
}
async function askAgent(role, question) { return { id: role.id, title: role.title, output: await createResponse(role.instructions, question) }; }
async function orchestrate(question) {
  const outputs = await Promise.all(roles.map(role => askAgent(role, question)));
  const evidence = outputs.map(item => `## ${item.title}\n${item.output}`).join('\n\n');
  const final = await createResponse('당신은 Multi AI Agent Orchestra의 Maestro AI다. 전문 에이전트들의 결과를 통합한다. 질문에 직접 답하고, 실행 순서와 근거·리스크를 명확히 제시해라. 한국어로 작성하며 중복은 제거해라.', `사용자 질문:\n${question}\n\n에이전트 결과:\n${evidence}`);
  return { agents: outputs, final };
}
function sendJson(res, status, payload) { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(payload)); }
const server = http.createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/api/orchestrate') {
    let body = ''; for await (const chunk of req) body += chunk;
    try { const { question } = JSON.parse(body); if (!question?.trim()) return sendJson(res, 400, { error: '질문을 입력해 주세요.' }); if (!process.env.OPENAI_API_KEY) return sendJson(res, 500, { error: '서버에 OPENAI_API_KEY가 설정되지 않았습니다.' }); return sendJson(res, 200, await orchestrate(question.trim())); }
    catch (error) { return sendJson(res, 500, { error: error.message || '요청 처리 중 오류가 발생했습니다.' }); }
  }
  const file = req.url === '/' ? 'index.html' : req.url.slice(1); if (!['index.html', 'style.css', 'script.js'].includes(file)) { res.writeHead(404); return res.end('Not found'); }
  try { const content = await readFile(path.join(root, file)); res.writeHead(200, { 'Content-Type': file.endsWith('.css') ? 'text/css' : file.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' }); res.end(content); } catch { res.writeHead(404); res.end('Not found'); }
});
server.listen(port, () => console.log(`Multi AI Agent Orchestra: http://localhost:${port}`));
