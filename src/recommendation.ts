import type { Course, Preferences } from "./course";

/**
 *
 * A course match score
 * CourseMatch values produced by rankCourses have score >= 0.
 *
 *
 */

export type CourseMatch = {
	course: Course;
	score: number;
};

/**
 *
 * Calculate the course preference score, with a maximum of 20
 *
 * groupWork >= 3 is considered as more group works.
 *
 * Preconditions:
 *  - course satisfies the Course invariants.
 *  - preferences satisfies the Preferences invariants.
 *
 * Postconditions:
 *  - Match scores are never negative.
 *
 * @param course A single course
 * @param preferences: User preferences for the course
 * @returns The course preference number
 *
 */

export function calculateScore(course: Course, preferences: Preferences): number {
	let score = 20;
	if (course.hasFinalExam && preferences.avoidFinalExam) {
		score = score - 5;
	}

	if (course.groupWork >= 3 && preferences.avoidGroupWork) {
		score = score - 5;
	}

	if (course.mandatoryAttendance && preferences.avoidMandatoryAttendance) {
		score = score - 5;
	}

	if (course.workload > preferences.preferredWorkload) {
		score = score - (course.workload - preferences.preferredWorkload);
	}

	if (score < 0) {
		score = 0;
	}

	return score;
}

/**
 *
 * Rank all the courses from high to low
 *
 * Preconditions:
 *  - course satisfies the Course invariants.
 *  - preferences satisfies the Preferences invariants.
 *
 * Postconditions:
 *  - Courses are ordered from highest score to lowest score.
 *  - Match scores are never negative.
 *
 * @param courses A course array
 * @param preferences: User preferences for the courses
 * @returns An array of course and preference match score
 *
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
