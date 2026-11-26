import type { CourseData, MatchPreferences } from "./client/api";
import {
	addCourse,
	fetchCourses,
	fetchFilteredRecommendations,
	fetchMatchScore,
	fetchRecommendations,
	removeCourse,
	searchCourses,
} from "./client/api";
import { renderPlan, renderPlanMessage, renderRecommendations, renderSearchResults } from "./client/view";

const input = document.querySelector<HTMLInputElement>("#course-code");
const button = document.querySelector<HTMLButtonElement>("#check-button");
const message = document.querySelector<HTMLParagraphElement>("#message");
const workload = document.querySelector<HTMLInputElement>("#workload");
const avoidGroup = document.querySelector<HTMLInputElement>("#avoid-group");
const avoidFinal = document.querySelector<HTMLInputElement>("#avoid-final");
const avoidAttendance = document.querySelector<HTMLInputElement>("#avoid-attendance");

if (
	input === null ||
	button === null ||
	message === null ||
	workload === null ||
	avoidGroup === null ||
	avoidFinal === null ||
	avoidAttendance === null
) {
	throw new Error("Missing HTML elements");
}

const addCode = document.querySelector<HTMLInputElement>("#add-code");
const addName = document.querySelector<HTMLInputElement>("#add-name");
const addWorkload = document.querySelector<HTMLInputElement>("#add-workload");
const addGroupWork = document.querySelector<HTMLInputElement>("#add-groupwork");
const addFinal = document.querySelector<HTMLInputElement>("#add-final");
const addAttendance = document.querySelector<HTMLInputElement>("#add-attendance");
const addTerm = document.querySelector<HTMLSelectElement>("#add-term");
const addButton = document.querySelector<HTMLButtonElement>("#add-button");
const addMessage = document.querySelector<HTMLParagraphElement>("#add-message");

if (
	addCode === null ||
	addName === null ||
	addWorkload === null ||
	addGroupWork === null ||
	addFinal === null ||
	addAttendance === null ||
	addTerm === null ||
	addButton === null ||
	addMessage === null
) {
	throw new Error("Missing Add Course elements");
}

const plansTerm = document.querySelector<HTMLSelectElement>("#plans-term");
const courseList = document.querySelector<HTMLUListElement>("#course-list");
const totalWorkload = document.querySelector<HTMLElement>("#total-workload");
const plansMessage = document.querySelector<HTMLElement>("#plans-message");

if (plansTerm === null || courseList === null || totalWorkload === null || plansMessage === null) {
	throw new Error("Missing My Plans elements");
}

const navMatch = document.querySelector<HTMLButtonElement>("#nav-match");
const navAdd = document.querySelector<HTMLButtonElement>("#nav-add");
const navPlans = document.querySelector<HTMLButtonElement>("#nav-plans");

const navRecommend = document.querySelector<HTMLButtonElement>("#nav-recommend");

const recommendSection = document.querySelector<HTMLElement>("#recommend-section");

if (navRecommend === null || recommendSection === null) {
	throw new Error("Missing Recommendations navigation");
}

const matchSection = document.querySelector<HTMLElement>("#match-section");
const addSection = document.querySelector<HTMLElement>("#add-course-section");
const plansSection = document.querySelector<HTMLElement>("#plans-section");

if (
	navMatch === null ||
	navAdd === null ||
	navPlans === null ||
	matchSection === null ||
	addSection === null ||
	plansSection === null
) {
	throw new Error("Missing navigation elements");
}

let latestPlanRequest = 0;

const refreshPlans = async (): Promise<void> => {
	const term = plansTerm.value;

	if (term !== "TERM1" && term !== "TERM2") {
		return;
	}

	const requestId = ++latestPlanRequest;

	renderPlanMessage("Loading...", courseList, totalWorkload, plansMessage);

	const res = await fetchCourses(term);

	if (requestId !== latestPlanRequest) {
		return;
	}

	if (res.ok === true) {
		renderPlan(res.value, courseList, totalWorkload, plansMessage, (code) => handleRemoveCourse(code, term));
	} else {
		renderPlanMessage("Error: " + res.error, courseList, totalWorkload, plansMessage);
	}
};

const handleRemoveCourse = async (code: string, term: "TERM1" | "TERM2"): Promise<void> => {
	const res = await removeCourse(code, term);

	if (res.ok === true) {
		await refreshPlans();

		if (plansTerm.value === term) {
			plansMessage.textContent = res.value;
		}
	} else {
		if (plansTerm.value === term) {
			plansMessage.textContent = "Error: " + res.error;
		}
	}
};

const showPage = (section: HTMLElement, button2: HTMLButtonElement): void => {
	matchSection.hidden = true;
	addSection.hidden = true;
	plansSection.hidden = true;
	recommendSection.hidden = true;

	navMatch.classList.remove("active");
	navAdd.classList.remove("active");
	navPlans.classList.remove("active");
	navRecommend.classList.remove("active");

	section.hidden = false;
	button2.classList.add("active");
};

navMatch.addEventListener("click", () => {
	showPage(matchSection, navMatch);
});

navAdd.addEventListener("click", () => {
	showPage(addSection, navAdd);
});

navPlans.addEventListener("click", async () => {
	showPage(plansSection, navPlans);
	await refreshPlans();
});

navRecommend.addEventListener("click", () => {
	showPage(recommendSection, navRecommend);
});

