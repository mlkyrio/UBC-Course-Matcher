import { describe, expect, test } from "vitest";
import type { Course } from "../src/course";
import type { CoursePlan } from "../src/courseplan";
import { makeCoursePlan } from "../src/courseplan";

const cpsc110: Course = {
	code: "CPSC 110",
	name: "Computation, Programs, and Programming",
	workload: 4,
	groupWork: 2,
	hasFinalExam: true,
	mandatoryAttendance: false,
};

const math200: Course = {
	code: "MATH 200",
	name: "Calculus III",
	workload: 4,
	groupWork: 1,
	hasFinalExam: true,
	mandatoryAttendance: false,
};

const engl110: Course = {
	code: "ENGL 110",
	name: "Approaches to Literature",
	workload: 3,
	groupWork: 2,
	hasFinalExam: false,
	mandatoryAttendance: false,
};

const coursePlan1: CoursePlan = makeCoursePlan();

const result1 = coursePlan1.addCourse(cpsc110, "TERM1");

if (!result1.ok) {
	throw new Error("Expected addCourse to succeed");
}

const coursePlan2: CoursePlan = result1.value;

const result2 = coursePlan2.addCourse(engl110, "TERM2");

if (!result2.ok) {
	throw new Error("Expected addCourse to succeed");
}

const coursePlan3: CoursePlan = result2.value;

const result3 = coursePlan3.addCourse(math200, "TERM2");

if (!result3.ok) {
	throw new Error("Expected addCourse to succeed");
}

const coursePlan4: CoursePlan = result3.value;

describe("CoursePlan", () => {
	test("create an empty course plan", () => {
		const plan = makeCoursePlan();

		expect(plan.getCoursesForTerm("TERM1")).to.deep.equal([]);
		expect(plan.getCoursesForTerm("TERM2")).to.deep.equal([]);
	});

	test("gets courses for TERM1", () => {
		expect(coursePlan4.getCoursesForTerm("TERM1")).to.deep.equal([cpsc110]);
	});

	test("gets courses for TERM2", () => {
		expect(coursePlan4.getCoursesForTerm("TERM2")).to.deep.equal([engl110, math200]);
	});

	test("cannot add a duplicate course", () => {
		const result = coursePlan4.addCourse(cpsc110, "TERM2");

		expect(result).to.deep.equal({
			ok: false,
			error: "No two planned courses have the same course code.",
		});
	});

	test("removes a course from the selected term", () => {
		const result = coursePlan4.removeCourse("ENGL 110", "TERM2");

		if (!result.ok) {
			throw new Error("Expected removeCourse to succeed");
		}

		const newPlan = result.value;

		expect(newPlan.getCoursesForTerm("TERM2")).to.deep.equal([math200]);
	});

	test("removes a course from the selected term, with no classes left", () => {
		const result = coursePlan4.removeCourse("CPSC 110", "TERM1");

		if (!result.ok) {
			throw new Error("Expected removeCourse to succeed");
		}

		const newPlan = result.value;

		expect(newPlan.getCoursesForTerm("TERM1")).to.deep.equal([]);
	});

	test("removes a course from the selected term, the other term remain unchanged", () => {
		const result = coursePlan4.removeCourse("CPSC 110", "TERM1");

		if (!result.ok) {
			throw new Error("Expected removeCourse to succeed");
		}

		const newPlan = result.value;

		expect(newPlan.getCoursesForTerm("TERM2")).to.deep.equal([engl110, math200]);
	});

	test("cannot remove a course from the wrong term", () => {
		const result = coursePlan4.removeCourse("CPSC 110", "TERM2");

		expect(result).to.deep.equal({
			ok: false,
			error: "Course is not in the selected term.",
		});
	});

	test("cannot remove a course that is not in the plan", () => {
		const result = coursePlan4.removeCourse("DSCI 100", "TERM1");

		expect(result).to.deep.equal({
			ok: false,
			error: "Course is not in the selected term.",
		});
	});
});
