export type MatchPreferences = {
	preferredWorkload: number;
	avoidGroupWork: boolean;
	avoidFinalExam: boolean;
	avoidMandatoryAttendance: boolean;
};

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export async function fetchMatchScore(code: string, preferences: MatchPreferences): Promise<Result<number>> {
	const url = `courses/${encodeURIComponent(code)}/match`;

	const response = await fetch(url, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(preferences),
	});

	if (!response.ok) {
		const n: unknown = await response.json();

		if (typeof n === "object" && n !== null && "error" in n && typeof n.error === "string") {
			return { ok: false, error: n.error };
		}

		return { ok: false, error: "Invalid server error response" };
	}

	const n: unknown = await response.json();

	if (typeof n === "object" && n !== null && "score" in n && typeof n.score === "number" && Number.isFinite(n.score)) {
		return { ok: true, value: n.score };
	}
	return { ok: false, error: "Invalid server success response" };
}

export type CourseData = {
	code: string;
	name: string;
	workload: number;
	groupWork: number;
	hasFinalExam: boolean;
	mandatoryAttendance: boolean;
	term: "TERM1" | "TERM2";
};

export async function addCourse(course: CourseData): Promise<Result<string>> {
	try {
		const response = await fetch("courses", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(course),
		});

		const n: unknown = await response.json();

		if (!response.ok) {
			if (typeof n === "object" && n !== null && "error" in n && typeof n.error === "string") {
				return { ok: false, error: n.error };
			}

			return { ok: false, error: "Invalid server error response" };
		}

		if (typeof n === "object" && n !== null && "message" in n && typeof n.message === "string") {
			return { ok: true, value: n.message };
		}

		return { ok: false, error: "Invalid server success response" };
	} catch {
		return { ok: false, error: "Unable to complete server request" };
	}
}

export type SavedCourse = Omit<CourseData, "term">;

export type TermPlanData = {
	courses: SavedCourse[];
	totalWorkload: number;
};

function isSavedCourse(n: unknown): n is SavedCourse {
	if (typeof n !== "object" || n === null || Array.isArray(n)) {
		return false;
	}

	return (
		"code" in n &&
		typeof n.code === "string" &&
		"name" in n &&
		typeof n.name === "string" &&
		"workload" in n &&
		typeof n.workload === "number" &&
		Number.isFinite(n.workload) &&
		"groupWork" in n &&
		typeof n.groupWork === "number" &&
		Number.isFinite(n.groupWork) &&
		"hasFinalExam" in n &&
		typeof n.hasFinalExam === "boolean" &&
		"mandatoryAttendance" in n &&
		typeof n.mandatoryAttendance === "boolean"
	);
}

export async function fetchCourses(term: "TERM1" | "TERM2"): Promise<Result<TermPlanData>> {
	try {
		const response = await fetch(`courses?term=${term}`, {
			method: "GET",
		});

		const n: unknown = await response.json();

		if (!response.ok) {
			if (typeof n === "object" && n !== null && "error" in n && typeof n.error === "string") {
				return { ok: false, error: n.error };
			}

			return { ok: false, error: "Invalid server error response" };
		}

		if (
			typeof n === "object" &&
			n !== null &&
			"courses" in n &&
			Array.isArray(n.courses) &&
			n.courses.every(isSavedCourse) &&
			"totalWorkload" in n &&
			typeof n.totalWorkload === "number" &&
			Number.isFinite(n.totalWorkload)
		) {
			return {
				ok: true,
				value: {
					courses: n.courses,
					totalWorkload: n.totalWorkload,
				},
			};
		}

		return { ok: false, error: "Invalid server success response" };
	} catch {
		return { ok: false, error: "Unable to retrieve course plan" };
	}
}


