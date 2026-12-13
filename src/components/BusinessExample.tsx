import Image from "next/image";
import type { Company } from "@/lib/content";

export function BusinessExample({company, zh, sizes}: {company: Company; zh: boolean; sizes: string}) {
  if (company.slug === "ai-agent-coach") {
    const stages = zh ? [
      ["输入", "一份更新说明和团队的验收标准"],
      ["AI 整理", "对照变更，列出已覆盖与尚待检查的项目"],
      ["人工复核", "负责人验证关键路径，再决定能否发布"],
    ] : [
      ["Input", "Release notes and team acceptance criteria"],
      ["AI draft", "Map the changes to checks and flag gaps in coverage"],
      ["Review", "A team lead tests critical paths and makes the release decision"],
    ];
    return (
      <div className="example-workflow p-5 sm:p-10">
        <p className="eyebrow text-[#a7b3c3]">{zh ? "工作流示例" : "Illustrative workflow"}</p>
        <p className="mt-5 text-2xl sm:text-3xl">{zh ? "从更新说明到发布检查表" : "From release notes to a QA checklist"}</p>
        <ol className="mt-8">
          {stages.map(([label, value],index) => (
            <li key={label} className="grid gap-2 border-t border-[#414957] py-5 text-[15px] leading-6 sm:grid-cols-[8rem_1fr]">
              <span className="font-medium text-[#b5c7de]">0{index+1}　{label}</span>
              <span>{value}</span>
            </li>
          ))}
        </ol>
      </div>
    );
  }
  const travel = company.slug === "localhost";
  return (
    <div className="relative">
      <Image
        src={travel ? "/images/portfolio/huizhou.webp" : "/images/portfolio/bioaxis-illustration.webp"}
        width={1280} height={680} sizes={sizes}
        alt={travel
          ? (zh ? "安徽宏村，水面倒映徽派民居" : "Waterside houses in Hongcun, Anhui")
          : (zh ? "实验室耗材示意图" : "Illustration of laboratory consumables")}
        className="aspect-[16/9] h-auto w-full object-cover"
      />
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-5 py-4 text-sm text-[#c9c5b9]">
        {travel ? <>
          <span>{zh ? "安徽 · 宏村" : "Hongcun, Anhui"}</span>
          <a className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ivory"
            href="https://unsplash.com/photos/traditional-chinese-village-architecture-reflected-in-water-m5ho9Bcs1NI"
            target="_blank" rel="noopener noreferrer">Himmel S / Unsplash ↗</a>
        </> : <span>{zh ? "AI 生成示意图，具体产品和库存需另行确认。" : "AI illustration. Product details and availability require confirmation."}</span>}
      </div>
    </div>
  );
}
