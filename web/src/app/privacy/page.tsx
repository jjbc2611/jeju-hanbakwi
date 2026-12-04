// 개인정보 처리방침 · 수집 이용 동의서. 로그인 안내의 "보기"와 스토어 등록(개인정보처리방침 주소)이 이 주소를 씁니다.
// 글은 brand.ts 의 PRIVACY_POLICY 한 곳에서 고칩니다(앱은 brand.dart).
import type { Metadata } from "next";
import { PRIVACY_POLICY } from "@/lib/brand";

export const metadata: Metadata = { title: PRIVACY_POLICY.title };

export default function PrivacyPage() {
  const [consent, ...rest] = PRIVACY_POLICY.sections;
  return (
    <article className="mx-auto max-w-2xl space-y-6 rounded-card border border-line bg-surface p-6 text-sm leading-relaxed md:p-8">
      <header>
        <h1 className="text-2xl font-bold">{PRIVACY_POLICY.title}</h1>
        <p className="mt-1 text-muted">{PRIVACY_POLICY.effective}</p>
      </header>
      <section className="space-y-2">
        <h2 className="text-base font-bold">{consent.title}</h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-sand">
                {["항목", "목적", "보관 기간"].map((h) => (
                  <th key={h} className="border border-line p-2 text-left">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PRIVACY_POLICY.consentTable.map((row) => (
                <tr key={row.item}>
                  <td className="border border-line p-2">{row.item}</td>
                  <td className="border border-line p-2">{row.purpose}</td>
                  <td className="border border-line p-2">{row.keep}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>{consent.body}</p>
      </section>
      {rest.map((section) => (
        <section key={section.title} className="space-y-1">
          <h2 className="text-base font-bold">{section.title}</h2>
          <p>{section.body}</p>
        </section>
      ))}
    </article>
  );
}
