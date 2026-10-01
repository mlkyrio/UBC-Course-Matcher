import type { Course } from "./course";
import type { Result } from "./result";

/**
 * A Term consist term1 and term2
 *
 */

export type Term = "TERM1" | "TERM2";

/**
 * A user's course plan.
 *
 *
 */

export type PlannedCourse = {
	course: Course;
	term: Term;
};

/**
 * A course plan
 *
 * Operations:
 * - addCourse: add a course to a specific term
 * - removeCourse: remove a course from specific term
 * - getCoursesForTerm: Show all the courses in the specific term
 *
 * INVARIANT:
 *  - No two planned courses have the same course code.
 *
 */

export type CoursePlan = {
	/**
	 * Add a course into the specific term
	 *
	 * Preconditions:
	 *  - The input course satisfies the Course invariants
	 *
	 * Postconditions:
	 *  - Any returned CoursePlan satisfies the CoursePlan invariants.
	 *
	 * @param course The course to add to the term
	 * @param term The specific term
	 * @returns {Result<CoursePlan, string>} A new CoursePlan with the course added, or an error if a course with the same code already exists.
	 */

	addCourse(course: Course, term: Term): Result<CoursePlan, string>;

	/**
	 * Remove a course from the specific term
	 *
	 * Preconditions:
	 *  - None
	 *
	 * Postconditions:
	 * - Any returned CoursePlan satisfies the CoursePlan invariants.
	 *
	 * @param courseCode The code of the course to remove
	 * @param term The specific term
	 * @returns {Result<CoursePlan, string>} A new CoursePlan with the course removed, or an error if the course cannot be found in the selected term.
	 */

	removeCourse(courseCode: string, term: Term): Result<CoursePlan, string>;

	/**
	 * Return an array of courses in the specific term
	 *
	 * Preconditions:
	 * - None
	 *
	 * @param term The specific term
	 * @returns The courses in the chosen term
	 */

	getCoursesForTerm(term: Term): Course[];
};

/**
 * Creates a new empty course plan.
 *
 * Preconditions:
 *  - None
 *
 * Postconditions:
 *  - The returned CoursePlan satisfies the CoursePlan invariants.
 *
 * @returns A new empty course plan.
 *
 */
export function makeCoursePlan(): CoursePlan {
	return withCourses([]);
}

function withCourses(plannedCourses: PlannedCourse[]): CoursePlan {
	return {
		addCourse: function (course: Course, term: Term): Result<CoursePlan, string> {
			for (const n of plannedCourses) {
				if (course.code === n.course.code) {
					return { ok: false, error: "No two planned courses have the same course code." };
				}
			}

			const newPlannedCourses: PlannedCourse[] = plannedCourses.map((n: PlannedCourse) => n);

			const planned: PlannedCourse = { course: course, term: term };

			newPlannedCourses.push(planned);

			return { ok: true, value: withCourses(newPlannedCourses) };
		},

		removeCourse: function (courseCode: string, term: Term): Result<CoursePlan, string> {
			for (const n of plannedCourses) {
				if (n.term === term) {
					if (n.course.code === courseCode) {
						const newCourseSchedule = plannedCourses.filter((k: PlannedCourse) => k.course.code !== courseCode);
						return { ok: true, value: withCourses(newCourseSchedule) };
					}
				}
			}

			return {
				ok: false,
				error: "Course is not in the selected term.",
			};
		},

		getCoursesForTerm: function (term: Term): Course[] {
			const resultCourses = [];
			for (const n of plannedCourses) {
				if (n.term === term) {
					resultCourses.push(n.course);
				}
			}
			return resultCourses;
		},
	};
}
