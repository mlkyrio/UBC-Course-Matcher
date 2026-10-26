import type { Course, Preferences } from "./course";

/**
 * A course match score.
 *
 * INVARIANT:
 * - CourseMatch values produced by rankCourses have scores between 0 and 20.
 */
export type CourseMatch = {
	course: Course;
	score: number;
};

/**
 * Calculates the course preference score, with a maximum of 20.
 *
 * A groupWork level of 3 or higher is considered heavy group work.
 *
 * Preconditions:
 * - course satisfies the Course invariants.
 * - preferences satisfies the Preferences invariants.
 *
 * Postconditions:
 * - The returned score is between 0 and 20.
 * - The course and preferences remain unchanged.
 *
 * @param course A single course
 * @param preferences User preferences for the course
 * @returns The course preference score
 */
export function calculateScore(course: Course, preferences: Preferences): number {
	let score = 20;
	if (course.getHasFinalExam() && preferences.getAvoidFinalExam()) {
		score = score - 5;
	}

	if (course.getGroupWork() >= 3 && preferences.getAvoidGroupWork()) {
		score = score - 5;
	}

	if (course.getMandatoryAttendance() && preferences.getAvoidMandatoryAttendance()) {
		score = score - 5;
	}

	if (course.getWorkload() > preferences.getPreferredWorkload()) {
		score = score - (course.getWorkload() - preferences.getPreferredWorkload());
	}

	if (score < 0) {
		score = 0;
	}

	return score;
}

/**
 * Ranks all courses from highest match score to lowest match score.
 *
 * Preconditions:
 * - All courses satisfy the Course invariants.
 * - preferences satisfies the Preferences invariants.
 *
 * Postconditions:
 * - Courses are ordered from highest score to lowest score.
 * - Match scores are between 0 and 20.
 * - The original courses array remains unchanged.
 *
 * @param courses An array of courses
 * @param preferences User preferences for the courses
 * @returns An array of courses and their preference match scores
 */
export function rankCourses(courses: Course[], preferences: Preferences): CourseMatch[] {
	const courseMatching: CourseMatch[] = courses.map((n: Course) => {
		return {
			course: n,
			score: calculateScore(n, preferences),
		};
	});

	return courseMatching.toSorted((a: CourseMatch, b: CourseMatch) => b.score - a.score);
}
