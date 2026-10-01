import { describe, expect, test } from "vitest";
import { makeCourse, makePreferences } from "../src/course";

describe("makeCourse", () => {
	test("creates a valid course", () => {
		const course1 = makeCourse("CPSC 110", "Computation, Programs, and Programming", 4, 2, true, false);

		expect(course1).to.deep.equal({
			ok: true,
			value: {
				code: "CPSC 110",
				name: "Computation, Programs, and Programming",
				workload: 4,
				groupWork: 2,
				hasFinalExam: true,
				mandatoryAttendance: false,
			},
		});
	});

	test("Can't create a course because code is empty", () => {
		const course1 = makeCourse("", "What is this course?", 4, 2, true, false);

		expect(course1).to.deep.equal({
			ok: false,
			error: "'code' can't be empty value",
		});
	});

	test("Can't create a course because name is empty", () => {
		const course1 = makeCourse("CPSC 110", "", 4, 2, true, false);

		expect(course1).to.deep.equal({
			ok: false,
			error: "'name' can't be empty value",
		});
	});

	test("Can't create a course because workload is above the range", () => {
		const course1 = makeCourse("CPSC 110", "Computation, Programs, and Programming", 6, 2, true, false);

		expect(course1).to.deep.equal({
			ok: false,
			error: "'workload' should be between 1-5",
		});
	});

	test("Can't create a course because workload is below the range", () => {
		const course1 = makeCourse("CPSC 110", "Computation, Programs, and Programming", 0.5, 2, true, false);

		expect(course1).to.deep.equal({
			ok: false,
			error: "'workload' should be between 1-5",
		});
	});

	test("Can't create a course because groupWork is above the range", () => {
		const course1 = makeCourse("CPSC 110", "Computation, Programs, and Programming", 3, 10, true, false);

		expect(course1).to.deep.equal({
			ok: false,
			error: "'groupWork' should be between 1-5",
		});
	});

	test("Can't create a course because groupWork is below the range", () => {
		const course1 = makeCourse("CPSC 110", "Computation, Programs, and Programming", 3, 0.5, true, false);

		expect(course1).to.deep.equal({
			ok: false,
			error: "'groupWork' should be between 1-5",
		});
	});
});

describe("makePreferences", () => {
	test("creates a valid user preference", () => {
		const preference1 = makePreferences(3, true, false, true);

		expect(preference1).to.deep.equal({
			ok: true,
			value: {
				preferredWorkload: 3,
				avoidGroupWork: true,
				avoidFinalExam: false,
				avoidMandatoryAttendance: true,
			},
		});
	});

	test("creates a valid user preference, with workload at its boundary 1", () => {
		const preference1 = makePreferences(1, true, false, true);

		expect(preference1).to.deep.equal({
			ok: true,
			value: {
				preferredWorkload: 1,
				avoidGroupWork: true,
				avoidFinalExam: false,
				avoidMandatoryAttendance: true,
			},
		});
	});

	test("creates a valid user preference, with workload at its boundary 5", () => {
		const preference1 = makePreferences(5, true, false, true);

		expect(preference1).to.deep.equal({
			ok: true,
			value: {
				preferredWorkload: 5,
				avoidGroupWork: true,
				avoidFinalExam: false,
				avoidMandatoryAttendance: true,
			},
		});
	});

	test("Can't create a preference because workload is above the range", () => {
		const preference1 = makePreferences(6, true, true, true);

		expect(preference1).to.deep.equal({
			ok: false,
			error: "'preferredWorkload' should be between 1-5",
		});
	});

	test("Can't create a preference because workload is below the range", () => {
		const preference1 = makePreferences(0.5, true, true, true);

		expect(preference1).to.deep.equal({
			ok: false,
			error: "'preferredWorkload' should be between 1-5",
		});
	});
});
