import { useEffect } from "react";
import { AboutSection } from "../components/AboutSection.jsx";
import { CodeTerminal } from "../components/CodeTerminal.jsx";
import { ExternalLink } from "../components/ExternalLink.jsx";
import { LabShowcase } from "../components/LabOffice.jsx";
import { LabStats } from "../components/LabPanels.jsx";
import { useLabNumbers } from "../data/labNumbers.js";
import { BuildBadge, CaseVisual, OfficeVideo, PhaseStrip, Reveal } from "../components/Visuals.jsx";
import { cases, featuredCase, labLinks, personalCases, profile, workCases } from "../data/cases.js";
import { Link } from "../router.jsx";

const READING_STEPS = ["課題", "考えたこと", "判断", "結果", "まだできていないこと"];

// 本番の数字から作る文（AI Product Lab の結果）
function LiveText({ make }) {
  return make(useLabNumbers());
}

function Summary({ summary }) {
  return (
    <dl className="summary">
      {[
        ["課題", summary.problem],
        ["判断", summary.decision],
        ["結果", summary.result],
      ].map(([label, text]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{typeof text === "function" ? <LiveText make={text} /> : text}</dd>
        </div>
      ))}
    </dl>
  );
}

function SectionHead({ english, title, id, children }) {
  return (
    <Reveal className="section-head">
      <p className="section-head__en" aria-hidden="true">
        <span style={{ "--chars": english.length }}>{english}</span>
      </p>
      <div>
        <h2 id={id}>{title}</h2>
        <p>{children}</p>
      </div>
    </Reveal>
  );
}

function caseNumber(item) {
  return String(cases.indexOf(item) + 1).padStart(2, "0");
}

