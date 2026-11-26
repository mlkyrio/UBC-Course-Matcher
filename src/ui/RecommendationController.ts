import type { MatchPreferences } from "../client/api";
import { fetchFilteredRecommendations, fetchRecommendations } from "../client/api";
import { renderRecommendations } from "../client/view";
import { requireElement } from "../dom";

export class RecommendationController {
	private readonly term: HTMLSelectElement = requireElement<HTMLSelectElement>("#recommend-term");

	private readonly workload: HTMLInputElement = requireElement<HTMLInputElement>("#recommend-workload");

	private readonly avoidGroup: HTMLInputElement = requireElement<HTMLInputElement>("#recommend-group");

	private readonly avoidFinal: HTMLInputElement = requireElement<HTMLInputElement>("#recommend-final");

	private readonly avoidAttendance: HTMLInputElement = requireElement<HTMLInputElement>("#recommend-attendance");

	private readonly button: HTMLButtonElement = requireElement<HTMLButtonElement>("#recommend-button");

	private readonly message: HTMLParagraphElement = requireElement<HTMLParagraphElement>("#recommend-message");

	private readonly results: HTMLUListElement = requireElement<HTMLUListElement>("#recommend-results");

	private readonly minScoreInput: HTMLInputElement = requireElement<HTMLInputElement>("#min-score");

	private readonly minScoreValue: HTMLElement = requireElement<HTMLElement>("#min-score-value");

	private readonly filterButton: HTMLButtonElement = requireElement<HTMLButtonElement>("#filter-button");

	public constructor() {
		this.button.addEventListener("click", async () => {
			await this.runRecommendations(false);
		});

		this.filterButton.addEventListener("click", async () => {
			await this.runRecommendations(true);
		});

		this.minScoreInput.addEventListener("input", () => {
			this.minScoreValue.textContent = this.minScoreInput.value;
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

	private async runRecommendations(filtered: boolean): Promise<void> {
		const term = this.term.value;
		const minScore = Number(this.minScoreInput.value);

		if (term !== "TERM1" && term !== "TERM2") {
			this.message.textContent = "Invalid term";
			return;
		}

		const preferences = this.readPreferences();

		this.button.disabled = true;
		this.filterButton.disabled = true;
		this.results.replaceChildren();
		this.message.textContent = "Finding recommendations...";

		try {
			const res = filtered
				? await fetchFilteredRecommendations(term, preferences, minScore)
				: await fetchRecommendations(term, preferences);

			if (res.ok === true) {
				const emptyMessage = filtered ? "No courses meet the minimum score." : "No courses available in this term.";

				renderRecommendations(res.value, this.results, this.message, emptyMessage);
			} else {
				this.message.textContent = "Error: " + res.error;
			}
		} finally {
			this.button.disabled = false;
			this.filterButton.disabled = false;
		}
	}
}
