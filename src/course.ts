/**
 * A single course.
 *
 * INVARIANTS:
 * - code is not empty
 * - name is not empty
 * - 1 <= workload <= 5
 * - 1 <= groupWork <= 5
 *
 * Creates a new Course.
 *
 * Preconditions:
 * - None
 *
 * Postconditions:
 * - The created Course satisfies the Course invariants.
 *
 * @param code the course code
 * @param name the course name
 * @param workload the amount of workload, between 1-5
 * @param groupWork the amount of group work, between 1-5
 * @param hasFinalExam true if the course has a final exam, otherwise false
 * @param mandatoryAttendance true if attendance is mandatory, otherwise false
 * @throws Error if code or name is empty, or workload or groupWork is outside 1-5
 */

export class Course {
	private readonly code: string;
	private readonly name: string;
	private readonly workload: number;
	private readonly groupWork: number;
	private readonly hasFinalExam: boolean;
	private readonly mandatoryAttendance: boolean;

	public constructor(
		code: string,
		name: string,
		workload: number,
		groupWork: number,
		hasFinalExam: boolean,
		mandatoryAttendance: boolean,
	) {
		if (code === "") {
			throw new Error("'code' can't be empty value");
		}

		if (name === "") {
			throw new Error("'name' can't be empty value");
		}

		if (!Number.isFinite(workload) || workload < 1 || workload > 5) {
			throw new Error("'workload' should be between 1-5");
		}

		if (groupWork < 1 || groupWork > 5) {
			throw new Error("'groupWork' should be between 1-5");
		}

		this.code = code;
		this.name = name;
		this.workload = workload;
		this.groupWork = groupWork;
		this.hasFinalExam = hasFinalExam;
		this.mandatoryAttendance = mandatoryAttendance;
	}

	public getCode(): string {
		return this.code;
	}

	public getName(): string {
		return this.name;
	}

	public getWorkload(): number {
		return this.workload;
	}

	public getGroupWork(): number {
		return this.groupWork;
	}

	public getHasFinalExam(): boolean {
		return this.hasFinalExam;
	}

	public getMandatoryAttendance(): boolean {
		return this.mandatoryAttendance;
	}
}

/**
 * The user's course preferences.
 *
 * INVARIANTS:
 * - 1 <= preferredWorkload <= 5
 *
 * Creates a new Preferences object.
 *
 * Preconditions:
 * - None
 *
 * Postconditions:
 * - The created Preferences satisfies the Preferences invariants.
 *
 * @param preferredWorkload the preferred workload, between 1-5
 * @param avoidGroupWork true if the user wants to avoid group work
 * @param avoidFinalExam true if the user wants to avoid final exams
 * @param avoidMandatoryAttendance true if the user wants to avoid mandatory attendance
 * @throws Error if preferredWorkload is outside 1-5
 */

export class Preferences {
	private readonly preferredWorkload: number;
	private readonly avoidGroupWork: boolean;
	private readonly avoidFinalExam: boolean;
	private readonly avoidMandatoryAttendance: boolean;

	public constructor(
		preferredWorkload: number,
		avoidGroupWork: boolean,
		avoidFinalExam: boolean,
		avoidMandatoryAttendance: boolean,
	) {
		if (!Number.isFinite(preferredWorkload) || preferredWorkload < 1 || preferredWorkload > 5) {
			throw new Error("'preferredWorkload' should be between 1-5");
		}

		this.preferredWorkload = preferredWorkload;
		this.avoidGroupWork = avoidGroupWork;
		this.avoidFinalExam = avoidFinalExam;
		this.avoidMandatoryAttendance = avoidMandatoryAttendance;
	}

	public getPreferredWorkload(): number {
		return this.preferredWorkload;
	}

	public getAvoidGroupWork(): boolean {
		return this.avoidGroupWork;
	}

	public getAvoidFinalExam(): boolean {
		return this.avoidFinalExam;
	}

	public getAvoidMandatoryAttendance(): boolean {
		return this.avoidMandatoryAttendance;
	}
}
