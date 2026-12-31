import { describe, expect, it } from "vitest";

import { arrivalLabel, authorIdentity, completesYear, excerpt, isLongText, stampLabel, tenureLabel, upcomingLabel } from "@/features/community/utils/community";

describe("community", () => {
  it("mostra hoje, ontem ou a data", () => {
    const today = "2027-01-01";

    expect(stampLabel("2027-01-01T08:05:10", today)).toBe("Hoje às 08:05");
    expect(stampLabel("2026-12-31T23:59:59.123", today)).toBe("Ontem às 23:59");
    expect(stampLabel("2026-12-30T07:00:00", today)).toBe("30/12/2026 às 07:00");
  });

  it("mostra a equipe com o nome e o logo da academia", () => {
    const company = { name: "FiqueFino", imagePath: "/logo" };

    expect(authorIdentity({ studentId: null, name: "Paula", imagePath: null, staff: true }, company)).toEqual(company);
    expect(authorIdentity({ studentId: 1, name: "Ana Souza", imagePath: null, staff: false }, company)).toEqual({ name: "Ana Souza", imagePath: null });
  });

  it("mostra quando é o aniversário e quando o aluno chegou", () => {
    const today = "2026-12-31";

    expect([today, "2027-01-01", "2027-01-05"].map((date) => upcomingLabel(date, today))).toEqual(["Hoje", "Amanhã", "05/01"]);
    expect([today, "2026-12-30", "2026-12-20"].map((date) => arrivalLabel(date, today))).toEqual(["Hoje", "Ontem", "Há 11 dias"]);
  });

  it("calcula o tempo de academia", () => {
    expect(tenureLabel("2024-09-30", "2026-12-31")).toBe("2 anos e 3 meses");
    expect(tenureLabel("2025-12-31", "2026-12-31")).toBe("1 ano");
    expect(tenureLabel("2026-01-31", "2026-02-28")).toBe("1 mês");
    expect(tenureLabel("2026-12-20", "2026-12-31")).toBe("Menos de 1 mês");
  });

  it("reconhece quem completa ano hoje", () => {
    expect(completesYear("2024-12-31", "2026-12-31")).toBe(true);
    expect(completesYear("2024-02-29", "2026-02-28")).toBe(true);
    expect(completesYear("2024-12-30", "2026-12-31")).toBe(false);
    expect(completesYear("2026-12-31", "2026-12-31")).toBe(false);
  });

  it("recolhe só texto longo", () => {
    expect([isLongText("oi"), isLongText("a".repeat(281)), isLongText("a\n".repeat(7))]).toEqual([false, true, true]);
  });

  it("resume o texto em uma linha", () => {
    expect(excerpt("um\n dois")).toBe("um dois");
    expect(excerpt("abcdef", 3)).toBe("abc...");
  });
});
