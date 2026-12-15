import { createRoot } from 'react-dom/client';
import { useRef, useState, useLayoutEffect } from 'react';
import { AiConnect } from '@tensorpass/aiconnect';
import { AiConnectProvider, useAiConnect } from '@tensorpass/aiconnect-react';
import '@tensorpass/aiconnect-react/styles.css';
import './style.css';
import { landscape, draw } from './art';
const scenes = ['Coast', 'Alpine', 'Dunes'];
const arts = scenes.map((_, i) => {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 550;
  landscape(canvas.getContext('2d'), i);
  return canvas;
});
const thumbs = arts.map((a) => a.toDataURL('image/jpeg', 0.82));
const client = new AiConnect();
function Studio() {
  const { state, openPicker } = useAiConnect();
  const online = state.status === 'connected';
  const [scene, pick] = useState(0),
    [place, setPlace] = useState('Cinque Terre, Italy'),
    [message, write] = useState(
      'We missed the last ferry and walked home with warm focaccia in a paper bag. You would have loved the long way back.',
    ),
    [signature, sign] = useState('Love, M'),
    [tone, choose] = useState('Conversational');
  const [suggest, suggested] = useState(''),
    [busy, loading] = useState(false),
    [error, report] = useState(''),
    [undo, save] = useState('');
  const ref = useRef(),
    controller = useRef();
  useLayoutEffect(
    () =>
      draw(
        ref.current.getContext('2d'),
        arts[scene],
        place,
        message,
        signature,
      ),
    [place, message, signature, scene],
  );
  function download() {
    const link = document.createElement('a');
    link.download = 'Waynote-' + scenes[scene] + '.png';
    link.href = ref.current.toDataURL('image/png');
    link.click();
  }
  async function rewrite() {
    if (!online) return openPicker();
    loading(true);
    report('');
    suggested('');
    const abort = new AbortController();
    controller.current = abort;
    const timer = setTimeout(() => abort.abort(), 60000);
    try {
      const response = await client.fetch(
        'https://api.openai.com/v1/chat/completions',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: abort.signal,
          body: JSON.stringify({
            model: state.model || 'default',
            messages: [
              {
                role: 'system',
                content:
                  'Rewrite this travel note in a ' +
                  tone +
                  ' voice. Preserve its language and facts. Do not invent details. Return just a single paragraph under 180 characters without quotes, place heading or signature.',
              },
              { role: 'user', content: message },
            ],
          }),
        },
      );
      if (!response.ok) throw Error();
      const text = (await response.json()).choices[0].message.content
        .trim()
        .replace(/\s+/g, ' ');
      if (!text || abort.signal.aborted) throw Error();
      suggested(text);
    } catch {
      report(
        abort.signal.aborted
          ? 'Rewrite stopped. Your note is unchanged.'
          : 'Couldn’t rewrite this time. Check your AI connection and try again.',
      );
    } finally {
      clearTimeout(timer);
      loading(false);
    }
  }
  return (
    <div className="studio">
      <header>
        <strong>
          <svg
            viewBox="0 0 40 28"
            width="39"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            aria-hidden="true"
          >
            {[5, 13, 21].map((y) => (
              <path key={y} d={'M1 ' + y + ' c13 -12 23 12 38 0'} />
            ))}
          </svg>
          Waynote
        </strong>
        <button className="export" onClick={download}>
          Download PNG ↓
        </button>
      </header>
      <main>
        <section>
          <div className="meta">
            <span>Postcard preview</span>
            <span>1280 × 960 px</span>
          </div>
          <canvas
            ref={ref}
            width="1280"
            height="960"
            aria-label={
              scenes[scene] +
              ' postcard. ' +
              place +
              '. ' +
              message +
              ' ' +
              signature
            }
            role="img"
          />
          <div className="scenes">
            {scenes.map((name, i) => (
              <button
                key={name}
                aria-pressed={i === scene}
                onClick={() => pick(i)}
              >
                <img alt="" src={thumbs[i]} />
                {name}
              </button>
            ))}
          </div>
        </section>
        <aside>
          <h1>Write home.</h1>
          <label>
            Place
            <input
              value={place}
              maxLength={36}
              onChange={(e) => setPlace(e.target.value)}
            />
          </label>
          <label>
            Message <small>{message.length} / 200</small>
            <textarea
              disabled={busy}
              value={message}
              maxLength={200}
              onChange={(e) => {
                write(e.target.value.replace(/[\r\n]+/g, ' '));
                suggested('');
                save('');
                report('');
              }}
            />
          </label>
          {undo && (
            <button
              className="link"
              onClick={() => {
                write(undo);
                save('');
                suggested('');
              }}
              disabled={busy}
            >
              Undo rewrite
            </button>
          )}
          <label>
            Sign-off
            <input
              maxLength={48}
              value={signature}
              onChange={(e) => sign(e.target.value)}
            />
          </label>
          <div className="ai">
            <b>Rewrite with AI Connect</b>
            <div className="actions">
              <select
                value={tone}
                disabled={busy}
                onChange={(e) => {
                  choose(e.target.value);
                  suggested('');
                }}
                aria-label="Writing style"
              >
                {['Conversational', 'Poetic', 'Playful', 'Concise'].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <button
                disabled={!message.trim() && !busy}
                onClick={busy ? () => controller.current.abort() : rewrite}
              >
                {busy ? 'Stop' : online ? 'Rewrite' : 'Connect your AI'}
              </button>
            </div>
            <p>
              Only the message and writing instructions go to your connected AI
              when you choose Rewrite.
            </p>
            {online && (
              <button
                className="link"
                disabled={busy}
                onClick={() =>
                  client
                    .disconnect()
                    .catch(() => report('Couldn’t disconnect.'))
                }
              >
                Disconnect AI
              </button>
            )}
            <div role="status">
              {error}
              {busy ? 'Writing a suggestion…' : ''}
              {suggest && (
                <div className="result">
                  {suggest}
                  <div className="actions">
                    <button onClick={() => suggested('')}>Discard</button>
                    {suggest.length <= 200 ? (
                      <button
                        onClick={() => {
                          save(message);
                          write(suggest);
                          suggested('');
                        }}
                      >
                        Use this note
                      </button>
                    ) : (
                      <span>Over 200 characters. Try Concise.</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>
      </main>
      <footer>
        Waynote by Mahryn{' '}
        <a href="https://github.com/alymahryn/waynote">Source on GitHub ↗</a>
      </footer>
    </div>
  );
}
createRoot(document.getElementById('root')).render(
  <AiConnectProvider client={client}>
    <Studio />
  </AiConnectProvider>,
);