button.addEventListener("click", async () => {
	const code = input.value.trim();

	if (code === "") {
		message.textContent = "Please enter a course code";
		return;
	}

	const preferredWorkload = Number(workload.value);
	const avoidGroupWork = avoidGroup.checked;
	const avoidFinalExam = avoidFinal.checked;
	const avoidMandatoryAttendance = avoidAttendance.checked;

	if (!Number.isInteger(preferredWorkload) || preferredWorkload < 1 || preferredWorkload > 5) {
		message.textContent = "Workload must be between 1 and 5";
		return;
	}

	const preferences: MatchPreferences = {
		preferredWorkload: preferredWorkload,
		avoidGroupWork: avoidGroupWork,
		avoidFinalExam: avoidFinalExam,
		avoidMandatoryAttendance: avoidMandatoryAttendance,
	};

	const res = await fetchMatchScore(code, preferences);

	if (res.ok === true) {
		message.textContent = "Match Score: " + res.value + "/20";
	} else {
		message.textContent = "Error: " + res.error;
	}
});

addButton.addEventListener("click", async () => {
	const code = addCode.value.trim();
	const name = addName.value.trim();
	const workload2 = Number(addWorkload.value);
	const groupWork = Number(addGroupWork.value);
	const term = addTerm.value;

	if (code === "" || name === "") {
		addMessage.textContent = "Please enter a course code and name";
		return;
	}

	if (term !== "TERM1" && term !== "TERM2") {
		addMessage.textContent = "Invalid term";
		return;
	}

	const course: CourseData = {
		code: code,
		name: name,
		workload: workload2,
		groupWork: groupWork,
		hasFinalExam: addFinal.checked,
		mandatoryAttendance: addAttendance.checked,
		term: term,
	};

	const res = await addCourse(course);

	if (res.ok === true) {
		addMessage.textContent = res.value;
	} else {
		addMessage.textContent = "Error: " + res.error;
	}
});

plansTerm.addEventListener("change", async () => {
	await refreshPlans();
});

const searchInput = document.querySelector<HTMLInputElement>("#search-input");

const searchButton = document.querySelector<HTMLButtonElement>("#search-button");

const searchMessage = document.querySelector<HTMLParagraphElement>("#search-message");

const searchResults = document.querySelector<HTMLUListElement>("#search-results");

if (searchInput === null || searchButton === null || searchMessage === null || searchResults === null) {
	throw new Error("Missing Search elements");
}

searchButton.addEventListener("click", async () => {
	const keyword = searchInput.value.trim();

	searchButton.disabled = true;
	searchResults.replaceChildren();
	searchMessage.textContent = "Searching...";

	try {
		const res = await searchCourses(keyword);

		if (res.ok === true) {
			renderSearchResults(res.value, searchResults, searchMessage);
		} else {
			searchMessage.textContent = "Error: " + res.error;
		}
	} finally {
		searchButton.disabled = false;
	}
});

const recommendTerm = document.querySelector<HTMLSelectElement>("#recommend-term");

const recommendWorkload = document.querySelector<HTMLInputElement>("#recommend-workload");

const recommendGroup = document.querySelector<HTMLInputElement>("#recommend-group");

const recommendFinal = document.querySelector<HTMLInputElement>("#recommend-final");

const recommendAttendance = document.querySelector<HTMLInputElement>("#recommend-attendance");

const recommendButton = document.querySelector<HTMLButtonElement>("#recommend-button");

const recommendMessage = document.querySelector<HTMLParagraphElement>("#recommend-message");

const recommendResults = document.querySelector<HTMLUListElement>("#recommend-results");

if (
	recommendTerm === null ||
	recommendWorkload === null ||
	recommendGroup === null ||
	recommendFinal === null ||
	recommendAttendance === null ||
	recommendButton === null ||
	recommendMessage === null ||
	recommendResults === null
) {
	throw new Error("Missing Recommendation elements");
}

const minScoreInput =
	document.querySelector<HTMLInputElement>("#min-score");

const minScoreValue =
	document.querySelector<HTMLElement>("#min-score-value");

const filterButton =
	document.querySelector<HTMLButtonElement>("#filter-button");

if (
	minScoreInput === null ||
	minScoreValue === null ||
	filterButton === null
) {
	throw new Error("Missing Filter elements");
}


const readRecommendationPreferences = (): MatchPreferences => {
	return {
		preferredWorkload: Number(recommendWorkload.value),
		avoidGroupWork: recommendGroup.checked,
		avoidFinalExam: recommendFinal.checked,
		avoidMandatoryAttendance: recommendAttendance.checked,
	};
};

const runRecommendations = async (filtered: boolean): Promise<void> => {
	const term = recommendTerm.value;
	const minScore = Number(minScoreInput.value);

	if (term !== "TERM1" && term !== "TERM2") {
		recommendMessage.textContent = "Invalid term";
		return;
	}

	const preferences = readRecommendationPreferences();

	recommendButton.disabled = true;
	filterButton.disabled = true;
	recommendResults.replaceChildren();
	recommendMessage.textContent = "Finding recommendations...";

	try {
		const res = filtered
			? await fetchFilteredRecommendations(term, preferences, minScore)
			: await fetchRecommendations(term, preferences);

		if (res.ok === true) {
			const emptyMessage = filtered
				? "No courses meet the minimum score."
				: "No courses available in this term.";

			renderRecommendations(
				res.value, recommendResults, recommendMessage, emptyMessage
			);
		} else {
			recommendMessage.textContent = "Error: " + res.error;
		}
	} finally {
		recommendButton.disabled = false;
		filterButton.disabled = false;
	}
};

recommendButton.addEventListener("click", async () => {
	await runRecommendations(false);
});

filterButton.addEventListener("click", async () => {
	await runRecommendations(true);
});


minScoreInput.addEventListener("input", () => {
	minScoreValue.textContent = minScoreInput.value;
});
