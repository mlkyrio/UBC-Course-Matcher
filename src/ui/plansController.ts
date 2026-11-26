import { fetchCourses, removeCourse, searchCourses } from "../client/api";
import { renderPlan, renderPlanMessage, renderSearchResults } from "../client/view";
import { requireElement } from "../dom";

export class PlansController {
	private readonly term: HTMLSelectElement = requireElement<HTMLSelectElement>("#plans-term");

	private readonly courseList: HTMLUListElement = requireElement<HTMLUListElement>("#course-list");

	private readonly totalWorkload: HTMLElement = requireElement<HTMLElement>("#total-workload");

	private readonly message: HTMLElement = requireElement<HTMLElement>("#plans-message");

	private readonly searchInput: HTMLInputElement = requireElement<HTMLInputElement>("#search-input");

	private readonly searchButton: HTMLButtonElement = requireElement<HTMLButtonElement>("#search-button");

	private readonly searchMessage: HTMLParagraphElement = requireElement<HTMLParagraphElement>("#search-message");

	private readonly searchResults: HTMLUListElement = requireElement<HTMLUListElement>("#search-results");

	private latestPlanRequest: number = 0;

	public constructor() {
		this.term.addEventListener("change", async () => {
			await this.refreshPlans();
		});

		this.searchButton.addEventListener("click", async () => {
			await this.search();
		});
	}

	public async refreshPlans(): Promise<void> {
		const term = this.term.value;

		if (term !== "TERM1" && term !== "TERM2") {
			return;
		}

		const requestId = ++this.latestPlanRequest;

		renderPlanMessage("Loading...", this.courseList, this.totalWorkload, this.message);

		const res = await fetchCourses(term);

		if (requestId !== this.latestPlanRequest) {
			return;
		}

		if (res.ok === true) {
			renderPlan(res.value, this.courseList, this.totalWorkload, this.message, (code) =>
				this.handleRemoveCourse(code, term),
			);
		} else {
			renderPlanMessage("Error: " + res.error, this.courseList, this.totalWorkload, this.message);
		}
	}

	private async handleRemoveCourse(code: string, term: "TERM1" | "TERM2"): Promise<void> {
		const res = await removeCourse(code, term);

		if (res.ok === true) {
			await this.refreshPlans();

			if (this.term.value === term) {
				this.message.textContent = res.value;
			}
		} else {
			if (this.term.value === term) {
				this.message.textContent = "Error: " + res.error;
			}
		}
	}

	private async search(): Promise<void> {
		const keyword = this.searchInput.value.trim();

		this.searchButton.disabled = true;
		this.searchResults.replaceChildren();
		this.searchMessage.textContent = "Searching...";

		try {
			const res = await searchCourses(keyword);

			if (res.ok === true) {
				renderSearchResults(res.value, this.searchResults, this.searchMessage);
			} else {
				this.searchMessage.textContent = "Error: " + res.error;
			}
		} finally {
			this.searchButton.disabled = false;
		}
	}
}