export function HomePage() {
  // 作品ページから「/#about」のように来たときは、描画のあとでその位置へ移動する
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) window.document.getElementById(id)?.scrollIntoView({ behavior: "instant", block: "start" });
  }, []);

  return (
    <>
      <section className="band tone-ink hero-band">
        <div className="wrap hero">
          <div className="hero__copy">
            <p className="hero__name">
              {profile.nameEn}
              <span>
                {" / "}
                <span className="nowrap">Webエンジニア（ヒアリングから実装まで）</span>
              </span>
            </p>
            <h1>
              <span className="nowrap">業務の洗い出しから、</span>
              <br />
              <span className="nowrap">実装・運用まで</span>
              <span className="nowrap">やり切る。</span>
            </h1>
            <p className="hero__lead">
              作業者の話を聞いて業務を洗い出し、自動にできるところの提案から、Webツール・データ処理・AIの組み込みまで実装します。個人では、Claude・GPT・Gemini を社員にした会社を設計して動かしています。
            </p>
            <div className="hero__actions">
              <a href="#featured" className="button button--light">
                AI Product Lab を見る
              </a>
              <a href="#work-title" className="hero__sub-link">
                実務を見る →
              </a>
            </div>
          </div>
          <div className="hero__visual">
            <div aria-hidden="true" className="hero__office">
              <OfficeVideo item={featuredCase} eager decorative />
            </div>
            <CodeTerminal />
          </div>
        </div>
      </section>

      <AboutSection />

      <section className="guide wrap" aria-label="作品の読み方">
        <p>
          すべての作品を、この順番で書いています。
          <br />
          うまくいっていない結果も、そのまま載せています。
        </p>
        <ol>
          {READING_STEPS.map((step, index) => (
            <li key={step}>
              <span aria-hidden="true">{index + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap section" aria-labelledby="personal-title">
        <SectionHead english="./personal" title="個人開発" id="personal-title">
          自分で課題を決めて、作って公開しているものです。AI Product Lab はAIにコードを書かせ、レビューとマージまでAIに任せて、自分は仕組みの設計と判断に回る実験、ほかの2つは基本的に自分でコードを書いたものです。
        </SectionHead>
      </section>

      <section className="band tone-ink" id="featured" aria-labelledby="featured-title">
        <div className="wrap featured">
          <Reveal className="featured__copy">
            <p className="featured__tag">
              <span>{caseNumber(featuredCase)}</span>いちばん見てほしいもの
            </p>
            <h3 id="featured-title">{featuredCase.title}</h3>
            <p className="featured__motto">
              <span className="nowrap">AIに書かせて、</span>
              <span className="nowrap">AIに直させる。</span>
              <br />
              <span className="nowrap">仕組みと判断は、</span>
              <span className="nowrap">私がつくる。</span>
            </p>
            <p className="featured__build">
              <BuildBadge build={featuredCase.build} />
            </p>
            <p>{featuredCase.lead}</p>
            <Link to={`/work/${featuredCase.slug}`} className="button button--light">
              運用の設計と判断を読む
            </Link>
            <p className="featured__quality">
              壊れたら自分で前の版に戻し、予算を見て自分で絞り、AIが作った PR は2社のAIのレビューを通ったら自分でマージします。AIが自分のコードを育て、人の手をどこまで手放せるかを試しています。
              <Link to={`/work/${featuredCase.slug}#autonomy`}>人の手をどこまで手放したかを見る →</Link>
            </p>
            <p className="featured__quality">
              AIが書いたコードは、PRのたびに単体テストとE2E（Playwright）を通してから本番に出し、本番も30分ごとに自動で確かめています。
              <Link to={`/work/${featuredCase.slug}#quality`}>テストとCI/CDを見る →</Link>
            </p>
            <p className="featured__links">
              <ExternalLink href={labLinks.showcase} label="featured-showcase">
                実験の概要
              </ExternalLink>
              <ExternalLink href={labLinks.dashboard} label="featured-dashboard">
                ダッシュボード（閲覧のみ）
              </ExternalLink>
            </p>
          </Reveal>
          <Reveal className="featured__visual">
            <CaseVisual item={featuredCase} />
          </Reveal>
          <Reveal className="featured__summary">
            <Summary summary={featuredCase.summary} />
          </Reveal>
          <div className="featured__features">
            <LabShowcase />
          </div>
          <Reveal className="featured__stats">
            <LabStats />
          </Reveal>
        </div>
      </section>

      <section className="wrap works" aria-label="その他の個人開発">
        {personalCases.map((item) => (
          <Reveal key={item.slug}>
            <Link to={`/work/${item.slug}`} className="work-card">
              <div className={`work-card__stage tone-${item.tone}`}>
                <CaseVisual item={item} />
              </div>
              <div className="work-card__body">
                <p className="work-card__meta">
                  <span>{caseNumber(item)}</span>
                  {item.kicker}
                  <BuildBadge build={item.build} />
                </p>
                <h3>{item.title}</h3>
                <Summary summary={item.summary} />
                <span className="more">詳しく読む</span>
              </div>
            </Link>
          </Reveal>
        ))}
      </section>

      <section className="band tone-sand" aria-labelledby="work-title">
        <div className="wrap section section--band">
          <SectionHead english="./at-work" title="実務" id="work-title">
            仕事で作ったツールは、そのままでは公開できません。ここでは実務で作ったツールの仕組みを、
            架空のデータで動く公開用のデモとして作り直しています。内容を載せられない仕事は、概要だけを紹介します。
            工程の帯は、色の付いたところが担当した工程です。
          </SectionHead>

          {workCases.filter((item) => item.demo).map((item) => (
            <Reveal key={item.slug}>
              <Link to={`/work/${item.slug}`} className="work-wide">
                <div className="work-wide__visual">
                  <CaseVisual item={item} />
                </div>
                <div className="work-wide__body">
                  <p className="work-card__meta">
                    <span>{caseNumber(item)}</span>
                    <em className="demo-badge">公開用デモ</em>
                    <BuildBadge build={item.build} />
                  </p>
                  <h3>{item.title}</h3>
                  <PhaseStrip phases={item.phases} />
                  <Summary summary={item.summary} />
                  <span className="more">考えたことを読む</span>
                </div>
              </Link>
              <Link to={`/demo/${item.slug}`} className="button work-wide__try">
                デモを試す
              </Link>
            </Reveal>
          ))}

          <Reveal className="work-compact">
            <h3 className="work-compact__title">そのほかの実務（概要のみ）</h3>
            <ul>
              {workCases
                .filter((item) => !item.demo)
                .map((item) => (
                  <li key={item.slug}>
                    <Link to={`/work/${item.slug}`} className="compact-card">
                      <p className="work-card__meta">
                        <span>{caseNumber(item)}</span>
                        <BuildBadge build={item.build} />
                      </p>
                      <h4>{item.title}</h4>
                      <PhaseStrip phases={item.phases} />
                      <p className="compact-card__text">{typeof item.summary.result === "function" ? <LiveText make={item.summary.result} /> : item.summary.result}</p>
                      <ul className="compact-card__stack">
                        {item.stack.slice(0, 5).map((tech) => (
                          <li key={tech}>{tech}</li>
                        ))}
                      </ul>
                      <span className="more">詳しく読む</span>
                    </Link>
                  </li>
                ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </>
  );
}
