import type { MessageKey } from "@/lib/messages";

export const candidateSteps = (t: (k: MessageKey) => string) => [t("s_apply"), t("s_repair"), t("s_change"), t("s_marks")];
