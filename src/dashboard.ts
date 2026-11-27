import { requireElement } from "./dom";
import { AddCourseController } from "./ui/addCourseController";
import { MatchController } from "./ui/matchController";
import { PlansController } from "./ui/plansController";
import { RecommendationController } from "./ui/RecommendationController";

export class Dashboard {
	private readonly navMatch: HTMLButtonElement = requireElement<HTMLButtonElement>("#nav-match");

	private readonly navAdd: HTMLButtonElement = requireElement<HTMLButtonElement>("#nav-add");

	private readonly navPlans: HTMLButtonElement = requireElement<HTMLButtonElement>("#nav-plans");

	private readonly navRecommend: HTMLButtonElement = requireElement<HTMLButtonElement>("#nav-recommend");

	private readonly matchSection: HTMLElement = requireElement<HTMLElement>("#match-section");

	private readonly addSection: HTMLElement = requireElement<HTMLElement>("#add-course-section");

	private readonly plansSection: HTMLElement = requireElement<HTMLElement>("#plans-section");

	private readonly recommendSection: HTMLElement = requireElement<HTMLElement>("#recommend-section");

	private readonly plans: PlansController = new PlansController();

	public constructor() {
		new MatchController();
		new AddCourseController();
		new RecommendationController();

		this.navMatch.addEventListener("click", () => {
			this.showPage(this.matchSection, this.navMatch);
		});

		this.navAdd.addEventListener("click", () => {
			this.showPage(this.addSection, this.navAdd);
		});

		this.navPlans.addEventListener("click", async () => {
			this.showPage(this.plansSection, this.navPlans);
			await this.plans.refreshPlans();
		});

		this.navRecommend.addEventListener("click", () => {
			this.showPage(this.recommendSection, this.navRecommend);
		});
	}

	private showPage(section: HTMLElement, button: HTMLButtonElement): void {
		this.matchSection.hidden = true;
		this.addSection.hidden = true;
		this.plansSection.hidden = true;
		this.recommendSection.hidden = true;

		this.navMatch.classList.remove("active");
		this.navAdd.classList.remove("active");
		this.navPlans.classList.remove("active");
		this.navRecommend.classList.remove("active");

		section.hidden = false;
		button.classList.add("active");
	}
}
