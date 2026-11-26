// Tailwind resets these elements, so the server-rendered answer needs its own typography inside the bubble.
// Kept next to ChatHtmlUtils: the selectors below mirror the tags that sanitizer allows through.
export const ANSWER_PROSE = [
    "space-y-2 break-words",
    "[&_p]:leading-relaxed",
    "[&_a]:font-medium [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-2 [&_a]:break-all",
    "[&_h1]:text-base [&_h2]:text-sm [&_h3]:text-sm",
    "[&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold",
    "[&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-5 [&_ol]:pl-5 [&_li]:my-0.5",
    "[&_strong]:font-semibold [&_em]:italic",
    "[&_blockquote]:border-l-2 [&_blockquote]:border-default-300 [&_blockquote]:pl-3 [&_blockquote]:text-foreground-600",
    "[&_hr]:my-3 [&_hr]:border-default-200",
    "[&_code]:rounded [&_code]:bg-content2 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-xs",
    "[&_pre]:overflow-x-auto [&_pre]:rounded-small [&_pre]:bg-content2 [&_pre]:p-2 [&_pre]:text-xs",
    "[&_pre_code]:bg-transparent [&_pre_code]:p-0",
    "[&_table]:my-1 [&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_table]:border-collapse",
    "[&_th]:border [&_td]:border [&_th]:border-default-200 [&_td]:border-default-200",
    "[&_th]:bg-content2 [&_th]:px-2 [&_th]:py-1 [&_td]:px-2 [&_td]:py-1",
    "[&_th]:text-left [&_th]:font-semibold [&_th]:whitespace-nowrap",
].join(" ");
