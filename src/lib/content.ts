import {
  localhostProductSite,
  publicCompanyLinks,
  publicContact,
  recordedCompanyLinks,
} from "@/lib/public-config";
import { homeIdentity, portfolioCaptureDate } from "@/lib/site-meta";

export type Locale = "en" | "zh";

export type EvidenceProof = {
  label: string;
  href: string;
};

export type Company = {
  slug: string;
  title: string;
  vertical: string;
  overview: string;
  headline: string;
  status: string;
  example: {
    linkLabel: string;
    question: string;
    steps: [string, string, string, string];
    outcome: string;
    task?: EvidenceProof;
    resource?: EvidenceProof;
  };
  task: EvidenceProof;
  href: string;
  evidence: {
    sourceHref: string;
    image: string;
    imageAlt: string;
    decision: string;
    proof: EvidenceProof[];
  };
};

export type SiteContent = {
  lang: string;
  navItems: { label: string; href: string }[];
  languageSwitch: { label: string; href: string; lang: string };
  hero: {
    eyebrow: string;
    title: string;
    titleLines?: readonly string[];
    body: string;
    primaryCta: string;
    primaryHref: string;
    secondaryCta: string;
    secondaryHref: string;
  };
  thesis: { eyebrow: string; title: string; body: string };
  build?: {
    eyebrow: string;
    title: string;
    titleLines?: string[];
    body: string[];
    signature?: string;
    letterLabel?: string;
    letterHref?: string;
  };
  companies: {
    title: string;
    chapterLabel: string;
    visitLabel: string;
    externalLinkLabel: string;
    items: Company[];
  };
  portfolio: {
    eyebrow: string;
    title: string;
    body: string;
    evidenceLabel: string;
    evidenceSourceLabel: string;
    screenshotLabel: string;
    evidenceVerifiedLabel: string;
    evidenceNote: string;
    proofLabel: string;
    chapterNavLabel: string;
    backLabel: string;
    previousLabel: string;
    nextLabel: string;
    modelLabel: string;
  };
  model: {
    eyebrow: string;
    title: string;
    chooserLabel: string;
    steps: [string, string, string, string];
    outcomeLabel: string;
    chapterLabel: string;
    destinationLanguage: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    bodyPrefix: string;
    pathwaysLabel: string;
    pathways: {
      audience: string;
      body: string;
    }[];
    companiesLabel: string;
    ctaLabel: string;
    contactValue: string;
    contactHref: string;
    contactExternal: boolean;
    channelNote: string;
    externalLinkLabel: string;
  };
  directions?: {
    eyebrow: string;
    title: string;
    body: string[];
    signals: string[];
  };
  footer: {
    line: string;
    backToTopLabel: string;
    privacyLabel: string;
    privacyHref: string;
    letterLabel: string;
    letterHref: string;
  };
};

const companyLinks = publicCompanyLinks;
const githubProfile = publicContact.kind === "profile" && new URL(publicContact.href).hostname === "github.com";

const evidenceLinks = {
  agentCoach: {
    recipes: new URL("recipes", recordedCompanyLinks.agentCoach).href,
    clients: new URL("become-a-client", recordedCompanyLinks.agentCoach).href,
    coaches: new URL("become-a-coach", recordedCompanyLinks.agentCoach).href,
  },
  localhost: {
    routes: new URL("journeys", localhostProductSite).href,
    shanxi: new URL("china/shanxi", localhostProductSite).href,
    shanxiInquiry: new URL("inquiry?type=traveler&route=shanxi", localhostProductSite).href,
    inquiry: new URL("inquiry?type=traveler", localhostProductSite).href,
    trust: new URL("trust", localhostProductSite).href,
  },
  bioaxis: {
    readySupply: new URL("ready-supply", recordedCompanyLinks.bioaxis).href,
    equivalents: new URL("equivalent-finder", recordedCompanyLinks.bioaxis).href,
    quote: new URL("request-quote", recordedCompanyLinks.bioaxis).href,
  },
} as const;

