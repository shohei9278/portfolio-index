import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { track } from "../analytics.js";

const TIME_RANGE = /(\d{1,2}:\d{2})\s*[-–—〜~～]\s*(\d{1,2}:\d{2})/;
const WIDTH = 1200;
const HEIGHT = 675;
const FONT = '"Hiragino Sans", "Noto Sans JP", sans-serif';

const PALETTES = [
  { id: "navy", label: "紺", band: "#123a73", accent: "#f2b84b", paper: "#f7f9fc" },
  { id: "green", label: "緑", band: "#0d6b58", accent: "#ffd166", paper: "#f4faf7" },
  { id: "plum", label: "紫", band: "#5b2a86", accent: "#ff9f7a", paper: "#faf6fd" },
];

// 読み取った値から、編集画面の初期値を作る
export function jobFromValues(values) {
  const dateValue = values.date ?? "";
  const time = dateValue.match(TIME_RANGE);
  const talks = [];
  for (let number = 1; values[`talk${number}-title`] !== undefined; number += 1) {
    talks.push({
      time: values[`talk${number}-time`] ?? "",
      title: values[`talk${number}-title`] ?? "",
      name: values[`talk${number}-name`] ?? "",
      affiliation: values[`talk${number}-affiliation`] ?? "",
    });
  }
  return {
    format: values.format ?? "",
    title: values.title ?? "",
    baseSize: 56,
    date: time ? dateValue.slice(0, time.index).trim() : dateValue,
    time: time ? time[0] : "",
    timeOnNewLine: false,
    note: "",
    noteSize: 20,
    chair: { role: "座長", name: values.chair ?? "", honorific: "先生", affiliation: "" },
    talks,
    titleSizes: [],
  };
}

let measureContext = null;

