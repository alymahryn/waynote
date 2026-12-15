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
  const [zoom, setZoom] = useState(100);
  const preview = useRef();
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
  useLayoutEffect(() => {
    const paper = ref.current.parentElement;
    const stage = paper.parentElement;
    // Keep the center fixed as the paper grows beyond the workspace.
    const observer = new ResizeObserver(() => {
      stage.scrollLeft = (paper.offsetWidth - stage.clientWidth) / 2;
      stage.scrollTop = (paper.offsetHeight - stage.clientHeight) / 2;
    });
    observer.observe(paper);
    return () => observer.disconnect();
  }, []);

  function toss(event) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const card = ref.current;
    const bounds = card.getBoundingClientRect();
    const direction =
      event.detail && event.clientX < bounds.left + bounds.width / 2 ? -1 : 1;
    const lift = Math.min(26, bounds.width * 0.045);
    const pose = (height, tilt, pitch, scale) =>
      `perspective(1100px) translateY(${height}px) rotateX(${pitch}deg) rotateZ(${tilt * direction}deg) scale(${scale})`;
    const start = getComputedStyle(card).transform;
    card.getAnimations().forEach((animation) => animation.cancel());
    card.animate(
      [
        { transform: start, offset: 0 },
        {
          transform: pose(3, 0.3, 0, 0.985),
          offset: 0.11,
          easing: 'cubic-bezier(.2,.65,.3,1)',
        },
        {
          transform: pose(-lift, 2.8, -7, 1.035),
          offset: 0.43,
          boxShadow: '0 32px 48px -12px #1516224a',
          easing: 'cubic-bezier(.55,0,.9,.5)',
        },
        {
          transform: pose(1, -0.65, 1, 0.997),
          offset: 0.74,
          easing: 'ease-out',
        },
        {
          transform: pose(-3, 0.25, 0, 1),
          offset: 0.86,
          easing: 'ease-in-out',
        },
        { transform: pose(0, 0, 0, 1) },
      ],
      { duration: 570 },
    );
  }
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
          <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
            <rect
              x="1"
              y="5"
              width="25"
              height="23"
              rx="5"
              fill="#ff602e"
              transform="rotate(-14 13 16)"
            />
            <g transform="rotate(9 19 18)">
              <rect
                x="6"
                y="7"
                width="27"
                height="22"
                rx="5"
                fill="#ff602e"
                stroke="white"
                strokeWidth="2"
              />
              <path
                d="M9 12l9 7q2 1 4-1l8-6"
                fill="none"
                stroke="white"
                strokeWidth="2"
              />
            </g>
          </svg>
          Waynote
        </strong>
        <nav>
          <button
            className="view"
            onClick={() => {
              preview.current.querySelector('img').src =
                ref.current.toDataURL();
              preview.current.showModal();
            }}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            Preview
          </button>
          <button className="export" onClick={download}>
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3v12m-5-5 5 5 5-5M3 16v4h18v-4" />
            </svg>
            Download PNG
          </button>
        </nav>
      </header>
      <dialog
        ref={preview}
        aria-label="Postcard preview"
        onClick={() => preview.current.close()}
      >
        <button autoFocus>Close preview ×</button>
        <img alt="Your postcard" />
      </dialog>
      <main>
        <section>
          <div className="stage">
            <div className="paper" style={{ '--zoom': zoom / 100 }}>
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
                role="button"
                tabIndex={0}
                title="Toss the postcard"
                onClick={toss}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    if (!event.repeat) toss(event);
                  }
                }}
              />
            </div>
          </div>
          <div className="zoom">
            <button
              aria-label="Zoom out"
              disabled={zoom <= 60}
              onClick={() => setZoom(zoom - 10)}
            >
              −
            </button>
            <button aria-label="Reset zoom" onClick={() => setZoom(100)}>
              {zoom}%
            </button>
            <button
              aria-label="Zoom in"
              disabled={zoom >= 150}
              onClick={() => setZoom(zoom + 10)}
            >
              +
            </button>
          </div>
        </section>
        <aside>
          <h1>Edit postcard</h1>
          <h2>Artwork</h2>{' '}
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
              Rewrite sends your message and instructions to your AI. Your place
              and sign-off stay here.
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
          <footer>
            Waynote by Mahryn{' '}
            <a href="https://github.com/alymahryn/waynote">
              Source on GitHub ↗
            </a>
          </footer>
        </aside>
      </main>
    </div>
  );
}
Promise.allSettled(
  ['800 60px Manrope', '500 40px Caveat', '500 36px Manrope'].map((font) =>
    document.fonts.load(font),
  ),
).then(() =>
  createRoot(document.getElementById('root')).render(
    <AiConnectProvider client={client}>
      <Studio />
    </AiConnectProvider>,
  ),
);
