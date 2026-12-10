import { useEffect, useRef, useState } from "react";
import { PHASES } from "../data/cases.js";

export function Reveal({ as: Tag = "div", className = "", children, ...props }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      setShown(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`reveal${shown ? " is-shown" : ""} ${className}`} {...props}>
      {children}
    </Tag>
  );
}

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduce(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduce;
}

// ドット絵のオフィスを本番で再生した動画。動きを減らす設定の人には静止画だけを出す
export function OfficeVideo({ item, eager = false, decorative = false }) {
  const { image, video } = item;
  const reduce = usePrefersReducedMotion();
  const ref = useRef(null);

  // 画面の外にあるときは止めておく
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce || !("IntersectionObserver" in window)) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.play().catch(() => {});
      else el.pause();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduce]);

  return (
    <figure className={`browser office-video${decorative ? " office-video--decorative" : ""}`}>
      <div className="browser__bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>{image.domain}</span>
      </div>
      {reduce ? (
        <img
          src={image.src}
          alt={decorative ? "" : image.alt}
          width="1352"
          height="904"
          loading={eager ? "eager" : "lazy"}
        />
      ) : (
        <video
          ref={ref}
          src={video.src}
          poster={image.src}
          width="1352"
          height="904"
          muted
          loop
          playsInline
          autoPlay
          preload={eager ? "auto" : "metadata"}
          aria-label={decorative ? undefined : video.alt}
          aria-hidden={decorative || undefined}
          tabIndex={decorative ? -1 : undefined}
        />
      )}
      {decorative ? null : <figcaption className="office-video__caption">{video.caption}</figcaption>}
    </figure>
  );
}

export function BrowserFrame({ image, eager = false, decorative = false, zoomable = false, className = "" }) {
  const dialogRef = useRef(null);
  const img = (
    <img
      src={image.src}
      alt={decorative ? "" : image.alt}
      width="1400"
      height="875"
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );

  return (
    <figure className={`browser ${className}`}>
      <div className="browser__bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>{image.domain}</span>
      </div>
      {zoomable ? (
        <>
          <button
            type="button"
            className="browser__zoom"
            onClick={() => dialogRef.current?.showModal()}
            aria-label={`${image.alt}（拡大して見る）`}
          >
            {img}
            <span className="browser__zoom-hint" aria-hidden="true">
              拡大
            </span>
          </button>
          <dialog
            ref={dialogRef}
            className="zoom-dialog"
            aria-label={image.alt}
            onClick={(event) => {
              if (event.target === event.currentTarget) dialogRef.current?.close();
            }}
          >
            <img src={image.src} alt={image.alt} />
            <button type="button" className="zoom-dialog__close" onClick={() => dialogRef.current?.close()}>
              閉じる
            </button>
          </dialog>
        </>
      ) : (
        img
      )}
    </figure>
  );
}

const LOOP_STEPS = ["学ぶ", "記録する", "スキル抽出", "次の提案", "日報"];
const LOOP = { cx: 320, cy: 200, rx: 225, ry: 132 };

function loopPoint(degrees) {
  const radians = (degrees * Math.PI) / 180;
  return [LOOP.cx + LOOP.rx * Math.cos(radians), LOOP.cy + LOOP.ry * Math.sin(radians)];
}

