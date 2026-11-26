import type { MatchPreferences } from "../client/api";
import { fetchMatchScore } from "../client/api";
import { requireElement } from "./../dom";

export class MatchController {
	private readonly input: HTMLInputElement = requireElement<HTMLInputElement>("#course-code");

	private readonly button: HTMLButtonElement = requireElement<HTMLButtonElement>("#check-button");

	private readonly message: HTMLParagraphElement = requireElement<HTMLParagraphElement>("#message");

	private readonly workload: HTMLInputElement = requireElement<HTMLInputElement>("#workload");

	private readonly avoidGroup: HTMLInputElement = requireElement<HTMLInputElement>("#avoid-group");

	private readonly avoidFinal: HTMLInputElement = requireElement<HTMLInputElement>("#avoid-final");

	private readonly avoidAttendance: HTMLInputElement = requireElement<HTMLInputElement>("#avoid-attendance");

	public constructor() {
		this.button.addEventListener("click", async () => {
			await this.checkMatch();
		});
	}

	private readPreferences(): MatchPreferences {
		return {
			preferredWorkload: Number(this.workload.value),
			avoidGroupWork: this.avoidGroup.checked,
			avoidFinalExam: this.avoidFinal.checked,
			avoidMandatoryAttendance: this.avoidAttendance.checked,
		};
	}

	private async checkMatch(): Promise<void> {
		const code = this.input.value.trim();

		if (code === "") {
			this.message.textContent = "Please enter a course code";
			return;
		}

		const preferences = this.readPreferences();
		const workload = preferences.preferredWorkload;

		if (!Number.isInteger(workload) || workload < 1 || workload > 5) {
			this.message.textContent = "Workload must be between 1 and 5";
			return;
		}

		const res = await fetchMatchScore(code, preferences);

		if (res.ok === true) {
			this.message.textContent = "Match Score: " + res.value + "/20";
		} else {
			this.message.textContent = "Error: " + res.error;
		}
	}
}
