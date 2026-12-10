import { describe, expect, it } from "vitest";

import { EMPTY_PAYMENT_TYPE_FORM, type PaymentType } from "@/features/payment-type/types/paymentTypeTypes";
import { filterPaymentTypes } from "@/features/payment-type/utils/paymentTypeDisplay";
import { toPaymentTypePayload, validatePaymentType } from "@/features/payment-type/validators/paymentTypeValidators";

describe("validatePaymentType", () => {
  it("exige nome", () => {
    expect(validatePaymentType(EMPTY_PAYMENT_TYPE_FORM).name).toBeDefined();
    expect(validatePaymentType({ ...EMPTY_PAYMENT_TYPE_FORM, name: "A" })).toEqual({});
  });
});

describe("toPaymentTypePayload", () => {
  it("limpa campos", () => {
    expect(toPaymentTypePayload({ name: " A ", description: " ", isActive: false })).toEqual({ name: "A", description: null, isActive: false });
  });
});

describe("filterPaymentTypes", () => {
  it("busca por nome e descrição", () => {
    const list: PaymentType[] = [
      { id: 1, name: "Pix", description: "Instantâneo", isActive: true },
      { id: 2, name: "Cartão de crédito", description: null, isActive: true },
    ];
    expect(filterPaymentTypes(list, "instant")).toHaveLength(1);
    expect(filterPaymentTypes(list, "i")).toHaveLength(2);
  });
});