export function LearningLoop() {
  const stepAngle = 360 / LOOP_STEPS.length;

  return (
    <svg
      className="loop"
      viewBox="0 0 640 400"
      role="img"
      aria-label="学ぶ、記録する、スキル抽出、次の提案、日報、の順に学習が循環する図"
    >
      <ellipse cx={LOOP.cx} cy={LOOP.cy} rx={LOOP.rx} ry={LOOP.ry} className="loop__track" />
      {LOOP_STEPS.map((_, index) => {
        const angle = -90 + stepAngle * index + stepAngle / 2;
        const [x, y] = loopPoint(angle);
        const radians = (angle * Math.PI) / 180;
        const tangent =
          (Math.atan2(LOOP.ry * Math.cos(radians), -LOOP.rx * Math.sin(radians)) * 180) / Math.PI;
        return (
          <path
            key={angle}
            className="loop__arrow"
            d="M-7 -7 L7 0 L-7 7 Z"
            transform={`translate(${x} ${y}) rotate(${tangent})`}
          />
        );
      })}
      <text x={LOOP.cx} y={LOOP.cy - 4} className="loop__center">
        Learning
      </text>
      <text x={LOOP.cx} y={LOOP.cy + 30} className="loop__sub">
        記録が次の提案になる
      </text>
      {LOOP_STEPS.map((label, index) => {
        const [x, y] = loopPoint(-90 + stepAngle * index);
        return (
          <g key={label} transform={`translate(${x} ${y})`}>
            <rect x="-62" y="-24" width="124" height="48" rx="24" className="loop__node" />
            <text y="7" className="loop__label">
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function BuildBadge({ build }) {
  if (!build) return null;
  return <span className={`build-badge build-badge--${build.kind}`}>{build.label}</span>;
}

// 担当した工程。8つの工程をいつも同じ並びで出し、担当したところだけ色を付ける
// （どの事例でも、業務の洗い出しから入っているかどうかを見比べられるように）
export function PhaseStrip({ phases }) {
  if (!phases?.length) return null;
  return (
    <ol className="phase-strip" aria-label={`担当した工程: ${phases.join("、")}`}>
      {PHASES.map((phase) => (
        <li key={phase} className={phases.includes(phase) ? "is-on" : undefined} aria-hidden="true">
          {phase}
        </li>
      ))}
    </ol>
  );
}

const CRM_DATA = ["取引先", "訪問記録", "承認済み資料", "メール送信履歴", "配信の同意", "アンケート", "イベント"];

export function CrmFlow() {
  return (
    <figure className="crm-flow" aria-label="Salesforce のデータを Veeva CRM 上のツールで取得し、営業担当者の画面にまとめる仕組みの図">
      <div className="crm-flow__col">
        <p className="crm-flow__label">Salesforce のデータ</p>
        <ul>
          {CRM_DATA.map((label, index) => (
            <li key={label} style={{ "--i": index }}>
              {label}
            </li>
          ))}
        </ul>
      </div>
      <div className="crm-flow__arrow" aria-hidden="true" />
      <div className="crm-flow__col">
        <p className="crm-flow__label">Veeva CRM 上のツール</p>
        <div className="crm-flow__tool">
          <span>Vue / React の画面</span>
          <strong>ダッシュボード</strong>
          <strong>メール配信</strong>
        </div>
      </div>
      <div className="crm-flow__arrow" aria-hidden="true" />
      <div className="crm-flow__col">
        <p className="crm-flow__label">営業担当者</p>
        <div className="crm-flow__user">
          <strong>訪問の予定と履歴</strong>
          <strong>同意を確かめて配信</strong>
        </div>
      </div>
      <figcaption>仕組みの説明図です。実際の画面ではありません。</figcaption>
    </figure>
  );
}

const POWER_LANES = [
  {
    title: "QAアプリ（FAQ を育てる形）",
    steps: [
      ["Power Apps", "質問を入力"],
      ["SharePoint", "FAQを検索"],
      ["Power Automate", "見つからなければ"],
      ["OpenAI API", "回答を生成・要約"],
      ["Teams", "未回答を管理者へ通知"],
    ],
  },
  {
    title: "QAアプリ（RAG 構成）",
    steps: [
      ["Power Automate", "質問を受け取る"],
      ["Dataverse", "過去のデータを検索"],
      ["Power Automate", "関係するものを抽出"],
      ["Prompt Builder", "LLM に渡す"],
      ["回答", "要約して返す"],
    ],
  },
  {
    title: "承認アプリ",
    steps: [
      ["Power Apps", "申請フォーム"],
      ["SharePoint", "申請を保存"],
      ["Power Automate", "承認者へ依頼"],
      ["承認・却下", "承認者が判断"],
      ["通知", "申請者へ結果"],
    ],
  },
  {
    title: "音声入力アプリ",
    steps: [
      ["Power Apps", "マイクで録音"],
      ["Power Automate", "音声を受け取る"],
      ["Azure OpenAI", "Whisper で文字に"],
      ["Power Automate", "結果を返す"],
      ["Power Apps", "入力欄に表示"],
    ],
  },
];

export function PowerFlow() {
  return (
    <figure className="power-flow" aria-label="2つのQAアプリ、承認アプリ、音声入力アプリの処理の流れの図">
      {POWER_LANES.map((lane) => (
        <div className="power-flow__lane" key={lane.title}>
          <p className="crm-flow__label">{lane.title}</p>
          <ol>
            {lane.steps.map(([tool, action], index) => (
              <li key={tool + action} style={{ "--i": index }}>
                <strong>{tool}</strong>
                <span>{action}</span>
              </li>
            ))}
          </ol>
        </div>
      ))}
      <figcaption>仕組みの説明図です。実際の画面ではありません。</figcaption>
    </figure>
  );
}

export function AzureFlow() {
  return (
    <figure className="crm-flow" aria-label="ローカルの Python の処理を書き直して Azure 環境へ移す取り組みの図">
      <div className="crm-flow__col">
        <p className="crm-flow__label">移行前</p>
        <div className="crm-flow__user">
          <strong>ローカルの Python</strong>
          <span className="azure-flow__note">約50本のスクリプト・Excel や CSV を処理</span>
        </div>
      </div>
      <div className="crm-flow__arrow" aria-hidden="true" />
      <div className="crm-flow__col">
        <p className="crm-flow__label">取り組んだこと</p>
        <ul>
          {["Azure 向けに書き直し", "出力ファイルの対応", "予測ロジックの見直し", "想定外の値の扱い", "処理後データの確認", "エラーログの改善"].map(
            (label, index) => (
              <li key={label} style={{ "--i": index }}>
                {label}
              </li>
            ),
          )}
        </ul>
      </div>
      <div className="crm-flow__arrow" aria-hidden="true" />
      <div className="crm-flow__col">
        <p className="crm-flow__label">移行後</p>
        <div className="crm-flow__tool">
          <span>Azure</span>
          <strong>Azure Functions</strong>
          <strong>Blob Storage</strong>
          <strong>Power BI に出力</strong>
        </div>
      </div>
      <figcaption>取り組みの範囲を説明する図です。実際の構成図ではありません。</figcaption>
    </figure>
  );
}

export function ClmFlow() {
  return (
    <figure className="crm-flow" aria-label="資料の画像やシートの内容から、スクリプトで資材のHTMLと登録用のCSVを作り、Veeva Vault に登録する仕組みの図">
      <div className="crm-flow__col">
        <p className="crm-flow__label">元にするもの</p>
        <ul>
          {["PowerPoint の書き出し画像", "スプレッドシートの内容", "共通のテンプレート"].map((label, index) => (
            <li key={label} style={{ "--i": index }}>
              {label}
            </li>
          ))}
        </ul>
      </div>
      <div className="crm-flow__arrow" aria-hidden="true" />
      <div className="crm-flow__col">
        <p className="crm-flow__label">スクリプト</p>
        <div className="crm-flow__tool">
          <span>Google Apps Script / Python</span>
          <strong>資材のHTMLを作る</strong>
          <strong>登録用のCSVを作る</strong>
        </div>
      </div>
      <div className="crm-flow__arrow" aria-hidden="true" />
      <div className="crm-flow__col">
        <p className="crm-flow__label">Veeva</p>
        <div className="crm-flow__user">
          <strong>Vault に一括で登録</strong>
          <strong>iPad で動作を確認</strong>
        </div>
      </div>
      <figcaption>仕組みの説明図です。実際の画面ではありません。</figcaption>
    </figure>
  );
}

function ThreeStepFlow({ label, first, middle, last }) {
  return (
    <figure className="crm-flow" aria-label={label}>
      <div className="crm-flow__col">
        <p className="crm-flow__label">{first.title}</p>
        <ul>
          {first.items.map((text, index) => (
            <li key={text} style={{ "--i": index }}>
              {text}
            </li>
          ))}
        </ul>
      </div>
      <div className="crm-flow__arrow" aria-hidden="true" />
      <div className="crm-flow__col">
        <p className="crm-flow__label">{middle.title}</p>
        <div className="crm-flow__tool">
          <span>{middle.tools}</span>
          {middle.items.map((text) => (
            <strong key={text}>{text}</strong>
          ))}
        </div>
      </div>
      <div className="crm-flow__arrow" aria-hidden="true" />
      <div className="crm-flow__col">
        <p className="crm-flow__label">{last.title}</p>
        <div className="crm-flow__user">
          {last.items.map((text) => (
            <strong key={text}>{text}</strong>
          ))}
        </div>
      </div>
      <figcaption>進め方の説明図です。実際の画面ではありません。</figcaption>
    </figure>
  );
}

export function LpFlow() {
  return (
    <ThreeStepFlow
      label="LPの企画から、デザインの確認と実装、表現の確認と校正を経て公開するまでの図"
      first={{ title: "企画", items: ["病気を知ってもらうページ", "製品紹介", "学会の告知"] }}
      middle={{ title: "制作", tools: "Figma → HTML / CSS / JavaScript", items: ["構成案とデザインの確認", "コーディング"] }}
      last={{ title: "公開の前に", items: ["薬機法に合わせて表現を調整", "校正と品質の確認"] }}
    />
  );
}

export function WebFlow() {
  return (
    <ThreeStepFlow
      label="サイトのデザインからコーディング、WordPress での作り直し、公開後の保守と解析までの図"
      first={{ title: "作ったもの", items: ["LP", "サービス紹介", "コーポレートサイト", "採用サイト", "バナー"] }}
      middle={{
        title: "制作",
        tools: "Photoshop / Illustrator → HTML / CSS / JS",
        items: ["デザイン", "コーディング", "WordPress で作り直し"],
      }}
      last={{ title: "公開のあと", items: ["出向先での改修と保守", "アクセス解析と SEO"] }}
    />
  );
}

// お店や会社のWebサイト制作（概要のみ）の図。概要からデザインと実装まで、ほぼ同じ構成で業種ごとに作る
export function SiteFlow() {
  return (
    <ThreeStepFlow
      label="お店や会社から届いた概要をもとに、構成とデザインを作り、Vue で実装して、業種ごとにサイトを作る流れの図"
      first={{ title: "届くもの", items: ["載せたい内容の概要"] }}
      middle={{
        title: "制作",
        tools: "構成・デザイン → Vue 3 / TypeScript / PHP",
        items: ["構成とデザイン", "実装（スマホ対応）", "お知らせ・お問い合わせ"],
      }}
      last={{ title: "作ったサイト", items: ["ジム", "建築関係の会社", "ほぼ同じ構成で業種ごとにデザイン"] }}
    />
  );
}

export function RegisterFlow() {
  return (
    <ThreeStepFlow
      label="管理シートで登録を待っている行を、見張りのツールが見つけて3つのシステムへ順に登録し、結果をシートとチャットに返す仕組みの図"
      first={{ title: "管理シート", items: ["状況が「登録待ち」の行"] }}
      middle={{
        title: "見張りのツール",
        tools: "Node.js / Puppeteer",
        items: ["3つのシステムへ順に登録", "二重登録を防ぐ", "失敗したら後片付け"],
      }}
      last={{ title: "結果", items: ["シートの状況を更新", "チャットに通知"] }}
    />
  );
}

export function SeminarFlow() {
  return (
    <figure className="crm-flow" aria-label="管理画面で指定したおすすめの記事を、講演会の予約が終わった画面に表示する仕組みの図">
      <div className="crm-flow__col">
        <p className="crm-flow__label">管理画面</p>
        <div className="crm-flow__user">
          <strong>講演会の編集</strong>
          <span className="azure-flow__note">おすすめの記事を ID か URL で3件まで指定</span>
        </div>
      </div>
      <div className="crm-flow__arrow" aria-hidden="true" />
      <div className="crm-flow__col">
        <p className="crm-flow__label">表示の前に</p>
        <ul>
          {["URL から記事を特定", "URL の表記の違いを吸収", "画像の有無を確認"].map((label, index) => (
            <li key={label} style={{ "--i": index }}>
              {label}
            </li>
          ))}
        </ul>
      </div>
      <div className="crm-flow__arrow" aria-hidden="true" />
      <div className="crm-flow__col">
        <p className="crm-flow__label">予約した人の画面</p>
        <div className="crm-flow__tool">
          <span>予約完了のモーダル</span>
          <strong>おすすめの記事</strong>
          <strong>記事の位置へ移動</strong>
        </div>
      </div>
      <figcaption>仕組みの説明図です。実際の画面ではありません。</figcaption>
    </figure>
  );
}

export function CaseVisual({ item, eager = false, zoomable = false }) {
  if (item.figure === "seminar-flow") return <SeminarFlow />;
  if (item.figure === "learning-loop") return <LearningLoop />;
  if (item.figure === "crm-flow") return <CrmFlow />;
  if (item.figure === "power-flow") return <PowerFlow />;
  if (item.figure === "azure-flow") return <AzureFlow />;
  if (item.figure === "clm-flow") return <ClmFlow />;
  if (item.figure === "lp-flow") return <LpFlow />;
  if (item.figure === "web-flow") return <WebFlow />;
  if (item.figure === "site-flow") return <SiteFlow />;
  if (item.figure === "register-flow") return <RegisterFlow />;
  if (item.video) return <OfficeVideo item={item} eager={eager} />;
  return <BrowserFrame image={item.image} eager={eager} zoomable={zoomable} />;
}
