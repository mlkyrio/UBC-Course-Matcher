import type { SavedCourse, SearchMatch, TermPlanData } from "./api";
import { RecommendationMatch } from "./api";

function createRemoveButton(code: string, onRemove: (code: string) => Promise<void>): HTMLButtonElement {
	const button = document.createElement("button");
	button.className = "remove-button";
	button.textContent = "Remove";
	button.type = "button";

	button.addEventListener("click", async () => {
		button.disabled = true;

		try {
			await onRemove(code);
		} finally {
			button.disabled = false;
		}
	});

	return button;
}

function createCourseHeader(course: SavedCourse, onRemove: (code: string) => Promise<void>): HTMLDivElement {
	const header = document.createElement("div");
	header.className = "course-header";

	const information = document.createElement("div");

	const code = document.createElement("h3");
	code.textContent = course.code;

	const name = document.createElement("p");
	name.className = "course-name";
	name.textContent = course.name;

	information.appendChild(code);
	information.appendChild(name);

	header.appendChild(information);
	header.appendChild(createRemoveButton(course.code, onRemove));

	return header;
}

function createWorkloadBar(workload: number): HTMLDivElement {
	const track = document.createElement("div");
	track.className = "workload-track";

	const fill = document.createElement("div");
	fill.className = "workload-fill";
	fill.style.width = `${workload * 20}%`;

	track.appendChild(fill);

	return track;
}

function createCourseDetails(course: SavedCourse): HTMLParagraphElement {
	const details = document.createElement("p");
	details.className = "course-details";

	details.textContent =
		"Group Work: " +
		course.groupWork +
		"/5" +
		" | Final Exam: " +
		(course.hasFinalExam ? "Yes" : "No") +
		" | Attendance: " +
		(course.mandatoryAttendance ? "Required" : "Optional");

	return details;
}

function createCourseItem(course: SavedCourse, onRemove: (code: string) => Promise<void>): HTMLLIElement {
	const item = document.createElement("li");
	item.className = "course-card";

	const workload = document.createElement("p");
	workload.textContent = "Workload: " + course.workload + "/5";

	item.appendChild(createCourseHeader(course, onRemove));
	item.appendChild(workload);
	item.appendChild(createWorkloadBar(course.workload));
	item.appendChild(createCourseDetails(course));

	return item;
}

export function renderPlan(
	data: TermPlanData,
	list: HTMLUListElement,
	totalWorkload: HTMLElement,
	message: HTMLElement,
	onRemove: (code: string) => Promise<void>,
): void {
	list.replaceChildren();

	totalWorkload.textContent = "Planned Courses: " + data.courses.length + " | Total Workload: " + data.totalWorkload;

	for (const course of data.courses) {
		list.appendChild(createCourseItem(course, onRemove));
	}

	if (data.courses.length === 0) {
		message.textContent = "No courses in this term.";
	} else {
		message.textContent = "";
	}
}

export function renderPlanMessage(
	text: string,
	list: HTMLUListElement,
	totalWorkload: HTMLElement,
	message: HTMLElement,
): void {
	list.replaceChildren();
	totalWorkload.textContent = "";
	message.textContent = text;
}


function createSearchItem(match: SearchMatch): HTMLLIElement {
	const item = document.createElement("li");
	item.className = "search-card";

	const code = document.createElement("h3");
	code.textContent = match.course.code;

	const name = document.createElement("p");
	name.textContent = match.course.name;

	const term = document.createElement("p");
	term.className = "search-term";
	term.textContent = match.term === "TERM1" ? "Term 1" : "Term 2";

	item.appendChild(code);
	item.appendChild(name);
	item.appendChild(term);

	return item;
}

export function renderSearchResults(
	matches: SearchMatch[],
	list: HTMLUListElement,
	message: HTMLElement
): void {
	list.replaceChildren();

	for (const match of matches) {
		list.appendChild(createSearchItem(match));
	}

	if (matches.length === 0) {
		message.textContent = "No matching courses found.";
	} else {
		message.textContent = matches.length + " course(s) found.";
	}
}


function createRecommendationItem(
	match: RecommendationMatch,
	rank: number
): HTMLLIElement {
	const item = document.createElement("li");
	item.className = "recommendation-card";

	const header = document.createElement("div");
	header.className = "recommendation-header";

	const title = document.createElement("h3");
	title.textContent = "#" + rank + " · " + match.course.code;

	const score = document.createElement("span");
	score.className = "recommendation-score";
	score.textContent = match.score + "/20";

	header.appendChild(title);
	header.appendChild(score);

	const name = document.createElement("p");
	name.textContent = match.course.name;

	const track = document.createElement("div");
	track.className = "workload-track";

	const fill = document.createElement("div");
	fill.className = "workload-fill";
	fill.style.width = `${match.score * 5}%`;

	track.appendChild(fill);

	item.appendChild(header);
	item.appendChild(name);
	item.appendChild(track);
	item.appendChild(createCourseDetails(match.course));

	return item;
}


export function renderRecommendations(
	matches: RecommendationMatch[],
	list: HTMLUListElement,
	message: HTMLElement,
	emptyMessage = "No courses available in this term."
): void {
	list.replaceChildren();

	let rank = 1;

	for (const match of matches) {
		list.appendChild(createRecommendationItem(match, rank));
		rank++;
	}

	if (matches.length === 0) {
		message.textContent = emptyMessage;
	} else {
		message.textContent = matches.length + " recommended course(s).";
	}
}
