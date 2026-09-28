import { type Result } from "./result";

/**
 * A single course.
 *
 * INVARIANTS:
 * - code is not empty
 * - name is not empty
 * - 1 <= workload <= 5
 * - 1 <= groupWork <= 5
 */

export type Course = {
	code: string;
	name: string;
	workload: number;
	groupWork: number;
	hasFinalExam: boolean;
	mandatoryAttendance: boolean;
};

/**
 * Creates a new course
 *
 * Preconditions:
 * - None
 *
 * Postconditions:
 * - Any returned Course satisfies the Course invariants.
 *
 * @param code the course code
 * @param name the course name
 * @param workload the amount of workload of the course, between 1-5, 1 the very light, 5 is very heavy
 * @param groupWork the amount of group work in the course, 1 the very light, 5 is very heavy
 * @param hasFinalExam true if the course has final exam, otherwise false
 * @param mandatoryAttendance true if the course has mandatory attendance, otherwise false
 * @returns {Result<Course, string>} Create a new course, or an error if invariants are violated
 */

export function makeCourse(
	code: string,
	name: string,
	workload: number,
	groupWork: number,
	hasFinalExam: boolean,
	mandatoryAttendance: boolean,
): Result<Course, string> {
	if (code === "") {
		return { ok: false, error: "'code' can't be empty value" };
	}

	if (name === "") {
		return { ok: false, error: "'name' can't be empty value" };
	}

	if (workload < 1 || workload > 5) {
		return { ok: false, error: "'workload' should be between 1-5" };
	}

	if (groupWork < 1 || groupWork > 5) {
		return { ok: false, error: "'groupWork' should be between 1-5" };
	}

	return {
		ok: true,
		value: {
			code: code,
			name: name,
			workload: workload,
			groupWork: groupWork,
			hasFinalExam: hasFinalExam,
			mandatoryAttendance: mandatoryAttendance,
		},
	};
}

/**
 * The user preference
 *
 * INVARIANTS:
 * - 1 <= preferredWorkload <= 5
 */

export type Preferences = {
	preferredWorkload: number;
	avoidGroupWork: boolean;
	avoidFinalExam: boolean;
	avoidMandatoryAttendance: boolean;
};

/**
 * Creates a new user preference
 *
 * Preconditions:
 * - None
 *
 * Postconditions:
 * - Any returned Preference satisfies the Preferences invariants.
 *
 * @param preferredWorkload the preferred workload, between 1-5, 1 the very light, 5 is very heavy
 * @param avoidGroupWork prefer avoid group work or not
 * @param avoidFinalExam prefer avoid final exam or not
 * @param avoidMandatoryAttendance prefer avoid mandatory attendance or not
 * @returns {Result<Preferences, string>} Create a new user preference, or an error if invariant is violated
 */

export function makePreferences(
	preferredWorkload: number,
	avoidGroupWork: boolean,
	avoidFinalExam: boolean,
	avoidMandatoryAttendance: boolean,
): Result<Preferences, string> {
	if (preferredWorkload < 1 || preferredWorkload > 5) {
		return { ok: false, error: "'preferredWorkload' should be between 1-5" };
	}

	return {
		ok: true,
		value: {
			preferredWorkload: preferredWorkload,
			avoidGroupWork: avoidGroupWork,
			avoidFinalExam: avoidFinalExam,
			avoidMandatoryAttendance: avoidMandatoryAttendance,
		},
	};
}
