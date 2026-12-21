import { describe, expect, it } from "vitest";
import { profileFaq } from "@/content/faq";
import { faqSchema } from "@/lib/structured-data";

describe("profile FAQ", () => {
  it("feeds the FAQPage JSON-LD one-to-one", () => {
    const schema = faqSchema();
    expect(schema.mainEntity).toHaveLength(profileFaq.length);
    schema.mainEntity.forEach((q, i) => {
      expect(q.name).toBe(profileFaq[i].question);
      expect(q.acceptedAnswer.text).toBe(profileFaq[i].answer);
    });
  });

  it("names him in every answer so a quoted answer stands alone", () => {
    for (const { answer } of profileFaq) {
      expect(answer).toContain("Chanchal Verma");
    }
  });

  it("has unique questions", () => {
    expect(new Set(profileFaq.map((f) => f.question)).size).toBe(profileFaq.length);
  });
});
