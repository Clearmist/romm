import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import SettingsToggleRow from "@/app/components/Settings/SettingsToggleRow.vue";
import type { UpdateRom } from "@/app/services/api/rom";
import { romFixture } from "@/app/utils/rom.fixtures";
import AdditionalDetails from "./AdditionalDetails.vue";

vi.mock("vue-i18n");

const RComboboxField = {
  props: {
    label: { type: String, default: "" },
    allowCommas: { type: Boolean, default: false },
  },
  emits: ["update:modelValue"],
  template: `<div />`,
};

function titlesField(wrapper: ReturnType<typeof mountDetails>) {
  const field = wrapper
    .findAllComponents(RComboboxField)
    .find((c) => c.props("label") === "rom.alternative-titles");
  if (!field) throw new Error("Alternative titles field not rendered");
  return field;
}

function mountDetails(rom: UpdateRom) {
  return mount(AdditionalDetails, {
    props: { rom },
    global: {
      stubs: { RComboboxField, RDateField: true, RTextField: true },
    },
  });
}

describe("AdditionalDetails alternative titles", () => {
  it("writes the titles into the manual metadata", async () => {
    const rom = romFixture({ manual_metadata: { genres: ["Racing"] } });
    const wrapper = mountDetails(rom);

    await titlesField(wrapper).vm.$emit("update:modelValue", ["ACNH"]);

    expect(wrapper.emitted("update:rom")?.[0]?.[0]).toMatchObject({
      manual_metadata: { genres: ["Racing"], alternative_names: ["ACNH"] },
    });
  });

  it("keeps the commas inside a title", () => {
    const wrapper = mountDetails(romFixture({}));

    expect(titlesField(wrapper).props("allowCommas")).toBe(true);
  });

  it("clears the titles", async () => {
    const rom = romFixture({
      manual_metadata: { alternative_names: ["ACNH"] },
    });
    const wrapper = mountDetails(rom);

    await titlesField(wrapper).vm.$emit("update:modelValue", []);

    expect(wrapper.emitted("update:rom")?.[0]?.[0]).toMatchObject({
      manual_metadata: { alternative_names: [] },
    });
  });
});

describe("AdditionalDetails export toggle", () => {
  it("excludes the rom from exports", async () => {
    const wrapper = mountDetails({
      ...romFixture({}),
      exclude_from_export: false,
    });

    await wrapper.getComponent(SettingsToggleRow).trigger("click");

    expect(wrapper.emitted("update:rom")?.[0]?.[0]).toMatchObject({
      exclude_from_export: true,
    });
  });

  it("is disabled until the stored value is known", () => {
    const wrapper = mountDetails(romFixture({}));

    expect(wrapper.getComponent(SettingsToggleRow).props("disabled")).toBe(
      true,
    );
  });

  it.each(["is_physical", "is_metadata_only"] as const)(
    "is absent when %s",
    (flag) => {
      const wrapper = mountDetails(romFixture({ [flag]: true }));

      expect(wrapper.findComponent(SettingsToggleRow).exists()).toBe(false);
    },
  );
});
