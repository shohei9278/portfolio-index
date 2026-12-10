import { cases, profile } from "../data/cases.js";
import { Link } from "../router.jsx";
import { ExternalLink } from "./ExternalLink.jsx";
import { Reveal } from "./Visuals.jsx";

// 経歴と技術は、職務経歴書（2026年12月10日時点）の内容に合わせている
const CAREER = [
  ["2017", "Web制作", "Webサイトのデザインとコーディング"],
  ["2018", "製薬業界向けのCRM", "Veeva CRM / Salesforce のコンテンツ制作と運用、その自動化"],
  ["2021", "フリーランス", "業務ツールの開発（業務の洗い出し・提案から実装まで）、データ処理、AI活用"],
];

const SKILLS = [
  {
    label: "業務分析・提案",
    items: ["ヒアリング", "業務の洗い出し", "改善提案", "要件定義", "PoC"],
    works: ["case-management", "pdf-check", "double-check", "auto-register"],
  },
  {
    label: "フロントエンド",
    items: ["React", "Next.js", "Vue.js", "TypeScript", "JavaScript", "jQuery", "SCSS"],
    works: ["ai-job-dashboard", "techscope-ai", "double-check", "crm-tools", "medical-site", "pharma-lp"],
  },
  {
    label: "バックエンド（経験あり）",
    items: ["Node.js", "NestJS", "FastAPI", "Prisma", "SQL", "PHP", "WordPress"],
    works: ["ai-job-dashboard", "techscope-ai", "case-management", "pdf-check", "medical-site", "web-design-2017"],
  },
  {
    label: "データ・AI",
    items: ["Python", "pandas", "Azure OpenAI Service", "LLM"],
    works: ["azure-migration", "pdf-check", "ai-product-lab"],
  },
  {
    label: "CRM",
    items: ["Salesforce", "Veeva CRM", "Veeva Vault"],
    works: ["crm-tools", "clm-automation"],
  },
  {
    label: "業務の自動化",
    items: ["Power Apps", "Power Automate", "Google Apps Script", "Chrome拡張機能", "Puppeteer"],
    works: ["power-apps", "double-check", "case-management", "auto-register", "clm-automation"],
  },
  {
    label: "デザイン",
    items: ["Figma", "Photoshop", "Illustrator", "Google Analytics"],
    works: ["web-design-2017", "pharma-lp"],
  },
  {
    label: "テスト・CI/CD",
    items: ["GitHub Actions", "Playwright", "E2Eテスト", "単体テスト"],
    works: ["ai-product-lab", "double-check"],
  },
  {
    label: "クラウド・運用",
    items: ["Azure", "Vercel", "Railway", "Docker"],
    works: ["azure-migration", "ai-product-lab"],
  },
];

function titleOf(slug) {
  return cases.find((item) => item.slug === slug)?.shortTitle ?? cases.find((item) => item.slug === slug)?.title;
}

export function AboutSection() {
  return (
    <section className="wrap about" id="about" aria-labelledby="about-title">
      <Reveal className="about__head">
        <p className="about__en" aria-hidden="true">
          ./about
        </p>
        <h2 id="about-title">
          {profile.name}
          <small>Webエンジニア（ヒアリングから実装まで）</small>
        </h2>
      </Reveal>

      <Reveal className="about__grid">
        <div className="about__text">
          <p>
            2017年にWebサイトのデザインとコーディングからキャリアを始め、2018年からは製薬業界向けのCRM（Veeva CRM /
            Salesforce）のコンテンツ制作と運用、その自動化に携わってきました。
          </p>
          <p>
            2021年からはフリーランスとして、業務ツールの開発を手がけています。何を作るかが決まる前の段階から入り、作業者の話を聞いて業務を洗い出し、自動にできるところを提案します。そのうえで要件を決め、小さく試作して進め方を確かめてから、本実装と運用まで担当します。フロントエンドを中心に、API や Python
            のデータ処理、Azure への移行など、バックエンド側の実装もしています。
          </p>
          <div className="about__links">
            <a href="#contact">連絡先</a>
            <ExternalLink href={profile.github} label="about-github">
              GitHub
            </ExternalLink>
            <ExternalLink href={profile.zenn} label="about-zenn">
              Zenn
            </ExternalLink>
          </div>
        </div>

        <ol className="career">
          {CAREER.map(([year, title, detail]) => (
            <li key={year}>
              <span>{year}〜</span>
              <div>
                <strong>{title}</strong>
                <p>{detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </Reveal>

      <Reveal>
        <h3 className="about__label">できることと使える技術</h3>
        <dl className="skills">
          {SKILLS.map((group) => (
            <div key={group.label}>
              <dt>{group.label}</dt>
              <dd>
                <ul className="skills__items">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="skills__works">
                  {group.works.map((slug) => (
                    <Link to={`/work/${slug}`} key={slug}>
                      {titleOf(slug)}
                    </Link>
                  ))}
                </p>
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}
