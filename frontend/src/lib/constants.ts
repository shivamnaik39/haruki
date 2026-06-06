import { AssetType } from "@/types";

export const TAG_SUGGESTIONS: Record<AssetType, string[]> = {
  [AssetType.EQUITY]: ["long-term", "tax-saving", "high-risk", "SIP"],
  [AssetType.DEBT]: ["low-risk", "fixed-return", "tax-saving", "emergency"],
  [AssetType.GOLD]: ["hedge", "physical", "long-term"],
  [AssetType.CASH]: ["emergency-fund", "liquid", "savings"],
  [AssetType.REAL_ESTATE]: ["long-term", "illiquid", "rental"],
};
