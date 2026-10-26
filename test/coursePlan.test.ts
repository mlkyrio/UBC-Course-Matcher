import { describe, expect, test } from "vitest";
import { Course } from "../src/course";
import { CoursePlan } from "../src/coursePlan";

const cpsc110: Course = new Course("CPSC 110", "Computation, Programs, and Programming", 4, 2, true, false);

const math200: Course = new Course("MATH 200", "Calculus III", 4, 1, true, false);

const engl110: Course = new Course("ENGL 110", "Approaches to Literature", 3, 2, false, false);

describe("CoursePlan", () => {
	test("create an empty course plan", () => {
		const plan = new CoursePlan();

		expect(plan.getCoursesForTerm("TERM1")).to.deep.equal([]);
		expect(plan.getCoursesForTerm("TERM2")).to.deep.equal([]);
	});

	test("gets courses for TERM1", () => {
		const coursePlan: CoursePlan = new CoursePlan();
		coursePlan.addCourse(cpsc110, "TERM1");
		coursePlan.addCourse(engl110, "TERM2");
		coursePlan.addCourse(math200, "TERM2");

		expect(coursePlan.getCoursesForTerm("TERM1")).to.deep.equal([cpsc110]);
	});

	test("gets courses for TERM2", () => {
		const coursePlan: CoursePlan = new CoursePlan();
		coursePlan.addCourse(cpsc110, "TERM1");
		coursePlan.addCourse(engl110, "TERM2");
		coursePlan.addCourse(math200, "TERM2");

		expect(coursePlan.getCoursesForTerm("TERM2")).to.deep.equal([engl110, math200]);
	});

	test("cannot add a duplicate course", () => {
		const coursePlan: CoursePlan = new CoursePlan();
		coursePlan.addCourse(cpsc110, "TERM1");
		coursePlan.addCourse(engl110, "TERM2");
		coursePlan.addCourse(math200, "TERM2");

		expect(() => coursePlan.addCourse(cpsc110, "TERM2")).to.throw();
	});

	test("removes a course from the selected term", () => {
		const coursePlan: CoursePlan = new CoursePlan();
		coursePlan.addCourse(cpsc110, "TERM1");
		coursePlan.addCourse(engl110, "TERM2");
		coursePlan.addCourse(math200, "TERM2");

		coursePlan.removeCourse("ENGL 110", "TERM2");

		expect(coursePlan.getCoursesForTerm("TERM2")).to.deep.equal([math200]);
	});

	test("removes a course from the selected term, with no classes left", () => {
		const coursePlan: CoursePlan = new CoursePlan();
		coursePlan.addCourse(cpsc110, "TERM1");
		coursePlan.addCourse(engl110, "TERM2");
		coursePlan.addCourse(math200, "TERM2");

		coursePlan.removeCourse("CPSC 110", "TERM1");

		expect(coursePlan.getCoursesForTerm("TERM1")).to.deep.equal([]);
	});

	test("removes a course from the selected term, the other term remain unchanged", () => {
		const coursePlan: CoursePlan = new CoursePlan();
		coursePlan.addCourse(cpsc110, "TERM1");
		coursePlan.addCourse(engl110, "TERM2");
		coursePlan.addCourse(math200, "TERM2");

		coursePlan.removeCourse("CPSC 110", "TERM1");

		expect(coursePlan.getCoursesForTerm("TERM2")).to.deep.equal([engl110, math200]);
	});

	test("cannot remove a course from the wrong term", () => {
		const coursePlan: CoursePlan = new CoursePlan();
		coursePlan.addCourse(cpsc110, "TERM1");
		coursePlan.addCourse(engl110, "TERM2");
		coursePlan.addCourse(math200, "TERM2");

		expect(() => coursePlan.removeCourse("CPSC 110", "TERM2")).to.throw();
	});

	test("cannot remove a course that is not in the plan", () => {
		const coursePlan: CoursePlan = new CoursePlan();
		coursePlan.addCourse(cpsc110, "TERM1");
		coursePlan.addCourse(engl110, "TERM2");
		coursePlan.addCourse(math200, "TERM2");

		expect(() => coursePlan.removeCourse("DSCI 100", "TERM1")).to.throw();
	});

	test("calculates total workload for each term", () => {
		const coursePlan: CoursePlan = new CoursePlan();
		coursePlan.addCourse(cpsc110, "TERM1");
		coursePlan.addCourse(math200, "TERM1");
		coursePlan.addCourse(engl110, "TERM2");

		expect(coursePlan.getTotalWorkloadForTerm("TERM1")).to.equal(8);
		expect(coursePlan.getTotalWorkloadForTerm("TERM2")).to.equal(3);
	});

	test("returns zero workload for an empty term", () => {
		const coursePlan: CoursePlan = new CoursePlan();

		expect(coursePlan.getTotalWorkloadForTerm("TERM1")).to.equal(0);
		expect(coursePlan.getTotalWorkloadForTerm("TERM2")).to.equal(0);
	});
});