// イベント名を、バナーの幅で行に分ける（行ごとに文字サイズを変えられるようにするため）
function titleLines(job) {
  measureContext ??= window.document.createElement("canvas").getContext("2d");
  measureContext.font = `700 ${job.baseSize}px ${FONT}`;
  const lines = [];
  let line = "";
  for (const character of job.title) {
    if (measureContext.measureText(line + character).width > WIDTH - 120 && line) {
      lines.push(line);
      line = character;
    } else {
      line += character;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function person(name, honorific, affiliation) {
  if (!name) return "";
  return `${name} ${honorific}${affiliation ? `（${affiliation}）` : ""}`;
}

const line = { whiteSpace: "nowrap", lineHeight: 1.25 };

// 決まったレイアウトを HTML と CSS で組む。data-paint の付いた要素が、画像に描き写す対象
function Banner({ job, palette, bannerRef }) {
  const sizeOfLine = (index) =>
    Number(job.titleSizes.find((item) => Number(item.line) === index + 1)?.size || job.baseSize);
  const chairLine = person(job.chair.name, job.chair.honorific, job.chair.affiliation);
  const text = (style, value) =>
    value ? (
      <div data-paint="text" style={{ ...line, ...style }}>
        {value}
      </div>
    ) : null;

  return (
    <div
      ref={bannerRef}
      style={{
        width: WIDTH,
        height: HEIGHT,
        overflow: "hidden",
        background: palette.paper,
        fontFamily: FONT,
        color: "#3b4452",
        textAlign: "left",
      }}
    >
      <div data-paint="fill" style={{ background: palette.band, padding: "30px 60px 30px" }}>
        {text({ color: palette.accent, fontSize: 28, fontWeight: 700, marginBottom: 6 }, job.format)}
        {titleLines(job).map((value, index) => (
          <div key={index} data-paint="text" style={{ ...line, color: "#ffffff", fontSize: sizeOfLine(index), fontWeight: 700 }}>
            {value}
          </div>
        ))}
        <div style={{ marginTop: 14 }}>
          {job.timeOnNewLine ? (
            <>
              {text({ color: "#ffffff", fontSize: 30, fontWeight: 500 }, job.date)}
              {text({ color: "#ffffff", fontSize: 30, fontWeight: 500 }, job.time)}
            </>
          ) : (
            text({ color: "#ffffff", fontSize: 30, fontWeight: 500 }, `${job.date} ${job.time}`.trim())
          )}
        </div>
      </div>
      <div style={{ padding: "26px 60px 0" }}>
        {chairLine ? text({ fontSize: 24, fontWeight: 600, marginBottom: 12 }, `${job.chair.role}：${chairLine}`) : null}
        {text({ color: "#5b6472", fontSize: Number(job.noteSize), fontWeight: 500, marginBottom: 12 }, job.note)}
        {job.talks.map((talk, index) => (
          <div key={index} style={{ display: "flex", gap: 24, marginTop: 10 }}>
            <div style={{ width: 146, flex: "none", paddingTop: 4 }}>
              {text({ color: palette.band, fontSize: 22, fontWeight: 700 }, talk.time)}
            </div>
            <div>
              {text({ color: palette.band, fontSize: 28, fontWeight: 700 }, talk.title)}
              {text({ fontSize: 22, fontWeight: 500 }, person(talk.name, "先生", talk.affiliation))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 画面に組んだバナーの位置と文字の設定を読み取り、同じ配置で画像に描き写す
function paintBanner(root) {
  const canvas = window.document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  const origin = root.getBoundingClientRect();
  const scale = origin.width / WIDTH;
  const boxOf = (element) => {
    const rect = element.getBoundingClientRect();
    return {
      x: (rect.left - origin.left) / scale,
      y: (rect.top - origin.top) / scale,
      width: rect.width / scale,
      height: rect.height / scale,
    };
  };

  context.fillStyle = getComputedStyle(root).backgroundColor;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.textBaseline = "middle";
  for (const element of root.querySelectorAll("[data-paint]")) {
    const style = getComputedStyle(element);
    const box = boxOf(element);
    if (element.dataset.paint === "fill") {
      context.fillStyle = style.backgroundColor;
      context.fillRect(box.x, box.y, box.width, box.height);
    } else {
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      context.fillStyle = style.color;
      context.fillText(element.textContent, box.x, box.y + box.height / 2);
    }
  }
  return canvas;
}

// 1200×675 のバナーを、枠の幅に合わせて縮小して見せる
function BannerFrame({ children }) {
  const frameRef = useRef(null);
  const [scale, setScale] = useState(0.5);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / WIDTH));
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="banner-frame" ref={frameRef} style={{ height: HEIGHT * scale }}>
      <div style={{ width: WIDTH, transform: `scale(${scale})`, transformOrigin: "top left" }}>{children}</div>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <label className={`editor-field${error ? " has-error" : ""}`}>
      <span>{label}</span>
      {children}
      {error ? <small>入力してください</small> : null}
    </label>
  );
}

export function BannerEditor({ initialJob }) {
  const bannerRef = useRef(null);
  const [job, setJob] = useState(initialJob);
  const [rendered, setRendered] = useState(initialJob);
  const [autoRender, setAutoRender] = useState(true);
  const [paletteId, setPaletteId] = useState(PALETTES[0].id);
  const [fits, setFits] = useState(true);
  const palette = PALETTES.find((item) => item.id === paletteId);

  useEffect(() => {
    if (!autoRender) return undefined;
    const timer = window.setTimeout(() => setRendered(job), 500);
    return () => window.clearTimeout(timer);
  }, [job, autoRender]);

  useLayoutEffect(() => {
    setFits(bannerRef.current.scrollHeight <= HEIGHT);
  }, [rendered, palette]);

  const errors = {
    title: !job.title.trim(),
    date: !job.date.trim(),
    talks: job.talks.map((talk) => ({ title: !talk.title.trim(), name: !talk.name.trim() })),
  };
  const errorCount =
    Number(errors.title) +
    Number(errors.date) +
    errors.talks.reduce((sum, talk) => sum + Number(talk.title) + Number(talk.name), 0);

  function update(patch) {
    setJob((current) => ({ ...current, ...patch }));
  }

  function updateChair(patch) {
    setJob((current) => ({ ...current, chair: { ...current.chair, ...patch } }));
  }

  function updateTalk(index, patch) {
    setJob((current) => ({
      ...current,
      talks: current.talks.map((talk, i) => (i === index ? { ...talk, ...patch } : talk)),
    }));
  }

  function updateTitleSize(index, patch) {
    setJob((current) => ({
      ...current,
      titleSizes: current.titleSizes.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  }

  function download() {
    track("Portfolio Action", { action: "pdf_demo_download" });
    const link = window.document.createElement("a");
    link.href = paintBanner(bannerRef.current).toDataURL("image/png");
    link.download = "banner.png";
    link.click();
  }

  return (
    <div className="banner-editor">
      <div className="banner-editor__form">
        <p className={`editor-status${errorCount ? " is-ng" : " is-ok"}`}>
          {errorCount ? `未入力の項目が${errorCount}件あります` : "必須の項目はそろっています"}
        </p>

        <fieldset className="editor-card">
          <legend>基本</legend>
          <Field label="イベント名" error={errors.title}>
            <input value={job.title} onChange={(event) => update({ title: event.target.value })} />
          </Field>
          <div className="editor-row">
            <Field label="形式">
              <input value={job.format} onChange={(event) => update({ format: event.target.value })} />
            </Field>
            <Field label="基本の文字サイズ">
              <input
                type="number"
                min="32"
                max="72"
                value={job.baseSize}
                onChange={(event) => update({ baseSize: Number(event.target.value) || 56 })}
              />
            </Field>
          </div>
        </fieldset>

        <fieldset className="editor-card">
          <legend>イベント名の行ごとの文字サイズ</legend>
          {job.titleSizes.length === 0 ? <p className="demo-panel__hint">まだ指定はありません。</p> : null}
          {job.titleSizes.map((item, index) => (
            <div className="editor-row editor-row--action" key={index}>
              <Field label="対象の行">
                <input
                  type="number"
                  min="1"
                  max="3"
                  value={item.line}
                  onChange={(event) => updateTitleSize(index, { line: Number(event.target.value) })}
                />
              </Field>
              <Field label="文字サイズ">
                <input
                  type="number"
                  min="24"
                  max="80"
                  value={item.size}
                  onChange={(event) => updateTitleSize(index, { size: Number(event.target.value) })}
                />
              </Field>
              <button
                type="button"
                className="editor-remove"
                onClick={() => update({ titleSizes: job.titleSizes.filter((_, i) => i !== index) })}
              >
                削除
              </button>
            </div>
          ))}
          <button
            type="button"
            className="demo-button demo-button--small"
            onClick={() => update({ titleSizes: [...job.titleSizes, { line: 2, size: 40 }] })}
          >
            行の指定を追加
          </button>
        </fieldset>

        <fieldset className="editor-card">
          <legend>日時</legend>
          <div className="editor-row">
            <Field label="日付" error={errors.date}>
              <input value={job.date} onChange={(event) => update({ date: event.target.value })} />
            </Field>
            <Field label="時間">
              <input value={job.time} onChange={(event) => update({ time: event.target.value })} />
            </Field>
          </div>
          <label className="editor-check">
            <input
              type="checkbox"
              checked={job.timeOnNewLine}
              onChange={(event) => update({ timeOnNewLine: event.target.checked })}
            />
            時間を改行して表示する
          </label>
          <div className="editor-row">
            <Field label="注釈">
              <input
                value={job.note}
                placeholder="例：各講演は質疑応答を含みます"
                onChange={(event) => update({ note: event.target.value })}
              />
            </Field>
            <Field label="注釈の文字サイズ">
              <input
                type="number"
                min="14"
                max="32"
                value={job.noteSize}
                onChange={(event) => update({ noteSize: Number(event.target.value) || 20 })}
              />
            </Field>
          </div>
        </fieldset>

        <fieldset className="editor-card">
          <legend>司会</legend>
          <div className="editor-row">
            <Field label="役職">
              <select value={job.chair.role} onChange={(event) => updateChair({ role: event.target.value })}>
                <option value="座長">座長</option>
                <option value="総合司会">総合司会</option>
              </select>
            </Field>
            <Field label="敬称">
              <select
                value={job.chair.honorific}
                onChange={(event) => updateChair({ honorific: event.target.value })}
              >
                <option value="先生">先生</option>
                <option value="さん">さん</option>
              </select>
            </Field>
          </div>
          <div className="editor-row">
            <Field label="名前">
              <input value={job.chair.name} onChange={(event) => updateChair({ name: event.target.value })} />
            </Field>
            <Field label="所属">
              <input
                value={job.chair.affiliation}
                onChange={(event) => updateChair({ affiliation: event.target.value })}
              />
            </Field>
          </div>
        </fieldset>

        <fieldset className="editor-card">
          <legend>講演</legend>
          {job.talks.map((talk, index) => (
            <div className="editor-talk" key={index}>
              <div className="editor-talk__head">
                <strong>講演{index + 1}</strong>
                <button
                  type="button"
                  className="editor-remove"
                  onClick={() => update({ talks: job.talks.filter((_, i) => i !== index) })}
                >
                  削除
                </button>
              </div>
              <div className="editor-row">
                <Field label="時間">
                  <input value={talk.time} onChange={(event) => updateTalk(index, { time: event.target.value })} />
                </Field>
                <Field label="演者" error={errors.talks[index].name}>
                  <input value={talk.name} onChange={(event) => updateTalk(index, { name: event.target.value })} />
                </Field>
              </div>
              <Field label="タイトル" error={errors.talks[index].title}>
                <input value={talk.title} onChange={(event) => updateTalk(index, { title: event.target.value })} />
              </Field>
              <Field label="所属">
                <input
                  value={talk.affiliation}
                  onChange={(event) => updateTalk(index, { affiliation: event.target.value })}
                />
              </Field>
            </div>
          ))}
          <button
            type="button"
            className="demo-button demo-button--small"
            onClick={() => update({ talks: [...job.talks, { time: "", title: "", name: "", affiliation: "" }] })}
          >
            講演を追加
          </button>
        </fieldset>
      </div>

      <div className="banner-editor__preview">
        <div className="editor-preview-head">
          <strong>プレビュー</strong>
          <label className="editor-check">
            <input type="checkbox" checked={autoRender} onChange={(event) => setAutoRender(event.target.checked)} />
            編集から0.5秒で自動で反映
          </label>
          {!autoRender ? (
            <button type="button" className="demo-button demo-button--small" onClick={() => setRendered(job)}>
              反映する
            </button>
          ) : null}
        </div>
        <BannerFrame>
          <Banner job={rendered} palette={palette} bannerRef={bannerRef} />
        </BannerFrame>
        {!fits ? <p className="editor-warning">講演の数や文字の大きさが多く、バナーに収まっていません。</p> : null}
        <div className="demo-toolbar">
          <div className="demo-switch" role="group" aria-label="配色">
            {PALETTES.map((item) => (
              <button
                type="button"
                className={item.id === paletteId ? "is-active" : ""}
                aria-pressed={item.id === paletteId}
                key={item.id}
                onClick={() => setPaletteId(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button type="button" className="demo-button" onClick={download} disabled={errorCount > 0}>
            PNGで保存
          </button>
        </div>
        <p className="demo-panel__hint">
          バナーは HTML と CSS で組んでいて、保存するときに同じ配置で画像にします。デザインは固定で、変えられるのは配色だけです。必須の項目がそろうと保存できます。
        </p>
      </div>
    </div>
  );
}
