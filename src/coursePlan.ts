import type { Course } from "./course";

/**
 * A term can be either TERM1 or TERM2.
 */
export type Term = "TERM1" | "TERM2";

/**
 * A course assigned to a specific term.
 */
export type PlannedCourse = {
	course: Course;
	term: Term;
};

/**
 * A user's course plan containing courses for Term 1 and Term 2.
 *
 * INVARIANT:
 * - No two planned courses have the same course code.
 *
 * Creates a new empty CoursePlan.
 *
 * Preconditions:
 * - None
 *
 * Postconditions:
 * - The created CoursePlan is empty and satisfies the CoursePlan invariant.
 */

export class CoursePlan {
	private readonly plannedCourses: PlannedCourse[];

	public constructor() {
		this.plannedCourses = [];
	}

	/**
	 * Returns all courses assigned to the specified term.
	 *
	 * Preconditions:
	 * - None
	 *
	 * Postconditions:
	 * - The CoursePlan remains unchanged.
	 *
	 * @param term The selected term
	 * @returns An array of courses in the selected term
	 */
	public getCoursesForTerm(term: Term): Course[] {
		const resultCourses: Course[] = [];
		for (const n of this.plannedCourses) {
			if (n.term === term) {
				resultCourses.push(n.course);
			}
		}

		return resultCourses;
	}

	/**
	 * Adds a course to the specified term.
	 *
	 * Preconditions:
	 * - The input course satisfies the Course invariants.
	 *
	 * Postconditions:
	 * - The course is added to the selected term if successful.
	 * - The CoursePlan invariant is preserved.
	 *
	 * @param course The course to add
	 * @param term The selected term
	 * @throws Error if a course with the same code already exists in the plan
	 */
	public addCourse(course: Course, term: Term): void {
		for (const n of this.plannedCourses) {
			if (course.getCode() === n.course.getCode()) {
				throw new Error("No two planned courses have the same course code.");
			}
		}

		const planned: PlannedCourse = { course: course, term: term };

		this.plannedCourses.push(planned);
	}

	/**
	 * Removes a course from the specified term.
	 *
	 * Preconditions:
	 * - None
	 *
	 * Postconditions:
	 * - The course is removed from the selected term if found.
	 * - The CoursePlan invariant is preserved.
	 * - The CoursePlan remains unchanged if the course is not found.
	 *
	 * @param courseCode The code of the course to remove
	 * @param term The selected term
	 * @throws Error if the course is not found in the selected term
	 */
	public removeCourse(courseCode: string, term: Term): void {
		for (let i = 0; i < this.plannedCourses.length; i++) {
			const n = this.plannedCourses[i];

			if (n.term === term && n.course.getCode() === courseCode) {
				this.plannedCourses.splice(i, 1);
				return;
			}
		}

		throw new Error("Course is not in the selected term.");
	}

	/**
	 * Calculates the total workload of courses in the specified term.
	 *
	 * Preconditions:
	 * - None
	 *
	 * Postconditions:
	 * - The CoursePlan remains unchanged.
	 *
	 * @param term The selected term
	 * @returns The sum of workload values in the selected term,
	 * or 0 if the term contains no courses
	 */
	public getTotalWorkloadForTerm(term: Term): number {
		const arr = this.plannedCourses.filter((n: PlannedCourse) => n.term === term);

		let res = 0;
		for (const n of arr) {
			res = res + n.course.getWorkload();
		}

		return res;
	}
}