export async function removeCourse(
	code: string,
	term: "TERM1" | "TERM2"
): Promise<Result<string>> {
	try {
		const response = await fetch(
			`courses/${encodeURIComponent(code)}?term=${term}`,
			{
				method: "DELETE",
			}
		);

		const n: unknown = await response.json();

		if (!response.ok) {
			if (
				typeof n === "object" &&
				n !== null &&
				"error" in n &&
				typeof n.error === "string"
			) {
				return { ok: false, error: n.error };
			}

			return { ok: false, error: "Invalid server error response" };
		}

		if (
			typeof n === "object" &&
			n !== null &&
			"message" in n &&
			typeof n.message === "string"
		) {
			return { ok: true, value: n.message };
		}

		return { ok: false, error: "Invalid server success response" };
	} catch {
		return { ok: false, error: "Unable to remove course" };
	}
}


export type SearchMatch = {
	course: SavedCourse;
	term: "TERM1" | "TERM2";
};

function isSearchMatch(n: unknown): n is SearchMatch {
	return (
		typeof n === "object" &&
		n !== null &&
		"course" in n &&
		isSavedCourse(n.course) &&
		"term" in n &&
		(n.term === "TERM1" || n.term === "TERM2")
	);
}

export async function searchCourses(
	keyword: string
): Promise<Result<SearchMatch[]>> {
	try {
		const response = await fetch(
			`courses/search?q=${encodeURIComponent(keyword)}`
		);

		const n: unknown = await response.json();

		if (!response.ok) {
			if (
				typeof n === "object" &&
				n !== null &&
				"error" in n &&
				typeof n.error === "string"
			) {
				return { ok: false, error: n.error };
			}

			return { ok: false, error: "Invalid server error response" };
		}

		if (
			typeof n === "object" &&
			n !== null &&
			"matches" in n &&
			Array.isArray(n.matches) &&
			n.matches.every(isSearchMatch)
		) {
			return { ok: true, value: n.matches };
		}

		return { ok: false, error: "Invalid server success response" };
	} catch {
		return { ok: false, error: "Unable to search courses" };
	}
}


export type RecommendationMatch = {
	course: SavedCourse;
	score: number;
};

function isRecommendationMatch(n: unknown): n is RecommendationMatch {
	return (
		typeof n === "object" &&
		n !== null &&
		"course" in n &&
		isSavedCourse(n.course) &&
		"score" in n &&
		typeof n.score === "number" &&
		Number.isFinite(n.score) &&
		n.score >= 0 &&
		n.score <= 20
	);
}

export async function fetchRecommendations(
	term: "TERM1" | "TERM2",
	preferences: MatchPreferences
): Promise<Result<RecommendationMatch[]>> {
	try {
		const response = await fetch("recommendations", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({ term, ...preferences }),
		});

		const n: unknown = await response.json();

		if (!response.ok) {
			if (
				typeof n === "object" &&
				n !== null &&
				"error" in n &&
				typeof n.error === "string"
			) {
				return { ok: false, error: n.error };
			}
			return { ok: false, error: "Invalid server error response" };
		}

		if (
			typeof n === "object" &&
			n !== null &&
			"matches" in n &&
			Array.isArray(n.matches) &&
			n.matches.every(isRecommendationMatch)
		) {
			return { ok: true, value: n.matches };
		}
		return { ok: false, error: "Invalid server success response" };
	} catch {
		return { ok: false, error: "Unable to retrieve recommendations" };
	}
}



export async function fetchFilteredRecommendations(
	term: "TERM1" | "TERM2",
	preferences: MatchPreferences,
	minScore: number
): Promise<Result<RecommendationMatch[]>> {
	try {
		const response = await fetch("recommendations/filter", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({ term, ...preferences, minScore }),
		});

		const n: unknown = await response.json();

		if (!response.ok) {
			if (
				typeof n === "object" &&
				n !== null &&
				"error" in n &&
				typeof n.error === "string"
			) {
				return { ok: false, error: n.error };
			}
			return { ok: false, error: "Invalid server error response" };
		}

		if (
			typeof n === "object" &&
			n !== null &&
			"matches" in n &&
			Array.isArray(n.matches) &&
			n.matches.every(isRecommendationMatch)
		) {
			return { ok: true, value: n.matches };
		}

		return { ok: false, error: "Invalid server success response" };
	} catch {
		return { ok: false, error: "Unable to filter recommendations" };
	}
}



