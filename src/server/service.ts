import { Course } from "../course";
import { CoursePlan } from "../coursePlan";
import { readJsonFile, writeJsonFile } from "./persistence";

/**
 * The state your handlers work on. Every handler receives this state.
 *
 * Currently, just a name. In Phase 2, you can make it contain any model
 * elements you need to share across your system.
 */
export type AppService = {
	name: string;
	coursePlan: CoursePlan;
	savePath: string;
};

type SavedCourse = {
	code: string;
	name: string;
	workload: number;
	groupWork: number;
	hasFinalExam: boolean;
	mandatoryAttendance: boolean;
};

type SavedCoursePlan = {
	term1: SavedCourse[];
	term2: SavedCourse[];
};

function serializeCoursePlan(plan: CoursePlan): SavedCoursePlan {
	const term1 = plan.getCoursesForTerm("TERM1");
	const term2 = plan.getCoursesForTerm("TERM2");

	const savedTerm1: SavedCourse[] = term1.map((course) => {
		return {
			code: course.getCode(),
			name: course.getName(),
			workload: course.getWorkload(),
			groupWork: course.getGroupWork(),
			hasFinalExam: course.getHasFinalExam(),
			mandatoryAttendance: course.getMandatoryAttendance(),
		};
	});

	const savedTerm2: SavedCourse[] = term2.map((course) => {
		return {
			code: course.getCode(),
			name: course.getName(),
			workload: course.getWorkload(),
			groupWork: course.getGroupWork(),
			hasFinalExam: course.getHasFinalExam(),
			mandatoryAttendance: course.getMandatoryAttendance(),
		};
	});

	return { term1: savedTerm1, term2: savedTerm2 };
}

export async function saveCoursePlan(service: AppService): Promise<void> {
	const result = await writeJsonFile(service.savePath, serializeCoursePlan(service.coursePlan));

	if (!result.ok) {
		throw new Error(result.error);
	}
}

function parseSavedCourse(item: unknown): Course {
	if (typeof item !== "object" || item === null) {
		throw new Error("Invalid saved course");
	}

	if (!("code" in item) || typeof item.code !== "string") {
		throw new Error("Invalid course code");
	}

	if (!("name" in item) || typeof item.name !== "string") {
		throw new Error("Invalid course name");
	}

	if (!("workload" in item) || typeof item.workload !== "number") {
		throw new Error("Invalid course workload");
	}

	if (!("groupWork" in item) || typeof item.groupWork !== "number") {
		throw new Error("Invalid course groupWork");
	}

	if (!("hasFinalExam" in item) || typeof item.hasFinalExam !== "boolean") {
		throw new Error("Invalid course hasFinalExam");
	}

	if (!("mandatoryAttendance" in item) || typeof item.mandatoryAttendance !== "boolean") {
		throw new Error("Invalid course mandatoryAttendance");
	}

	return new Course(item.code, item.name, item.workload, item.groupWork, item.hasFinalExam, item.mandatoryAttendance);
}

/**
 * Builds the service the server runs with. `start.ts` calls it
 * when the server is started. In Phase 2, load saved state from
 * disk here. Tests build their own AppService to control their state.
 *
 * @returns the service handlers will be given
 */
export async function startService(savePath: string = "data/courses.json"): Promise<AppService> {
	const result = await readJsonFile(savePath);

	if (!result.ok) {
		throw new Error(result.error);
	}

	if (result.value === undefined) {
		return {
			name: "210-project",
			coursePlan: new CoursePlan(),
			savePath: savePath,
		};
	}

	if (typeof result.value !== "object" || result.value === null) {
		throw new Error("Invalid saved course plan");
	}

	const saved = result.value;

	if (!("term1" in saved) || !("term2" in saved) || !Array.isArray(saved.term1) || !Array.isArray(saved.term2)) {
		throw new Error("Invalid saved course plan");
	}

	const coursePlan = new CoursePlan();

	for (const item of saved.term1) {
		const course = parseSavedCourse(item);
		coursePlan.addCourse(course, "TERM1");
	}

	for (const item of saved.term2) {
		const course = parseSavedCourse(item);
		coursePlan.addCourse(course, "TERM2");
	}

	return { name: "210-project", coursePlan: coursePlan, savePath: savePath };
}
