import { describe, expect, test } from "vitest";
import { Course, Preferences } from "../src/course";

describe("Course", () => {
	test("creates a valid course", () => {
		const course1 = new Course("CPSC 110", "Computation, Programs, and Programming", 4, 2, true, false);

		expect(course1.getCode()).to.equal("CPSC 110");
		expect(course1.getName()).to.equal("Computation, Programs, and Programming");
		expect(course1.getWorkload()).to.equal(4);
		expect(course1.getGroupWork()).to.equal(2);
		expect(course1.getHasFinalExam()).to.equal(true);
		expect(course1.getMandatoryAttendance()).to.equal(false);
	});

	test("Can't create a course because code is empty", () => {
		expect(() => new Course("", "What is this course?", 4, 2, true, false)).to.throw();
	});

	test("Can't create a course because name is empty", () => {
		expect(() => new Course("CPSC 110", "", 4, 2, true, false)).to.throw();
	});

	test("Can't create a course because workload is above the range", () => {
		expect(() => new Course("CPSC 110", "Computation, Programs, and Programming", 6, 2, true, false)).to.throw();
	});

	test("Can't create a course because workload is below the range", () => {
		expect(() => new Course("CPSC 110", "Computation, Programs, and Programming", 0.5, 2, true, false)).to.throw();
	});

	test("Can't create a course because groupWork is above the range", () => {
		expect(() => new Course("CPSC 110", "Computation, Programs, and Programming", 3, 10, true, false)).to.throw();
	});

	test("Can't create a course because groupWork is below the range", () => {
		expect(() => new Course("CPSC 110", "Computation, Programs, and Programming", 3, 0.5, true, false)).to.throw();
	});
});

describe("makePreferences", () => {
	test("creates a valid user preference", () => {
		const preference1 = new Preferences(3, true, false, true);

		expect(preference1.getPreferredWorkload()).to.equal(3);
		expect(preference1.getAvoidGroupWork()).to.equal(true);
		expect(preference1.getAvoidFinalExam()).to.equal(false);
		expect(preference1.getAvoidMandatoryAttendance()).to.equal(true);
	});

	test("creates a valid user preference, with workload at its boundary 1", () => {
		const preference1 = new Preferences(1, true, false, true);

		expect(preference1.getPreferredWorkload()).to.equal(1);
		expect(preference1.getAvoidGroupWork()).to.equal(true);
		expect(preference1.getAvoidFinalExam()).to.equal(false);
		expect(preference1.getAvoidMandatoryAttendance()).to.equal(true);
	});

	test("creates a valid user preference, with workload at its boundary 5", () => {
		const preference1 = new Preferences(5, true, false, true);

		expect(preference1.getPreferredWorkload()).to.equal(5);
		expect(preference1.getAvoidGroupWork()).to.equal(true);
		expect(preference1.getAvoidFinalExam()).to.equal(false);
		expect(preference1.getAvoidMandatoryAttendance()).to.equal(true);
	});

	test("Can't create a preference because workload is above the range", () => {
		expect(() => new Preferences(6, true, true, true)).to.throw();
	});

	test("Can't create a preference because workload is below the range", () => {
		expect(() => new Preferences(0.5, true, true, true)).to.throw();
	});
});