export const siteContent: Record<Locale, SiteContent> = {
  en: {
    lang: "en",
    navItems: [
      { label: "Group", href: "#thesis" },
      { label: "Companies", href: "#companies" },
      { label: "Model", href: "#model" },
      { label: "Partnerships", href: "#contact" },
    ],
    languageSwitch: { label: "中文", href: "/zh", lang: "zh-CN" },
    hero: {
      eyebrow: homeIdentity.en.positioning,
      title: homeIdentity.en.lines.join(" "),
      body: "Xentra builds shared AI tools and sets standards for human review. Our three companies work directly with customers and deliver the results.",
      primaryCta: "Explore companies",
      primaryHref: "#companies",
      secondaryCta: "How we work",
      secondaryHref: "#model",
    },
    thesis: {
      eyebrow: "Market selection",
      title: "Why these markets?",
      body: "Is a release ready? Can a traveler cover this route in four days? Are two supplies interchangeable? In each market, someone with firsthand knowledge needs to check the details before a customer can decide.",
    },
    build: {
      eyebrow: "From the Founder",
      title: "I want to build companies that become more trusted as they grow.",
      body: [
        "I enter fewer markets, learn where judgment breaks down, and stay for delivery. Xentra is my test of whether that discipline can hold across very different businesses.",
      ],
      signature: "Founder, Xentra",
      letterLabel: "Read the founder letter",
      letterHref: "/letter",
    },
    companies: {
      title: "Operating companies",
      chapterLabel: "Details",
      visitLabel: "Visit site",
      externalLinkLabel: "opens in a new tab",
      items: [
        {
          slug: "ai-agent-coach",
          title: "AI Agent Coach",
          vertical: homeIdentity.en.sectors[0],
          overview: "See which steps need human review.",
          headline: "Explore how teams use AI for a task and where a person needs to review the result.",
          status: "Workflow previews are available. Client and coach applications are closed.",
          example: {
            linkLabel: "See a release review",
            question: "Is the new checkout ready to ship?",
            steps: [
              "Match release notes to checkout requirements.",
              "Ask AI to flag gaps in the test plan, such as payment retries.",
              "A tester retries a payment and checks for duplicate orders.",
              "Send results and open questions to the release owner.",
            ],
            outcome: "Delay release until a test confirms that retrying a payment creates only one order.",
          },
          task: { label: "Browse workflows", href: evidenceLinks.agentCoach.recipes },
          href: companyLinks.agentCoach,
          evidence: {
            sourceHref: recordedCompanyLinks.agentCoach,
            image: "/images/portfolio/ai-agent-coach.jpg",
            imageAlt:
              "AI Agent Coach homepage showing professional AI coaches organized by industry.",
            decision:
              "How does AI become part of the work, not another tool people stop using?",
            proof: [
              {
                label: "Workflow previews",
                href: evidenceLinks.agentCoach.recipes,
              },
              { label: "Client overview", href: evidenceLinks.agentCoach.clients },
              {
                label: "Coach overview",
                href: evidenceLinks.agentCoach.coaches,
              },
            ],
          },
        },
        {
          slug: "localhost",
          title: "Localhost",
          vertical: homeIdentity.en.sectors[1],
          overview: "Build a route with a local host.",
          headline: "Plan a private journey through China with local hosts who know the places you want to explore.",
          status: "Browse routes or share your plans with Localhost Global.",
          example: {
            linkLabel: "See a route review",
            question: "Four days in Shanxi. What fits?",
            steps: [
              "List arrival city, dates and must-see sites.",
              "Use AI to compare drive times from Taiyuan and Datong.",
              "A local host checks opening hours and time at each site.",
              "Draft a daily route and flag unconfirmed stops.",
            ],
            outcome: "Day two in Datong. Visit Yungang Grottoes in the morning. Check opening hours and travel time before adding a second stop.",
            task: { label: "Plan a Shanxi trip", href: evidenceLinks.localhost.shanxiInquiry },
            resource: { label: "View route", href: evidenceLinks.localhost.shanxi },
          },
          task: { label: "Plan a private trip", href: evidenceLinks.localhost.inquiry },
          href: companyLinks.localhost,
          evidence: {
            sourceHref: recordedCompanyLinks.localhost,
            image: "/images/portfolio/localhost.jpg",
            imageAlt:
              "Localhost Global homepage showing a private China route shaped by local hosts.",
            decision:
              "Who can help me enter a place without reducing it to a checklist?",
            proof: [
              { label: "Route previews", href: evidenceLinks.localhost.routes },
              {
                label: "Private route intake",
                href: evidenceLinks.localhost.inquiry,
              },
              {
                label: "Published trust model",
                href: evidenceLinks.localhost.trust,
              },
            ],
          },
        },
        {
          slug: "bioaxis",
          title: "BioAxis",
          vertical: homeIdentity.en.sectors[2],
          overview: "Compare pack sizes and unit prices.",
          headline: "Compare consumables, request supplier documents and put together a sourcing brief.",
          status: "Availability and alternatives are reviewed on request.",
          example: {
            linkLabel: "See a sourcing review",
            question: "Are the quotes comparable?",
            steps: [
              "List item codes, pack sizes and quantities.",
              "Ask AI to flag mismatched units and missing documents.",
              "The buyer checks pack sizes with the supplier.",
              "Separate confirmed unit prices from open questions.",
            ],
            outcome: "Quote B omits the number of units per carton. Confirm the pack size before comparing unit prices.",
            resource: { label: "Check supply", href: evidenceLinks.bioaxis.readySupply },
          },
          task: { label: "Request a quote", href: evidenceLinks.bioaxis.quote },
          href: companyLinks.bioaxis,
          evidence: {
            sourceHref: recordedCompanyLinks.bioaxis,
            image: "/images/portfolio/bioaxis.jpg",
            imageAlt:
              "BioAxis homepage showing a structured sourcing request for life science consumables.",
            decision:
              "Which option will fit the experiment, arrive, and hold up?",
            proof: [
              {
                label: "Availability check",
                href: evidenceLinks.bioaxis.readySupply,
              },
              {
                label: "Equivalent review",
                href: evidenceLinks.bioaxis.equivalents,
              },
              { label: "Sourcing request", href: evidenceLinks.bioaxis.quote },
            ],
          },
        },
      ],
    },
    portfolio: {
      eyebrow: "Group Architecture",
      title: "Who checks the details?",
      body: "Each company applies the group’s review standards to a different decision.",
      evidenceLabel: "Website archive",
      evidenceSourceLabel: "Screenshot source",
      screenshotLabel: "View full-size screenshot",
      evidenceVerifiedLabel: `Screenshots: ${portfolioCaptureDate.english}`,
      evidenceNote:
        "Screenshots are historical. Product links point to public pages, not a guarantee of access, performance, or endorsement.",
      proofLabel: "Public product paths",
      chapterNavLabel: "Chapter links",
      backLabel: "Back to architecture",
      previousLabel: "Previous company",
      nextLabel: "Next company",
      modelLabel: "Operating model",
    },
    model: {
      eyebrow: "Operating model  /  Examples",
      title: "From brief to delivery",
      chooserLabel: "Explore the process by company",
      steps: ["Structure", "Reason", "Verify", "Deliver"],
      outcomeLabel: "Sample output",
      chapterLabel: "About",
      destinationLanguage: "",
    },
    directions: {
      eyebrow: "New Directions",
      title: "The next company starts with a hard-to-serve market.",
      body: [
        "We look for markets where information is abundant but difficult to compare, trust depends on context, and the final result still requires real-world execution.",
      ],
      signals: [
        "The right choice is difficult to see.",
        "A wrong decision is expensive.",
        "Trust depends on context, not reach.",
        "Customers pay for certainty.",
        "Delivery cannot be abstracted away.",
      ],
    },
    contact: {
      eyebrow: "Xentra Group",
      title: "Business inquiries",
      pathwaysLabel: "Who we look to partner with",
      pathways: [
        {
          audience: "Operators",
          body: "Build a team in a market you know and take responsibility for what customers receive.",
        },
        {
          audience: "Industry experts",
          body: "Check the assumptions behind a recommendation and flag risks before a customer commits.",
        },
        {
          audience: "Long-term investors",
          body: "Support a company as it tests demand, builds a team and earns repeat business.",
        },
      ],
      companiesLabel: "Company services",
      bodyPrefix:
        publicContact.kind === "profile"
          ? "Public build record"
          : "Verified public contact",
      ctaLabel:
        publicContact.kind === "profile"
          ? (githubProfile ? "Public projects on GitHub" : "Public build record")
          : "Email Xentra",
      contactValue: publicContact.value,
      contactHref: publicContact.href,
      contactExternal: publicContact.opensNewWindow,
      channelNote:
        publicContact.kind === "profile"
          ? "We are not accepting partnership inquiries at this time."
          : "This link opens your email client. Nothing is submitted on this site.",
      externalLinkLabel: "opens in a new tab",
    },
    footer: {
      line: "Xentra — AI-native operating group for trust-heavy markets.",
      backToTopLabel: "Back to top",
      privacyLabel: "Privacy",
      privacyHref: "/privacy",
      letterLabel: "Founder letter",
      letterHref: "/letter",
    },
  },
  zh: {
    lang: "zh-CN",
    navItems: [
      { label: "集团", href: "#thesis" },
      { label: "业务", href: "#companies" },
      { label: "方法", href: "#model" },
      { label: "合作", href: "#contact" },
    ],
    languageSwitch: { label: "EN", href: "/", lang: "en" },
    hero: {
      eyebrow: homeIdentity.zh.positioning,
      title: homeIdentity.zh.lines.join(""),
      titleLines: homeIdentity.zh.lines,
      body: "Xentra 开发 AI 工具，制定人工复核标准。\n旗下三家公司直接服务客户，对交付负责。",
      primaryCta: "查看业务",
      primaryHref: "#companies",
      secondaryCta: "了解方法",
      secondaryHref: "#model",
    },
    thesis: {
      eyebrow: "选择市场",
      title: "为什么是这三个市场？",
      body: "新版本能否发布？四天能否走完一条古建路线？两款耗材能否互换？在这三个市场，客户做决定前，都需要熟悉业务的人核实关键细节。",
    },
    build: {
      eyebrow: "创始人手记",
      title: "我想建立的公司，规模越大，越值得信任。",
      titleLines: ["我想建立的公司，", "规模越大，", "越值得信任。"],
      body: [
        "我选择少进入几个市场，把问题理解得更深，并留在交付现场。Xentra 要验证的，是这份运营纪律能否在不同业务里长期成立。",
      ],
      signature: "Xentra 创始人",
      letterLabel: "阅读创始人手记",
      letterHref: "/zh/letter",
    },
    companies: {
      title: "旗下公司",
      chapterLabel: "业务详情",
      visitLabel: "访问网站",
      externalLinkLabel: "在新窗口打开",
      items: [
        {
          slug: "ai-agent-coach",
          title: "AI Agent Coach",
          vertical: homeIdentity.zh.sectors[0],
          overview: "看哪些步骤需要人工复核。",
          headline: "为专业团队拆解任务，标明 AI 可以处理的步骤和需要人复核的部分。",
          status: "目前提供工作流示例预览，客户与教练申请暂未开放。",
          example: {
            linkLabel: "看发布复核示例",
            question: "新版结账流程能上线吗？",
            steps: [
              "把更新说明与团队的结账验收标准逐项对应。",
              "用 AI 找出测试计划漏掉的场景，例如支付中断后重试。",
              "测试人员模拟支付中断，重试后核对是否重复下单。",
              "列出测试结果和待确认项，交给发布负责人。",
            ],
            outcome: "建议暂缓上线。先确认支付中断后重试只会生成一笔订单。",
          },
          task: { label: "查看工作流示例", href: evidenceLinks.agentCoach.recipes },
          href: companyLinks.agentCoach,
          evidence: {
            sourceHref: recordedCompanyLinks.agentCoach,
            image: "/images/portfolio/ai-agent-coach.jpg",
            imageAlt: "AI Agent Coach 官网，展示按行业组织的专业 AI 教练。",
            decision: "怎样让 AI 真正进入工作，而不是又一个很快被放弃的工具？",
            proof: [
              { label: "工作流示例", href: evidenceLinks.agentCoach.recipes },
              { label: "客户说明", href: evidenceLinks.agentCoach.clients },
              { label: "教练说明", href: evidenceLinks.agentCoach.coaches },
            ],
          },
        },
        {
          slug: "localhost",
          title: "Localhost",
          vertical: homeIdentity.zh.sectors[1],
          overview: "和当地主理人一起规划路线。",
          headline: "为来华旅行者设计私人路线，匹配熟悉当地文化的主理人。",
          status: "可浏览路线，或向 Localhost Global 说明旅行需求。",
          example: {
            linkLabel: "看路线核对示例",
            question: "只有四天，山西怎么走？",
            steps: [
              "列出抵达城市、可用天数和最想看的古建筑。",
              "用 AI 比较从太原或大同出发的路线，估算每天的车程。",
              "请当地主理人核实开放时间和车程，确认每一站能停留多久。",
              "整理成逐日路线，单独列出仍待确认的安排。",
            ],
            outcome: "第二天在大同，上午留给云冈石窟。下午能否再加一站，要先核实开放时间和车程。",
            task: { label: "咨询山西行程", href: evidenceLinks.localhost.shanxiInquiry },
            resource: { label: "查看路线", href: evidenceLinks.localhost.shanxi },
          },
          task: { label: "说明旅行需求", href: evidenceLinks.localhost.inquiry },
          href: companyLinks.localhost,
          evidence: {
            sourceHref: recordedCompanyLinks.localhost,
            image: "/images/portfolio/localhost.jpg",
            imageAlt: "Localhost Global 官网，展示由本地主理人设计的私人中国路线。",
            decision: "谁能带我进入一个地方，而不是只带我去一串景点？",
            proof: [
              { label: "公开路线样本", href: evidenceLinks.localhost.routes },
              { label: "私人路线需求表", href: evidenceLinks.localhost.inquiry },
              { label: "信任机制说明", href: evidenceLinks.localhost.trust },
            ],
          },
        },
        {
          slug: "bioaxis",
          title: "BioAxis",
          vertical: homeIdentity.zh.sectors[2],
          overview: "核对包装规格，比较耗材单价。",
          headline: "为实验室和采购团队梳理耗材需求，核对替代选项和供应文件。",
          status: "供货情况与替代方案需逐项核查。",
          example: {
            linkLabel: "看采购比价示例",
            question: "耗材报价能直接比吗？",
            steps: [
              "列出两份报价中的货号、包装单位和采购数量。",
              "用 AI 标出计价单位不一致和供应文件缺失的地方。",
              "采购人员对照原始报价核实每箱数量，向供应商确认缺项。",
              "交付比价表，分开列出已核实的单价和待确认的问题。",
            ],
            outcome: "报价 B 缺少每箱件数。等供应商确认后，再换算成单价比较。",
            resource: { label: "核查供货", href: evidenceLinks.bioaxis.readySupply },
          },
          task: { label: "填写采购需求", href: evidenceLinks.bioaxis.quote },
          href: companyLinks.bioaxis,
          evidence: {
            sourceHref: recordedCompanyLinks.bioaxis,
            image: "/images/portfolio/bioaxis.jpg",
            imageAlt: "BioAxis 官网，展示生命科学耗材的结构化采购请求。",
            decision: "哪个产品真正适合实验、可以交付，也经得起核对？",
            proof: [
              { label: "供货情况核查", href: evidenceLinks.bioaxis.readySupply },
              { label: "替代品评估", href: evidenceLinks.bioaxis.equivalents },
              { label: "采购需求入口", href: evidenceLinks.bioaxis.quote },
            ],
          },
        },
      ],
    },
    portfolio: {
      eyebrow: "集团架构",
      title: "谁来核实关键细节？",
      body: "集团制定验证标准，具体的判断由各业务团队负责。",
      evidenceLabel: "官网存档",
      evidenceSourceLabel: "截图来源",
      screenshotLabel: "查看原图",
      evidenceVerifiedLabel: `截图于 ${portfolioCaptureDate.chinese}`,
      evidenceNote: "截图为历史记录。链接指向公开页面，不代表服务开放、业绩承诺或第三方背书。",
      proofLabel: "公开产品入口",
      chapterNavLabel: "章节链接",
      backLabel: "返回集团架构",
      previousLabel: "上一家公司",
      nextLabel: "下一家公司",
      modelLabel: "运营方法",
    },
    model: {
      eyebrow: "运营方法  /  业务示例",
      title: "从需求到交付",
      chooserLabel: "选择公司，查看运营示例",
      steps: ["整理", "判断", "验证", "交付"],
      outcomeLabel: "交付示例",
      chapterLabel: "了解",
      destinationLanguage: "英文",
    },
    directions: {
      eyebrow: "新业务方向",
      title: "从难服务的市场开始。",
      body: [
        "我们寻找的不是更大的流量入口，而是那些信息很多、选择难比、信任稀缺，且最终结果依赖现实交付的市场。",
      ],
      signals: [
        "信息足够多，仍然难判断",
        "选择足够多，仍然不敢决定",
        "用户愿意为确定性付费",
        "关键语境无法被纯软件替代",
        "结果必须有人负责交付",
      ],
    },
    contact: {
      eyebrow: "Xentra 集团",
      title: "业务咨询与合作",
      pathwaysLabel: "我们希望与谁合作",
      pathways: [
        {
          audience: "业务运营者",
          body: "熟悉一个市场，能带队服务客户，并对交付结果负责。",
        },
        {
          audience: "行业专家",
          body: "能核对方案的关键依据，在客户做决定前指出容易忽略的风险。",
        },
        {
          audience: "长期投资者",
          body: "愿意支持团队验证市场需求、培养人才，逐步建立稳定的客户关系。",
        },
      ],
      companiesLabel: "业务入口 · 英文网站",
      bodyPrefix:
        publicContact.kind === "profile" ? "公开构建记录" : "已核验联系入口",
      ctaLabel:
        publicContact.kind === "profile"
          ? (githubProfile ? "GitHub 公开项目" : "公开构建记录")
          : "邮件联系 Xentra",
      contactValue: publicContact.value,
      contactHref: publicContact.href,
      contactExternal: publicContact.opensNewWindow,
      channelNote:
        publicContact.kind === "profile"
          ? "集团暂未开放合作咨询。"
          : "链接会打开邮件客户端，本页不会收集或提交信息。",
      externalLinkLabel: "在新窗口打开",
    },
    footer: {
      line: "Xentra — 把复杂市场，做成可信系统。",
      backToTopLabel: "返回顶部",
      privacyLabel: "隐私说明",
      privacyHref: "/zh/privacy",
      letterLabel: "创始人手记",
      letterHref: "/zh/letter",
    },
  },
};
